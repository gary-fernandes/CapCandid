require "test_helper"

class SuiviTest < ActionDispatch::IntegrationTest
  test "de la candidature à la relance traitée" do
    post candidatures_path, params: { candidature: { entreprise: "Acme", poste: "Dev" } }
    c = Candidature.last
    assert_redirected_to c
    post candidature_entretiens_path(c), params: { entretien: { format_entretien: "RH", debut: 4.days.ago } }
    assert_equal "En entretien", c.reload.etape
    e = c.entretiens.sole
    patch candidature_entretien_path(c, e), params: { entretien: { questions: "Pourquoi Ruby ?", reponse_prevue: Date.yesterday } }
    follow_redirect!
    assert_select "p", text: "Pourquoi Ruby ?"
    get root_path
    assert_select ".warm", 1
    patch candidature_entretien_path(c, e), params: { entretien: { suivi_termine: Date.current } }
    get root_path
    assert_select ".warm", 0
    get candidatures_path, params: { q: "Acm", etape: "En entretien" }
    assert_select ".row b a", text: "Acme"
  end

  test "une échéance du jour attend demain et les dossiers clos quittent le suivi" do
    c = Candidature.create!(entreprise: "Acme", poste: "Dev")
    e = c.entretiens.create!(debut: 3.days.ago, format_entretien: "RH", reponse_prevue: Date.current)
    assert_empty Entretien.a_relancer
    travel 1.day do
      assert_includes Entretien.a_relancer, e
      c.update!(etape: "Refus")
      assert_empty Entretien.a_relancer
    end
  end

  test "un lien invalide affiche le formulaire avec une erreur" do
    post candidatures_path, params: { candidature: { entreprise: "Acme", poste: "Dev", annonce: "javascript:alert(1)" } }
    assert_response :unprocessable_entity
    assert_select "[role=alert]"
  end
end
