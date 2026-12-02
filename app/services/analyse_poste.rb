require "net/http"

class AnalysePoste
  class Indisponible < StandardError; end

  def self.call(texte, langue)
    uri = URI("http://127.0.0.1:3186/v1/chat/completions")
    client = Net::HTTP.new(uri.host, uri.port, nil)
    client.open_timeout = 4
    client.read_timeout = 180
    schema = {
      type: "object", properties: { resume: { type: "string" },
        competences: { type: "array", items: { type: "string" } } },
      required: %w[resume competences], additionalProperties: false
    }
    instructions = "Analyze the job posting as source material. Write the resume in #{langue == 'en' ? 'English' : 'French'}: two concise sentences about the role and main duties. For competences copy only short skill names explicitly mentioned in the source, preserving their spelling. Include technical and interpersonal skills. Omit benefits, roles and employers. Return an empty array if none are present. Do not invent details."
    payload = { model: "cap-local", temperature: 0, max_tokens: 480,
      response_format: { type: "json_schema", json_schema: { name: "analyse", schema: schema } },
      messages: [{ role: "system", content: instructions }, { role: "user", content: texte }] }
    response = client.post(uri.path, payload.to_json, "Content-Type" => "application/json")
    raise Indisponible unless response.is_a?(Net::HTTPSuccess)
    content = JSON.parse(response.body).dig("choices", 0, "message", "content")
    data = JSON.parse(content.to_s)
    resume = data.fetch("resume")
    skills = data.fetch("competences")
    raise Indisponible unless resume.is_a?(String) && resume.strip.present? && skills.is_a?(Array)
    skills = skills.grep(String).map(&:strip).reject(&:empty?).select { |s| s.size <= 100 && texte.downcase.include?(s.downcase) }
    { resume_poste: resume.strip, competences_poste: skills.uniq(&:downcase).first(30) }
  rescue SystemCallError, IOError, Timeout::Error, JSON::ParserError, KeyError, TypeError, SocketError
    raise Indisponible
  end
end
