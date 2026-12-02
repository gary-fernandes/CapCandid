class CreateAccounts < ActiveRecord::Migration[8.1]
  def change
    create_table :users do |t|
      t.string :email, null: false
      t.string :password_digest, null: false
      t.datetime :legacy_imported_at
      t.timestamps
    end
    add_index :users, "lower(email)", unique: true
    add_reference :candidatures, :user, null: false, foreign_key: true
    create_table :login_sessions do |t|
      t.references :user, null: false, foreign_key: true
      t.timestamps
    end
  end
end
