class CreateDossiersDocuments < ActiveRecord::Migration[8.1]
  def change
    create_table :pieces_jointes do |t|
      t.references :candidature, null: false, foreign_key: true
      t.string :categorie, null: false
      t.string :nom, null: false
      t.binary :contenu, null: false
      t.timestamps
    end
    add_index :pieces_jointes, [:candidature_id, :categorie], unique: true
  end
end
