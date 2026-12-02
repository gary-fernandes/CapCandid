class EnrichirCandidatures < ActiveRecord::Migration[8.1]
  def change
    change_table :candidatures do |t|
      t.string :contrat, :organisation, :lieu, :source, :remuneration
      t.date :date_envoi
      t.text :notes
    end
  end
end
