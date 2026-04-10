# Install Telugu Language Pack for Windows
# Run this script as Administrator

Write-Host "Installing Telugu Language Pack..." -ForegroundColor Green

# Install Telugu language features
$LanguageList = Get-WinUserLanguageList
$LanguageList.Add("te-IN")
Set-WinUserLanguageList $LanguageList -Force

Write-Host "Telugu language added. Installing speech components..." -ForegroundColor Yellow

# Install Text-to-Speech for Telugu
Add-WindowsCapability -Online -Name "Language.TextToSpeech~~~te-IN~0.0.1.0"

Write-Host @"

✅ Telugu Language Pack Installation Complete!

Next Steps:
1. Restart your browser (Chrome/Edge)
2. Go to http://localhost:8080/voice-test
3. You should now see Telugu voices (Microsoft Heera, etc.)
4. Test the audio on Schemes page

Note: If you don't see Telugu voices, you may need to:
- Restart your computer
- Check Windows Update for additional language components
"@ -ForegroundColor Green
