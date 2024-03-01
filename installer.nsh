
!include LogicLib.nsh
!include WordFunc.nsh

Var C_STR_HAYSTACK
Var C_STR_NEEDLE
Var C_STR_CONTAINS_VAR_1
Var C_STR_CONTAINS_VAR_2
Var C_STR_CONTAINS_VAR_3
Var C_STR_CONTAINS_VAR_4
Var C_STR_RETURN_VAR

Function CustomStrContains
  Exch $C_STR_NEEDLE
  Exch 1
  Exch $C_STR_HAYSTACK
  ; Uncomment to debug
  ;MessageBox MB_OK 'STR_NEEDLE = $STR_NEEDLE STR_HAYSTACK = $STR_HAYSTACK '
    StrCpy $C_STR_RETURN_VAR ""
    StrCpy $C_STR_CONTAINS_VAR_1 -1
    StrLen $C_STR_CONTAINS_VAR_2 $C_STR_NEEDLE
    StrLen $C_STR_CONTAINS_VAR_4 $C_STR_HAYSTACK
    loop:
      IntOp $C_STR_CONTAINS_VAR_1 $C_STR_CONTAINS_VAR_1 + 1
      StrCpy $C_STR_CONTAINS_VAR_3 $C_STR_HAYSTACK $C_STR_CONTAINS_VAR_2 $C_STR_CONTAINS_VAR_1
      StrCmp $C_STR_CONTAINS_VAR_3 $C_STR_NEEDLE found
      StrCmp $C_STR_CONTAINS_VAR_1 $C_STR_CONTAINS_VAR_4 done
      Goto loop
    found:
      StrCpy $C_STR_RETURN_VAR $C_STR_NEEDLE
      Goto done
    done:
   Pop $C_STR_NEEDLE ;Prevent "invalid opcode" errors and keep the
   Exch $C_STR_RETURN_VAR
FunctionEnd

!macro _CustomStrContainsConstructor OUT NEEDLE HAYSTACK
  Push `${HAYSTACK}`
  Push `${NEEDLE}`
  Call CustomStrContains
  Pop `${OUT}`
!macroend

!define CustomStrContains '!insertmacro "_CustomStrContainsConstructor"'

InstallDir "$PROGRAMFILES64\Elician\ElicianClient\"

Section InstallerSection

${WordFind} $InstDir "\" "-1" $5

${If} $5 == "ElicianClient"
    ${OrIf} $5 == "ElicianClient\"
	    ${WordFind} "$InstDir" "\" "-2{*" $InstDir
${EndIf}

${CustomStrContains} $1 "Elician" $InstDir
StrLen $3 $1

${If} $3 < 1
    StrCpy $InstDir "$InstDir\Elician\ElicianClient"
${Else}
    StrCpy $InstDir "$InstDir\ElicianClient"
${EndIf}

!macro preInit
 SetRegView 64
  WriteRegExpandStr HKLM "${INSTALL_REGISTRY_KEY}" InstallLocation $InstDir
  WriteRegExpandStr HKCU "${INSTALL_REGISTRY_KEY}" InstallLocation $InstDir
 SetRegView 32
  WriteRegExpandStr HKLM "${INSTALL_REGISTRY_KEY}" InstallLocation $InstDir
  WriteRegExpandStr HKCU "${INSTALL_REGISTRY_KEY}" InstallLocation $InstDir
!macroend

SectionEnd