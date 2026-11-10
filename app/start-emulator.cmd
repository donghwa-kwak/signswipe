@echo off
rem The emulator crashes when the SDK/AVD/temp paths contain non-ASCII characters
rem (the Windows user folder is in Korean), so everything runs from ASCII paths under C:\Android.
rem The AVD itself stays in %USERPROFILE%\.android and is reached through a junction,
rem (re)created here if missing; rmdir on a junction removes only the link.
set REAL_AVD=%USERPROFILE%\.android\avd\Medium_Phone.avd
if not exist C:\Android\tmp mkdir C:\Android\tmp
if not exist C:\Android\avd-home mkdir C:\Android\avd-home

if not exist C:\Android\avd-home\Medium_Phone.avd\config.ini (
  if exist C:\Android\avd-home\Medium_Phone.avd rmdir C:\Android\avd-home\Medium_Phone.avd
  mklink /J C:\Android\avd-home\Medium_Phone.avd "%REAL_AVD%" >nul
)
if not exist C:\Android\avd-home\Medium_Phone_API_37.0.ini (
  > C:\Android\avd-home\Medium_Phone_API_37.0.ini (
    echo avd.ini.encoding=UTF-8
    echo path=C:\Android\avd-home\Medium_Phone.avd
    echo path.rel=avd\Medium_Phone.avd
    echo target=android-37.0
  )
)
if not exist C:\Android\Sdk\emulator\emulator.exe (
  echo Could not find the Android emulator at C:\Android\Sdk\emulator
  pause
  exit /b 1
)

set ANDROID_HOME=C:\Android\Sdk
set ANDROID_SDK_ROOT=C:\Android\Sdk
set ANDROID_AVD_HOME=C:\Android\avd-home
set TEMP=C:\Android\tmp
set TMP=C:\Android\tmp
start "" "C:\Android\Sdk\emulator\emulator.exe" -avd Medium_Phone_API_37.0 -gpu swiftshader_indirect
