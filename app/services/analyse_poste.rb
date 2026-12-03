require "net/http"

class AnalysePoste
  class Indisponible < StandardError; end

  class ErreurApi < Indisponible
    attr_reader :code

    def initialize(code)
      @code = code
      super(code)
    end
  end

  def self.code_erreur(response)
    case response.code.to_i
    when 400
      response.body.to_s.match?(/API_KEY_INVALID|API key not valid|invalid api key/i) ? "cle_api" : "requete_api"
    when 401 then "cle_api"
    when 403 then "acces_api"
    when 404 then "modele_api"
    when 429 then "quota_api"
    when 500..599 then "service_api"
    else "api"
    end
  end

  def self.instructions_gemini(langue)
    langue_resume = langue == "en" ? "anglais" : "français"
    <<~PROMPT
      Tu aides une personne à comprendre une offre avant un entretien. Le message utilisateur est l’annonce à analyser.
      Appuie chaque affirmation sur son texte. Renvoie uniquement un objet JSON avec summary et skills.

      summary : rédige en #{langue_resume} un paragraphe de deux ou trois phrases courtes.
      Commence par ce que la personne fera concrètement et sur quel produit, service ou problème.
      Précise ensuite une ou deux missions centrales et, si cela éclaire le travail, l’équipe, les outils
      ou les interlocuteurs concernés. Distingue les activités de l’employeur des responsabilités du poste.
      Écarte les slogans, avantages et coordonnées. Si l’annonce est succincte, une phrase factuelle suffit.
      Ne te contente pas de recopier le titre et n’invente aucun détail pour étoffer le résumé.

      skills : sélectionne au maximum huit compétences utiles pour réussir ces missions.
      Classe d’abord les prérequis explicites, puis les savoir-faire directement mobilisés dans les missions.
      Ajoute un atout facultatif seulement s’il apporte une information importante. Une liste courte suffit.
      Inclus les outils, méthodes, langues ou aptitudes relationnelles seulement si le texte les rattache au poste.
      Pour chaque élément, copie une expression courte et exacte de l’annonce, dans sa langue d’origine.
      Regroupe les alias en gardant la désignation la plus précise. Écarte les titres de rubrique tels que
      « Environnement technologique », les conditions de travail et les mots-clés du profil de l’employeur.
      Vérifie chaque mission : un outil explicitement utilisé pour la réaliser est une compétence.
      Un intitulé de métier ou un interlocuteur seul ne constitue pas une compétence.
      Exemple de tri : pour « créer des rapports avec Power BI, interroger les données en SQL et présenter
      les résultats à la direction », retiens « Power BI » et « SQL ». Écarte « direction ».
      Applique ce raisonnement aux termes de l’annonce fournie. Si aucune compétence précise ne ressort,
      renvoie un tableau vide.
    PROMPT
  end

  def self.call(texte, langue, user = nil)
    external = user && user.ai_provider != "local"
    uri = URI(external ? User::AI_ENDPOINTS.fetch(user.ai_provider) : "http://127.0.0.1:3186/v1/chat/completions")
    client = Net::HTTP.new(uri.host, uri.port, nil)
    client.use_ssl = external == true
    client.open_timeout = 4
    client.read_timeout = user&.ai_provider == "Google Gemini" ? 30 : 180
    schema = {
      type: "object", properties: { summary: { type: "string" },
        skills: { type: "array", items: { type: "string" } } },
      required: %w[summary skills], additionalProperties: false
    }
    instructions = if user&.ai_provider == "Google Gemini"
      instructions_gemini(langue)
    elsif langue == "en"
      "Read the job posting. Write two complete sentences in English summarizing the duties. List the technical and interpersonal skills explicitly mentioned, copying their exact terms from the posting. Return JSON with keys summary (string) and skills (array of strings)."
    else
      "Lis l'annonce. Rédige une synthèse de deux phrases complètes en français qui explique les missions du poste. Liste ensuite les compétences techniques et humaines citées, en recopiant les termes exacts. Rends un objet JSON avec les clés summary (chaîne) et skills (liste de chaînes)."
    end
    payload = { model: external ? user.ai_model : "cap-local",
      messages: [{ role: "system", content: instructions }, { role: "user", content: texte }] }
    headers = { "Content-Type" => "application/json" }
    if external
      headers["Authorization"] = "Bearer #{user.ai_key}"
    else
      payload.merge!(temperature: 0, max_tokens: 480)
    end
    if !external || user.ai_provider == "Google Gemini"
      payload[:response_format] = { type: "json_schema", json_schema: { name: "analyse", schema: schema } }
    end
    response = client.post(uri.path, payload.to_json, headers)
    unless response.is_a?(Net::HTTPSuccess)
      raise ErreurApi.new(code_erreur(response)) if external
      raise Indisponible
    end
    envelope = JSON.parse(response.body)
    raise TypeError unless envelope.is_a?(Hash)
    content = envelope.dig("choices", 0, "message", "content")
    data = JSON.parse(content.to_s.strip.sub(/\A```(?:json)?\s*/i, "").sub(/\s*```\z/, ""))
    raise TypeError unless data.is_a?(Hash)
    resume = data.fetch("summary")
    skills = data.fetch("skills")
    raise TypeError unless resume.is_a?(String) && resume.strip.present? && skills.is_a?(Array)
    skills = skills.grep(String).map(&:strip).reject(&:empty?).select { |s| s.size <= 100 && texte.downcase.include?(s.downcase) }
    { resume_poste: resume.strip, competences_poste: skills.uniq(&:downcase).first(user&.ai_provider == "Google Gemini" ? 8 : 30) }
  rescue JSON::ParserError, KeyError, TypeError
    raise ErreurApi.new("format_api") if external
    raise Indisponible
  rescue SystemCallError, IOError, Timeout::Error, SocketError, OpenSSL::SSL::SSLError
    raise ErreurApi.new("reseau_api") if external
    raise Indisponible
  rescue ActiveSupport::MessageEncryptor::InvalidMessage
    raise ErreurApi.new("cle_api") if external
    raise Indisponible
  end
end
