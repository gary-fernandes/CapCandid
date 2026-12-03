# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_12_03_000100) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "candidatures", force: :cascade do |t|
    t.string "entreprise", null: false
    t.string "poste", null: false
    t.string "etape", default: "Envoyée", null: false
    t.string "contact"
    t.string "annonce"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "action_a_faire"
    t.date "action_prevue"
    t.bigint "user_id", null: false
    t.string "contrat"
    t.string "organisation"
    t.string "lieu"
    t.string "source"
    t.string "remuneration"
    t.date "date_envoi"
    t.text "notes"
    t.text "texte_poste"
    t.text "resume_poste"
    t.string "competences_poste", default: [], null: false, array: true
    t.integer "revision_poste", default: 0, null: false
    t.index ["user_id"], name: "index_candidatures_on_user_id"
  end

  create_table "entretiens", force: :cascade do |t|
    t.integer "candidature_id", null: false
    t.string "format_entretien", null: false
    t.datetime "debut", null: false
    t.text "questions"
    t.text "a_revoir"
    t.date "reponse_prevue"
    t.date "suivi_termine"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["candidature_id"], name: "index_entretiens_on_candidature_id"
    t.index ["debut"], name: "index_entretiens_on_debut"
  end

  create_table "login_sessions", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["user_id"], name: "index_login_sessions_on_user_id"
  end

  create_table "pieces_jointes", force: :cascade do |t|
    t.bigint "candidature_id", null: false
    t.string "categorie", null: false
    t.string "nom", null: false
    t.binary "contenu", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["candidature_id", "categorie"], name: "index_pieces_jointes_on_candidature_id_and_categorie", unique: true
    t.index ["candidature_id"], name: "index_pieces_jointes_on_candidature_id"
  end

  create_table "users", force: :cascade do |t|
    t.string "email", null: false
    t.string "password_digest", null: false
    t.datetime "legacy_imported_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "ai_provider", default: "local", null: false
    t.string "ai_model"
    t.text "ai_key_ciphertext"
    t.index "lower((email)::text)", name: "index_users_on_lower_email", unique: true
  end

  add_foreign_key "candidatures", "users"
  add_foreign_key "entretiens", "candidatures"
  add_foreign_key "login_sessions", "users"
  add_foreign_key "pieces_jointes", "candidatures"
end
