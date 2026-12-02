ENV["RAILS_ENV"] ||= "test"
require_relative "../config/environment"
abort "Les specs nécessitent la base de test." unless Rails.env.test?
require "rspec/rails"

ActiveRecord::Migration.maintain_test_schema!
RSpec.configure do |config|
  config.use_transactional_fixtures = true
  config.include ActiveSupport::Testing::TimeHelpers
  config.order = :random
end
