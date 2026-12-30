require 'xcodeproj'
p = Xcodeproj::Project.open('ios/App/App.xcodeproj')
app = p.targets.find { |t| t.name == 'App' }
t = p.new_target(:ui_test_bundle, 'Telas', :ios, '16.2')
t.add_file_references([p.main_group.new_file(File.expand_path('telas/Telas.swift'))])
t.add_dependency(app)
t.build_configurations.each { |c| c.build_settings.merge!('TEST_TARGET_NAME' => 'App', 'PRODUCT_NAME' => 'Telas', 'PRODUCT_BUNDLE_IDENTIFIER' => 'com.ahanauer.bardo.telas', 'GENERATE_INFOPLIST_FILE' => 'YES', 'SWIFT_VERSION' => '5.0', 'TARGETED_DEVICE_FAMILY' => '1,2') }
p.save
s = Xcodeproj::XCScheme.new; s.add_build_target(app); s.add_test_target(t); s.set_launch_target(app); s.save_as(p.path, 'Telas', true)
