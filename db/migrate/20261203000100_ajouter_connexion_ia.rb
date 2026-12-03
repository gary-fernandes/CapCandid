class AjouterConnexionIa < ActiveRecord::Migration[8.1]
  def change
    add_column :users, :ai_provider, :string, null: false, default: "local"
    add_column :users, :ai_model, :string
    add_column :users, :ai_key_ciphertext, :text
  end
end
