class AjouterFichePoste < ActiveRecord::Migration[8.1]
  def change
    add_column :candidatures, :texte_poste, :text
    add_column :candidatures, :resume_poste, :text
    add_column :candidatures, :competences_poste, :string, array: true, default: [], null: false
    add_column :candidatures, :revision_poste, :integer, default: 0, null: false
  end
end
