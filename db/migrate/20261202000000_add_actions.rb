class AddActions < ActiveRecord::Migration[8.1]
  def change
    add_column :candidatures, :action_a_faire, :string
    add_column :candidatures, :action_prevue, :date
  end
end
