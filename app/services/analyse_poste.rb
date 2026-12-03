require "net/http"

class AnalysePoste
  class Indisponible < StandardError; end

  def self.call(texte, langue, user = nil)
    external = user && user.ai_provider != "local"
    uri = URI(external ? User::AI_ENDPOINTS.fetch(user.ai_provider) : "http://127.0.0.1:3186/v1/chat/completions")
    client = Net::HTTP.new(uri.host, uri.port, nil)
    client.use_ssl = external == true
    client.open_timeout = 4
    client.read_timeout = 180
    schema = {
      type: "object", properties: { summary: { type: "string" },
        skills: { type: "array", items: { type: "string" } } },
      required: %w[summary skills], additionalProperties: false
    }
    instructions = if langue == "en"
      "Read the job posting. Write two complete sentences in English summarizing the duties. List the technical and interpersonal skills explicitly mentioned, copying their exact terms from the posting. Return JSON with keys summary (string) and skills (array of strings)."
    else
      "Lis l'annonce. Rédige une synthèse de deux phrases complètes en français qui explique les missions du poste. Liste ensuite les compétences techniques et humaines citées, en recopiant les termes exacts. Rends un objet JSON avec les clés summary (chaîne) et skills (liste de chaînes)."
    end
    payload = { model: "cap-local", temperature: 0, max_tokens: 480,
      response_format: { type: "json_schema", json_schema: { name: "analyse", schema: schema } },
      messages: [{ role: "system", content: instructions }, { role: "user", content: texte }] }
    headers = { "Content-Type" => "application/json" }
    if external
      headers["Authorization"] = "Bearer #{user.ai_key}"
      payload = { model: user.ai_model, messages: payload[:messages] }
    end
    response = client.post(uri.path, payload.to_json, headers)
    raise Indisponible unless response.is_a?(Net::HTTPSuccess)
    envelope = JSON.parse(response.body)
    raise Indisponible unless envelope.is_a?(Hash)
    content = envelope.dig("choices", 0, "message", "content")
    data = JSON.parse(content.to_s.strip.sub(/\A```(?:json)?\s*/i, "").sub(/\s*```\z/, ""))
    raise Indisponible unless data.is_a?(Hash)
    resume = data.fetch("summary")
    skills = data.fetch("skills")
    raise Indisponible unless resume.is_a?(String) && resume.strip.present? && skills.is_a?(Array)
    skills = skills.grep(String).map(&:strip).reject(&:empty?).select { |s| s.size <= 100 && texte.downcase.include?(s.downcase) }
    { resume_poste: resume.strip, competences_poste: skills.uniq(&:downcase).first(30) }
  rescue SystemCallError, IOError, Timeout::Error, JSON::ParserError, KeyError, TypeError, SocketError, OpenSSL::SSL::SSLError, ActiveSupport::MessageEncryptor::InvalidMessage
    raise Indisponible
  end
end
