class CreateTracker < ActiveRecord::Migration[8.1]
  def change
    create_table :candidatures do |t|
      t.string :entreprise, null: false
      t.string :poste, null: false
      t.string :etape, null: false, default: "Envoyée"
      t.string :contact
      t.string :annonce
      t.timestamps
    end
    create_table :entretiens do |t|
      t.references :candidature, null: false, foreign_key: true
      t.string :format_entretien, null: false
      t.datetime :debut, null: false
      t.text :questions
      t.text :a_revoir
      t.date :reponse_prevue
      t.date :suivi_termine
      t.timestamps
    end
    add_index :entretiens, :debut
  end
end
