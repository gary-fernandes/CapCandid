require "open3"

namespace :cap do
  desc "Copier la base SQLite locale dans le compte CAP_EMAIL (Python 3 requis)"
  task import_sqlite: :environment do
    abort "Réservé au développement local." unless Rails.env.development?
    user = User.find_by!(email: ENV.fetch("CAP_EMAIL"))
    database = Rails.root.join("storage/development.sqlite3")
    abort "Base SQLite introuvable." unless database.file?

    reader = <<~PYTHON
      import json, sqlite3, sys
      from pathlib import Path
      db = sqlite3.connect(Path(sys.argv[1]).as_uri() + '?mode=ro', uri=True)
      db.row_factory = sqlite3.Row
      db.execute('BEGIN')
      print(json.dumps({table: [dict(row) for row in db.execute('SELECT * FROM ' + table)]
                        for table in ('candidatures', 'entretiens')}))
    PYTHON
    json, status = Open3.capture2("python3", "-c", reader, database.to_s)
    abort "Lecture SQLite impossible." unless status.success?
    rows = JSON.parse(json)
    user.with_lock do
      if user.legacy_imported_at?
        puts "Import déjà effectué pour ce compte."
        next
      end
      mapping = {}
      rows.fetch("candidatures").each do |row|
        mapping[row.fetch("id")] = user.candidatures.create!(row.except("id", "user_id"))
      end
      rows.fetch("entretiens").each do |row|
        # SQLite stocke les horaires Rails en UTC.
        attrs = row.except("id", "candidature_id")
        %w[debut created_at updated_at].each { |key| attrs[key] = Time.find_zone!("UTC").parse(attrs.fetch(key)) }
        mapping.fetch(row.fetch("candidature_id")).entretiens.create!(attrs)
      end
      user.update!(legacy_imported_at: Time.current)
      puts "#{mapping.size} candidature(s) et #{rows.fetch("entretiens").size} entretien(s) importés."
    end
  end
end
