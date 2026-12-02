require_relative "boot"
require "rails"
require "active_model/railtie"
require "active_record/railtie"
require "action_controller/railtie"
require "action_view/railtie"
require "rails/test_unit/railtie"
Bundler.require(*Rails.groups)

module Cap
  class Application < Rails::Application
    config.load_defaults 8.1
    config.time_zone = "Paris"
    config.i18n.default_locale = :fr
    config.generators.system_tests = nil
  end
end
