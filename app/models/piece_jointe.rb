class PieceJointe < ApplicationRecord
  self.table_name = "pieces_jointes"

  CATEGORIES = { "cv" => "CV", "lettre" => "Lettre de motivation" }.freeze
  LIMITE = 5.megabytes

  belongs_to :candidature
  validates :categorie, inclusion: { in: CATEGORIES.keys }

  def self.enregistrer!(candidature, fichiers)
    CATEGORIES.each do |categorie, titre|
      fichier = fichiers[categorie]
      next if fichier.blank?

      unless fichier.is_a?(ActionDispatch::Http::UploadedFile) && fichier.size <= LIMITE &&
          fichier.original_filename.to_s.downcase.end_with?(".pdf") && fichier.read(5) == "%PDF-"
        candidature.errors.add(:base, "#{titre} : choisis un PDF de 5 Mo maximum.")
        raise ActiveRecord::RecordInvalid, candidature
      end
      fichier.rewind
      piece = candidature.pieces_jointes.find_or_initialize_by(categorie: categorie)
      piece.update!(nom: File.basename(fichier.original_filename), contenu: fichier.read)
    end
  end
end
