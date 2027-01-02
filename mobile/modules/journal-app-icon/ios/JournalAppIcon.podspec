Pod::Spec.new do |s|
  s.name = 'JournalAppIcon'
  s.version = '1.0.0'
  s.summary = 'Home Screen icon choices for Miliyo'
  s.description = s.summary
  s.license = { :type => 'UNLICENSED' }
  s.author = 'Memory Journal'
  s.homepage = 'https://github.com/Ankit-Kumar20/memory-journal'
  s.source = { :git => 'https://github.com/Ankit-Kumar20/memory-journal.git' }
  s.platforms = { :ios => '16.4' }
  s.swift_version = '5.9'
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.source_files = '**/*.swift'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
