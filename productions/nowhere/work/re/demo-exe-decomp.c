// ==== FUN_00401000 @ 00401000 ====

int FUN_00401000(void)

{
  int iVar1;
  int iVar2;
  
  DAT_00417e48 = FUN_004014f3();
  DAT_00417e44 = operator_new(DAT_00417e48 * 0x140);
  iVar2 = 0;
  if (0 < DAT_00417e48) {
    do {
      iVar1 = FUN_004015a9();
      if (iVar1 < 0) {
        return iVar1;
      }
      iVar2 = iVar2 + 1;
    } while (iVar2 < DAT_00417e48);
  }
  return 0;
}


// ==== FUN_00401280 @ 00401280 ====

undefined4 FUN_00401280(HINSTANCE param_1,HINSTANCE param_2,char *param_3,int param_4)

{
  INT_PTR IVar1;
  
  DAT_00417e40 = LoadIconA(param_1,(LPCSTR)0x6a);
  *(char **)axiomPreSettings_exref = s_nowhere_stv_004160fc;
  *(char **)(axiomPreSettings_exref + 4) = s_n_o_w_h_e_r_e___3STATE___Takeove_004160d4;
  *(HICON **)(axiomPreSettings_exref + 8) = &DAT_00417e40;
  *(undefined4 *)(axiomPreSettings_exref + 0xc) = 0xffffffff;
  *(undefined4 *)(axiomPreSettings_exref + 0x10) = 0;
  *(undefined4 *)(axiomPreSettings_exref + 0x14) = 0xfffffffb;
  *(undefined4 *)(axiomPreSettings_exref + 0x18) = 0x280;
  *(undefined4 *)(axiomPreSettings_exref + 0x1c) = 0x1e0;
  *(undefined4 *)(axiomPreSettings_exref + 0x20) = 0x20;
  IVar1 = DialogBoxParamA(param_2,(LPCSTR)0x66,(HWND)0x0,(DLGPROC)&LAB_00401060,0);
  if (IVar1 != 1) {
    return 0;
  }
  AxiomMain(param_1,param_2,param_3,param_4);
  return 1;
}


// ==== FUN_00401350 @ 00401350 ====

undefined4 FUN_00401350(void)

{
  char cVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  int unaff_EBP;
  char *pcVar5;
  undefined4 *puVar6;
  char *pcVar7;
  undefined4 *puVar8;
  bool bVar9;
  
  FUN_0040bc54();
  bVar9 = DAT_00417e4c == (undefined4 *)0x0;
  *(undefined1 **)(unaff_EBP + -0x10) = &stack0xfffffee0;
  *(undefined4 *)(unaff_EBP + -4) = 0;
  if (bVar9) {
    DAT_00417e4c = operator_new(0x18);
    if (DAT_00417e4c == (undefined4 *)0x0) {
      DAT_00417e4c = (undefined4 *)0x0;
    }
    else {
      DAT_00417e4c[1] = 0;
      DAT_00417e4c[2] = 0;
      DAT_00417e4c[3] = 0;
      DAT_00417e4c[4] = 0;
      DAT_00417e4c[5] = 0;
      *DAT_00417e4c = 0;
    }
    if (DAT_00417e4c == (undefined4 *)0x0) {
      uVar2 = 0xffffffff;
      pcVar5 = "D3DXInitialize - Could not start up D3DX.";
      do {
        pcVar7 = pcVar5;
        if (uVar2 == 0) break;
        uVar2 = uVar2 - 1;
        pcVar7 = pcVar5 + 1;
        cVar1 = *pcVar5;
        pcVar5 = pcVar7;
      } while (cVar1 != '\0');
      uVar2 = ~uVar2;
      *(undefined4 *)(unaff_EBP + -0x18) = 0xc8770bc6;
      pcVar5 = pcVar7 + -uVar2;
      pcVar7 = (char *)(unaff_EBP + -0x98);
      for (uVar3 = uVar2 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
        *(undefined4 *)pcVar7 = *(undefined4 *)pcVar5;
        pcVar5 = pcVar5 + 4;
        pcVar7 = pcVar7 + 4;
      }
      for (uVar2 = uVar2 & 3; uVar2 != 0; uVar2 = uVar2 - 1) {
        *pcVar7 = *pcVar5;
        pcVar5 = pcVar5 + 1;
        pcVar7 = pcVar7 + 1;
      }
      *(undefined4 *)(unaff_EBP + -0x14) = 0x14;
      puVar6 = (undefined4 *)(unaff_EBP + -0x98);
      puVar8 = (undefined4 *)(unaff_EBP + -0x98);
      for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
        *puVar8 = *puVar6;
        puVar6 = puVar6 + 1;
        puVar8 = puVar8 + 1;
      }
      __CxxThrowException_8(unaff_EBP + -0x98,&DAT_00414ac0);
    }
    FUN_004018bf();
  }
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return 0;
}


// ==== Catch@00401403 @ 00401403 ====

undefined1 * Catch_00401403(void)

{
  FUN_004018be();
  return &LAB_00401414;
}


// ==== FUN_00401429 @ 00401429 ====

void FUN_00401429(void)

{
  char cVar1;
  LPVOID pvVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  int unaff_EBP;
  char *pcVar6;
  undefined4 *puVar7;
  char *pcVar8;
  undefined4 *puVar9;
  bool bVar10;
  
  FUN_0040bc54();
  *(undefined4 *)(unaff_EBP + -4) = 0;
  bVar10 = DAT_00417e4c == (LPVOID)0x0;
  *(undefined1 **)(unaff_EBP + -0x10) = &stack0xfffffee0;
  if (bVar10) {
    uVar3 = 0xffffffff;
    pcVar6 = "D3DXUninitialize - Need to call D3DXInitialize first.";
    do {
      pcVar8 = pcVar6;
      if (uVar3 == 0) break;
      uVar3 = uVar3 - 1;
      pcVar8 = pcVar6 + 1;
      cVar1 = *pcVar6;
      pcVar6 = pcVar8;
    } while (cVar1 != '\0');
    uVar3 = ~uVar3;
    *(undefined4 *)(unaff_EBP + -0x18) = 0xc8770bc7;
    pcVar6 = pcVar8 + -uVar3;
    pcVar8 = (char *)(unaff_EBP + -0x98);
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar8 = pcVar8 + 4;
    }
    for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
      *pcVar8 = *pcVar6;
      pcVar6 = pcVar6 + 1;
      pcVar8 = pcVar8 + 1;
    }
    *(undefined4 *)(unaff_EBP + -0x14) = 0x27;
    puVar7 = (undefined4 *)(unaff_EBP + -0x98);
    puVar9 = (undefined4 *)(unaff_EBP + -0x98);
    for (iVar5 = 0x22; iVar5 != 0; iVar5 = iVar5 + -1) {
      *puVar9 = *puVar7;
      puVar7 = puVar7 + 1;
      puVar9 = puVar9 + 1;
    }
    __CxxThrowException_8(unaff_EBP + -0x98,&DAT_00414ac0);
  }
  pvVar2 = DAT_00417e4c;
  if (DAT_00417e4c != (LPVOID)0x0) {
    FUN_0040170c((int)DAT_00417e4c);
    FUN_0040bc73(pvVar2);
  }
  DAT_00417e4c = (LPVOID)0x0;
  FUN_00401998();
  FUN_004014e4();
  return;
}


// ==== Catch@004014cd @ 004014cd ====

undefined * Catch_004014cd(void)

{
  FUN_004018be();
  return &DAT_004014de;
}


// ==== FUN_004014e4 @ 004014e4 ====

void FUN_004014e4(void)

{
  int unaff_EBP;
  
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_004014f3 @ 004014f3 ====

void FUN_004014f3(void)

{
  char cVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  int unaff_EBP;
  char *pcVar5;
  undefined4 *puVar6;
  char *pcVar7;
  undefined4 *puVar8;
  bool bVar9;
  
  FUN_0040bc54();
  *(undefined4 *)(unaff_EBP + -4) = 0;
  bVar9 = DAT_00417e4c == 0;
  *(undefined1 **)(unaff_EBP + -0x10) = &stack0xfffffee0;
  if (bVar9) {
    uVar2 = 0xffffffff;
    pcVar5 = "D3DXInitialize() must be called first.";
    do {
      pcVar7 = pcVar5;
      if (uVar2 == 0) break;
      uVar2 = uVar2 - 1;
      pcVar7 = pcVar5 + 1;
      cVar1 = *pcVar5;
      pcVar5 = pcVar7;
    } while (cVar1 != '\0');
    uVar2 = ~uVar2;
    *(undefined4 *)(unaff_EBP + -0x18) = 0xc8770bc7;
    pcVar5 = pcVar7 + -uVar2;
    pcVar7 = (char *)(unaff_EBP + -0x98);
    for (uVar3 = uVar2 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
      *(undefined4 *)pcVar7 = *(undefined4 *)pcVar5;
      pcVar5 = pcVar5 + 4;
      pcVar7 = pcVar7 + 4;
    }
    for (uVar2 = uVar2 & 3; uVar2 != 0; uVar2 = uVar2 - 1) {
      *pcVar7 = *pcVar5;
      pcVar5 = pcVar5 + 1;
      pcVar7 = pcVar7 + 1;
    }
    *(undefined4 *)(unaff_EBP + -0x14) = 0x3e;
    puVar6 = (undefined4 *)(unaff_EBP + -0x98);
    puVar8 = (undefined4 *)(unaff_EBP + -0x98);
    for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
      *puVar8 = *puVar6;
      puVar6 = puVar6 + 1;
      puVar8 = puVar8 + 1;
    }
    __CxxThrowException_8(unaff_EBP + -0x98,&DAT_00414ac0);
  }
  FUN_00401a8f();
  FUN_0040159a();
  return;
}


// ==== Catch@00401587 @ 00401587 ====

undefined * Catch_00401587(void)

{
  FUN_004018be();
  return &DAT_00401598;
}


// ==== FUN_0040159a @ 0040159a ====

void FUN_0040159a(void)

{
  int unaff_EBP;
  
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_004015a9 @ 004015a9 ====

void FUN_004015a9(void)

{
  char cVar1;
  undefined4 *puVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  int unaff_EBP;
  char *pcVar6;
  char *pcVar7;
  undefined4 *puVar8;
  
  FUN_0040bc54();
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined1 **)(unaff_EBP + -0x10) = &stack0xfffffee0;
  if (*(int *)(unaff_EBP + 0xc) == 0) {
    uVar3 = 0xffffffff;
    pcVar6 = "D3DXGetDeviceDescription - NULL pointer passed.";
    do {
      pcVar7 = pcVar6;
      if (uVar3 == 0) break;
      uVar3 = uVar3 - 1;
      pcVar7 = pcVar6 + 1;
      cVar1 = *pcVar6;
      pcVar6 = pcVar7;
    } while (cVar1 != '\0');
    uVar3 = ~uVar3;
    *(undefined4 *)(unaff_EBP + -0x18) = 0xc8770bb9;
    pcVar6 = pcVar7 + -uVar3;
    pcVar7 = (char *)(unaff_EBP + -0x98);
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar7 = pcVar7 + 4;
    }
    for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
      *pcVar7 = *pcVar6;
      pcVar6 = pcVar6 + 1;
      pcVar7 = pcVar7 + 1;
    }
    *(undefined4 *)(unaff_EBP + -0x14) = 0x52;
    puVar2 = (undefined4 *)(unaff_EBP + -0x98);
    puVar8 = (undefined4 *)(unaff_EBP + -0x98);
    for (iVar5 = 0x22; iVar5 != 0; iVar5 = iVar5 + -1) {
      *puVar8 = *puVar2;
      puVar2 = puVar2 + 1;
      puVar8 = puVar8 + 1;
    }
    __CxxThrowException_8(unaff_EBP + -0x98,&DAT_00414ac0);
  }
  if (DAT_00417e4c == (void *)0x0) {
    uVar3 = 0xffffffff;
    pcVar6 = "D3DXInitialize() must be called first.";
    do {
      pcVar7 = pcVar6;
      if (uVar3 == 0) break;
      uVar3 = uVar3 - 1;
      pcVar7 = pcVar6 + 1;
      cVar1 = *pcVar6;
      pcVar6 = pcVar7;
    } while (cVar1 != '\0');
    uVar3 = ~uVar3;
    *(undefined4 *)(unaff_EBP + -0x18) = 0xc8770bc7;
    pcVar6 = pcVar7 + -uVar3;
    pcVar7 = (char *)(unaff_EBP + -0x98);
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar7 = pcVar7 + 4;
    }
    for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
      *pcVar7 = *pcVar6;
      pcVar6 = pcVar6 + 1;
      pcVar7 = pcVar7 + 1;
    }
    *(undefined4 *)(unaff_EBP + -0x14) = 0x58;
    puVar2 = (undefined4 *)(unaff_EBP + -0x98);
    puVar8 = (undefined4 *)(unaff_EBP + -0x98);
    for (iVar5 = 0x22; iVar5 != 0; iVar5 = iVar5 + -1) {
      *puVar8 = *puVar2;
      puVar2 = puVar2 + 1;
      puVar8 = puVar8 + 1;
    }
    __CxxThrowException_8(unaff_EBP + -0x98,&DAT_00414ac0);
  }
  FUN_00401a8f();
  FUN_00401b94(DAT_00417e4c,(uint *)(unaff_EBP + 8));
  puVar2 = FUN_00401ef6();
  puVar2 = puVar2 + 0x101;
  puVar8 = *(undefined4 **)(unaff_EBP + 0xc);
  for (iVar5 = 0x50; iVar5 != 0; iVar5 = iVar5 + -1) {
    *puVar8 = *puVar2;
    puVar2 = puVar2 + 1;
    puVar8 = puVar8 + 1;
  }
  FUN_004016d4();
  return;
}


// ==== Catch@004016bd @ 004016bd ====

undefined * Catch_004016bd(void)

{
  FUN_004018be();
  return &DAT_004016ce;
}


// ==== FUN_004016d4 @ 004016d4 ====

void FUN_004016d4(void)

{
  int unaff_EBP;
  
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_004016e5 @ 004016e5 ====

void __fastcall FUN_004016e5(int param_1)

{
  undefined4 *puVar1;
  undefined4 *puVar2;
  
  puVar1 = *(undefined4 **)(param_1 + 0xc);
  while (puVar2 = puVar1, puVar2 != (undefined4 *)0x0) {
    puVar1 = (undefined4 *)*puVar2;
    if (puVar2 != (undefined4 *)0x0) {
      FUN_0040bc73(puVar2);
    }
  }
  *(undefined4 *)(param_1 + 0xc) = 0;
  *(undefined4 *)(param_1 + 8) = 0;
  return;
}


// ==== FUN_0040170c @ 0040170c ====

void __fastcall FUN_0040170c(int param_1)

{
  undefined4 *puVar1;
  LPVOID pvVar2;
  
  puVar1 = *(undefined4 **)(param_1 + 0x10);
  if (puVar1 != (undefined4 *)0x0) {
    FUN_00401781(puVar1);
    FUN_0040bc73(puVar1);
  }
  pvVar2 = *(LPVOID *)(param_1 + 4);
  if (pvVar2 != (LPVOID)0x0) {
    FUN_00405499((int)pvVar2);
    FUN_0040bc73(pvVar2);
  }
  puVar1 = *(undefined4 **)(param_1 + 8);
  if (puVar1 != (undefined4 *)0x0) {
    FUN_00406f11(puVar1);
    FUN_0040bc73(puVar1);
  }
  puVar1 = *(undefined4 **)(param_1 + 0xc);
  if (puVar1 != (undefined4 *)0x0) {
    FUN_00403062(puVar1);
    FUN_0040bc73(puVar1);
  }
  pvVar2 = *(LPVOID *)(param_1 + 0x14);
  if (pvVar2 != (LPVOID)0x0) {
    thunk_FUN_004059f1((int)pvVar2);
    FUN_0040bc73(pvVar2);
  }
  return;
}


// ==== FUN_00401781 @ 00401781 ====

void __fastcall FUN_00401781(undefined4 *param_1)

{
  undefined4 *puVar1;
  undefined4 *puVar2;
  
  *param_1 = &PTR_LAB_004130d8;
  puVar1 = (undefined4 *)param_1[3];
  while (puVar2 = puVar1, puVar2 != (undefined4 *)0x0) {
    puVar1 = (undefined4 *)*puVar2;
    if (puVar2 != (undefined4 *)0x0) {
      FUN_0040222f((int)puVar2);
      FUN_0040bc73(puVar2);
    }
  }
  param_1[3] = 0;
  param_1[2] = 0;
  return;
}


// ==== FUN_004017e6 @ 004017e6 ====

void __thiscall FUN_004017e6(void *this,undefined4 *param_1)

{
  int *piVar1;
  int iVar2;
  int *piVar3;
  int *local_8;
  
  local_8 = (int *)0x0;
  *(int *)((int)this + 8) = *(int *)((int)this + 8) + 1;
  *(undefined4 *)((int)this + 4) = 1;
  piVar1 = *(int **)((int)this + 0xc);
  if (*(int **)((int)this + 0xc) == (int *)0x0) {
    *(undefined4 **)((int)this + 0xc) = param_1;
    *param_1 = 0;
  }
  else {
    do {
      piVar3 = piVar1;
      iVar2 = (**(code **)(*(int *)this + 0xc))(param_1,piVar3);
      if (iVar2 != 0) {
        if (*(int **)((int)this + 0xc) == piVar3) {
          *(undefined4 **)((int)this + 0xc) = param_1;
        }
        else {
          *local_8 = (int)param_1;
        }
        *param_1 = piVar3;
        return;
      }
      piVar1 = (int *)*piVar3;
      local_8 = piVar3;
    } while ((int *)*piVar3 != (int *)0x0);
    *piVar3 = (int)param_1;
    *param_1 = 0;
  }
  return;
}


// ==== FUN_00401848 @ 00401848 ====

void __fastcall FUN_00401848(int param_1)

{
  undefined4 *puVar1;
  undefined4 *puVar2;
  
  puVar1 = *(undefined4 **)(param_1 + 0xc);
  while (puVar2 = puVar1, puVar2 != (undefined4 *)0x0) {
    puVar1 = (undefined4 *)*puVar2;
    if (puVar2 != (undefined4 *)0x0) {
      FUN_00405f02();
      FUN_0040bc73(puVar2);
    }
  }
  *(undefined4 *)(param_1 + 0xc) = 0;
  *(undefined4 *)(param_1 + 8) = 0;
  return;
}


// ==== FUN_0040187a @ 0040187a ====

void __fastcall FUN_0040187a(int param_1)

{
  undefined4 *puVar1;
  undefined4 *puVar2;
  
  puVar1 = *(undefined4 **)(param_1 + 0xc);
  while (puVar2 = puVar1, puVar2 != (undefined4 *)0x0) {
    puVar1 = (undefined4 *)*puVar2;
    if (puVar2 != (undefined4 *)0x0) {
      FUN_00402608();
      FUN_0040bc73(puVar2);
    }
  }
  *(undefined4 *)(param_1 + 0xc) = 0;
  *(undefined4 *)(param_1 + 8) = 0;
  return;
}


// ==== FUN_004018be @ 004018be ====

void FUN_004018be(void)

{
  return;
}


// ==== FUN_004018bf @ 004018bf ====

undefined4 FUN_004018bf(void)

{
  char cVar1;
  int iVar2;
  uint uVar3;
  uint uVar4;
  char *pcVar5;
  undefined4 *puVar6;
  char *pcVar7;
  char local_8c [128];
  undefined4 local_c;
  undefined4 local_8;
  
  if (DAT_00417e5c == 0) {
    puVar6 = &DAT_00417ff8;
    for (iVar2 = 0x5c; iVar2 != 0; iVar2 = iVar2 + -1) {
      *puVar6 = 0;
      puVar6 = puVar6 + 1;
    }
    DAT_0041816c = operator_new(0xc);
    if (DAT_0041816c == (undefined4 *)0x0) {
      DAT_0041816c = (undefined4 *)0x0;
    }
    else {
      DAT_0041816c[1] = 0;
      DAT_0041816c[2] = 0;
      *DAT_0041816c = 0;
    }
    DAT_00418168 = operator_new(0xc);
    if (DAT_00418168 == (undefined4 *)0x0) {
      DAT_00418168 = (undefined4 *)0x0;
    }
    else {
      DAT_00418168[1] = 0;
      DAT_00418168[2] = 0;
      *DAT_00418168 = 0;
    }
    if ((DAT_0041816c == (undefined4 *)0x0) || (DAT_00418168 == (undefined4 *)0x0)) {
      uVar3 = 0xffffffff;
      pcVar5 = "_d3dxInitConvert - Memory allocation failed.";
      do {
        pcVar7 = pcVar5;
        if (uVar3 == 0) break;
        uVar3 = uVar3 - 1;
        pcVar7 = pcVar5 + 1;
        cVar1 = *pcVar5;
        pcVar5 = pcVar7;
      } while (cVar1 != '\0');
      uVar3 = ~uVar3;
      local_c = 0xc8770bb8;
      pcVar5 = pcVar7 + -uVar3;
      pcVar7 = local_8c;
      for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
        *(undefined4 *)pcVar7 = *(undefined4 *)pcVar5;
        pcVar5 = pcVar5 + 4;
        pcVar7 = pcVar7 + 4;
      }
      for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
        *pcVar7 = *pcVar5;
        pcVar5 = pcVar5 + 1;
        pcVar7 = pcVar7 + 1;
      }
      local_8 = 0x27;
      pcVar5 = local_8c;
      pcVar7 = local_8c;
      for (iVar2 = 0x22; iVar2 != 0; iVar2 = iVar2 + -1) {
        *(undefined4 *)pcVar7 = *(undefined4 *)pcVar5;
        pcVar5 = pcVar5 + 4;
        pcVar7 = pcVar7 + 4;
      }
      __CxxThrowException_8(local_8c,&DAT_00414ac0);
    }
    FUN_00406f9f();
    FUN_00406f9c();
  }
  DAT_00417e5c = DAT_00417e5c + 1;
  return 0;
}


// ==== FUN_00401998 @ 00401998 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_00401998(void)

{
  undefined4 *puVar1;
  LPVOID pvVar2;
  int iVar3;
  undefined4 *puVar4;
  
  puVar4 = DAT_0041816c;
  if (DAT_00417e5c == 1) {
    if (DAT_0041816c != (undefined4 *)0x0) {
      if ((LPVOID)*DAT_0041816c != (LPVOID)0x0) {
        FUN_0040bc7e((LPVOID)*DAT_0041816c);
      }
      FUN_0040bc73(puVar4);
    }
    puVar4 = DAT_00418168;
    if (DAT_00418168 != (undefined4 *)0x0) {
      if ((LPVOID)*DAT_00418168 != (LPVOID)0x0) {
        FUN_0040bc7e((LPVOID)*DAT_00418168);
      }
      FUN_0040bc73(puVar4);
    }
    puVar4 = &DAT_00418000;
    do {
      puVar1 = (undefined4 *)puVar4[-2];
      if (puVar1 != (undefined4 *)0x0) {
        if ((LPVOID)*puVar1 != (LPVOID)0x0) {
          FUN_0040bc7e((LPVOID)*puVar1);
        }
        FUN_0040bc73(puVar1);
      }
      puVar1 = (undefined4 *)puVar4[-1];
      if (puVar1 != (undefined4 *)0x0) {
        if ((LPVOID)*puVar1 != (LPVOID)0x0) {
          FUN_0040bc7e((LPVOID)*puVar1);
        }
        FUN_0040bc73(puVar1);
      }
      puVar1 = (undefined4 *)*puVar4;
      if (puVar1 != (undefined4 *)0x0) {
        if ((LPVOID)*puVar1 != (LPVOID)0x0) {
          FUN_0040bc7e((LPVOID)*puVar1);
        }
        FUN_0040bc73(puVar1);
      }
      puVar1 = (undefined4 *)puVar4[1];
      if (puVar1 != (undefined4 *)0x0) {
        if ((LPVOID)*puVar1 != (LPVOID)0x0) {
          FUN_0040bc7e((LPVOID)*puVar1);
        }
        FUN_0040bc73(puVar1);
      }
      pvVar2 = DAT_00417e64;
      puVar4 = puVar4 + 4;
    } while ((int)puVar4 < 0x418170);
    puVar4 = &DAT_00417ff8;
    for (iVar3 = 0x5c; iVar3 != 0; iVar3 = iVar3 + -1) {
      *puVar4 = 0;
      puVar4 = puVar4 + 1;
    }
    FUN_0040bc7e(pvVar2);
    DAT_00417e64 = (LPVOID)0x0;
    _DAT_00417e60 = 0;
  }
  DAT_00417e5c = DAT_00417e5c + -1;
  return 0;
}


// ==== FUN_00401a8f @ 00401a8f ====

void FUN_00401a8f(void)

{
  undefined1 *puVar1;
  undefined4 *puVar2;
  int iVar3;
  void *pvVar4;
  int *extraout_ECX;
  int unaff_EBP;
  
  FUN_0040bc54();
  if (*extraout_ECX != 1) {
    puVar1 = operator_new(0x118);
    *(undefined1 **)(unaff_EBP + -0x10) = puVar1;
    *(undefined4 *)(unaff_EBP + -4) = 0;
    if (puVar1 == (undefined1 *)0x0) {
      puVar1 = (undefined1 *)0x0;
    }
    else {
      FUN_00405817(puVar1);
    }
    *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
    extraout_ECX[5] = (int)puVar1;
    puVar2 = operator_new(0x194);
    *(undefined4 **)(unaff_EBP + -0x10) = puVar2;
    *(undefined4 *)(unaff_EBP + -4) = 1;
    if (puVar2 == (undefined4 *)0x0) {
      iVar3 = 0;
    }
    else {
      iVar3 = FUN_00404fb8(puVar2);
    }
    *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
    extraout_ECX[1] = iVar3;
    pvVar4 = operator_new(0x10);
    *(void **)(unaff_EBP + -0x10) = pvVar4;
    *(undefined4 *)(unaff_EBP + -4) = 2;
    if (pvVar4 == (void *)0x0) {
      puVar2 = (undefined4 *)0x0;
    }
    else {
      puVar2 = FUN_00406a73();
    }
    *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
    extraout_ECX[2] = (int)puVar2;
    FUN_00404fe3();
    pvVar4 = operator_new(0x10);
    *(void **)(unaff_EBP + -0x10) = pvVar4;
    *(undefined4 *)(unaff_EBP + -4) = 3;
    if (pvVar4 == (void *)0x0) {
      puVar2 = (undefined4 *)0x0;
    }
    else {
      puVar2 = FUN_00402df5();
    }
    *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
    extraout_ECX[3] = (int)puVar2;
    puVar2 = operator_new(0x10);
    if (puVar2 == (undefined4 *)0x0) {
      puVar2 = (undefined4 *)0x0;
    }
    else {
      puVar2[1] = 0;
      puVar2[2] = 0;
      puVar2[3] = 0;
      *puVar2 = &PTR_LAB_00413150;
    }
    extraout_ECX[4] = (int)puVar2;
    *extraout_ECX = 1;
  }
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_00401b94 @ 00401b94 ====

void __thiscall FUN_00401b94(void *this,uint *param_1)

{
  char cVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  char *pcVar6;
  char *pcVar7;
  char local_90 [128];
  undefined4 local_10;
  undefined4 local_c;
  void *local_8;
  
  uVar2 = *param_1;
  local_8 = this;
  if (*(uint *)(*(int *)((int)this + 0xc) + 8) <= uVar2) {
    if (0xfffffff9 < uVar2) goto LAB_00401c12;
    uVar3 = 0xffffffff;
    pcVar6 = "CD3duGlobals::CheckAndMapD3duHandle - D3DX handle is out of range.";
    do {
      pcVar7 = pcVar6;
      if (uVar3 == 0) break;
      uVar3 = uVar3 - 1;
      pcVar7 = pcVar6 + 1;
      cVar1 = *pcVar6;
      pcVar6 = pcVar7;
    } while (cVar1 != '\0');
    uVar3 = ~uVar3;
    local_10 = 0xc8770bba;
    pcVar6 = pcVar7 + -uVar3;
    pcVar7 = local_90;
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar7 = pcVar7 + 4;
    }
    for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
      *pcVar7 = *pcVar6;
      pcVar6 = pcVar6 + 1;
      pcVar7 = pcVar7 + 1;
    }
    local_c = 0x23;
    pcVar6 = local_90;
    pcVar7 = local_90;
    for (iVar5 = 0x22; iVar5 != 0; iVar5 = iVar5 + -1) {
      *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar7 = pcVar7 + 4;
    }
    __CxxThrowException_8(local_90,&DAT_00414ac0);
  }
  if (uVar2 < 0xfffffffa) {
    return;
  }
LAB_00401c12:
  FUN_00401c25(local_8,uVar2,(int *)param_1);
  return;
}


// ==== FUN_00401c25 @ 00401c25 ====

void __thiscall FUN_00401c25(void *this,int param_1,int *param_2)

{
  char cVar1;
  int iVar2;
  bool bVar3;
  int *piVar4;
  uint uVar5;
  uint uVar6;
  int iVar7;
  char *pcVar8;
  char *pcVar9;
  char local_c8 [128];
  undefined4 local_48;
  undefined4 local_44;
  int local_40;
  int local_38;
  int local_34;
  int local_30;
  int local_2c;
  int local_28;
  int local_24;
  int local_20;
  int local_1c;
  int local_18;
  int local_14;
  int local_10;
  int local_c;
  int local_8;
  
  piVar4 = *(int **)(*(int *)((int)this + 0xc) + 0xc);
  bVar3 = false;
  local_1c = 0;
  local_18 = 0;
  local_14 = 0;
  local_10 = 0;
  local_c = 0;
  local_8 = 0;
  local_28 = 0;
  local_24 = 0;
  local_20 = 0;
  local_34 = 0;
  local_30 = 0;
  local_2c = 0;
  local_40 = 0;
  local_38 = 0;
  if (piVar4 != (int *)0x0) {
    do {
      iVar7 = piVar4[0x102];
      iVar2 = piVar4[0x150];
      if ((iVar7 == -4) && ((local_24 == 0 || (local_28 == 0)))) {
        if (iVar2 != 0) {
          if (param_1 == -4) {
LAB_00401ed7:
            *param_2 = piVar4[0x101];
            return;
          }
          local_28 = 1;
        }
        local_24 = 1;
        local_20 = piVar4[0x101];
      }
      else if ((iVar7 == -2) && ((local_18 == 0 || (local_1c == 0)))) {
        if (iVar2 != 0) {
          if (param_1 == -2) goto LAB_00401ed7;
          local_1c = 1;
        }
        local_18 = 1;
        local_14 = piVar4[0x101];
      }
      else if ((iVar7 == -3) && ((local_c == 0 || (local_10 == 0)))) {
        if (iVar2 != 0) {
          if (param_1 == -3) goto LAB_00401ed7;
          local_10 = 1;
        }
        local_c = 1;
        local_8 = piVar4[0x101];
      }
      else if ((iVar7 == -5) && ((local_30 == 0 || (local_34 == 0)))) {
        if (iVar2 != 0) {
          if (param_1 == -5) goto LAB_00401ed7;
          local_34 = 1;
        }
        local_30 = 1;
        local_2c = piVar4[0x101];
      }
      else if ((iVar7 == -6) && ((!bVar3 || (local_40 == 0)))) {
        if (iVar2 != 0) {
          if (param_1 == -6) goto LAB_00401ed7;
          local_40 = 1;
        }
        local_38 = piVar4[0x101];
        bVar3 = true;
      }
      piVar4 = (int *)*piVar4;
    } while (piVar4 != (int *)0x0);
  }
  if (param_1 == -6) {
    iVar7 = local_38;
    if (!bVar3) goto LAB_00401dde;
  }
  else {
    iVar7 = local_2c;
    iVar2 = local_30;
    if (((((param_1 != -5) && (iVar7 = local_20, iVar2 = local_24, param_1 != -4)) &&
         (iVar7 = local_8, iVar2 = local_c, param_1 != -3)) &&
        (iVar7 = local_14, iVar2 = local_18, param_1 != -2)) || (iVar2 == 0)) {
LAB_00401dde:
      uVar5 = 0xffffffff;
      if (param_1 != -1) {
        *param_2 = 0;
        pcVar8 = 
        "CD3duGlobals::FindBestMatchForHWLevel - There is no D3DX handle matching the requested level of hardware acceleration."
        ;
        do {
          pcVar9 = pcVar8;
          if (uVar5 == 0) break;
          uVar5 = uVar5 - 1;
          pcVar9 = pcVar8 + 1;
          cVar1 = *pcVar8;
          pcVar8 = pcVar9;
        } while (cVar1 != '\0');
        uVar5 = ~uVar5;
        local_48 = 0xc8770bba;
        pcVar8 = pcVar9 + -uVar5;
        pcVar9 = local_c8;
        for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
          *(undefined4 *)pcVar9 = *(undefined4 *)pcVar8;
          pcVar8 = pcVar8 + 4;
          pcVar9 = pcVar9 + 4;
        }
        for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
          *pcVar9 = *pcVar8;
          pcVar8 = pcVar8 + 1;
          pcVar9 = pcVar9 + 1;
        }
        local_44 = 0xe1;
        pcVar8 = local_c8;
        pcVar9 = local_c8;
        for (iVar7 = 0x22; iVar7 != 0; iVar7 = iVar7 + -1) {
          *(undefined4 *)pcVar9 = *(undefined4 *)pcVar8;
          pcVar8 = pcVar8 + 4;
          pcVar9 = pcVar9 + 4;
        }
        __CxxThrowException_8(local_c8,&DAT_00414ac0);
      }
      iVar7 = local_38;
      if (((local_40 != 0) || (iVar7 = local_2c, local_34 != 0)) ||
         ((iVar7 = local_20, local_28 != 0 ||
          ((iVar7 = local_8, local_10 != 0 || (iVar7 = local_14, local_1c != 0)))))) {
        *param_2 = iVar7;
        return;
      }
      *param_2 = 0;
      uVar5 = 0xffffffff;
      pcVar8 = 
      "CD3duGlobals::FindBestMatchForHWLevel - D3DX_DEFAULT was passed, but no D3DX handles are available."
      ;
      do {
        pcVar9 = pcVar8;
        if (uVar5 == 0) break;
        uVar5 = uVar5 - 1;
        pcVar9 = pcVar8 + 1;
        cVar1 = *pcVar8;
        pcVar8 = pcVar9;
      } while (cVar1 != '\0');
      uVar5 = ~uVar5;
      local_48 = 0xc8770bba;
      pcVar8 = pcVar9 + -uVar5;
      pcVar9 = local_c8;
      for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
        *(undefined4 *)pcVar9 = *(undefined4 *)pcVar8;
        pcVar8 = pcVar8 + 4;
        pcVar9 = pcVar9 + 4;
      }
      for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *pcVar9 = *pcVar8;
        pcVar8 = pcVar8 + 1;
        pcVar9 = pcVar9 + 1;
      }
      local_44 = 0x105;
      pcVar8 = local_c8;
      pcVar9 = local_c8;
      for (iVar7 = 0x22; iVar7 != 0; iVar7 = iVar7 + -1) {
        *(undefined4 *)pcVar9 = *(undefined4 *)pcVar8;
        pcVar8 = pcVar8 + 4;
        pcVar9 = pcVar9 + 4;
      }
      __CxxThrowException_8(local_c8,&DAT_00414ac0);
      return;
    }
  }
  *param_2 = iVar7;
  return;
}


// ==== FUN_00401ee4 @ 00401ee4 ====

void __cdecl FUN_00401ee4(LPVOID param_1)

{
  if (param_1 != (LPVOID)0x0) {
    FUN_0040bc73(param_1);
  }
  return;
}


// ==== FUN_00401ef6 @ 00401ef6 ====

undefined4 * FUN_00401ef6(void)

{
  undefined4 *puVar1;
  void *this;
  int unaff_EBP;
  
  FUN_0040bc54();
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined1 **)(unaff_EBP + -0x10) = &stack0xffffff68;
  FUN_00401b94(this,(uint *)(unaff_EBP + 8));
  for (puVar1 = *(undefined4 **)(*(int *)((int)this + 0xc) + 0xc); puVar1 != (undefined4 *)0x0;
      puVar1 = (undefined4 *)*puVar1) {
    if (puVar1[0x101] == *(int *)(unaff_EBP + 8)) goto LAB_00401f48;
  }
  puVar1 = (undefined4 *)0x0;
LAB_00401f48:
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return puVar1;
}


// ==== Catch@00401f35 @ 00401f35 ====

undefined4 Catch_00401f35(void)

{
  FUN_004018be();
  return 0x401f46;
}


// ==== FUN_00401f59 @ 00401f59 ====

uint FUN_00401f59(undefined4 *param_1,int *param_2,int *param_3,int *param_4)

{
  byte bVar1;
  int *piVar2;
  int *piVar3;
  int iVar4;
  char *pcVar5;
  undefined4 *puVar6;
  uint *puVar7;
  char *pcVar8;
  undefined4 *puVar9;
  bool bVar10;
  undefined4 local_48c [256];
  uint local_8c [18];
  undefined4 local_44;
  byte local_40;
  undefined4 local_24;
  int *local_10;
  int *local_c;
  uint local_8;
  
  piVar3 = param_4;
  piVar2 = param_2;
  bVar1 = 0;
  if (param_2 == (int *)0x0) {
    if (((*(byte *)((int)param_1 + 5) & 0x24) != 0) && (param_1[3] != 0)) {
      bVar1 = 1;
    }
  }
  else if ((0xff < (int)param_2) && ((int)param_2 < 0x106)) {
    bVar1 = 1;
  }
  local_8 = (uint)bVar1;
  bVar10 = false;
  if (param_2 == (int *)0x0) {
    if (((*(byte *)((int)param_1 + 5) & 0x40) != 0) && (param_1[4] != 0)) goto LAB_00401fb8;
  }
  else if ((0x101 < (int)param_2) && ((int)param_2 < 0x106)) {
LAB_00401fb8:
    bVar10 = true;
  }
  if (bVar10) {
    local_8 = local_8 | 2;
  }
  puVar7 = local_8c;
  for (iVar4 = 0x1f; iVar4 != 0; iVar4 = iVar4 + -1) {
    *puVar7 = 0;
    puVar7 = puVar7 + 1;
  }
  local_8c[0] = 0x7c;
  param_2 = (int *)0x0;
  local_10 = (int *)0x0;
  local_c = (int *)0x0;
  if (0 < (int)piVar2) {
    if ((int)piVar2 < 6) {
LAB_00402033:
      iVar4 = 0x10;
      bVar10 = true;
      local_8c[1] = 0x1007;
      pcVar5 = &stack0x00000014;
      pcVar8 = &DAT_00414390;
      do {
        if (iVar4 == 0) break;
        iVar4 = iVar4 + -1;
        bVar10 = *pcVar5 == *pcVar8;
        pcVar5 = pcVar5 + 1;
        pcVar8 = pcVar8 + 1;
      } while (bVar10);
      if (bVar10) {
LAB_00402066:
        local_24 = 0x7000;
      }
      else {
        iVar4 = 0x10;
        bVar10 = true;
        local_24 = 0x3800;
        pcVar5 = &stack0x00000014;
        pcVar8 = &DAT_00414360;
        do {
          if (iVar4 == 0) break;
          iVar4 = iVar4 + -1;
          bVar10 = *pcVar5 == *pcVar8;
          pcVar5 = pcVar5 + 1;
          pcVar8 = pcVar8 + 1;
        } while (bVar10);
        if (bVar10) goto LAB_00402066;
      }
      local_8c[2] = 0x40;
      local_8c[3] = 0x40;
      puVar6 = param_1;
      puVar9 = &local_44;
      for (iVar4 = 8; iVar4 != 0; iVar4 = iVar4 + -1) {
        *puVar9 = *puVar6;
        puVar6 = puVar6 + 1;
        puVar9 = puVar9 + 1;
      }
      iVar4 = (**(code **)(*param_4 + 0x18))(param_4,local_8c,&param_2,0);
      if ((-1 < iVar4) && (iVar4 = (**(code **)(*param_2 + 0x58))(param_2,local_8c), -1 < iVar4)) {
        if (((local_8c[1] & 0x1000) != 0) && ((local_40 & 0x20) != 0)) {
          puVar6 = local_48c;
          for (iVar4 = 0x100; iVar4 != 0; iVar4 = iVar4 + -1) {
            *puVar6 = 0;
            puVar6 = puVar6 + 1;
          }
          iVar4 = (**(code **)(*piVar3 + 0x14))(piVar3,4,local_48c,&local_c,0);
          if ((iVar4 < 0) || (iVar4 = (**(code **)(*param_2 + 0x7c))(param_2,local_c), iVar4 < 0))
          goto LAB_00402115;
        }
        iVar4 = (**(code **)(*param_3 + 0x10))(param_3,&stack0x00000014,param_2,&local_10);
        if (-1 < iVar4) {
          local_8 = local_8 | 0x20;
        }
      }
    }
    else if (piVar2 == (int *)0x7) {
LAB_00402009:
      iVar4 = 0x10;
      bVar10 = true;
      pcVar5 = &stack0x00000014;
      pcVar8 = &DAT_00414370;
      do {
        if (iVar4 == 0) break;
        iVar4 = iVar4 + -1;
        bVar10 = *pcVar5 == *pcVar8;
        pcVar5 = pcVar5 + 1;
        pcVar8 = pcVar8 + 1;
      } while (bVar10);
      if (!bVar10) {
        iVar4 = 0x10;
        bVar10 = true;
        pcVar5 = &stack0x00000014;
        pcVar8 = &DAT_00414380;
        do {
          if (iVar4 == 0) break;
          iVar4 = iVar4 + -1;
          bVar10 = *pcVar5 == *pcVar8;
          pcVar5 = pcVar5 + 1;
          pcVar8 = pcVar8 + 1;
        } while (bVar10);
        if (!bVar10) goto LAB_00402033;
      }
    }
    else if (7 < (int)piVar2) {
      if ((int)piVar2 < 0xb) goto LAB_00402033;
      if (piVar2 == (int *)0x15) goto LAB_00402009;
    }
  }
LAB_00402115:
  if (local_10 != (int *)0x0) {
    (**(code **)(*local_10 + 8))(local_10);
    local_10 = (int *)0x0;
  }
  if (param_2 != (int *)0x0) {
    (**(code **)(*param_2 + 8))(param_2);
    param_2 = (int *)0x0;
  }
  if (local_c != (int *)0x0) {
    (**(code **)(*local_c + 8))(local_c);
  }
  bVar10 = false;
  if (piVar2 == (int *)0x0) {
    if ((*(byte *)((int)param_1 + 5) & 100) == 0) goto LAB_0040216d;
  }
  else if ((0 < (int)piVar2) &&
          (((int)piVar2 < 3 ||
           ((3 < (int)piVar2 &&
            (((int)piVar2 < 0xb || ((0x11 < (int)piVar2 && ((int)piVar2 < 0x16)))))))))) {
LAB_0040216d:
    bVar10 = true;
  }
  if (bVar10) {
    local_8 = local_8 | 4;
  }
  bVar10 = false;
  if (piVar2 == (int *)0x0) {
    if ((*(byte *)((int)param_1 + 6) & 0xc) != 0) goto LAB_00402190;
  }
  else if ((0xc < (int)piVar2) && ((int)piVar2 < 0x10)) {
LAB_00402190:
    bVar10 = true;
  }
  if (bVar10) {
    local_8 = local_8 | 8;
  }
  bVar10 = false;
  if (piVar2 == (int *)0x0) {
    if ((*(byte *)((int)param_1 + 6) & 6) == 0) goto LAB_004021bb;
  }
  else if ((piVar2 != (int *)0xb) && (((int)piVar2 < 0xe || (0xf < (int)piVar2))))
  goto LAB_004021bb;
  bVar10 = true;
LAB_004021bb:
  if (bVar10) {
    local_8 = local_8 | 0x10;
  }
  return local_8;
}


// ==== FUN_004021eb @ 004021eb ====

char * FUN_004021eb(char *param_1)

{
  char cVar1;
  char *pcVar2;
  uint uVar3;
  uint uVar4;
  char *pcVar5;
  char *pcVar6;
  
  uVar3 = 0xffffffff;
  pcVar2 = param_1;
  do {
    if (uVar3 == 0) break;
    uVar3 = uVar3 - 1;
    cVar1 = *pcVar2;
    pcVar2 = pcVar2 + 1;
  } while (cVar1 != '\0');
  pcVar2 = operator_new(~uVar3);
  if (pcVar2 != (char *)0x0) {
    uVar3 = 0xffffffff;
    do {
      pcVar5 = param_1;
      if (uVar3 == 0) break;
      uVar3 = uVar3 - 1;
      pcVar5 = param_1 + 1;
      cVar1 = *param_1;
      param_1 = pcVar5;
    } while (cVar1 != '\0');
    uVar3 = ~uVar3;
    pcVar5 = pcVar5 + -uVar3;
    pcVar6 = pcVar2;
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
      pcVar5 = pcVar5 + 4;
      pcVar6 = pcVar6 + 4;
    }
    for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
      *pcVar6 = *pcVar5;
      pcVar5 = pcVar5 + 1;
      pcVar6 = pcVar6 + 1;
    }
  }
  return pcVar2;
}


// ==== FUN_0040222f @ 0040222f ====

void __fastcall FUN_0040222f(int param_1)

{
  LPVOID pvVar1;
  
  pvVar1 = *(LPVOID *)(param_1 + 4);
  if (pvVar1 == (LPVOID)0x0) {
    pvVar1 = (LPVOID)0x0;
  }
  else {
    FUN_00403078();
  }
  FUN_0040bc73(pvVar1);
  return;
}


// ==== FUN_0040224b @ 0040224b ====

void __thiscall FUN_0040224b(void *this,int param_1)

{
  undefined4 *puVar1;
  
  puVar1 = *(undefined4 **)((int)this + 0xc);
  while( true ) {
    if (puVar1 == (undefined4 *)0x0) {
      return;
    }
    if (puVar1[1] == param_1) break;
    puVar1 = (undefined4 *)*puVar1;
  }
  (**(code **)(*(int *)this + 8))(puVar1);
  if (puVar1 == (undefined4 *)0x0) {
    return;
  }
  FUN_0040222f((int)puVar1);
  FUN_0040bc73(puVar1);
  return;
}


// ==== FUN_0040227c @ 0040227c ====

undefined4 __thiscall FUN_0040227c(void *this,int param_1)

{
  int iVar1;
  undefined4 *puVar2;
  
  iVar1 = FUN_004022c6(this,param_1);
  if (iVar1 == 0) {
    puVar2 = operator_new(8);
    if (puVar2 == (undefined4 *)0x0) {
      puVar2 = (undefined4 *)0x0;
    }
    else {
      *puVar2 = 0;
      puVar2[1] = 0;
    }
    if (puVar2 == (undefined4 *)0x0) {
      *(undefined4 *)((int)this + 4) = 0;
      return 0;
    }
    puVar2[1] = param_1;
    (**(code **)(*(int *)this + 0x10))(puVar2);
  }
  *(undefined4 *)((int)this + 4) = 1;
  return 1;
}


// ==== FUN_004022c6 @ 004022c6 ====

undefined4 __thiscall FUN_004022c6(void *this,int param_1)

{
  undefined4 *puVar1;
  
  puVar1 = *(undefined4 **)((int)this + 0xc);
  while( true ) {
    if (puVar1 == (undefined4 *)0x0) {
      return 0;
    }
    if (puVar1[1] == param_1) break;
    puVar1 = (undefined4 *)*puVar1;
  }
  return 1;
}


// ==== FUN_004022f9 @ 004022f9 ====

void FUN_004022f9(void)

{
  char cVar1;
  int *piVar2;
  int iVar3;
  undefined4 *puVar4;
  int *this;
  uint uVar5;
  uint uVar6;
  int unaff_EBP;
  char *pcVar7;
  int *piVar8;
  char *pcVar9;
  undefined4 *puVar10;
  
  FUN_0040bc54();
  piVar2 = *(int **)(unaff_EBP + 8);
  *(int **)(unaff_EBP + -0x10) = this;
  iVar3 = FUN_004023ff(this,(undefined4 *)(unaff_EBP + 8),piVar2);
  piVar8 = this;
  if (iVar3 == 0) {
    puVar4 = operator_new(100);
    *(undefined4 **)(unaff_EBP + -0x14) = puVar4;
    *(undefined4 *)(unaff_EBP + -4) = 0;
    if (puVar4 == (undefined4 *)0x0) {
      iVar3 = 0;
    }
    else {
      iVar3 = FUN_0040255c(puVar4);
    }
    uVar5 = 0xffffffff;
    *(int *)(unaff_EBP + 8) = iVar3;
    *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
    if (iVar3 == 0) {
      pcVar7 = "CVideoModeList::AddVideoMode - No memory";
      do {
        pcVar9 = pcVar7;
        if (uVar5 == 0) break;
        uVar5 = uVar5 - 1;
        pcVar9 = pcVar7 + 1;
        cVar1 = *pcVar7;
        pcVar7 = pcVar9;
      } while (cVar1 != '\0');
      uVar5 = ~uVar5;
      *(undefined4 *)(unaff_EBP + -0x1c) = 0xc8770bb8;
      pcVar7 = pcVar9 + -uVar5;
      pcVar9 = (char *)(unaff_EBP + -0x9c);
      for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
        *(undefined4 *)pcVar9 = *(undefined4 *)pcVar7;
        pcVar7 = pcVar7 + 4;
        pcVar9 = pcVar9 + 4;
      }
      for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *pcVar9 = *pcVar7;
        pcVar7 = pcVar7 + 1;
        pcVar9 = pcVar9 + 1;
      }
      *(undefined4 *)(unaff_EBP + -0x18) = 0x280;
      puVar4 = (undefined4 *)(unaff_EBP + -0x9c);
      puVar10 = (undefined4 *)(unaff_EBP + -0x9c);
      for (iVar3 = 0x22; iVar3 != 0; iVar3 = iVar3 + -1) {
        *puVar10 = *puVar4;
        puVar4 = puVar4 + 1;
        puVar10 = puVar10 + 1;
      }
      __CxxThrowException_8(unaff_EBP + -0x9c,&DAT_00414ac0);
      piVar8 = *(int **)(unaff_EBP + -0x10);
    }
    *(int *)(*(int *)(unaff_EBP + 8) + 4) = *piVar2;
    *(int *)(*(int *)(unaff_EBP + 8) + 8) = piVar2[1];
    *(int *)(*(int *)(unaff_EBP + 8) + 0xc) = piVar2[2];
    (**(code **)(*piVar8 + 0x10))(*(undefined4 *)(unaff_EBP + 8));
  }
  iVar3 = FUN_004022c6((void *)(*(int *)(unaff_EBP + 8) + 0x28),piVar2[3]);
  if (iVar3 == 0) {
    iVar3 = *(int *)(unaff_EBP + 8);
    piVar8[4] = piVar8[4] + 1;
    FUN_0040227c((void *)(iVar3 + 0x28),piVar2[3]);
  }
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_004023ff @ 004023ff ====

undefined4 __thiscall FUN_004023ff(void *this,undefined4 *param_1,int *param_2)

{
  int *piVar1;
  
  piVar1 = *(int **)((int)this + 0xc);
  if (piVar1 != (int *)0x0) {
    do {
      if (((piVar1[1] == *param_2) && (piVar1[2] == param_2[1])) && (piVar1[3] == param_2[2])) {
        if (param_1 != (undefined4 *)0x0) {
          *param_1 = piVar1;
        }
        return 1;
      }
      piVar1 = (int *)*piVar1;
    } while (piVar1 != (int *)0x0);
  }
  if (param_1 != (undefined4 *)0x0) {
    *param_1 = 0;
  }
  return 0;
}


// ==== FUN_00402448 @ 00402448 ====

undefined4 __thiscall FUN_00402448(void *this,int param_1,int param_2,int param_3,int param_4)

{
  undefined4 *puVar1;
  undefined4 uVar2;
  
  puVar1 = *(undefined4 **)((int)this + 0xc);
  while( true ) {
    if (puVar1 == (undefined4 *)0x0) {
      return 0;
    }
    if (((puVar1[1] == param_1) && (puVar1[2] == param_2)) && (puVar1[3] == param_3)) break;
    puVar1 = (undefined4 *)*puVar1;
  }
  if (param_4 != 0) {
    uVar2 = FUN_004022c6(puVar1 + 10,param_4);
    return uVar2;
  }
  return 1;
}


// ==== FUN_004024c7 @ 004024c7 ====

undefined4 __thiscall FUN_004024c7(void *this,char *param_1,int *param_2,int *param_3)

{
  undefined4 *puVar1;
  undefined4 uVar2;
  int *piVar3;
  uint uVar4;
  int iVar5;
  char *pcVar6;
  undefined4 *puVar7;
  
  puVar1 = operator_new(0x2c);
  if (puVar1 == (undefined4 *)0x0) {
    puVar1 = (undefined4 *)0x0;
  }
  else {
    *puVar1 = 0;
    puVar7 = puVar1 + 2;
    for (iVar5 = 8; iVar5 != 0; iVar5 = iVar5 + -1) {
      *puVar7 = 0;
      puVar7 = puVar7 + 1;
    }
    puVar1[1] = 0;
    puVar1[10] = 0;
  }
  if (puVar1 == (undefined4 *)0x0) {
    *(undefined4 *)((int)this + 4) = 0;
    (*(code *)**(undefined4 **)this)();
    uVar2 = 0;
  }
  else {
    pcVar6 = param_1;
    puVar7 = puVar1 + 2;
    for (iVar5 = 8; iVar5 != 0; iVar5 = iVar5 + -1) {
      *puVar7 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      puVar7 = puVar7 + 1;
    }
    piVar3 = (int *)FUN_0040a49b(param_1);
    puVar1[1] = piVar3;
    uVar4 = FUN_00401f59((undefined4 *)param_1,piVar3,param_2,param_3);
    puVar1[10] = uVar4;
    (**(code **)(*(int *)this + 4))(puVar1);
    uVar2 = 1;
    *(undefined4 *)((int)this + 4) = 1;
  }
  return uVar2;
}


// ==== FUN_0040255c @ 0040255c ====

void __fastcall FUN_0040255c(undefined4 *param_1)

{
  *param_1 = 0;
  param_1[0xb] = 0;
  param_1[0xc] = 0;
  param_1[0xd] = 0;
  param_1[10] = &PTR_FUN_004132b0;
  param_1[0x11] = 0;
  param_1[0x12] = 0;
  param_1[0x13] = 0;
  param_1[0x10] = &PTR_FUN_004132c8;
  param_1[0x16] = 0;
  param_1[0x17] = 0;
  param_1[0x18] = 0;
  param_1[0x15] = &PTR_FUN_004132c8;
  param_1[3] = 0;
  param_1[2] = 0;
  param_1[1] = 0;
  param_1[4] = 0;
  param_1[5] = 0;
  param_1[6] = 0;
  param_1[7] = 0;
  param_1[8] = 0;
  param_1[9] = 0;
  param_1[0xe] = 0;
  param_1[0xf] = 0;
  param_1[0x14] = 0;
  return;
}


// ==== FUN_004025b4 @ 004025b4 ====

undefined4 * __fastcall FUN_004025b4(undefined4 *param_1)

{
  int iVar1;
  undefined4 *puVar2;
  
  *param_1 = 0;
  param_1[0xfe] = 0;
  param_1[0xff] = 0;
  param_1[0x100] = 0;
  param_1[0xfd] = &PTR_FUN_004132c8;
  param_1[1] = 0;
  param_1[2] = 0;
  param_1[3] = 0;
  puVar2 = param_1 + 4;
  for (iVar1 = 0x5f; iVar1 != 0; iVar1 = iVar1 + -1) {
    *puVar2 = 0;
    puVar2 = puVar2 + 1;
  }
  puVar2 = param_1 + 99;
  for (iVar1 = 0x5f; iVar1 != 0; iVar1 = iVar1 + -1) {
    *puVar2 = 0;
    puVar2 = puVar2 + 1;
  }
  puVar2 = param_1 + 0xc2;
  for (iVar1 = 0x3b; iVar1 != 0; iVar1 = iVar1 + -1) {
    *puVar2 = 0;
    puVar2 = puVar2 + 1;
  }
  puVar2 = param_1 + 0x101;
  for (iVar1 = 0x50; iVar1 != 0; iVar1 = iVar1 + -1) {
    *puVar2 = 0;
    puVar2 = puVar2 + 1;
  }
  return param_1;
}


// ==== FUN_00402608 @ 00402608 ====

void FUN_00402608(void)

{
  int *piVar1;
  int extraout_ECX;
  int unaff_EBP;
  
  FUN_0040bc54();
  *(int *)(unaff_EBP + -0x10) = extraout_ECX;
  piVar1 = *(int **)(extraout_ECX + 8);
  *(undefined4 *)(unaff_EBP + -4) = 0;
  if (piVar1 != (int *)0x0) {
    (**(code **)(*piVar1 + 8))(piVar1);
  }
  piVar1 = *(int **)(extraout_ECX + 0xc);
  if (piVar1 != (int *)0x0) {
    (**(code **)(*piVar1 + 8))(piVar1);
  }
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  *(undefined4 *)(extraout_ECX + 0x3f4) = &PTR_FUN_004130c0;
  FUN_004016e5(extraout_ECX + 0x3f4);
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_00402659 @ 00402659 ====

void __thiscall FUN_00402659(void *this,undefined4 *param_1)

{
  char cVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  char *pcVar5;
  char *pcVar6;
  char local_108 [128];
  int local_88;
  undefined4 local_84;
  undefined4 local_80 [2];
  undefined4 local_78;
  undefined4 local_74;
  undefined4 local_68;
  undefined4 local_2c;
  
  local_80[0] = 0x7c;
  local_88 = (**(code **)(**(int **)((int)this + 8) + 0x30))(*(int **)((int)this + 8),local_80);
  if (local_88 < 0) {
    uVar2 = 0xffffffff;
    pcVar5 = "CDDrawDeviceNode::GetCurrentVideoMode - Could not get current video mode.";
    do {
      pcVar6 = pcVar5;
      if (uVar2 == 0) break;
      uVar2 = uVar2 - 1;
      pcVar6 = pcVar5 + 1;
      cVar1 = *pcVar5;
      pcVar5 = pcVar6;
    } while (cVar1 != '\0');
    uVar2 = ~uVar2;
    pcVar5 = pcVar6 + -uVar2;
    pcVar6 = local_108;
    for (uVar3 = uVar2 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
      *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
      pcVar5 = pcVar5 + 4;
      pcVar6 = pcVar6 + 4;
    }
    for (uVar2 = uVar2 & 3; uVar2 != 0; uVar2 = uVar2 - 1) {
      *pcVar6 = *pcVar5;
      pcVar5 = pcVar5 + 1;
      pcVar6 = pcVar6 + 1;
    }
    local_84 = 0x24;
    pcVar5 = local_108;
    pcVar6 = local_108;
    for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
      *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
      pcVar5 = pcVar5 + 4;
      pcVar6 = pcVar6 + 4;
    }
    __CxxThrowException_8(local_108,&DAT_00414ac0);
  }
  *param_1 = local_74;
  param_1[1] = local_78;
  param_1[3] = local_68;
  param_1[2] = local_2c;
  return;
}


// ==== FUN_004026f3 @ 004026f3 ====

int __fastcall FUN_004026f3(int param_1)

{
  return *(int *)(param_1 + 4) + 0x5c;
}


// ==== FUN_004026fa @ 004026fa ====

void __thiscall
FUN_004026fa(void *this,int *param_1,int *param_2,undefined4 *param_3,undefined4 *param_4,
            int *param_5)

{
  char cVar1;
  void *pvVar2;
  undefined4 *puVar3;
  uint uVar4;
  uint uVar5;
  int iVar6;
  char *pcVar7;
  char *pcVar8;
  undefined4 local_138 [34];
  int local_b0;
  int iStack_ac;
  uint local_a8;
  int iStack_a4;
  char local_a0 [128];
  undefined4 local_20;
  undefined4 local_1c;
  uint local_18;
  int local_14;
  void *local_10;
  uint local_c;
  uint local_8;
  
  local_8 = (uint)(param_2 != (int *)0x0);
  local_10 = this;
  local_18 = (uint)(param_3 != (undefined4 *)0x0);
  local_14 = 0;
  local_c = (uint)(param_5 != (int *)0x0);
  if (param_1 == (int *)0x0) {
    FUN_00402659(this,&local_b0);
  }
  else {
    local_b0 = *param_1;
    iStack_ac = param_1[1];
    local_a8 = param_1[2];
    iStack_a4 = param_1[3];
  }
  if ((local_a8 < 0x10) && ((local_c != 0 || (local_8 != 0)))) {
    uVar4 = 0xffffffff;
    pcVar7 = "CD3duDeviceNode::RefreshCaps - D3DX only supports 16 bit or higher color depths.";
    do {
      pcVar8 = pcVar7;
      if (uVar4 == 0) break;
      uVar4 = uVar4 - 1;
      pcVar8 = pcVar7 + 1;
      cVar1 = *pcVar7;
      pcVar7 = pcVar8;
    } while (cVar1 != '\0');
    uVar4 = ~uVar4;
    local_20 = 0xc8770bd9;
    pcVar7 = pcVar8 + -uVar4;
    pcVar8 = local_a0;
    for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar8 = pcVar8 + 4;
    }
    for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
      *pcVar8 = *pcVar7;
      pcVar7 = pcVar7 + 1;
      pcVar8 = pcVar8 + 1;
    }
    local_1c = 0x7a;
    pcVar7 = local_a0;
    pcVar8 = local_a0;
    for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar8 = pcVar8 + 4;
    }
    __CxxThrowException_8(local_a0,&DAT_00414ac0);
  }
  if (param_4 != (undefined4 *)0x0) {
    *param_4 = *(undefined4 *)(DAT_00417e4c + 4);
  }
  if (local_8 != 0) {
    iVar6 = *(int *)((int)local_10 + 0x408);
    if (iVar6 == -4) {
      iVar6 = *(int *)(*(int *)(DAT_00417e4c + 4) + 0x188);
    }
    else if (iVar6 == -3) {
      iVar6 = *(int *)(*(int *)(DAT_00417e4c + 4) + 0x18c);
    }
    else {
      if (iVar6 != -2) {
        local_14 = 1;
        goto LAB_0040282c;
      }
      iVar6 = *(int *)(*(int *)(DAT_00417e4c + 4) + 400);
    }
    local_8 = 0;
    *param_2 = iVar6 + 8;
  }
LAB_0040282c:
  if (local_c != 0) {
    iVar6 = *(int *)((int)local_10 + 0x408);
    if (iVar6 == -4) {
      if (*(int *)(*(int *)((int)*(void **)(DAT_00417e4c + 4) + 0x188) + 4) == 0) {
        FUN_004054e8(*(void **)(DAT_00417e4c + 4),-4);
      }
      iVar6 = *(int *)(*(int *)(DAT_00417e4c + 4) + 0x188);
    }
    else if (iVar6 == -3) {
      if (*(int *)(*(int *)((int)*(void **)(DAT_00417e4c + 4) + 0x18c) + 4) == 0) {
        FUN_004054e8(*(void **)(DAT_00417e4c + 4),-3);
      }
      iVar6 = *(int *)(*(int *)(DAT_00417e4c + 4) + 0x18c);
    }
    else {
      if (iVar6 != -2) {
        local_14 = 1;
        goto LAB_004028e4;
      }
      if (*(int *)(*(int *)((int)*(void **)(DAT_00417e4c + 4) + 400) + 4) == 0) {
        FUN_004054e8(*(void **)(DAT_00417e4c + 4),-2);
      }
      iVar6 = *(int *)(*(int *)(DAT_00417e4c + 4) + 400);
    }
    local_c = 0;
    *param_5 = iVar6 + 0xf4;
  }
LAB_004028e4:
  if ((local_18 != 0) && (local_14 == 0)) {
    local_14 = 1;
  }
  if (local_14 == 0) goto LAB_00402b7f;
  param_4 = (undefined4 *)0x0;
  iVar6 = FUN_004023ff((void *)(*(int *)((int)local_10 + 4) + 0x5c),&param_4,&local_b0);
  if (iVar6 == 0) {
    uVar4 = 0xffffffff;
    pcVar7 = "CD3duDeviceNode::GetCapsAtVideoMode - Couldn\'t obtain info for this display mode.";
    do {
      pcVar8 = pcVar7;
      if (uVar4 == 0) break;
      uVar4 = uVar4 - 1;
      pcVar8 = pcVar7 + 1;
      cVar1 = *pcVar7;
      pcVar7 = pcVar8;
    } while (cVar1 != '\0');
    uVar4 = ~uVar4;
    local_20 = 0xc8770bcb;
    pcVar7 = pcVar8 + -uVar4;
    pcVar8 = local_a0;
    for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar8 = pcVar8 + 4;
    }
    for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
      *pcVar8 = *pcVar7;
      pcVar7 = pcVar7 + 1;
      pcVar8 = pcVar8 + 1;
    }
    local_1c = 0xdf;
    pcVar7 = local_a0;
    pcVar8 = local_a0;
    for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar8 = pcVar8 + 4;
    }
    __CxxThrowException_8(local_a0,&DAT_00414ac0);
  }
  pvVar2 = local_10;
  FUN_0040645f(*(void **)((int)local_10 + 4),param_1);
  if (local_18 != 0) {
    local_18 = 0;
    *param_3 = param_4[0xe];
  }
  if (local_8 != 0) {
    if (*(int *)((int)pvVar2 + 0x408) == -6) {
      if ((param_4[8] == 0) || (param_4[9] == 0)) {
        uVar4 = 0xffffffff;
        pcVar7 = "CD3duDeviceNodet::GetCapsAtVideoMode - Could not obtain caps at a display mode.";
        do {
          pcVar8 = pcVar7;
          if (uVar4 == 0) break;
          uVar4 = uVar4 - 1;
          pcVar8 = pcVar7 + 1;
          cVar1 = *pcVar7;
          pcVar7 = pcVar8;
        } while (cVar1 != '\0');
        uVar4 = ~uVar4;
        local_20 = 0xc8770bcb;
        pcVar7 = pcVar8 + -uVar4;
        pcVar8 = local_a0;
        for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
          *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
          pcVar7 = pcVar7 + 4;
          pcVar8 = pcVar8 + 4;
        }
        for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
          *pcVar8 = *pcVar7;
          pcVar7 = pcVar7 + 1;
          pcVar8 = pcVar8 + 1;
        }
        local_1c = 0x105;
        pcVar7 = local_a0;
        puVar3 = local_138;
        for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
          *puVar3 = *(undefined4 *)pcVar7;
          pcVar7 = pcVar7 + 4;
          puVar3 = puVar3 + 1;
        }
        __CxxThrowException_8(local_138,&DAT_00414ac0);
      }
      iVar6 = param_4[0x14];
    }
    else {
      if (*(int *)((int)pvVar2 + 0x408) != -5) goto LAB_00402a89;
      if ((param_4[6] == 0) || (param_4[7] == 0)) {
        uVar4 = 0xffffffff;
        pcVar7 = "CD3duDeviceNode::GetCapsAtVideoMode - Could not obtain caps at a display mode.";
        do {
          pcVar8 = pcVar7;
          if (uVar4 == 0) break;
          uVar4 = uVar4 - 1;
          pcVar8 = pcVar7 + 1;
          cVar1 = *pcVar7;
          pcVar7 = pcVar8;
        } while (cVar1 != '\0');
        uVar4 = ~uVar4;
        local_20 = 0xc8770bcb;
        pcVar7 = pcVar8 + -uVar4;
        pcVar8 = local_a0;
        for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
          *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
          pcVar7 = pcVar7 + 4;
          pcVar8 = pcVar8 + 4;
        }
        for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
          *pcVar8 = *pcVar7;
          pcVar7 = pcVar7 + 1;
          pcVar8 = pcVar8 + 1;
        }
        local_1c = 0xfa;
        pcVar7 = local_a0;
        pcVar8 = local_a0;
        for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
          *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
          pcVar7 = pcVar7 + 4;
          pcVar8 = pcVar8 + 4;
        }
        __CxxThrowException_8(local_a0,&DAT_00414ac0);
      }
      iVar6 = param_4[0xf];
    }
    local_8 = 0;
    *param_2 = iVar6;
  }
LAB_00402a89:
  if (local_c != 0) {
    if (*(int *)((int)local_10 + 0x408) == -6) {
      if ((param_4[8] == 0) || (param_4[9] == 0)) {
        uVar4 = 0xffffffff;
        pcVar7 = "CD3duDeviceNode::GetCapsAtVideoMode - Could not obtain caps at a display mode.";
        do {
          pcVar8 = pcVar7;
          if (uVar4 == 0) break;
          uVar4 = uVar4 - 1;
          pcVar8 = pcVar7 + 1;
          cVar1 = *pcVar7;
          pcVar7 = pcVar8;
        } while (cVar1 != '\0');
        uVar4 = ~uVar4;
        local_20 = 0xc8770bcb;
        pcVar7 = pcVar8 + -uVar4;
        pcVar8 = local_a0;
        for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
          *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
          pcVar7 = pcVar7 + 4;
          pcVar8 = pcVar8 + 4;
        }
        for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
          *pcVar8 = *pcVar7;
          pcVar7 = pcVar7 + 1;
          pcVar8 = pcVar8 + 1;
        }
        local_1c = 0x125;
        pcVar7 = local_a0;
        pcVar8 = local_a0;
        for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
          *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
          pcVar7 = pcVar7 + 4;
          pcVar8 = pcVar8 + 4;
        }
        __CxxThrowException_8(local_a0,&DAT_00414ac0);
      }
      puVar3 = param_4 + 0x15;
    }
    else {
      if (*(int *)((int)local_10 + 0x408) != -5) goto LAB_00402b7f;
      if ((param_4[6] == 0) || (param_4[7] == 0)) {
        uVar4 = 0xffffffff;
        pcVar7 = "CD3duDeviceNode::GetCapsAtVideoMode - Could not obtain caps at a display mode.";
        do {
          pcVar8 = pcVar7;
          if (uVar4 == 0) break;
          uVar4 = uVar4 - 1;
          pcVar8 = pcVar7 + 1;
          cVar1 = *pcVar7;
          pcVar7 = pcVar8;
        } while (cVar1 != '\0');
        uVar4 = ~uVar4;
        local_20 = 0xc8770bcb;
        pcVar7 = pcVar8 + -uVar4;
        pcVar8 = local_a0;
        for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
          *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
          pcVar7 = pcVar7 + 4;
          pcVar8 = pcVar8 + 4;
        }
        for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
          *pcVar8 = *pcVar7;
          pcVar7 = pcVar7 + 1;
          pcVar8 = pcVar8 + 1;
        }
        local_1c = 0x11a;
        pcVar7 = local_a0;
        puVar3 = local_138;
        for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
          *puVar3 = *(undefined4 *)pcVar7;
          pcVar7 = pcVar7 + 4;
          puVar3 = puVar3 + 1;
        }
        __CxxThrowException_8(local_138,&DAT_00414ac0);
      }
      puVar3 = param_4 + 0x10;
    }
    local_c = 0;
    *param_5 = (int)puVar3;
  }
LAB_00402b7f:
  if (((local_18 != 0) || (local_8 != 0)) || (local_c != 0)) {
    uVar4 = 0xffffffff;
    pcVar7 = "CD3duDeviceNode::GetCapsAtVideoMode - Could not obtain caps at a display mode.";
    do {
      pcVar8 = pcVar7;
      if (uVar4 == 0) break;
      uVar4 = uVar4 - 1;
      pcVar8 = pcVar7 + 1;
      cVar1 = *pcVar7;
      pcVar7 = pcVar8;
    } while (cVar1 != '\0');
    uVar4 = ~uVar4;
    local_20 = 0xc8770bcb;
    pcVar7 = pcVar8 + -uVar4;
    pcVar8 = local_a0;
    for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar8 = pcVar8 + 4;
    }
    for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
      *pcVar8 = *pcVar7;
      pcVar7 = pcVar7 + 1;
      pcVar8 = pcVar8 + 1;
    }
    local_1c = 0x133;
    pcVar7 = local_a0;
    puVar3 = local_138;
    for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
      *puVar3 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      puVar3 = puVar3 + 1;
    }
    __CxxThrowException_8(local_138,&DAT_00414ac0);
  }
  return;
}


// ==== FUN_00402be9 @ 00402be9 ====

void __fastcall FUN_00402be9(void *param_1)

{
  char cVar1;
  int iVar2;
  uint uVar3;
  uint uVar4;
  undefined4 *puVar5;
  char *pcVar6;
  undefined4 *puVar7;
  char *pcVar8;
  undefined4 *puVar9;
  undefined4 local_12c [34];
  char local_a4 [128];
  undefined4 local_24;
  undefined4 local_20;
  int *local_1c;
  undefined4 *local_18;
  undefined4 *local_14;
  int local_10;
  undefined4 *local_c;
  undefined4 *local_8;
  
  local_14 = (undefined4 *)0x0;
  local_18 = (undefined4 *)0x0;
  local_c = (undefined4 *)0x0;
  local_10 = 0;
  FUN_004026fa(param_1,(int *)0x0,(int *)&local_14,&local_18,&local_c,&local_10);
  puVar5 = local_14;
  puVar7 = (undefined4 *)((int)param_1 + 0x308);
  for (iVar2 = 0x3b; iVar2 != 0; iVar2 = iVar2 + -1) {
    *puVar7 = *puVar5;
    puVar5 = puVar5 + 1;
    puVar7 = puVar7 + 1;
  }
  puVar5 = local_18;
  puVar7 = (undefined4 *)((int)param_1 + 0x10);
  for (iVar2 = 0x5f; iVar2 != 0; iVar2 = iVar2 + -1) {
    *puVar7 = *puVar5;
    puVar5 = puVar5 + 1;
    puVar7 = puVar7 + 1;
  }
  puVar5 = *(undefined4 **)((int)param_1 + 0x3f4);
  puVar7 = local_c;
  puVar9 = (undefined4 *)((int)param_1 + 0x18c);
  for (iVar2 = 0x5f; iVar2 != 0; iVar2 = iVar2 + -1) {
    *puVar9 = *puVar7;
    puVar7 = puVar7 + 1;
    puVar9 = puVar9 + 1;
  }
  local_1c = (int *)((int)param_1 + 0x3f4);
  (*(code *)*puVar5)();
  puVar5 = *(undefined4 **)(local_10 + 0xc);
  do {
    if (puVar5 == (undefined4 *)0x0) {
      return;
    }
    local_8 = operator_new(0x2c);
    if (local_8 == (undefined4 *)0x0) {
      local_8 = (undefined4 *)0x0;
    }
    else {
      *local_8 = 0;
      puVar7 = local_8 + 2;
      for (iVar2 = 8; iVar2 != 0; iVar2 = iVar2 + -1) {
        *puVar7 = 0;
        puVar7 = puVar7 + 1;
      }
      local_8[1] = 0;
      local_8[10] = 0;
    }
    if (local_8 == (undefined4 *)0x0) {
      uVar3 = 0xffffffff;
      pcVar6 = "CD3duDeviceNode::RefreshCaps - Ran out of memory.";
      do {
        pcVar8 = pcVar6;
        if (uVar3 == 0) break;
        uVar3 = uVar3 - 1;
        pcVar8 = pcVar6 + 1;
        cVar1 = *pcVar6;
        pcVar6 = pcVar8;
      } while (cVar1 != '\0');
      uVar3 = ~uVar3;
      local_24 = 0xc8770bb8;
      pcVar6 = pcVar8 + -uVar3;
      pcVar8 = local_a4;
      for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
        *(undefined4 *)pcVar8 = *(undefined4 *)pcVar6;
        pcVar6 = pcVar6 + 4;
        pcVar8 = pcVar8 + 4;
      }
      for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
        *pcVar8 = *pcVar6;
        pcVar6 = pcVar6 + 1;
        pcVar8 = pcVar8 + 1;
      }
      local_20 = 0x155;
      pcVar6 = local_a4;
      puVar7 = local_12c;
      for (iVar2 = 0x22; iVar2 != 0; iVar2 = iVar2 + -1) {
        *puVar7 = *(undefined4 *)pcVar6;
        pcVar6 = pcVar6 + 4;
        puVar7 = puVar7 + 1;
      }
      __CxxThrowException_8(local_12c,&DAT_00414ac0);
    }
    puVar7 = puVar5;
    puVar9 = local_8;
    for (iVar2 = 0xb; iVar2 != 0; iVar2 = iVar2 + -1) {
      *puVar9 = *puVar7;
      puVar7 = puVar7 + 1;
      puVar9 = puVar9 + 1;
    }
    *local_8 = 0;
    (**(code **)(*local_1c + 4))(local_8);
    puVar5 = (undefined4 *)*puVar5;
  } while( true );
}


// ==== FUN_00402d15 @ 00402d15 ====

void FUN_00402d15(void)

{
  char cVar1;
  int *piVar2;
  undefined4 *puVar3;
  undefined4 extraout_ECX;
  uint uVar4;
  uint uVar5;
  int iVar6;
  int unaff_EBP;
  char *pcVar7;
  undefined4 *puVar8;
  char *pcVar9;
  undefined4 *puVar10;
  
  FUN_0040bc54();
  *(undefined4 *)(unaff_EBP + -0x10) = extraout_ECX;
  puVar3 = operator_new(0x548);
  *(undefined4 **)(unaff_EBP + -0x14) = puVar3;
  *(undefined4 *)(unaff_EBP + -4) = 0;
  if (puVar3 == (undefined4 *)0x0) {
    puVar3 = (undefined4 *)0x0;
  }
  else {
    puVar3 = FUN_004025b4(puVar3);
  }
  uVar4 = 0xffffffff;
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  if (puVar3 == (undefined4 *)0x0) {
    pcVar7 = "CD3duDeviceList::AddD3duDeviceNode - Ran out of memory.";
    do {
      pcVar9 = pcVar7;
      if (uVar4 == 0) break;
      uVar4 = uVar4 - 1;
      pcVar9 = pcVar7 + 1;
      cVar1 = *pcVar7;
      pcVar7 = pcVar9;
    } while (cVar1 != '\0');
    uVar4 = ~uVar4;
    *(undefined4 *)(unaff_EBP + -0x1c) = 0xc8770bb8;
    pcVar7 = pcVar9 + -uVar4;
    pcVar9 = (char *)(unaff_EBP + -0x9c);
    for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
      *(undefined4 *)pcVar9 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar9 = pcVar9 + 4;
    }
    for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
      *pcVar9 = *pcVar7;
      pcVar7 = pcVar7 + 1;
      pcVar9 = pcVar9 + 1;
    }
    *(undefined4 *)(unaff_EBP + -0x18) = 0x17f;
    puVar3 = (undefined4 *)(unaff_EBP + -0x9c);
    puVar8 = (undefined4 *)(unaff_EBP + -0x9c);
    for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
      *puVar8 = *puVar3;
      puVar3 = puVar3 + 1;
      puVar8 = puVar8 + 1;
    }
    __CxxThrowException_8(unaff_EBP + -0x9c,&DAT_00414ac0);
  }
  else {
    iVar6 = *(int *)(unaff_EBP + 0xc);
    puVar3[1] = iVar6;
    piVar2 = *(int **)(iVar6 + 0x20);
    puVar3[2] = piVar2;
    (**(code **)(*piVar2 + 4))(piVar2);
    piVar2 = *(int **)(iVar6 + 0x24);
    puVar3[3] = piVar2;
    (**(code **)(*piVar2 + 4))(piVar2);
    puVar8 = *(undefined4 **)(unaff_EBP + 8);
    puVar10 = puVar3 + 0x101;
    for (iVar6 = 0x50; iVar6 != 0; iVar6 = iVar6 + -1) {
      *puVar10 = *puVar8;
      puVar8 = puVar8 + 1;
      puVar10 = puVar10 + 1;
    }
    (**(code **)(**(int **)(unaff_EBP + -0x10) + 4))(puVar3);
  }
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_00402df5 @ 00402df5 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 * FUN_00402df5(void)

{
  undefined4 *extraout_ECX;
  int iVar1;
  int *piVar2;
  int unaff_EBP;
  undefined4 *puVar3;
  
  FUN_0040bc54();
  *(undefined4 **)(unaff_EBP + -0x14) = extraout_ECX;
  extraout_ECX[1] = 0;
  extraout_ECX[2] = 0;
  extraout_ECX[3] = 0;
  puVar3 = (undefined4 *)(unaff_EBP + -0x154);
  for (iVar1 = 0x50; iVar1 != 0; iVar1 = iVar1 + -1) {
    *puVar3 = 0;
    puVar3 = puVar3 + 1;
  }
  iVar1 = *(int *)(unaff_EBP + 8);
  *extraout_ECX = &PTR_FUN_004134e8;
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined4 *)(unaff_EBP + -0x10) = 0;
  piVar2 = *(int **)(iVar1 + 0xc);
  puVar3 = extraout_ECX;
  if (piVar2 != (int *)0x0) {
    do {
      puVar3 = (undefined4 *)piVar2[2];
      if (puVar3 == (undefined4 *)0x0) {
        puVar3 = &DAT_00414418;
      }
      *(undefined4 *)(unaff_EBP + -0x14c) = *puVar3;
      *(undefined4 *)(unaff_EBP + -0x148) = puVar3[1];
      *(undefined4 *)(unaff_EBP + -0x144) = puVar3[2];
      *(undefined4 *)(unaff_EBP + -0x140) = puVar3[3];
      *(int *)(unaff_EBP + -300) = piVar2[3];
      *(int *)(unaff_EBP + -0x128) = piVar2[4];
      *(int *)(unaff_EBP + -0x124) = piVar2[5];
      *(int *)(unaff_EBP + -0x120) = piVar2[6];
      *(int *)(unaff_EBP + -0x1c) = piVar2[7];
      *(int *)(unaff_EBP + -0x18) = piVar2[1];
      if (*(int *)(*(int *)(unaff_EBP + 0xc) + 400) != 0) {
        *(undefined4 *)(unaff_EBP + -0x154) = *(undefined4 *)(unaff_EBP + -0x10);
        *(undefined4 *)(unaff_EBP + -0x150) = 0xfffffffe;
        *(int *)(unaff_EBP + -0x10) = *(int *)(unaff_EBP + -0x10) + 1;
        *(undefined4 *)(unaff_EBP + -0x13c) = _DAT_00414370;
        *(undefined4 *)(unaff_EBP + -0x138) = DAT_00414374;
        *(undefined4 *)(unaff_EBP + -0x134) = DAT_00414378;
        *(undefined4 *)(unaff_EBP + -0x130) = DAT_0041437c;
        FUN_0040bdcd((undefined1 *)(unaff_EBP + -0x11c),(byte *)"%s%s%s");
        FUN_00402d15();
      }
      if (*(int *)(*(int *)(unaff_EBP + 0xc) + 0x18c) != 0) {
        *(undefined4 *)(unaff_EBP + -0x154) = *(undefined4 *)(unaff_EBP + -0x10);
        *(undefined4 *)(unaff_EBP + -0x150) = 0xfffffffd;
        *(int *)(unaff_EBP + -0x10) = *(int *)(unaff_EBP + -0x10) + 1;
        *(undefined4 *)(unaff_EBP + -0x13c) = _DAT_00414380;
        *(undefined4 *)(unaff_EBP + -0x138) = DAT_00414384;
        *(undefined4 *)(unaff_EBP + -0x134) = DAT_00414388;
        *(undefined4 *)(unaff_EBP + -0x130) = DAT_0041438c;
        FUN_0040bdcd((undefined1 *)(unaff_EBP + -0x11c),(byte *)"%s%s%s");
        FUN_00402d15();
      }
      if (*(int *)(*(int *)(unaff_EBP + 0xc) + 0x188) != 0) {
        *(undefined4 *)(unaff_EBP + -0x154) = *(undefined4 *)(unaff_EBP + -0x10);
        *(undefined4 *)(unaff_EBP + -0x150) = 0xfffffffc;
        *(int *)(unaff_EBP + -0x10) = *(int *)(unaff_EBP + -0x10) + 1;
        *(undefined4 *)(unaff_EBP + -0x13c) = _DAT_004143a0;
        *(undefined4 *)(unaff_EBP + -0x138) = DAT_004143a4;
        *(undefined4 *)(unaff_EBP + -0x134) = DAT_004143a8;
        *(undefined4 *)(unaff_EBP + -0x130) = DAT_004143ac;
        FUN_0040bdcd((undefined1 *)(unaff_EBP + -0x11c),(byte *)"%s%s%s");
        FUN_00402d15();
      }
      if (piVar2[0x15] != 0) {
        *(undefined4 *)(unaff_EBP + -0x154) = *(undefined4 *)(unaff_EBP + -0x10);
        *(undefined4 *)(unaff_EBP + -0x150) = 0xfffffffb;
        *(int *)(unaff_EBP + -0x10) = *(int *)(unaff_EBP + -0x10) + 1;
        *(undefined4 *)(unaff_EBP + -0x13c) = _DAT_00414390;
        *(undefined4 *)(unaff_EBP + -0x138) = DAT_00414394;
        *(undefined4 *)(unaff_EBP + -0x134) = DAT_00414398;
        *(undefined4 *)(unaff_EBP + -0x130) = DAT_0041439c;
        FUN_0040bdcd((undefined1 *)(unaff_EBP + -0x11c),(byte *)"%s%s%s");
        FUN_00402d15();
      }
      if (piVar2[0x16] != 0) {
        *(undefined4 *)(unaff_EBP + -0x154) = *(undefined4 *)(unaff_EBP + -0x10);
        *(undefined4 *)(unaff_EBP + -0x150) = 0xfffffffa;
        *(int *)(unaff_EBP + -0x10) = *(int *)(unaff_EBP + -0x10) + 1;
        *(undefined4 *)(unaff_EBP + -0x13c) = _DAT_00414360;
        *(undefined4 *)(unaff_EBP + -0x138) = DAT_00414364;
        *(undefined4 *)(unaff_EBP + -0x134) = DAT_00414368;
        *(undefined4 *)(unaff_EBP + -0x130) = DAT_0041436c;
        FUN_0040bdcd((undefined1 *)(unaff_EBP + -0x11c),(byte *)"%s%s%s");
        FUN_00402d15();
      }
      piVar2 = (int *)*piVar2;
    } while (piVar2 != (int *)0x0);
    puVar3 = *(undefined4 **)(unaff_EBP + -0x14);
  }
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return puVar3;
}


// ==== FUN_00403062 @ 00403062 ====

void __fastcall FUN_00403062(undefined4 *param_1)

{
  *param_1 = &PTR_FUN_00413108;
  FUN_0040187a((int)param_1);
  return;
}


// ==== FUN_0040306d @ 0040306d ====

void __fastcall FUN_0040306d(undefined4 *param_1)

{
  *param_1 = &PTR_FUN_004130c0;
  FUN_004016e5((int)param_1);
  return;
}


// ==== FUN_00403078 @ 00403078 ====

void FUN_00403078(void)

{
  int iVar1;
  int *piVar2;
  void *this;
  undefined4 *this_00;
  int unaff_EBP;
  
  FUN_0040bc54();
  *(undefined1 **)(unaff_EBP + -0x10) = &stack0xffffff68;
  iVar1 = this_00[4];
  *this_00 = &PTR_LAB_00413500;
  *(undefined4 *)(unaff_EBP + -4) = 0;
  if (iVar1 == 1) {
    piVar2 = (int *)this_00[0x1f];
    if (piVar2 != (int *)0x0) {
      (**(code **)(*piVar2 + 0x4c))(piVar2);
    }
    if ((this_00[0x1c] != 0) && (this = *(void **)(this_00[0x1c] + 4), this != (void *)0x0)) {
      FUN_00405f86(this,0,8,0,1);
    }
  }
  piVar2 = (int *)this_00[0x22];
  if (piVar2 != (int *)0x0) {
    (**(code **)(*piVar2 + 8))(piVar2);
    this_00[0x22] = 0;
  }
  piVar2 = (int *)this_00[0x21];
  if (piVar2 != (int *)0x0) {
    (**(code **)(*piVar2 + 8))(piVar2);
    this_00[0x21] = 0;
  }
  piVar2 = (int *)this_00[0x1e];
  if (piVar2 != (int *)0x0) {
    (**(code **)(*piVar2 + 8))(piVar2);
    this_00[0x1e] = 0;
  }
  piVar2 = (int *)this_00[0x20];
  if (piVar2 != (int *)0x0) {
    (**(code **)(*piVar2 + 8))(piVar2);
    this_00[0x20] = 0;
  }
  piVar2 = (int *)this_00[0x1f];
  if (piVar2 != (int *)0x0) {
    (**(code **)(*piVar2 + 8))(piVar2);
    this_00[0x1f] = 0;
  }
  FUN_00404786(this_00,1);
  FUN_00404061((int)this_00);
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== Catch@00403151 @ 00403151 ====

undefined4 Catch_00403151(void)

{
  return 0x403142;
}


// ==== Catch@0040325f @ 0040325f ====

undefined1 * Catch_0040325f(void)

{
  FUN_004018be();
  return &LAB_00403270;
}


// ==== FUN_004032b7 @ 004032b7 ====

void FUN_004032b7(void)

{
  char cVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  uint uVar4;
  uint uVar5;
  int iVar6;
  int iVar7;
  int unaff_EBP;
  char *pcVar8;
  undefined4 *puVar9;
  char *pcVar10;
  undefined4 *puVar11;
  longlong lVar12;
  
  FUN_0040bc54();
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined1 **)(unaff_EBP + -0x10) = &stack0xfffffec4;
  if (*(int *)(unaff_EBP + 0x18) == 0) {
    uVar4 = 0xffffffff;
    pcVar8 = "CD3duContext::DrawDebugText - NULL passed for pString.";
    do {
      pcVar10 = pcVar8;
      if (uVar4 == 0) break;
      uVar4 = uVar4 - 1;
      pcVar10 = pcVar8 + 1;
      cVar1 = *pcVar8;
      pcVar8 = pcVar10;
    } while (cVar1 != '\0');
    uVar4 = ~uVar4;
    *(undefined4 *)(unaff_EBP + -0x34) = 0xc8770bb9;
    pcVar8 = pcVar10 + -uVar4;
    pcVar10 = (char *)(unaff_EBP + -0xb4);
    for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
      *(undefined4 *)pcVar10 = *(undefined4 *)pcVar8;
      pcVar8 = pcVar8 + 4;
      pcVar10 = pcVar10 + 4;
    }
    for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
      *pcVar10 = *pcVar8;
      pcVar8 = pcVar8 + 1;
      pcVar10 = pcVar10 + 1;
    }
    *(undefined4 *)(unaff_EBP + -0x30) = 0x98;
    puVar9 = (undefined4 *)(unaff_EBP + -0xb4);
    puVar11 = (undefined4 *)(unaff_EBP + -0xb4);
    for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
      *puVar11 = *puVar9;
      puVar9 = puVar9 + 1;
      puVar11 = puVar11 + 1;
    }
    __CxxThrowException_8(unaff_EBP + -0xb4,&DAT_00414ac0);
  }
  iVar6 = *(int *)(unaff_EBP + 8);
  if (*(int *)(iVar6 + 0x94) == 0) {
    uVar4 = 0xffffffff;
    pcVar8 = "CD3duContext::DrawDebugText - There is no render buffer.";
    do {
      pcVar10 = pcVar8;
      if (uVar4 == 0) break;
      uVar4 = uVar4 - 1;
      pcVar10 = pcVar8 + 1;
      cVar1 = *pcVar8;
      pcVar8 = pcVar10;
    } while (cVar1 != '\0');
    uVar4 = ~uVar4;
    *(undefined4 *)(unaff_EBP + -0x34) = 0xc8770bc9;
    pcVar8 = pcVar10 + -uVar4;
    pcVar10 = (char *)(unaff_EBP + -0xb4);
    for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
      *(undefined4 *)pcVar10 = *(undefined4 *)pcVar8;
      pcVar8 = pcVar8 + 4;
      pcVar10 = pcVar10 + 4;
    }
    for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
      *pcVar10 = *pcVar8;
      pcVar8 = pcVar8 + 1;
      pcVar10 = pcVar10 + 1;
    }
    *(undefined4 *)(unaff_EBP + -0x30) = 0x9f;
    puVar9 = (undefined4 *)(unaff_EBP + -0xb4);
    puVar11 = (undefined4 *)(unaff_EBP + -0xb4);
    for (iVar7 = 0x22; iVar7 != 0; iVar7 = iVar7 + -1) {
      *puVar11 = *puVar9;
      puVar9 = puVar9 + 1;
      puVar11 = puVar11 + 1;
    }
    __CxxThrowException_8(unaff_EBP + -0xb4,&DAT_00414ac0);
  }
  iVar7 = (**(code **)(**(int **)(iVar6 + 0x94) + 0x44))(*(int **)(iVar6 + 0x94),unaff_EBP + -0x14);
  if (iVar7 < 0) {
    *(int *)(unaff_EBP + -0x34) = iVar7;
    uVar4 = 0xffffffff;
    pcVar8 = "CD3duContext::DrawDebugText - Could not get device context.";
    do {
      pcVar10 = pcVar8;
      if (uVar4 == 0) break;
      uVar4 = uVar4 - 1;
      pcVar10 = pcVar8 + 1;
      cVar1 = *pcVar8;
      pcVar8 = pcVar10;
    } while (cVar1 != '\0');
    uVar4 = ~uVar4;
    pcVar8 = pcVar10 + -uVar4;
    pcVar10 = (char *)(unaff_EBP + -0xb4);
    for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
      *(undefined4 *)pcVar10 = *(undefined4 *)pcVar8;
      pcVar8 = pcVar8 + 4;
      pcVar10 = pcVar10 + 4;
    }
    for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
      *pcVar10 = *pcVar8;
      pcVar8 = pcVar8 + 1;
      pcVar10 = pcVar10 + 1;
    }
    *(undefined4 *)(unaff_EBP + -0x30) = 0xa6;
    puVar9 = (undefined4 *)(unaff_EBP + -0xb4);
    puVar11 = (undefined4 *)(unaff_EBP + -0xb4);
    for (iVar7 = 0x22; iVar7 != 0; iVar7 = iVar7 + -1) {
      *puVar11 = *puVar9;
      puVar9 = puVar9 + 1;
      puVar11 = puVar11 + 1;
    }
    __CxxThrowException_8(unaff_EBP + -0xb4,&DAT_00414ac0);
  }
  *(char *)(unaff_EBP + 8) = (char)((uint)*(undefined4 *)(unaff_EBP + 0x14) >> 8);
  SetTextColor(*(HDC *)(unaff_EBP + -0x14),
               (uint)CONCAT11(*(undefined1 *)(unaff_EBP + 0x14),*(undefined1 *)(unaff_EBP + 8)) << 8
               | *(uint *)(unaff_EBP + 0x14) >> 0x10 & 0xff);
  SetBkMode(*(HDC *)(unaff_EBP + -0x14),1);
  uVar2 = *(undefined4 *)(iVar6 + 0x3c);
  *(undefined4 *)(unaff_EBP + -0x18) = 0;
  *(undefined4 *)(unaff_EBP + -0x1c) = uVar2;
  lVar12 = __ftol();
  uVar3 = *(undefined4 *)(iVar6 + 0x38);
  *(undefined4 *)(unaff_EBP + -0x18) = 0;
  *(undefined4 *)(unaff_EBP + -0x1c) = uVar3;
  *(int *)(unaff_EBP + -0x2c) = (int)lVar12;
  lVar12 = __ftol();
  *(int *)(unaff_EBP + -0x28) = (int)lVar12;
  *(undefined4 *)(unaff_EBP + -0x20) = uVar3;
  uVar4 = 0xffffffff;
  pcVar8 = *(char **)(unaff_EBP + 0x18);
  do {
    if (uVar4 == 0) break;
    uVar4 = uVar4 - 1;
    cVar1 = *pcVar8;
    pcVar8 = pcVar8 + 1;
  } while (cVar1 != '\0');
  *(undefined4 *)(unaff_EBP + -0x24) = uVar2;
  DrawTextA(*(HDC *)(unaff_EBP + -0x14),*(LPCSTR *)(unaff_EBP + 0x18),~uVar4 - 1,
            (LPRECT)(unaff_EBP + -0x2c),0x1840);
  iVar6 = (**(code **)(**(int **)(iVar6 + 0x94) + 0x68))
                    (*(int **)(iVar6 + 0x94),*(undefined4 *)(unaff_EBP + -0x14));
  if (iVar6 < 0) {
    *(int *)(unaff_EBP + -0x34) = iVar6;
    uVar4 = 0xffffffff;
    pcVar8 = "CD3duContext::DrawDebugText - Could not release device context.";
    do {
      pcVar10 = pcVar8;
      if (uVar4 == 0) break;
      uVar4 = uVar4 - 1;
      pcVar10 = pcVar8 + 1;
      cVar1 = *pcVar8;
      pcVar8 = pcVar10;
    } while (cVar1 != '\0');
    uVar4 = ~uVar4;
    pcVar8 = pcVar10 + -uVar4;
    pcVar10 = (char *)(unaff_EBP + -0xb4);
    for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
      *(undefined4 *)pcVar10 = *(undefined4 *)pcVar8;
      pcVar8 = pcVar8 + 4;
      pcVar10 = pcVar10 + 4;
    }
    for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
      *pcVar10 = *pcVar8;
      pcVar8 = pcVar8 + 1;
      pcVar10 = pcVar10 + 1;
    }
    *(undefined4 *)(unaff_EBP + -0x30) = 0xcd;
    puVar9 = (undefined4 *)(unaff_EBP + -0xb4);
    puVar11 = (undefined4 *)(unaff_EBP + -0xb4);
    for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
      *puVar11 = *puVar9;
      puVar9 = puVar9 + 1;
      puVar11 = puVar11 + 1;
    }
    __CxxThrowException_8(unaff_EBP + -0xb4,&DAT_00414ac0);
  }
  FUN_0040350b();
  return;
}


// ==== Catch@004034f4 @ 004034f4 ====

undefined * Catch_004034f4(void)

{
  FUN_004018be();
  return &DAT_00403505;
}


// ==== FUN_0040350b @ 0040350b ====

void FUN_0040350b(void)

{
  int unaff_EBP;
  
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_0040351c @ 0040351c ====

undefined4 FUN_0040351c(int param_1)

{
  int *piVar1;
  undefined4 uVar2;
  
  piVar1 = *(int **)(param_1 + 0x7c);
  if (piVar1 == (int *)0x0) {
    uVar2 = 0;
  }
  else {
    (**(code **)(*piVar1 + 4))(piVar1);
    uVar2 = *(undefined4 *)(param_1 + 0x7c);
  }
  return uVar2;
}


// ==== FUN_0040355e @ 0040355e ====

undefined4 FUN_0040355e(int param_1)

{
  int *piVar1;
  undefined4 uVar2;
  
  piVar1 = *(int **)(param_1 + 0x78);
  if (piVar1 == (int *)0x0) {
    uVar2 = 0;
  }
  else {
    (**(code **)(*piVar1 + 4))(piVar1);
    uVar2 = *(undefined4 *)(param_1 + 0x78);
  }
  return uVar2;
}


// ==== FUN_00403610 @ 00403610 ====

undefined4 FUN_00403610(int param_1)

{
  int *piVar1;
  int iVar2;
  
  if (*(int *)(param_1 + 0xb0) != 0) {
    iVar2 = (**(code **)(**(int **)(param_1 + 0x8c) + 0x60))(*(int **)(param_1 + 0x8c));
    if (iVar2 != 0) {
      (**(code **)(**(int **)(param_1 + 0x8c) + 0x6c))(*(int **)(param_1 + 0x8c));
    }
    if ((*(int *)(param_1 + 0x10) == 0) && (*(int *)(param_1 + 0x20) != 0)) {
      piVar1 = (int *)**(int **)(param_1 + 0x90);
      if ((piVar1 != (int *)0x0) && (iVar2 = (**(code **)(*piVar1 + 0x60))(piVar1), iVar2 != 0)) {
        (**(code **)(*(int *)**(undefined4 **)(param_1 + 0x90) + 0x6c))
                  ((int *)**(undefined4 **)(param_1 + 0x90));
      }
    }
    piVar1 = *(int **)(param_1 + 0xa0);
    if ((piVar1 != (int *)0x0) && (iVar2 = (**(code **)(*piVar1 + 0x60))(piVar1), iVar2 != 0)) {
      (**(code **)(**(int **)(param_1 + 0xa0) + 0x6c))(*(int **)(param_1 + 0xa0));
    }
  }
  return 0;
}


// ==== FUN_0040369c @ 0040369c ====

undefined4 FUN_0040369c(void)

{
  char cVar1;
  int *piVar2;
  undefined4 uVar3;
  int iVar4;
  uint uVar5;
  uint uVar6;
  int unaff_EBP;
  char *pcVar7;
  undefined4 *puVar8;
  void *this;
  char *pcVar9;
  undefined4 *puVar10;
  
  FUN_0040bc54();
  this = *(void **)(unaff_EBP + 8);
  iVar4 = *(int *)((int)this + 0xb0);
  *(undefined1 **)(unaff_EBP + -0x10) = &stack0xfffffdd4;
  if (iVar4 != 0) {
    if (*(int *)((int)this + 0x10) == 1) {
      uVar3 = 0xc8770bcf;
      goto LAB_00403b47;
    }
    if ((*(int *)(unaff_EBP + 0xc) == 0) || (*(int *)(unaff_EBP + 0x10) == 0)) {
      uVar3 = 0xc8770bc4;
      goto LAB_00403b47;
    }
    if ((*(int *)(unaff_EBP + 0xc) != *(int *)((int)this + 0x3c)) ||
       (*(int *)(unaff_EBP + 0x10) != *(int *)((int)this + 0x38))) {
      puVar8 = (undefined4 *)(unaff_EBP + -0x1a4);
      for (iVar4 = 0x1f; iVar4 != 0; iVar4 = iVar4 + -1) {
        *puVar8 = 0;
        puVar8 = puVar8 + 1;
      }
      piVar2 = *(int **)((int)this + 0x94);
      *(undefined4 *)(unaff_EBP + -0x14) = 0;
      *(undefined4 *)(unaff_EBP + -0x18) = 0;
      *(undefined4 *)(unaff_EBP + -4) = 0;
      *(undefined4 *)(unaff_EBP + -0x1a4) = 0x7c;
      (**(code **)(*piVar2 + 0x58))(piVar2,unaff_EBP + -0x1a4);
      piVar2 = *(int **)((int)this + 0x7c);
      *(uint *)(unaff_EBP + -0x1a0) = *(uint *)(unaff_EBP + -0x1a0) & 0xfffffff7;
      *(uint *)(unaff_EBP + -0x13c) = *(uint *)(unaff_EBP + -0x13c) & 0xffffffc3;
      *(undefined4 *)(unaff_EBP + -0x198) = 1;
      *(undefined4 *)(unaff_EBP + -0x19c) = 1;
      iVar4 = (**(code **)(*piVar2 + 0x18))(piVar2,unaff_EBP + -0x1a4,unaff_EBP + -0x14,0);
      if (iVar4 < 0) {
        if (iVar4 == -0x7789fe84) {
          *(undefined4 *)(unaff_EBP + -0xa8) = 0x8876017c;
          uVar5 = 0xffffffff;
          pcVar7 = "CD3duContext::Resize - Out of video memory.";
          do {
            pcVar9 = pcVar7;
            if (uVar5 == 0) break;
            uVar5 = uVar5 - 1;
            pcVar9 = pcVar7 + 1;
            cVar1 = *pcVar7;
            pcVar7 = pcVar9;
          } while (cVar1 != '\0');
          uVar5 = ~uVar5;
          pcVar7 = pcVar9 + -uVar5;
          pcVar9 = (char *)(unaff_EBP + -0x128);
          for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
            *(undefined4 *)pcVar9 = *(undefined4 *)pcVar7;
            pcVar7 = pcVar7 + 4;
            pcVar9 = pcVar9 + 4;
          }
          for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
            *pcVar9 = *pcVar7;
            pcVar7 = pcVar7 + 1;
            pcVar9 = pcVar9 + 1;
          }
          *(undefined4 *)(unaff_EBP + -0xa4) = 0x178;
          puVar8 = (undefined4 *)(unaff_EBP + -0x128);
          puVar10 = (undefined4 *)(unaff_EBP + -0xa0);
          for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
            *puVar10 = *puVar8;
            puVar8 = puVar8 + 1;
            puVar10 = puVar10 + 1;
          }
        }
        else {
          *(int *)(unaff_EBP + -0xa8) = iVar4;
          uVar5 = 0xffffffff;
          pcVar7 = "CD3duContext::Resize - Failed to create temporary surface.";
          do {
            pcVar9 = pcVar7;
            if (uVar5 == 0) break;
            uVar5 = uVar5 - 1;
            pcVar9 = pcVar7 + 1;
            cVar1 = *pcVar7;
            pcVar7 = pcVar9;
          } while (cVar1 != '\0');
          uVar5 = ~uVar5;
          pcVar7 = pcVar9 + -uVar5;
          pcVar9 = (char *)(unaff_EBP + -0x128);
          for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
            *(undefined4 *)pcVar9 = *(undefined4 *)pcVar7;
            pcVar7 = pcVar7 + 4;
            pcVar9 = pcVar9 + 4;
          }
          for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
            *pcVar9 = *pcVar7;
            pcVar7 = pcVar7 + 1;
            pcVar9 = pcVar9 + 1;
          }
          *(undefined4 *)(unaff_EBP + -0xa4) = 0x17e;
          puVar8 = (undefined4 *)(unaff_EBP + -0x128);
          puVar10 = (undefined4 *)(unaff_EBP + -0xa0);
          for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
            *puVar10 = *puVar8;
            puVar8 = puVar8 + 1;
            puVar10 = puVar10 + 1;
          }
        }
        __CxxThrowException_8(unaff_EBP + -0xa0,&DAT_00414ac0);
        this = *(void **)(unaff_EBP + 8);
      }
      if ((*(int *)((int)this + 0x84) != 0) &&
         (iVar4 = (**(code **)(**(int **)(unaff_EBP + -0x14) + 0x7c))
                            (*(int **)(unaff_EBP + -0x14),*(int *)((int)this + 0x84)), iVar4 < 0)) {
        *(int *)(unaff_EBP + -0xa8) = iVar4;
        uVar5 = 0xffffffff;
        pcVar7 = "CD3duContext::Resize - Failed to set palette on temporary surface.";
        do {
          pcVar9 = pcVar7;
          if (uVar5 == 0) break;
          uVar5 = uVar5 - 1;
          pcVar9 = pcVar7 + 1;
          cVar1 = *pcVar7;
          pcVar7 = pcVar9;
        } while (cVar1 != '\0');
        uVar5 = ~uVar5;
        pcVar7 = pcVar9 + -uVar5;
        pcVar9 = (char *)(unaff_EBP + -0x128);
        for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
          *(undefined4 *)pcVar9 = *(undefined4 *)pcVar7;
          pcVar7 = pcVar7 + 4;
          pcVar9 = pcVar9 + 4;
        }
        for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
          *pcVar9 = *pcVar7;
          pcVar7 = pcVar7 + 1;
          pcVar9 = pcVar9 + 1;
        }
        *(undefined4 *)(unaff_EBP + -0xa4) = 0x189;
        puVar8 = (undefined4 *)(unaff_EBP + -0x128);
        puVar10 = (undefined4 *)(unaff_EBP + -0xa0);
        for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
          *puVar10 = *puVar8;
          puVar8 = puVar8 + 1;
          puVar10 = puVar10 + 1;
        }
        __CxxThrowException_8(unaff_EBP + -0xa0,&DAT_00414ac0);
        this = *(void **)(unaff_EBP + 8);
      }
      piVar2 = *(int **)((int)this + 0xa0);
      if (piVar2 != (int *)0x0) {
        puVar8 = (undefined4 *)(unaff_EBP + -0x11c);
        for (iVar4 = 0x1f; iVar4 != 0; iVar4 = iVar4 + -1) {
          *puVar8 = 0;
          puVar8 = puVar8 + 1;
        }
        *(undefined4 *)(unaff_EBP + -0x11c) = 0x7c;
        (**(code **)(*piVar2 + 0x58))(piVar2,unaff_EBP + -0x11c);
        *(uint *)(unaff_EBP + -0x118) = *(uint *)(unaff_EBP + -0x118) & 0xfffffff7;
        *(undefined4 *)(unaff_EBP + -0x110) = 1;
        *(undefined4 *)(unaff_EBP + -0x114) = 1;
        iVar4 = (**(code **)(**(int **)((int)this + 0x7c) + 0x18))
                          (*(int **)((int)this + 0x7c),unaff_EBP + -0x11c,unaff_EBP + -0x18,0);
        if (iVar4 < 0) {
          if (iVar4 == -0x7789fe84) {
            *(undefined4 *)(unaff_EBP + -0x20) = 0x8876017c;
            uVar5 = 0xffffffff;
            pcVar7 = "CD3duContext::Resize - Out of video memory.";
            do {
              pcVar9 = pcVar7;
              if (uVar5 == 0) break;
              uVar5 = uVar5 - 1;
              pcVar9 = pcVar7 + 1;
              cVar1 = *pcVar7;
              pcVar7 = pcVar9;
            } while (cVar1 != '\0');
            uVar5 = ~uVar5;
            pcVar7 = pcVar9 + -uVar5;
            pcVar9 = (char *)(unaff_EBP + -0xa0);
            for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
              *(undefined4 *)pcVar9 = *(undefined4 *)pcVar7;
              pcVar7 = pcVar7 + 4;
              pcVar9 = pcVar9 + 4;
            }
            for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
              *pcVar9 = *pcVar7;
              pcVar7 = pcVar7 + 1;
              pcVar9 = pcVar9 + 1;
            }
            *(undefined4 *)(unaff_EBP + -0x1c) = 0x19d;
            puVar8 = (undefined4 *)(unaff_EBP + -0xa0);
            puVar10 = (undefined4 *)(unaff_EBP + -0xa0);
            for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
              *puVar10 = *puVar8;
              puVar8 = puVar8 + 1;
              puVar10 = puVar10 + 1;
            }
          }
          else {
            *(int *)(unaff_EBP + -0x20) = iVar4;
            uVar5 = 0xffffffff;
            pcVar7 = "CD3duContext::Resize - Could not create temporary Z buffer.";
            do {
              pcVar9 = pcVar7;
              if (uVar5 == 0) break;
              uVar5 = uVar5 - 1;
              pcVar9 = pcVar7 + 1;
              cVar1 = *pcVar7;
              pcVar7 = pcVar9;
            } while (cVar1 != '\0');
            uVar5 = ~uVar5;
            pcVar7 = pcVar9 + -uVar5;
            pcVar9 = (char *)(unaff_EBP + -0xa0);
            for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
              *(undefined4 *)pcVar9 = *(undefined4 *)pcVar7;
              pcVar7 = pcVar7 + 4;
              pcVar9 = pcVar9 + 4;
            }
            for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
              *pcVar9 = *pcVar7;
              pcVar7 = pcVar7 + 1;
              pcVar9 = pcVar9 + 1;
            }
            *(undefined4 *)(unaff_EBP + -0x1c) = 0x1a3;
            puVar8 = (undefined4 *)(unaff_EBP + -0xa0);
            puVar10 = (undefined4 *)(unaff_EBP + -0xa0);
            for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
              *puVar10 = *puVar8;
              puVar8 = puVar8 + 1;
              puVar10 = puVar10 + 1;
            }
          }
          __CxxThrowException_8(unaff_EBP + -0xa0,&DAT_00414ac0);
          this = *(void **)(unaff_EBP + 8);
        }
        iVar4 = (**(code **)(**(int **)(unaff_EBP + -0x14) + 0xc))
                          (*(int **)(unaff_EBP + -0x14),*(undefined4 *)(unaff_EBP + -0x18));
        if (iVar4 < 0) {
          *(int *)(unaff_EBP + -0x20) = iVar4;
          uVar5 = 0xffffffff;
          pcVar7 = "CD3duContext::Resize - Failed to attach temporary Z buffer.";
          do {
            pcVar9 = pcVar7;
            if (uVar5 == 0) break;
            uVar5 = uVar5 - 1;
            pcVar9 = pcVar7 + 1;
            cVar1 = *pcVar7;
            pcVar7 = pcVar9;
          } while (cVar1 != '\0');
          uVar5 = ~uVar5;
          pcVar7 = pcVar9 + -uVar5;
          pcVar9 = (char *)(unaff_EBP + -0xa0);
          for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
            *(undefined4 *)pcVar9 = *(undefined4 *)pcVar7;
            pcVar7 = pcVar7 + 4;
            pcVar9 = pcVar9 + 4;
          }
          for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
            *pcVar9 = *pcVar7;
            pcVar7 = pcVar7 + 1;
            pcVar9 = pcVar9 + 1;
          }
          *(undefined4 *)(unaff_EBP + -0x1c) = 0x1ac;
          puVar8 = (undefined4 *)(unaff_EBP + -0xa0);
          puVar10 = (undefined4 *)(unaff_EBP + -0xa0);
          for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
            *puVar10 = *puVar8;
            puVar8 = puVar8 + 1;
            puVar10 = puVar10 + 1;
          }
          __CxxThrowException_8(unaff_EBP + -0xa0,&DAT_00414ac0);
          this = *(void **)(unaff_EBP + 8);
        }
      }
      iVar4 = (**(code **)(**(int **)((int)this + 0x78) + 0x20))
                        (*(int **)((int)this + 0x78),*(undefined4 *)(unaff_EBP + -0x14),0);
      if (iVar4 < 0) {
        *(int *)(unaff_EBP + -0x20) = iVar4;
        uVar5 = 0xffffffff;
        pcVar7 = "CD3duContext::Resize - Failed to set render target to temporary surface.";
        do {
          pcVar9 = pcVar7;
          if (uVar5 == 0) break;
          uVar5 = uVar5 - 1;
          pcVar9 = pcVar7 + 1;
          cVar1 = *pcVar7;
          pcVar7 = pcVar9;
        } while (cVar1 != '\0');
        uVar5 = ~uVar5;
        pcVar7 = pcVar9 + -uVar5;
        pcVar9 = (char *)(unaff_EBP + -0xa0);
        for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
          *(undefined4 *)pcVar9 = *(undefined4 *)pcVar7;
          pcVar7 = pcVar7 + 4;
          pcVar9 = pcVar9 + 4;
        }
        for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
          *pcVar9 = *pcVar7;
          pcVar7 = pcVar7 + 1;
          pcVar9 = pcVar9 + 1;
        }
        *(undefined4 *)(unaff_EBP + -0x1c) = 0x1b4;
        puVar8 = (undefined4 *)(unaff_EBP + -0xa0);
        puVar10 = (undefined4 *)(unaff_EBP + -0xa0);
        for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
          *puVar10 = *puVar8;
          puVar8 = puVar8 + 1;
          puVar10 = puVar10 + 1;
        }
        __CxxThrowException_8(unaff_EBP + -0xa0,&DAT_00414ac0);
        this = *(void **)(unaff_EBP + 8);
      }
      FUN_00404786(this,0);
      *(undefined4 *)((int)this + 0x3c) = *(undefined4 *)(unaff_EBP + 0xc);
      *(undefined4 *)((int)this + 0x38) = *(undefined4 *)(unaff_EBP + 0x10);
      FUN_00404712(this);
      iVar4 = (**(code **)(**(int **)((int)this + 0x78) + 0x20))
                        (*(int **)((int)this + 0x78),*(undefined4 *)((int)this + 0x94),0);
      if (iVar4 < 0) {
        *(int *)(unaff_EBP + -0x20) = iVar4;
        uVar5 = 0xffffffff;
        pcVar7 = "CD3duContext::Resize - Failed to set render target to new render buffer.";
        do {
          pcVar9 = pcVar7;
          if (uVar5 == 0) break;
          uVar5 = uVar5 - 1;
          pcVar9 = pcVar7 + 1;
          cVar1 = *pcVar7;
          pcVar7 = pcVar9;
        } while (cVar1 != '\0');
        uVar5 = ~uVar5;
        pcVar7 = pcVar9 + -uVar5;
        pcVar9 = (char *)(unaff_EBP + -0xa0);
        for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
          *(undefined4 *)pcVar9 = *(undefined4 *)pcVar7;
          pcVar7 = pcVar7 + 4;
          pcVar9 = pcVar9 + 4;
        }
        for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
          *pcVar9 = *pcVar7;
          pcVar7 = pcVar7 + 1;
          pcVar9 = pcVar9 + 1;
        }
        *(undefined4 *)(unaff_EBP + -0x1c) = 0x1c6;
        puVar8 = (undefined4 *)(unaff_EBP + -0xa0);
        puVar10 = (undefined4 *)(unaff_EBP + -0xa0);
        for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
          *puVar10 = *puVar8;
          puVar8 = puVar8 + 1;
          puVar10 = puVar10 + 1;
        }
        __CxxThrowException_8(unaff_EBP + -0xa0,&DAT_00414ac0);
        this = *(void **)(unaff_EBP + 8);
      }
      FUN_004042fc((int)this);
      piVar2 = *(int **)(unaff_EBP + -0x18);
      if (piVar2 != (int *)0x0) {
        (**(code **)(*piVar2 + 8))(piVar2);
      }
      piVar2 = *(int **)(unaff_EBP + -0x14);
      if (piVar2 != (int *)0x0) {
        (**(code **)(*piVar2 + 8))(piVar2);
      }
    }
  }
  uVar3 = 0;
LAB_00403b47:
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return uVar3;
}


// ==== Catch@00403b0f @ 00403b0f ====

undefined * Catch_00403b0f(void)

{
  int *piVar1;
  int unaff_EBP;
  
  piVar1 = *(int **)(unaff_EBP + -0x18);
  if (piVar1 != (int *)0x0) {
    (**(code **)(*piVar1 + 8))(piVar1);
  }
  piVar1 = *(int **)(unaff_EBP + -0x14);
  if (piVar1 != (int *)0x0) {
    (**(code **)(*piVar1 + 8))(piVar1);
  }
  FUN_004018be();
  return &DAT_00403b3a;
}


// ==== Catch@00403f39 @ 00403f39 ====

undefined1 * Catch_00403f39(void)

{
  FUN_004018be();
  return &LAB_00403f4a;
}


// ==== FUN_00403f61 @ 00403f61 ====

void FUN_00403f61(void)

{
  undefined4 uVar1;
  char cVar2;
  int *piVar3;
  undefined4 uVar4;
  int iVar5;
  int iVar6;
  uint uVar7;
  uint uVar8;
  int unaff_EBP;
  char *pcVar9;
  undefined4 *puVar10;
  char *pcVar11;
  undefined4 *puVar12;
  
  FUN_0040bc54();
  iVar6 = *(int *)(unaff_EBP + 8);
  piVar3 = *(int **)(iVar6 + 0x78);
  *(undefined1 **)(unaff_EBP + -0x10) = &stack0xfffffee0;
  uVar4 = *(undefined4 *)(iVar6 + 0xac);
  uVar1 = *(undefined4 *)(iVar6 + 0xa8);
  iVar5 = *piVar3;
  *(undefined4 *)(unaff_EBP + -4) = 0;
  iVar6 = (**(code **)(iVar5 + 0x28))
                    (piVar3,0,0,*(undefined4 *)(unaff_EBP + 0xc),*(undefined4 *)(iVar6 + 0xa4),uVar1
                     ,uVar4);
  if (iVar6 < 0) {
    *(int *)(unaff_EBP + -0x18) = iVar6;
    uVar7 = 0xffffffff;
    pcVar9 = "CD3duContext::Clear - Failed to clear viewport.";
    do {
      pcVar11 = pcVar9;
      if (uVar7 == 0) break;
      uVar7 = uVar7 - 1;
      pcVar11 = pcVar9 + 1;
      cVar2 = *pcVar9;
      pcVar9 = pcVar11;
    } while (cVar2 != '\0');
    uVar7 = ~uVar7;
    pcVar9 = pcVar11 + -uVar7;
    pcVar11 = (char *)(unaff_EBP + -0x98);
    for (uVar8 = uVar7 >> 2; uVar8 != 0; uVar8 = uVar8 - 1) {
      *(undefined4 *)pcVar11 = *(undefined4 *)pcVar9;
      pcVar9 = pcVar9 + 4;
      pcVar11 = pcVar11 + 4;
    }
    for (uVar7 = uVar7 & 3; uVar7 != 0; uVar7 = uVar7 - 1) {
      *pcVar11 = *pcVar9;
      pcVar9 = pcVar9 + 1;
      pcVar11 = pcVar11 + 1;
    }
    *(undefined4 *)(unaff_EBP + -0x14) = 0x263;
    puVar10 = (undefined4 *)(unaff_EBP + -0x98);
    puVar12 = (undefined4 *)(unaff_EBP + -0x98);
    for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
      *puVar12 = *puVar10;
      puVar10 = puVar10 + 1;
      puVar12 = puVar12 + 1;
    }
    __CxxThrowException_8(unaff_EBP + -0x98,&DAT_00414ac0);
  }
  FUN_00404017();
  return;
}


// ==== Catch@00404000 @ 00404000 ====

undefined * Catch_00404000(void)

{
  FUN_004018be();
  return &DAT_00404011;
}


// ==== FUN_00404017 @ 00404017 ====

void FUN_00404017(void)

{
  int unaff_EBP;
  
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_00404061 @ 00404061 ====

void __fastcall FUN_00404061(int param_1)

{
  if ((*(HWND *)(param_1 + 8) != (HWND)0x0) && (*(int *)(param_1 + 0x14) != 0)) {
    DestroyWindow(*(HWND *)(param_1 + 8));
  }
  return;
}


// ==== FUN_00404076 @ 00404076 ====

void __fastcall FUN_00404076(int param_1)

{
  char cVar1;
  int *piVar2;
  int iVar3;
  uint uVar4;
  uint uVar5;
  byte *pbVar6;
  char *pcVar7;
  char *pcVar8;
  undefined4 *puVar9;
  byte local_598 [1024];
  undefined4 local_198 [34];
  undefined4 local_110 [19];
  ushort local_c4;
  uint local_bc;
  char local_94 [128];
  int local_14;
  undefined4 local_10;
  undefined4 *local_c;
  uint local_8;
  
  puVar9 = local_110;
  for (iVar3 = 0x1f; iVar3 != 0; iVar3 = iVar3 + -1) {
    *puVar9 = 0;
    puVar9 = puVar9 + 1;
  }
  local_110[0] = 0x7c;
  iVar3 = (**(code **)(**(int **)(param_1 + 0x8c) + 0x58))(*(int **)(param_1 + 0x8c),local_110);
  if (iVar3 < 0) {
    local_14 = iVar3;
    uVar4 = 0xffffffff;
    pcVar7 = "CD3duContext::_CreatePalette - Couldn\'t get surface desc for front buffer.";
    do {
      pcVar8 = pcVar7;
      if (uVar4 == 0) break;
      uVar4 = uVar4 - 1;
      pcVar8 = pcVar7 + 1;
      cVar1 = *pcVar7;
      pcVar7 = pcVar8;
    } while (cVar1 != '\0');
    uVar4 = ~uVar4;
    pcVar7 = pcVar8 + -uVar4;
    pcVar8 = local_94;
    for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar8 = pcVar8 + 4;
    }
    for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
      *pcVar8 = *pcVar7;
      pcVar7 = pcVar7 + 1;
      pcVar8 = pcVar8 + 1;
    }
    local_10 = 0x42f;
    pcVar7 = local_94;
    pcVar8 = local_94;
    for (iVar3 = 0x22; iVar3 != 0; iVar3 = iVar3 + -1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar8 = pcVar8 + 4;
    }
    __CxxThrowException_8(local_94,&DAT_00414ac0);
  }
  if ((local_bc < 0x10) && ((local_c4 & 0x1828) != 0)) {
    puVar9 = (undefined4 *)(param_1 + 0x84);
    local_c = puVar9;
    if (*(int *)(param_1 + 0x84) == 0) {
      local_8 = 0;
      pbVar6 = local_598 + 1;
      do {
        uVar4 = FUN_0040a4d9(local_8,3,0);
        pbVar6[-1] = (byte)uVar4;
        uVar4 = FUN_0040a4d9(local_8,3,3);
        *pbVar6 = (byte)uVar4;
        uVar4 = FUN_0040a4d9(local_8,2,6);
        pbVar6[1] = (byte)uVar4;
        pbVar6[2] = 0;
        local_8 = local_8 + 1;
        pbVar6 = pbVar6 + 4;
      } while (local_8 < 0x100);
      if (*(int *)(param_1 + 0x10) == 0) {
        FUN_0040a658(local_598);
      }
      iVar3 = (**(code **)(**(int **)(param_1 + 0x7c) + 0x14))
                        (*(int **)(param_1 + 0x7c),4,local_598,puVar9,0);
      if (iVar3 < 0) {
        local_14 = iVar3;
        uVar4 = 0xffffffff;
        pcVar7 = "CD3duContext::_CreatePalette - Could not create palette.";
        do {
          pcVar8 = pcVar7;
          if (uVar4 == 0) break;
          uVar4 = uVar4 - 1;
          pcVar8 = pcVar7 + 1;
          cVar1 = *pcVar7;
          pcVar7 = pcVar8;
        } while (cVar1 != '\0');
        uVar4 = ~uVar4;
        pcVar7 = pcVar8 + -uVar4;
        pcVar8 = local_94;
        for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
          *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
          pcVar7 = pcVar7 + 4;
          pcVar8 = pcVar8 + 4;
        }
        for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
          *pcVar8 = *pcVar7;
          pcVar7 = pcVar7 + 1;
          pcVar8 = pcVar8 + 1;
        }
        local_10 = 0x451;
        pcVar7 = local_94;
        pcVar8 = local_94;
        for (iVar3 = 0x22; iVar3 != 0; iVar3 = iVar3 + -1) {
          *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
          pcVar7 = pcVar7 + 4;
          pcVar8 = pcVar8 + 4;
        }
        __CxxThrowException_8(local_94,&DAT_00414ac0);
        puVar9 = local_c;
      }
    }
    local_8 = 0;
    if (*(int *)(param_1 + 0x20) != 0) {
      do {
        piVar2 = *(int **)(*(int *)(param_1 + 0x90) + local_8 * 4);
        iVar3 = (**(code **)(*piVar2 + 0x7c))(piVar2,*puVar9);
        if (iVar3 < 0) {
          local_14 = iVar3;
          uVar4 = 0xffffffff;
          pcVar7 = "CD3duContext::_CreatePalette - Could not set backbuffer palette.";
          do {
            pcVar8 = pcVar7;
            if (uVar4 == 0) break;
            uVar4 = uVar4 - 1;
            pcVar8 = pcVar7 + 1;
            cVar1 = *pcVar7;
            pcVar7 = pcVar8;
          } while (cVar1 != '\0');
          uVar4 = ~uVar4;
          pcVar7 = pcVar8 + -uVar4;
          pcVar8 = local_94;
          for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
            *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
            pcVar7 = pcVar7 + 4;
            pcVar8 = pcVar8 + 4;
          }
          for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
            *pcVar8 = *pcVar7;
            pcVar7 = pcVar7 + 1;
            pcVar8 = pcVar8 + 1;
          }
          local_10 = 0x45c;
          pcVar7 = local_94;
          puVar9 = local_198;
          for (iVar3 = 0x22; iVar3 != 0; iVar3 = iVar3 + -1) {
            *puVar9 = *(undefined4 *)pcVar7;
            pcVar7 = pcVar7 + 4;
            puVar9 = puVar9 + 1;
          }
          __CxxThrowException_8(local_198,&DAT_00414ac0);
          puVar9 = local_c;
        }
        local_8 = local_8 + 1;
      } while (local_8 < *(uint *)(param_1 + 0x20));
    }
    local_14 = (**(code **)(**(int **)(param_1 + 0x8c) + 0x7c))(*(int **)(param_1 + 0x8c),*puVar9);
    if (local_14 < 0) {
      uVar4 = 0xffffffff;
      pcVar7 = "CD3duContext::_CreatePalette - Could not set frontbuffer palette.";
      do {
        pcVar8 = pcVar7;
        if (uVar4 == 0) break;
        uVar4 = uVar4 - 1;
        pcVar8 = pcVar7 + 1;
        cVar1 = *pcVar7;
        pcVar7 = pcVar8;
      } while (cVar1 != '\0');
      uVar4 = ~uVar4;
      pcVar7 = pcVar8 + -uVar4;
      pcVar8 = local_94;
      for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
        pcVar7 = pcVar7 + 4;
        pcVar8 = pcVar8 + 4;
      }
      for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
        *pcVar8 = *pcVar7;
        pcVar7 = pcVar7 + 1;
        pcVar8 = pcVar8 + 1;
      }
      local_10 = 0x464;
      pcVar7 = local_94;
      puVar9 = local_198;
      for (iVar3 = 0x22; iVar3 != 0; iVar3 = iVar3 + -1) {
        *puVar9 = *(undefined4 *)pcVar7;
        pcVar7 = pcVar7 + 4;
        puVar9 = puVar9 + 1;
      }
      __CxxThrowException_8(local_198,&DAT_00414ac0);
    }
  }
  return;
}


// ==== FUN_004042fc @ 004042fc ====

void __fastcall FUN_004042fc(int param_1)

{
  char cVar1;
  int iVar2;
  uint uVar3;
  uint uVar4;
  char *pcVar5;
  undefined4 *puVar6;
  char *pcVar7;
  char local_a4 [128];
  int local_24;
  undefined4 local_20;
  undefined4 local_1c [4];
  undefined4 local_c;
  undefined4 local_8;
  
  puVar6 = local_1c;
  for (iVar2 = 6; iVar2 != 0; iVar2 = iVar2 + -1) {
    *puVar6 = 0;
    puVar6 = puVar6 + 1;
  }
  local_c = 0;
  local_1c[0] = 0;
  local_1c[1] = 0;
  local_1c[2] = *(undefined4 *)(param_1 + 0x3c);
  local_8 = 0x3f800000;
  local_1c[3] = *(undefined4 *)(param_1 + 0x38);
  local_24 = (**(code **)(**(int **)(param_1 + 0x78) + 0x34))(*(int **)(param_1 + 0x78),local_1c);
  if (local_24 < 0) {
    uVar3 = 0xffffffff;
    pcVar5 = "CD3duContext::SetViewport - Failed to set viewport.";
    do {
      pcVar7 = pcVar5;
      if (uVar3 == 0) break;
      uVar3 = uVar3 - 1;
      pcVar7 = pcVar5 + 1;
      cVar1 = *pcVar5;
      pcVar5 = pcVar7;
    } while (cVar1 != '\0');
    uVar3 = ~uVar3;
    pcVar5 = pcVar7 + -uVar3;
    pcVar7 = local_a4;
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)pcVar7 = *(undefined4 *)pcVar5;
      pcVar5 = pcVar5 + 4;
      pcVar7 = pcVar7 + 4;
    }
    for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
      *pcVar7 = *pcVar5;
      pcVar5 = pcVar5 + 1;
      pcVar7 = pcVar7 + 1;
    }
    local_20 = 0x47d;
    pcVar5 = local_a4;
    pcVar7 = local_a4;
    for (iVar2 = 0x22; iVar2 != 0; iVar2 = iVar2 + -1) {
      *(undefined4 *)pcVar7 = *(undefined4 *)pcVar5;
      pcVar5 = pcVar5 + 4;
      pcVar7 = pcVar7 + 4;
    }
    __CxxThrowException_8(local_a4,&DAT_00414ac0);
  }
  return;
}


// ==== FUN_00404398 @ 00404398 ====

void __thiscall FUN_00404398(void *this,uint param_1,uint param_2)

{
  char cVar1;
  bool bVar2;
  undefined4 *puVar3;
  uint uVar4;
  uint uVar5;
  int iVar6;
  char *pcVar7;
  char *pcVar8;
  undefined1 local_4cc [1032];
  int local_c4;
  char local_9c [128];
  undefined4 local_1c;
  undefined4 local_18;
  uint local_14;
  uint local_10;
  uint local_c;
  uint local_8;
  
  if ((param_1 == 0) && (param_2 == 0)) {
    *(undefined4 *)((int)this + 0x28) = 0;
    *(undefined4 *)((int)this + 0x24) = 0;
    return;
  }
  local_8 = 0xffffffff;
  local_c = 0xffffffff;
  local_10 = 0;
  local_14 = 0;
  if (((*(int *)((int)this + 0x60) == -5) || (*(int *)((int)this + 0x60) == -6)) &&
     (((**(code **)(**(int **)((int)this + 0x7c) + 0x6c))(*(int **)((int)this + 0x7c),local_4cc,0),
      local_c4 == 0x12d2 || (local_c4 == 0x10de)))) {
    if (*(int *)((int)this + 0x18) == 0x10) {
      local_c = 0;
      local_8 = 0x10;
      local_10 = 0x10;
    }
    else {
      if (*(int *)((int)this + 0x18) != 0x20) goto LAB_004044b3;
      local_c = 8;
      local_8 = 0x18;
      local_10 = 0x18;
    }
  }
  if (param_1 != 0xffffffff) {
    if ((param_1 < local_10) || (local_8 < param_1)) goto LAB_004044b3;
    local_8 = param_1;
    local_10 = param_1;
  }
  if (param_2 != 0xffffffff) {
    if (local_c < param_2) goto LAB_004044b3;
    local_c = param_2;
    local_14 = param_2;
  }
  bVar2 = false;
  for (puVar3 = *(undefined4 **)(*(int *)((int)this + 0x70) + 0x400); puVar3 != (undefined4 *)0x0;
      puVar3 = (undefined4 *)*puVar3) {
    if ((*(byte *)((int)puVar3 + 0xd) & 4) != 0) {
      uVar4 = puVar3[5];
      uVar5 = puVar3[6];
      if ((((((local_10 <= uVar4) && (uVar4 <= local_8)) && (local_14 <= uVar5)) &&
           (uVar5 <= local_c)) &&
          (((!bVar2 || (param_2 < uVar5)) || ((uVar5 == param_2 && (param_1 < uVar4)))))) &&
         ((bVar2 = true, param_1 = uVar4, param_2 = uVar5, uVar4 == local_8 && (uVar5 == local_c))))
      break;
    }
  }
  if (bVar2) {
    *(uint *)((int)this + 0x24) = param_1;
    *(uint *)((int)this + 0x28) = param_2;
    return;
  }
LAB_004044b3:
  uVar4 = 0xffffffff;
  pcVar7 = "_ChooseZBuffer - No suitable depth/stencil buffer found";
  do {
    pcVar8 = pcVar7;
    if (uVar4 == 0) break;
    uVar4 = uVar4 - 1;
    pcVar8 = pcVar7 + 1;
    cVar1 = *pcVar7;
    pcVar7 = pcVar8;
  } while (cVar1 != '\0');
  uVar4 = ~uVar4;
  local_1c = 0xc8770bbf;
  pcVar7 = pcVar8 + -uVar4;
  pcVar8 = local_9c;
  for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
    *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
    pcVar7 = pcVar7 + 4;
    pcVar8 = pcVar8 + 4;
  }
  for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
    *pcVar8 = *pcVar7;
    pcVar7 = pcVar7 + 1;
    pcVar8 = pcVar8 + 1;
  }
  local_18 = 0x518;
  pcVar7 = local_9c;
  pcVar8 = local_9c;
  for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
    *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
    pcVar7 = pcVar7 + 4;
    pcVar8 = pcVar8 + 4;
  }
  __CxxThrowException_8(local_9c,&DAT_00414ac0);
  return;
}


// ==== FUN_00404520 @ 00404520 ====

void __fastcall FUN_00404520(int param_1)

{
  char cVar1;
  int *piVar2;
  undefined4 *puVar3;
  uint uVar4;
  uint uVar5;
  int iVar6;
  int *piVar7;
  char *pcVar8;
  char *pcVar9;
  char local_118 [12];
  char local_10c [8];
  undefined4 local_104;
  undefined4 local_100;
  undefined4 local_c4 [8];
  uint local_a4;
  undefined4 local_98;
  undefined4 local_94;
  char local_90 [128];
  int local_10;
  undefined4 local_c;
  int *local_8;
  
  if ((*(int *)(param_1 + 0x24) != 0) || (*(int *)(param_1 + 0x28) != 0)) {
    local_8 = (undefined4 *)0x0;
    for (puVar3 = *(undefined4 **)(*(int *)(param_1 + 0x70) + 0x400); puVar3 != (undefined4 *)0x0;
        puVar3 = (undefined4 *)*puVar3) {
      if ((((*(byte *)((int)puVar3 + 0xd) & 4) != 0) && (puVar3[5] == *(int *)(param_1 + 0x24))) &&
         (puVar3[6] == *(int *)(param_1 + 0x28))) {
        local_8 = puVar3 + 2;
        break;
      }
    }
    if (local_8 == (undefined4 *)0x0) {
      uVar4 = 0xffffffff;
      pcVar8 = "CD3duContext::_CreateZBuffer - Z Buffer format not supported.";
      do {
        pcVar9 = pcVar8;
        if (uVar4 == 0) break;
        uVar4 = uVar4 - 1;
        pcVar9 = pcVar8 + 1;
        cVar1 = *pcVar8;
        pcVar8 = pcVar9;
      } while (cVar1 != '\0');
      uVar4 = ~uVar4;
      local_98 = 0xc8770bc2;
      pcVar8 = pcVar9 + -uVar4;
      pcVar9 = local_118;
      for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pcVar9 = *(undefined4 *)pcVar8;
        pcVar8 = pcVar8 + 4;
        pcVar9 = pcVar9 + 4;
      }
      for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
        *pcVar9 = *pcVar8;
        pcVar8 = pcVar8 + 1;
        pcVar9 = pcVar9 + 1;
      }
      local_94 = 0x53c;
      pcVar8 = local_118;
      pcVar9 = local_90;
      for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
        *(undefined4 *)pcVar9 = *(undefined4 *)pcVar8;
        pcVar8 = pcVar8 + 4;
        pcVar9 = pcVar9 + 4;
      }
      __CxxThrowException_8(local_90,&DAT_00414ac0);
    }
    pcVar8 = local_118 + 0xc;
    for (iVar6 = 0x1f; iVar6 != 0; iVar6 = iVar6 + -1) {
      pcVar8[0] = '\0';
      pcVar8[1] = '\0';
      pcVar8[2] = '\0';
      pcVar8[3] = '\0';
      pcVar8 = pcVar8 + 4;
    }
    local_100 = *(undefined4 *)(param_1 + 0x3c);
    local_104 = *(undefined4 *)(param_1 + 0x38);
    local_a4 = *(uint *)(param_1 + 0x74) | 0x20000;
    local_10c[0] = '|';
    local_10c[1] = '\0';
    local_10c[2] = '\0';
    local_10c[3] = '\0';
    local_10c[4] = '\a';
    local_10c[5] = '\x10';
    local_10c[6] = '\0';
    local_10c[7] = '\0';
    piVar2 = *(int **)(param_1 + 0x7c);
    piVar7 = local_8;
    puVar3 = local_c4;
    for (iVar6 = 8; iVar6 != 0; iVar6 = iVar6 + -1) {
      *puVar3 = *piVar7;
      piVar7 = piVar7 + 1;
      puVar3 = puVar3 + 1;
    }
    piVar7 = (int *)(param_1 + 0xa0);
    local_8 = piVar7;
    iVar6 = (**(code **)(*piVar2 + 0x18))(piVar2,local_118 + 0xc,piVar7,0);
    if (iVar6 < 0) {
      local_10 = iVar6;
      uVar4 = 0xffffffff;
      pcVar8 = "CD3duContext::_CreateZBuffer - Could not create Z buffer.";
      do {
        pcVar9 = pcVar8;
        if (uVar4 == 0) break;
        uVar4 = uVar4 - 1;
        pcVar9 = pcVar8 + 1;
        cVar1 = *pcVar8;
        pcVar8 = pcVar9;
      } while (cVar1 != '\0');
      uVar4 = ~uVar4;
      pcVar8 = pcVar9 + -uVar4;
      pcVar9 = local_90;
      for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pcVar9 = *(undefined4 *)pcVar8;
        pcVar8 = pcVar8 + 4;
        pcVar9 = pcVar9 + 4;
      }
      for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
        *pcVar9 = *pcVar8;
        pcVar8 = pcVar8 + 1;
        pcVar9 = pcVar9 + 1;
      }
      local_c = 0x54f;
      pcVar8 = local_90;
      pcVar9 = local_90;
      for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
        *(undefined4 *)pcVar9 = *(undefined4 *)pcVar8;
        pcVar8 = pcVar8 + 4;
        pcVar9 = pcVar9 + 4;
      }
      __CxxThrowException_8(local_90,&DAT_00414ac0);
      piVar7 = local_8;
    }
    iVar6 = (**(code **)(**(int **)(param_1 + 0x94) + 0xc))(*(int **)(param_1 + 0x94),*piVar7);
    if (iVar6 < 0) {
      piVar2 = (int *)*piVar7;
      if (piVar2 != (int *)0x0) {
        (**(code **)(*piVar2 + 8))(piVar2);
        *piVar7 = 0;
      }
      local_10 = iVar6;
      uVar4 = 0xffffffff;
      pcVar8 = "CD3duContext::_CreateZBuffer - Could not create Z buffer.";
      do {
        pcVar9 = pcVar8;
        if (uVar4 == 0) break;
        uVar4 = uVar4 - 1;
        pcVar9 = pcVar8 + 1;
        cVar1 = *pcVar8;
        pcVar8 = pcVar9;
      } while (cVar1 != '\0');
      uVar4 = ~uVar4;
      pcVar8 = pcVar9 + -uVar4;
      pcVar9 = local_90;
      for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pcVar9 = *(undefined4 *)pcVar8;
        pcVar8 = pcVar8 + 4;
        pcVar9 = pcVar9 + 4;
      }
      for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
        *pcVar9 = *pcVar8;
        pcVar8 = pcVar8 + 1;
        pcVar9 = pcVar9 + 1;
      }
      local_c = 0x55a;
      pcVar8 = local_90;
      pcVar9 = local_90;
      for (iVar6 = 0x22; iVar6 != 0; iVar6 = iVar6 + -1) {
        *(undefined4 *)pcVar9 = *(undefined4 *)pcVar8;
        pcVar8 = pcVar8 + 4;
        pcVar9 = pcVar9 + 4;
      }
      __CxxThrowException_8(local_90,&DAT_00414ac0);
    }
  }
  return;
}


// ==== FUN_00404712 @ 00404712 ====

void __fastcall FUN_00404712(void *param_1)

{
  int iVar1;
  
  iVar1 = *(int *)((int)param_1 + 0x10);
  if (iVar1 == 0) {
    FUN_00404a31(param_1);
  }
  else if (iVar1 == 1) {
    FUN_004048d5(param_1);
  }
  else if (iVar1 == 2) {
    FUN_00404c6b(param_1);
  }
  if (*(uint *)((int)param_1 + 0x18) < 0x10) {
    FUN_00404076((int)param_1);
  }
  if (*(int *)((int)param_1 + 0xb0) == 0) {
    FUN_00402be9(*(void **)((int)param_1 + 0x70));
  }
  if ((*(uint *)((int)param_1 + 0x2c) != 0) || (*(int *)((int)param_1 + 0x30) != 0)) {
    if (*(int *)((int)param_1 + 0xb0) == 0) {
      FUN_00404398(param_1,*(uint *)((int)param_1 + 0x2c),*(uint *)((int)param_1 + 0x30));
    }
    FUN_00404520((int)param_1);
  }
  return;
}


// ==== FUN_00404786 @ 00404786 ====

void __thiscall FUN_00404786(void *this,int param_1)

{
  char cVar1;
  int *piVar2;
  int iVar3;
  uint uVar4;
  uint uVar5;
  char *pcVar6;
  char *pcVar7;
  char local_8c [128];
  int local_c;
  undefined4 local_8;
  
  if (*(int *)((int)this + 0xa0) != 0) {
    piVar2 = *(int **)((int)this + 0x94);
    if (piVar2 != (int *)0x0) {
      iVar3 = (**(code **)(*piVar2 + 0x60))(piVar2);
      if (iVar3 != -0x7789fe3e) {
        iVar3 = (**(code **)(**(int **)((int)this + 0x94) + 0x20))
                          (*(int **)((int)this + 0x94),0,*(undefined4 *)((int)this + 0xa0));
        if (iVar3 < 0) {
          local_c = iVar3;
          uVar4 = 0xffffffff;
          pcVar6 = "CD3duContext::_DestroyDXBuffers - Could not detach Z buffer.";
          do {
            pcVar7 = pcVar6;
            if (uVar4 == 0) break;
            uVar4 = uVar4 - 1;
            pcVar7 = pcVar6 + 1;
            cVar1 = *pcVar6;
            pcVar6 = pcVar7;
          } while (cVar1 != '\0');
          uVar4 = ~uVar4;
          pcVar6 = pcVar7 + -uVar4;
          pcVar7 = local_8c;
          for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
            *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
            pcVar6 = pcVar6 + 4;
            pcVar7 = pcVar7 + 4;
          }
          for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
            *pcVar7 = *pcVar6;
            pcVar6 = pcVar6 + 1;
            pcVar7 = pcVar7 + 1;
          }
          local_8 = 0x597;
          pcVar6 = local_8c;
          pcVar7 = local_8c;
          for (iVar3 = 0x22; iVar3 != 0; iVar3 = iVar3 + -1) {
            *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
            pcVar6 = pcVar6 + 4;
            pcVar7 = pcVar7 + 4;
          }
          __CxxThrowException_8(local_8c,&DAT_00414ac0);
        }
      }
    }
  }
  piVar2 = *(int **)((int)this + 0xa0);
  if (piVar2 != (int *)0x0) {
    (**(code **)(*piVar2 + 8))(piVar2);
    *(undefined4 *)((int)this + 0xa0) = 0;
  }
  if ((*(int **)((int)this + 0x90) != (int *)0x0) && (*(int *)((int)this + 0x20) != 0)) {
    if ((*(int *)((int)this + 0x10) == 0) &&
       (piVar2 = (int *)**(int **)((int)this + 0x90), piVar2 != (int *)0x0)) {
      (**(code **)(*piVar2 + 8))(piVar2);
    }
    FUN_0040bc73(*(LPVOID *)((int)this + 0x90));
    *(undefined4 *)((int)this + 0x90) = 0;
  }
  if (param_1 != 0) {
    piVar2 = *(int **)((int)this + 0x8c);
    if (piVar2 != (int *)0x0) {
      (**(code **)(*piVar2 + 8))(piVar2);
      *(undefined4 *)((int)this + 0x8c) = 0;
    }
    piVar2 = *(int **)((int)this + 0x84);
    if (piVar2 != (int *)0x0) {
      (**(code **)(*piVar2 + 8))(piVar2);
      *(undefined4 *)((int)this + 0x84) = 0;
    }
    piVar2 = *(int **)((int)this + 0x88);
    if (piVar2 != (int *)0x0) {
      (**(code **)(*piVar2 + 8))(piVar2);
      *(undefined4 *)((int)this + 0x88) = 0;
    }
    if (*(int *)((int)this + 0x10) == 1) {
      FUN_004061df(*(int *)(*(int *)((int)this + 0x70) + 4));
    }
  }
  return;
}


// ==== FUN_004048d5 @ 004048d5 ====

void __fastcall FUN_004048d5(void *param_1)

{
  char cVar1;
  void *this;
  int *piVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  undefined4 uVar6;
  char *pcVar7;
  char *pcVar8;
  int iVar9;
  int iVar10;
  int iVar11;
  char local_90 [128];
  undefined4 local_10;
  undefined4 local_c;
  void *local_8;
  
  local_8 = *(void **)(*(int *)((int)param_1 + 0x70) + 4);
  if (*(int *)((int)param_1 + 0x8c) != 0) {
    uVar3 = 0xffffffff;
    pcVar7 = "_CreateFullscreenBuffers - Front buffer is already there";
    do {
      pcVar8 = pcVar7;
      if (uVar3 == 0) break;
      uVar3 = uVar3 - 1;
      pcVar8 = pcVar7 + 1;
      cVar1 = *pcVar7;
      pcVar7 = pcVar8;
    } while (cVar1 != '\0');
    uVar3 = ~uVar3;
    local_10 = 0xc8770bd1;
    pcVar7 = pcVar8 + -uVar3;
    pcVar8 = local_90;
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar8 = pcVar8 + 4;
    }
    for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
      *pcVar8 = *pcVar7;
      pcVar7 = pcVar7 + 1;
      pcVar8 = pcVar8 + 1;
    }
    local_c = 0x5c6;
    pcVar7 = local_90;
    pcVar8 = local_90;
    for (iVar5 = 0x22; iVar5 != 0; iVar5 = iVar5 + -1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar8 = pcVar8 + 4;
    }
    __CxxThrowException_8(local_90,&DAT_00414ac0);
  }
  iVar5 = *(int *)((int)param_1 + 0x34);
  iVar11 = *(int *)((int)param_1 + 0x18);
  iVar10 = *(int *)((int)param_1 + 0x38);
  iVar9 = *(int *)((int)param_1 + 0x3c);
  this = (void *)FUN_004026f3(*(int *)((int)param_1 + 0x70));
  iVar5 = FUN_00402448(this,iVar9,iVar10,iVar11,iVar5);
  if (iVar5 == 0) {
    uVar3 = 0xffffffff;
    pcVar7 = "CD3duContext::_CreateFullscreenBuffers - Requested display mode is not valid.";
    do {
      pcVar8 = pcVar7;
      if (uVar3 == 0) break;
      uVar3 = uVar3 - 1;
      pcVar8 = pcVar7 + 1;
      cVar1 = *pcVar7;
      pcVar7 = pcVar8;
    } while (cVar1 != '\0');
    uVar3 = ~uVar3;
    local_10 = 0xc8770bc3;
    pcVar7 = pcVar8 + -uVar3;
    pcVar8 = local_90;
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar8 = pcVar8 + 4;
    }
    for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
      *pcVar8 = *pcVar7;
      pcVar7 = pcVar7 + 1;
      pcVar8 = pcVar8 + 1;
    }
    local_c = 0x5d0;
    pcVar7 = local_90;
    pcVar8 = local_90;
    for (iVar5 = 0x22; iVar5 != 0; iVar5 = iVar5 + -1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar8 = pcVar8 + 4;
    }
    __CxxThrowException_8(local_90,&DAT_00414ac0);
  }
  uVar6 = 0;
  if (((*(int *)((int)param_1 + 0x3c) == 0x140) && (*(int *)((int)param_1 + 0x38) == 200)) &&
     (*(int *)((int)param_1 + 0x18) == 8)) {
    uVar6 = 1;
  }
  FUN_0040611f(local_8,*(int *)((int)param_1 + 0x3c),*(int *)((int)param_1 + 0x38),
               *(int *)((int)param_1 + 0x18),*(int *)((int)param_1 + 0x34),uVar6);
  FUN_00406201(local_8,1,*(int *)((int)param_1 + 0x20));
  piVar2 = (int *)FUN_00406106((int)local_8);
  *(int **)((int)param_1 + 0x8c) = piVar2;
  if (*(int *)((int)param_1 + 0x20) != 0) {
    FUN_00404dd8(param_1,piVar2,0);
    piVar2 = (int *)**(undefined4 **)((int)param_1 + 0x90);
  }
  *(int **)((int)param_1 + 0x94) = piVar2;
  return;
}


// ==== FUN_00404a31 @ 00404a31 ====

void __fastcall FUN_00404a31(void *param_1)

{
  char cVar1;
  void *this;
  undefined4 uVar2;
  int iVar3;
  uint uVar4;
  uint uVar5;
  char *pcVar6;
  undefined4 *puVar7;
  char *pcVar8;
  undefined4 local_10c [5];
  int local_f8;
  uint local_a4;
  char local_90 [128];
  int local_10;
  undefined4 local_c;
  int *local_8;
  
  this = *(void **)(*(int *)((int)param_1 + 0x70) + 4);
  if (*(int *)((int)param_1 + 0x8c) == 0) {
    FUN_00406201(this,0,0);
    uVar2 = FUN_00406106((int)this);
    *(undefined4 *)((int)param_1 + 0x8c) = uVar2;
    iVar3 = (**(code **)(**(int **)((int)param_1 + 0x7c) + 0x10))
                      (*(int **)((int)param_1 + 0x7c),0,(int)param_1 + 0x88,0);
    if (iVar3 < 0) {
      local_10 = iVar3;
      uVar4 = 0xffffffff;
      pcVar6 = "CD3duContext::_CreateWindowedBuffers - Could not create clipper.";
      do {
        pcVar8 = pcVar6;
        if (uVar4 == 0) break;
        uVar4 = uVar4 - 1;
        pcVar8 = pcVar6 + 1;
        cVar1 = *pcVar6;
        pcVar6 = pcVar8;
      } while (cVar1 != '\0');
      uVar4 = ~uVar4;
      pcVar6 = pcVar8 + -uVar4;
      pcVar8 = local_90;
      for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pcVar8 = *(undefined4 *)pcVar6;
        pcVar6 = pcVar6 + 4;
        pcVar8 = pcVar8 + 4;
      }
      for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
        *pcVar8 = *pcVar6;
        pcVar6 = pcVar6 + 1;
        pcVar8 = pcVar8 + 1;
      }
      local_c = 0x609;
      pcVar6 = local_90;
      pcVar8 = local_90;
      for (iVar3 = 0x22; iVar3 != 0; iVar3 = iVar3 + -1) {
        *(undefined4 *)pcVar8 = *(undefined4 *)pcVar6;
        pcVar6 = pcVar6 + 4;
        pcVar8 = pcVar8 + 4;
      }
      __CxxThrowException_8(local_90,&DAT_00414ac0);
    }
    iVar3 = (**(code **)(**(int **)((int)param_1 + 0x88) + 0x20))
                      (*(int **)((int)param_1 + 0x88),0,*(undefined4 *)((int)param_1 + 8));
    if (-1 < iVar3) {
      iVar3 = (**(code **)(**(int **)((int)param_1 + 0x8c) + 0x70))
                        (*(int **)((int)param_1 + 0x8c),*(undefined4 *)((int)param_1 + 0x88));
      if (-1 < iVar3) goto LAB_00404b57;
    }
    local_10 = iVar3;
    uVar4 = 0xffffffff;
    pcVar6 = "CD3duContext::_CreateWindowedBuffers - Could not attach clipper.";
    do {
      pcVar8 = pcVar6;
      if (uVar4 == 0) break;
      uVar4 = uVar4 - 1;
      pcVar8 = pcVar6 + 1;
      cVar1 = *pcVar6;
      pcVar6 = pcVar8;
    } while (cVar1 != '\0');
    uVar4 = ~uVar4;
    pcVar6 = pcVar8 + -uVar4;
    pcVar8 = local_90;
    for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar8 = pcVar8 + 4;
    }
    for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
      *pcVar8 = *pcVar6;
      pcVar6 = pcVar6 + 1;
      pcVar8 = pcVar8 + 1;
    }
    local_c = 0x612;
    pcVar6 = local_90;
    pcVar8 = local_90;
    for (iVar3 = 0x22; iVar3 != 0; iVar3 = iVar3 + -1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar8 = pcVar8 + 4;
    }
    __CxxThrowException_8(local_90,&DAT_00414ac0);
  }
LAB_00404b57:
  uVar4 = *(uint *)((int)param_1 + 0x20);
  if (uVar4 == 0) {
    uVar2 = *(undefined4 *)((int)param_1 + 0x8c);
  }
  else {
    puVar7 = local_10c;
    for (iVar3 = 0x1f; iVar3 != 0; iVar3 = iVar3 + -1) {
      *puVar7 = 0;
      puVar7 = puVar7 + 1;
    }
    local_10c[3] = *(undefined4 *)((int)param_1 + 0x3c);
    local_10c[0] = 0x7c;
    local_10c[2] = *(undefined4 *)((int)param_1 + 0x38);
    local_a4 = *(uint *)((int)param_1 + 0x74) | 0x2040;
    local_10c[1] = 7;
    if (1 < uVar4) {
      local_f8 = uVar4 - 1;
      local_a4 = *(uint *)((int)param_1 + 0x74) | 0x2058;
      local_10c[1] = 0x27;
    }
    iVar3 = (**(code **)(**(int **)((int)param_1 + 0x7c) + 0x18))
                      (*(int **)((int)param_1 + 0x7c),local_10c,&local_8,0);
    if (iVar3 < 0) {
      local_10 = iVar3;
      uVar4 = 0xffffffff;
      pcVar6 = "CD3duContext::_CreateWindowedBuffers - Could not create back buffer(s).";
      do {
        pcVar8 = pcVar6;
        if (uVar4 == 0) break;
        uVar4 = uVar4 - 1;
        pcVar8 = pcVar6 + 1;
        cVar1 = *pcVar6;
        pcVar6 = pcVar8;
      } while (cVar1 != '\0');
      uVar4 = ~uVar4;
      pcVar6 = pcVar8 + -uVar4;
      pcVar8 = local_90;
      for (uVar5 = uVar4 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pcVar8 = *(undefined4 *)pcVar6;
        pcVar6 = pcVar6 + 4;
        pcVar8 = pcVar8 + 4;
      }
      for (uVar4 = uVar4 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
        *pcVar8 = *pcVar6;
        pcVar6 = pcVar6 + 1;
        pcVar8 = pcVar8 + 1;
      }
      local_c = 0x633;
      pcVar6 = local_90;
      pcVar8 = local_90;
      for (iVar3 = 0x22; iVar3 != 0; iVar3 = iVar3 + -1) {
        *(undefined4 *)pcVar8 = *(undefined4 *)pcVar6;
        pcVar6 = pcVar6 + 4;
        pcVar8 = pcVar8 + 4;
      }
      __CxxThrowException_8(local_90,&DAT_00414ac0);
    }
    FUN_00404dd8(param_1,local_8,1);
    **(undefined4 **)((int)param_1 + 0x90) = local_8;
    if (*(int *)((int)param_1 + 0x20) == 1) {
      uVar2 = **(undefined4 **)((int)param_1 + 0x90);
    }
    else {
      uVar2 = (*(undefined4 **)((int)param_1 + 0x90))[1];
    }
  }
  *(undefined4 *)((int)param_1 + 0x94) = uVar2;
  return;
}


// ==== FUN_00404c6b @ 00404c6b ====

void __fastcall FUN_00404c6b(void *param_1)

{
  char cVar1;
  undefined4 uVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  char *pcVar6;
  char *pcVar7;
  char local_114 [128];
  int local_94;
  undefined4 local_90;
  char local_8c [12];
  char local_80 [8];
  undefined4 local_78;
  undefined4 local_74;
  int local_6c;
  uint local_18;
  undefined4 local_c;
  undefined4 local_8;
  
  if (*(int *)((int)param_1 + 0x8c) != 0) {
    uVar3 = 0xffffffff;
    pcVar6 = "_CreateOffScreenBuffers - Front buffer is already there";
    do {
      pcVar7 = pcVar6;
      if (uVar3 == 0) break;
      uVar3 = uVar3 - 1;
      pcVar7 = pcVar6 + 1;
      cVar1 = *pcVar6;
      pcVar6 = pcVar7;
    } while (cVar1 != '\0');
    uVar3 = ~uVar3;
    local_c = 0xc8770bd1;
    pcVar6 = pcVar7 + -uVar3;
    pcVar7 = local_8c;
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar7 = pcVar7 + 4;
    }
    for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
      *pcVar7 = *pcVar6;
      pcVar6 = pcVar6 + 1;
      pcVar7 = pcVar7 + 1;
    }
    local_8 = 0x64b;
    pcVar6 = local_8c;
    pcVar7 = local_114;
    for (iVar5 = 0x22; iVar5 != 0; iVar5 = iVar5 + -1) {
      *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar7 = pcVar7 + 4;
    }
    __CxxThrowException_8(local_114,&DAT_00414ac0);
  }
  pcVar6 = local_8c + 0xc;
  for (iVar5 = 0x1f; iVar5 != 0; iVar5 = iVar5 + -1) {
    pcVar6[0] = '\0';
    pcVar6[1] = '\0';
    pcVar6[2] = '\0';
    pcVar6[3] = '\0';
    pcVar6 = pcVar6 + 4;
  }
  local_74 = *(undefined4 *)((int)param_1 + 0x3c);
  local_78 = *(undefined4 *)((int)param_1 + 0x38);
  local_18 = *(uint *)((int)param_1 + 0x74) | 0x2040;
  local_80[0] = '|';
  local_80[1] = '\0';
  local_80[2] = '\0';
  local_80[3] = '\0';
  local_80[4] = '\a';
  local_80[5] = '\0';
  local_80[6] = '\0';
  local_80[7] = '\0';
  if (*(int *)((int)param_1 + 0x20) != 0) {
    local_18 = *(uint *)((int)param_1 + 0x74) | 0x2058;
    local_80[4] = '\'';
    local_80[5] = '\0';
    local_80[6] = '\0';
    local_80[7] = '\0';
    local_6c = *(int *)((int)param_1 + 0x20);
  }
  iVar5 = (**(code **)(**(int **)((int)param_1 + 0x7c) + 0x18))
                    (*(int **)((int)param_1 + 0x7c),local_8c + 0xc,(int)param_1 + 0x8c,0);
  if (iVar5 < 0) {
    local_94 = iVar5;
    uVar3 = 0xffffffff;
    pcVar6 = "CD3duContext::_CreateOffScreenBuffers - Could not create front buffer.";
    do {
      pcVar7 = pcVar6;
      if (uVar3 == 0) break;
      uVar3 = uVar3 - 1;
      pcVar7 = pcVar6 + 1;
      cVar1 = *pcVar6;
      pcVar6 = pcVar7;
    } while (cVar1 != '\0');
    uVar3 = ~uVar3;
    pcVar6 = pcVar7 + -uVar3;
    pcVar7 = local_114;
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar7 = pcVar7 + 4;
    }
    for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
      *pcVar7 = *pcVar6;
      pcVar6 = pcVar6 + 1;
      pcVar7 = pcVar7 + 1;
    }
    local_90 = 0x661;
    pcVar6 = local_114;
    pcVar7 = local_114;
    for (iVar5 = 0x22; iVar5 != 0; iVar5 = iVar5 + -1) {
      *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar7 = pcVar7 + 4;
    }
    __CxxThrowException_8(local_114,&DAT_00414ac0);
  }
  if (*(int *)((int)param_1 + 0x20) == 0) {
    uVar2 = *(undefined4 *)((int)param_1 + 0x8c);
  }
  else {
    FUN_00404dd8(param_1,*(int **)((int)param_1 + 0x8c),0);
    uVar2 = **(undefined4 **)((int)param_1 + 0x90);
  }
  *(undefined4 *)((int)param_1 + 0x94) = uVar2;
  return;
}


// ==== FUN_00404dd8 @ 00404dd8 ====

void __thiscall FUN_00404dd8(void *this,int *param_1,uint param_2)

{
  char cVar1;
  void *pvVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  char *pcVar6;
  char *pcVar7;
  undefined4 *puVar8;
  undefined4 local_11c [34];
  char local_94 [128];
  int local_14;
  undefined4 local_10;
  uint local_c;
  undefined4 local_8;
  
  pvVar2 = operator_new(*(int *)((int)this + 0x20) << 2);
  *(void **)((int)this + 0x90) = pvVar2;
  if (pvVar2 == (void *)0x0) {
    uVar3 = 0xffffffff;
    pcVar6 = "CD3duContext::_EnumBackBuffers - Could not allocate memory.";
    do {
      pcVar7 = pcVar6;
      if (uVar3 == 0) break;
      uVar3 = uVar3 - 1;
      pcVar7 = pcVar6 + 1;
      cVar1 = *pcVar6;
      pcVar6 = pcVar7;
    } while (cVar1 != '\0');
    uVar3 = ~uVar3;
    local_14 = -0x3788f448;
    pcVar6 = pcVar7 + -uVar3;
    pcVar7 = local_94;
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar7 = pcVar7 + 4;
    }
    for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
      *pcVar7 = *pcVar6;
      pcVar6 = pcVar6 + 1;
      pcVar7 = pcVar7 + 1;
    }
    local_10 = 0x68a;
    pcVar6 = local_94;
    pcVar7 = local_94;
    for (iVar5 = 0x22; iVar5 != 0; iVar5 = iVar5 + -1) {
      *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar7 = pcVar7 + 4;
    }
    __CxxThrowException_8(local_94,&DAT_00414ac0);
  }
  local_8 = *(undefined4 *)((int)this + 0x90);
  local_c = param_2;
  if (param_2 < *(uint *)((int)this + 0x20)) {
    do {
      iVar5 = (**(code **)(*param_1 + 0x24))(param_1,&local_c,&LAB_00404dc2);
      if (iVar5 < 0) {
        local_14 = iVar5;
        uVar3 = 0xffffffff;
        pcVar6 = "CD3duContext::_CreateFullscreenBuffers - Could not enumerate back buffers.";
        do {
          pcVar7 = pcVar6;
          if (uVar3 == 0) break;
          uVar3 = uVar3 - 1;
          pcVar7 = pcVar6 + 1;
          cVar1 = *pcVar6;
          pcVar6 = pcVar7;
        } while (cVar1 != '\0');
        uVar3 = ~uVar3;
        pcVar6 = pcVar7 + -uVar3;
        pcVar7 = local_94;
        for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
          *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
          pcVar6 = pcVar6 + 4;
          pcVar7 = pcVar7 + 4;
        }
        for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
          *pcVar7 = *pcVar6;
          pcVar6 = pcVar6 + 1;
          pcVar7 = pcVar7 + 1;
        }
        local_10 = 0x69a;
        pcVar6 = local_94;
        puVar8 = local_11c;
        for (iVar5 = 0x22; iVar5 != 0; iVar5 = iVar5 + -1) {
          *puVar8 = *(undefined4 *)pcVar6;
          pcVar6 = pcVar6 + 4;
          puVar8 = puVar8 + 1;
        }
        __CxxThrowException_8(local_11c,&DAT_00414ac0);
      }
      param_1 = *(int **)(*(int *)((int)this + 0x90) + local_c * 4);
      local_c = local_c + 1;
    } while (local_c < *(uint *)((int)this + 0x20));
  }
  return;
}


// ==== FUN_00404f1a @ 00404f1a ====

undefined4
FUN_00404f1a(int param_1,undefined4 *param_2,undefined4 *param_3,undefined4 *param_4,
            undefined4 *param_5)

{
  if (param_2 != (undefined4 *)0x0) {
    *param_2 = *(undefined4 *)(param_1 + 0x18);
  }
  if (param_3 != (undefined4 *)0x0) {
    *param_3 = *(undefined4 *)(param_1 + 0x24);
  }
  if (param_4 != (undefined4 *)0x0) {
    *param_4 = *(undefined4 *)(param_1 + 0x1c);
  }
  if (param_5 != (undefined4 *)0x0) {
    *param_5 = *(undefined4 *)(param_1 + 0x28);
  }
  return 0;
}


// ==== FUN_00404f79 @ 00404f79 ====

int FUN_00404f79(int param_1)

{
  int iVar1;
  undefined4 *puVar2;
  undefined4 local_80 [6];
  int local_68;
  
  iVar1 = *(int *)(param_1 + 0x34);
  if (*(int *)(param_1 + 0x34) == 0) {
    puVar2 = local_80;
    for (iVar1 = 0x1f; iVar1 != 0; iVar1 = iVar1 + -1) {
      *puVar2 = 0;
      puVar2 = puVar2 + 1;
    }
    local_80[0] = 0x7c;
    (**(code **)(**(int **)(param_1 + 0x7c) + 0x30))(*(int **)(param_1 + 0x7c),local_80);
    iVar1 = local_68;
  }
  return iVar1;
}


// ==== FUN_00404fb8 @ 00404fb8 ====

void __fastcall FUN_00404fb8(undefined4 *param_1)

{
  param_1[0x5f] = 0;
  param_1[0x60] = 0;
  param_1[0x61] = 0;
  param_1[0x62] = 0;
  param_1[99] = 0;
  param_1[100] = 0;
  *param_1 = 0;
  return;
}


// ==== FUN_00404fe3 @ 00404fe3 ====

void FUN_00404fe3(void)

{
  char cVar1;
  LPCSTR pCVar2;
  int *piVar3;
  bool bVar4;
  int iVar5;
  undefined4 *puVar6;
  char *pcVar7;
  byte *this;
  uint uVar8;
  uint uVar9;
  int unaff_EBP;
  char *pcVar10;
  undefined4 *puVar11;
  
  FUN_0040bc54();
  iVar5 = DAT_00417e4c;
  *(undefined4 *)(unaff_EBP + -0x18) = 0;
  *(undefined4 *)(unaff_EBP + -0x1c) = 0;
  *(undefined4 *)(unaff_EBP + -0x20) = 0;
  *(undefined4 *)(unaff_EBP + -0x10) = 0;
  pCVar2 = *(LPCSTR *)(iVar5 + 0x14);
  *(char **)(unaff_EBP + -0x14) = "CHelInfo::Initialize - Could not get software rasterizer info.";
  FUN_0040a6d7(pCVar2);
  FUN_0040a774();
  if ((((*(int *)(this + 0x17c) == 0) || (*(int *)(this + 0x188) != 0)) &&
      ((*(int *)(this + 0x180) == 0 || (*(int *)(this + 0x18c) != 0)))) &&
     (((*(int *)(this + 0x184) == 0 || (*(int *)(this + 400) != 0)) && (*(int *)this == 0x17c)))) {
LAB_00405353:
    if ((*(int **)(this + 0x188) != (int *)0x0) && (**(int **)(this + 0x188) == 0)) {
      pcVar7 = FUN_004021eb("Microsoft Direct3D RGB Software Emulation");
      **(undefined4 **)(this + 0x188) = pcVar7;
      if (**(int **)(this + 0x188) == 0) goto LAB_004053e3;
    }
    if ((*(int **)(this + 0x18c) != (int *)0x0) && (**(int **)(this + 0x18c) == 0)) {
      pcVar7 = FUN_004021eb("Microsoft Direct3D Reference Rasterizer");
      **(undefined4 **)(this + 0x18c) = pcVar7;
      if (**(int **)(this + 0x18c) == 0) goto LAB_004053e3;
    }
    if ((*(int **)(this + 400) != (int *)0x0) && (**(int **)(this + 400) == 0)) {
      pcVar7 = FUN_004021eb("Microsoft Direct3D Null Rasterizer");
      **(undefined4 **)(this + 400) = pcVar7;
      if (**(int **)(this + 400) == 0) goto LAB_004053e3;
    }
    iVar5 = 0;
  }
  else {
    iVar5 = DirectDrawCreateEx(0,unaff_EBP + -0x18,&DAT_00414350,0);
    if (iVar5 < 0) goto LAB_004053f3;
    iVar5 = (**(code **)(**(int **)(unaff_EBP + -0x18) + 0x50))(*(int **)(unaff_EBP + -0x18),0,8);
    if (iVar5 < 0) goto LAB_004053f3;
    puVar6 = (undefined4 *)(unaff_EBP + -0xa0);
    for (iVar5 = 0x1f; iVar5 != 0; iVar5 = iVar5 + -1) {
      *puVar6 = 0;
      puVar6 = puVar6 + 1;
    }
    *(undefined4 *)(unaff_EBP + -0xa0) = 0x7c;
    *(undefined4 *)(unaff_EBP + -0x98) = 0x40;
    *(undefined4 *)(unaff_EBP + -0x94) = 0x40;
    *(undefined4 *)(unaff_EBP + -0x54) = 0x40;
    *(undefined4 *)(unaff_EBP + -0x9c) = 0x1007;
    *(undefined4 *)(unaff_EBP + -0x38) = 0x2840;
    *(undefined4 *)(unaff_EBP + -0x58) = 0x20;
    *(undefined4 *)(unaff_EBP + -0x4c) = 0x20;
    *(undefined4 *)(unaff_EBP + -0x48) = 0xff0000;
    *(undefined4 *)(unaff_EBP + -0x44) = 0xff00;
    *(undefined4 *)(unaff_EBP + -0x40) = 0xff;
    *(undefined4 *)(unaff_EBP + -0x3c) = 0xff000000;
    iVar5 = (**(code **)**(undefined4 **)(unaff_EBP + -0x18))
                      (*(undefined4 **)(unaff_EBP + -0x18),&DAT_004143b0,unaff_EBP + -0x1c);
    if (iVar5 < 0) goto LAB_004053f3;
    iVar5 = (**(code **)(**(int **)(unaff_EBP + -0x18) + 0x18))
                      (*(int **)(unaff_EBP + -0x18),unaff_EBP + -0xa0,unaff_EBP + -0x20,0);
    if (iVar5 < 0) goto LAB_004053f3;
    bVar4 = false;
    if (*(int *)this != 0x17c) {
      this[0] = 0x7c;
      this[1] = 1;
      this[2] = 0;
      this[3] = 0;
      iVar5 = (**(code **)(**(int **)(unaff_EBP + -0x18) + 0x2c))
                        (*(int **)(unaff_EBP + -0x18),0,this);
      if (iVar5 < 0) goto LAB_004053f3;
      bVar4 = true;
    }
    if ((*(int *)(this + 0x17c) == 0) || (*(int *)(this + 0x188) != 0)) {
LAB_004051f0:
      if ((*(int *)(this + 0x180) != 0) && (*(int *)(this + 0x18c) == 0)) {
        iVar5 = (**(code **)(**(int **)(unaff_EBP + -0x1c) + 0x10))
                          (*(int **)(unaff_EBP + -0x1c),&DAT_00414380,
                           *(undefined4 *)(unaff_EBP + -0x20),unaff_EBP + -0x10);
        if (iVar5 < 0) {
          this[0x180] = 0;
          this[0x181] = 0;
          this[0x182] = 0;
          this[0x183] = 0;
        }
        else {
          puVar6 = operator_new(0x104);
          *(undefined4 **)(unaff_EBP + -0x24) = puVar6;
          *(undefined4 *)(unaff_EBP + -4) = 1;
          if (puVar6 == (undefined4 *)0x0) {
            puVar6 = (undefined4 *)0x0;
          }
          else {
            puVar6 = FUN_004057a9(puVar6);
          }
          *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
          *(undefined4 **)(this + 0x18c) = puVar6;
          if (puVar6 == (undefined4 *)0x0) goto LAB_004053e3;
          iVar5 = (**(code **)(**(int **)(unaff_EBP + -0x10) + 0xc))
                            (*(int **)(unaff_EBP + -0x10),puVar6 + 2);
          if (iVar5 < 0) goto LAB_004053f3;
          piVar3 = *(int **)(unaff_EBP + -0x10);
          if (piVar3 != (int *)0x0) {
            (**(code **)(*piVar3 + 8))(piVar3);
            *(undefined4 *)(unaff_EBP + -0x10) = 0;
          }
          FUN_004054e8(this,-3);
          bVar4 = true;
        }
      }
      if ((*(int *)(this + 0x184) != 0) && (*(int *)(this + 400) == 0)) {
        iVar5 = (**(code **)(**(int **)(unaff_EBP + -0x1c) + 0x10))
                          (*(int **)(unaff_EBP + -0x1c),&DAT_00414370,
                           *(undefined4 *)(unaff_EBP + -0x20),unaff_EBP + -0x10);
        if (iVar5 < 0) {
          this[0x184] = 0;
          this[0x185] = 0;
          this[0x186] = 0;
          this[0x187] = 0;
        }
        else {
          puVar6 = operator_new(0x104);
          *(undefined4 **)(unaff_EBP + -0x24) = puVar6;
          *(undefined4 *)(unaff_EBP + -4) = 2;
          if (puVar6 == (undefined4 *)0x0) {
            puVar6 = (undefined4 *)0x0;
          }
          else {
            puVar6 = FUN_004057a9(puVar6);
          }
          *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
          *(undefined4 **)(this + 400) = puVar6;
          if (puVar6 == (undefined4 *)0x0) goto LAB_004053e3;
          iVar5 = (**(code **)(**(int **)(unaff_EBP + -0x10) + 0xc))
                            (*(int **)(unaff_EBP + -0x10),puVar6 + 2);
          if (iVar5 < 0) goto LAB_004053f3;
          piVar3 = *(int **)(unaff_EBP + -0x10);
          if (piVar3 != (int *)0x0) {
            (**(code **)(*piVar3 + 8))(piVar3);
            *(undefined4 *)(unaff_EBP + -0x10) = 0;
          }
          FUN_004054e8(this,-2);
          bVar4 = true;
        }
      }
      if (bVar4) {
        FUN_0040a6d7(*(LPCSTR *)(DAT_00417e4c + 0x14));
        FUN_0040a97b(*(void **)(DAT_00417e4c + 0x14),this);
      }
      goto LAB_00405353;
    }
    iVar5 = (**(code **)(**(int **)(unaff_EBP + -0x1c) + 0x10))
                      (*(int **)(unaff_EBP + -0x1c),&DAT_004143a0,*(undefined4 *)(unaff_EBP + -0x20)
                       ,unaff_EBP + -0x10);
    if (iVar5 < 0) {
      this[0x17c] = 0;
      this[0x17d] = 0;
      this[0x17e] = 0;
      this[0x17f] = 0;
      goto LAB_004051f0;
    }
    puVar6 = operator_new(0x104);
    *(undefined4 **)(unaff_EBP + -0x24) = puVar6;
    *(undefined4 *)(unaff_EBP + -4) = 0;
    if (puVar6 == (undefined4 *)0x0) {
      puVar6 = (undefined4 *)0x0;
    }
    else {
      puVar6 = FUN_004057a9(puVar6);
    }
    *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
    *(undefined4 **)(this + 0x188) = puVar6;
    if (puVar6 != (undefined4 *)0x0) {
      iVar5 = (**(code **)(**(int **)(unaff_EBP + -0x10) + 0xc))
                        (*(int **)(unaff_EBP + -0x10),puVar6 + 2);
      if (iVar5 < 0) goto LAB_004053f3;
      piVar3 = *(int **)(unaff_EBP + -0x10);
      if (piVar3 != (int *)0x0) {
        (**(code **)(*piVar3 + 8))(piVar3);
        *(undefined4 *)(unaff_EBP + -0x10) = 0;
      }
      FUN_004054e8(this,-4);
      bVar4 = true;
      goto LAB_004051f0;
    }
LAB_004053e3:
    iVar5 = -0x3788f448;
    *(char **)(unaff_EBP + -0x14) = "CHelInfo::Initialize - Out of memory";
  }
LAB_004053f3:
  piVar3 = *(int **)(unaff_EBP + -0x10);
  if (piVar3 != (int *)0x0) {
    (**(code **)(*piVar3 + 8))(piVar3);
  }
  piVar3 = *(int **)(unaff_EBP + -0x1c);
  if (piVar3 != (int *)0x0) {
    (**(code **)(*piVar3 + 8))(piVar3);
  }
  piVar3 = *(int **)(unaff_EBP + -0x20);
  if (piVar3 != (int *)0x0) {
    (**(code **)(*piVar3 + 8))(piVar3);
  }
  piVar3 = *(int **)(unaff_EBP + -0x18);
  if (piVar3 != (int *)0x0) {
    (**(code **)(*piVar3 + 8))(piVar3);
  }
  thunk_FUN_004059f1(*(int *)(DAT_00417e4c + 0x14));
  if (iVar5 < 0) {
    *(int *)(unaff_EBP + -0x2c) = iVar5;
    uVar8 = 0xffffffff;
    pcVar7 = *(char **)(unaff_EBP + -0x14);
    do {
      pcVar10 = pcVar7;
      if (uVar8 == 0) break;
      uVar8 = uVar8 - 1;
      pcVar10 = pcVar7 + 1;
      cVar1 = *pcVar7;
      pcVar7 = pcVar10;
    } while (cVar1 != '\0');
    uVar8 = ~uVar8;
    pcVar7 = pcVar10 + -uVar8;
    pcVar10 = (char *)(unaff_EBP + -0xac);
    for (uVar9 = uVar8 >> 2; uVar9 != 0; uVar9 = uVar9 - 1) {
      *(undefined4 *)pcVar10 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar10 = pcVar10 + 4;
    }
    for (uVar8 = uVar8 & 3; uVar8 != 0; uVar8 = uVar8 - 1) {
      *pcVar10 = *pcVar7;
      pcVar7 = pcVar7 + 1;
      pcVar10 = pcVar10 + 1;
    }
    *(undefined4 *)(unaff_EBP + -0x28) = 0xf4;
    puVar6 = (undefined4 *)(unaff_EBP + -0xac);
    puVar11 = (undefined4 *)(unaff_EBP + -0xac);
    for (iVar5 = 0x22; iVar5 != 0; iVar5 = iVar5 + -1) {
      *puVar11 = *puVar6;
      puVar6 = puVar6 + 1;
      puVar11 = puVar11 + 1;
    }
    __CxxThrowException_8(unaff_EBP + -0xac,&DAT_00414ac0);
  }
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_00405499 @ 00405499 ====

void __fastcall FUN_00405499(int param_1)

{
  LPVOID pvVar1;
  
  pvVar1 = *(LPVOID *)(param_1 + 0x188);
  if (pvVar1 != (LPVOID)0x0) {
    FUN_004057d8();
    FUN_0040bc73(pvVar1);
  }
  pvVar1 = *(LPVOID *)(param_1 + 0x18c);
  if (pvVar1 != (LPVOID)0x0) {
    FUN_004057d8();
    FUN_0040bc73(pvVar1);
  }
  pvVar1 = *(LPVOID *)(param_1 + 400);
  if (pvVar1 != (LPVOID)0x0) {
    FUN_004057d8();
    FUN_0040bc73(pvVar1);
  }
  return;
}


// ==== FUN_004054e8 @ 004054e8 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __thiscall FUN_004054e8(void *this,int param_1)

{
  char cVar1;
  int iVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  char *pcVar6;
  undefined4 *puVar7;
  char *pcVar8;
  char local_130 [128];
  int local_b0;
  undefined4 local_ac;
  undefined4 local_a8 [18];
  undefined4 local_60;
  undefined4 local_5c;
  undefined4 local_54;
  undefined4 local_50;
  undefined4 local_4c;
  undefined4 local_48;
  undefined4 local_44;
  undefined4 local_40;
  int *local_2c;
  int *local_28;
  int local_24;
  undefined4 local_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  int *local_10;
  char *local_c;
  int *local_8;
  
  local_8 = (int *)0x0;
  local_10 = (int *)0x0;
  FUN_00405793(&local_2c);
  local_c = "CHelInfo::GenerateSurfaceFormatList - Could not get software rasterizer info.";
  if (param_1 == -4) {
    local_20 = _DAT_004143a0;
    uStack_1c = DAT_004143a4;
    iVar5 = *(int *)((int)this + 0x188);
    uStack_18 = DAT_004143a8;
    uStack_14 = DAT_004143ac;
  }
  else if (param_1 == -3) {
    local_20 = _DAT_00414380;
    uStack_1c = DAT_00414384;
    iVar5 = *(int *)((int)this + 0x18c);
    uStack_18 = DAT_00414388;
    uStack_14 = DAT_0041438c;
  }
  else {
    if (param_1 != -2) {
      return;
    }
    local_20 = _DAT_00414370;
    uStack_1c = DAT_00414374;
    iVar5 = *(int *)((int)this + 400);
    uStack_18 = DAT_00414378;
    uStack_14 = DAT_0041437c;
  }
  iVar2 = DirectDrawCreateEx(0,&local_28,&DAT_00414350,0);
  if (((-1 < iVar2) && (iVar2 = (**(code **)(*local_28 + 0x50))(local_28,0,8), -1 < iVar2)) &&
     (iVar2 = (**(code **)*local_28)(local_28,&DAT_004143b0,&local_2c), -1 < iVar2)) {
    puVar7 = local_a8;
    for (iVar2 = 0x1f; iVar2 != 0; iVar2 = iVar2 + -1) {
      *puVar7 = 0;
      puVar7 = puVar7 + 1;
    }
    local_a8[0] = 0x7c;
    local_a8[2] = 0x40;
    local_a8[3] = 0x40;
    local_5c = 0x40;
    local_a8[1] = 0x1007;
    local_40 = 0x2840;
    local_60 = 0x20;
    local_54 = 0x20;
    local_50 = 0xff0000;
    local_4c = 0xff00;
    local_48 = 0xff;
    local_44 = 0xff000000;
    iVar2 = (**(code **)(*local_28 + 0x18))(local_28,local_a8,&local_8,0);
    if (((-1 < iVar2) && (iVar2 = (**(code **)(*local_8 + 0x58))(local_8,local_a8), -1 < iVar2)) &&
       (iVar2 = (**(code **)(*local_2c + 0x10))(local_2c,&local_20,local_8,&local_10), -1 < iVar2))
    {
      local_24 = iVar5 + 0xf4;
      iVar2 = (**(code **)(*local_2c + 0x18))(local_2c,&local_20,FUN_00405751,&local_2c);
      if (-1 < iVar2) {
        if (*(int *)(iVar5 + 0xf8) != 0) {
          iVar2 = (**(code **)(*local_10 + 0x10))(local_10,FUN_00405751,&local_2c);
          if (iVar2 < 0) goto LAB_004056ba;
          if (*(int *)(iVar5 + 0xf8) != 0) {
            *(undefined4 *)(iVar5 + 4) = 1;
            goto LAB_004056ba;
          }
        }
        iVar2 = -0x3788f428;
        local_c = "CHelInfo::GenerateSurfaceFormatList - ZBuffer format enumeration failed.";
      }
    }
  }
LAB_004056ba:
  if (local_10 != (int *)0x0) {
    (**(code **)(*local_10 + 8))(local_10);
  }
  if (local_2c != (int *)0x0) {
    (**(code **)(*local_2c + 8))(local_2c);
  }
  if (local_8 != (int *)0x0) {
    (**(code **)(*local_8 + 8))(local_8);
  }
  if (local_28 != (int *)0x0) {
    (**(code **)(*local_28 + 8))(local_28);
  }
  if (iVar2 < 0) {
    uVar3 = 0xffffffff;
    local_b0 = iVar2;
    pcVar6 = local_c;
    do {
      pcVar8 = pcVar6;
      if (uVar3 == 0) break;
      uVar3 = uVar3 - 1;
      pcVar8 = pcVar6 + 1;
      cVar1 = *pcVar6;
      pcVar6 = pcVar8;
    } while (cVar1 != '\0');
    uVar3 = ~uVar3;
    pcVar6 = pcVar8 + -uVar3;
    pcVar8 = local_130;
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar8 = pcVar8 + 4;
    }
    for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
      *pcVar8 = *pcVar6;
      pcVar6 = pcVar6 + 1;
      pcVar8 = pcVar8 + 1;
    }
    local_ac = 0x156;
    pcVar6 = local_130;
    pcVar8 = local_130;
    for (iVar5 = 0x22; iVar5 != 0; iVar5 = iVar5 + -1) {
      *(undefined4 *)pcVar8 = *(undefined4 *)pcVar6;
      pcVar6 = pcVar6 + 4;
      pcVar8 = pcVar8 + 4;
    }
    __CxxThrowException_8(local_130,&DAT_00414ac0);
  }
  return;
}


// ==== FUN_00405751 @ 00405751 ====

bool FUN_00405751(char *param_1,undefined4 *param_2)

{
  int iVar1;
  
  iVar1 = FUN_004024c7((void *)param_2[2],param_1,(int *)*param_2,(int *)param_2[1]);
  if (iVar1 != 0) {
    *(undefined4 *)(param_2[2] + 4) = 1;
  }
  else {
    *(undefined4 *)(param_2[2] + 4) = 0;
  }
  return iVar1 != 0;
}


// ==== FUN_00405793 @ 00405793 ====

undefined4 * __fastcall FUN_00405793(undefined4 *param_1)

{
  *param_1 = 0;
  param_1[1] = 0;
  param_1[2] = 0;
  param_1[3] = 0;
  param_1[4] = 0;
  param_1[5] = 0;
  param_1[6] = 0;
  return param_1;
}


// ==== FUN_004057a9 @ 004057a9 ====

undefined4 * __fastcall FUN_004057a9(undefined4 *param_1)

{
  int iVar1;
  undefined4 *puVar2;
  
  param_1[0x3e] = 0;
  param_1[0x3f] = 0;
  param_1[0x40] = 0;
  param_1[0x3d] = &PTR_FUN_004132c8;
  *param_1 = 0;
  puVar2 = param_1 + 2;
  for (iVar1 = 0x3b; iVar1 != 0; iVar1 = iVar1 + -1) {
    *puVar2 = 0;
    puVar2 = puVar2 + 1;
  }
  param_1[1] = 0;
  return param_1;
}


// ==== FUN_004057d8 @ 004057d8 ====

void FUN_004057d8(void)

{
  LPVOID pvVar1;
  undefined4 *extraout_ECX;
  int unaff_EBP;
  
  FUN_0040bc54();
  *(undefined4 **)(unaff_EBP + -0x10) = extraout_ECX;
  pvVar1 = (LPVOID)*extraout_ECX;
  *(undefined4 *)(unaff_EBP + -4) = 0;
  FUN_0040bc73(pvVar1);
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  extraout_ECX[0x3d] = &PTR_FUN_004130c0;
  FUN_004016e5((int)(extraout_ECX + 0x3d));
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_00405817 @ 00405817 ====

void __fastcall FUN_00405817(undefined1 *param_1)

{
  *(undefined4 *)(param_1 + 0x104) = 0xffffffff;
  *(undefined4 *)(param_1 + 0x108) = 0xffffffff;
  *param_1 = 0;
  *(undefined4 *)(param_1 + 0x10c) = 0;
  *(undefined4 *)(param_1 + 0x114) = 0;
  return;
}


// ==== FUN_00405838 @ 00405838 ====

bool __fastcall FUN_00405838(int param_1)

{
  return *(int *)(param_1 + 0x104) != -1;
}


// ==== FUN_00405845 @ 00405845 ====

undefined4 __fastcall FUN_00405845(int param_1)

{
  return *(undefined4 *)(param_1 + 0x114);
}


// ==== FUN_0040584c @ 0040584c ====

undefined4 __fastcall FUN_0040584c(int param_1)

{
  return *(undefined4 *)(param_1 + 0x110);
}


// ==== FUN_00405853 @ 00405853 ====

DWORD __thiscall FUN_00405853(void *this,LPCSTR param_1)

{
  char cVar1;
  HANDLE pvVar2;
  DWORD DVar3;
  DWORD dwMaximumSizeLow;
  char *pcVar4;
  uint uVar5;
  uint uVar6;
  int iVar7;
  char *pcVar8;
  LPCSTR pCVar9;
  char *pcVar10;
  bool bVar11;
  
  if (param_1 == (LPCSTR)0x0) {
    return 0x80070057;
  }
  if (*(int *)((int)this + 0x104) != -1) {
    FUN_004059f1((int)this);
  }
  uVar5 = 0xffffffff;
  pCVar9 = param_1;
  do {
    pcVar4 = pCVar9;
    if (uVar5 == 0) break;
    uVar5 = uVar5 - 1;
    pcVar4 = pCVar9 + 1;
    cVar1 = *pCVar9;
    pCVar9 = pcVar4;
  } while (cVar1 != '\0');
  uVar5 = ~uVar5;
  pcVar4 = pcVar4 + -uVar5;
  pcVar8 = this;
  for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
    *(undefined4 *)pcVar8 = *(undefined4 *)pcVar4;
    pcVar4 = pcVar4 + 4;
    pcVar8 = pcVar8 + 4;
  }
  for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
    *pcVar8 = *pcVar4;
    pcVar4 = pcVar4 + 1;
    pcVar8 = pcVar8 + 1;
  }
  *(undefined4 *)((int)this + 0x114) = 0;
  pvVar2 = CreateFileA(param_1,0xc0000000,0,(LPSECURITY_ATTRIBUTES)0x0,4,0x10000080,(HANDLE)0x0);
  *(HANDLE *)((int)this + 0x104) = pvVar2;
  if (pvVar2 != (HANDLE)0xffffffff) {
    DVar3 = GetFileSize(pvVar2,(LPDWORD)0x0);
    *(DWORD *)((int)this + 0x110) = DVar3;
    if (0x27 < DVar3) {
      dwMaximumSizeLow = DVar3 + 0xfff & 0xfffff000;
    }
    else {
      dwMaximumSizeLow = 0x1000;
    }
    *(DWORD *)((int)this + 0x110) = dwMaximumSizeLow;
    pvVar2 = CreateFileMappingA(*(HANDLE *)((int)this + 0x104),(LPSECURITY_ATTRIBUTES)0x0,4,0,
                                dwMaximumSizeLow,(LPCSTR)0x0);
    *(HANDLE *)((int)this + 0x108) = pvVar2;
    if (pvVar2 != (HANDLE)0xffffffff) {
      pcVar4 = MapViewOfFile(pvVar2,0xf001f,0,0,*(SIZE_T *)((int)this + 0x110));
      *(char **)((int)this + 0x10c) = pcVar4;
      if (pcVar4 != (char *)0x0) {
        if (0x27 < DVar3) {
          iVar7 = 8;
          bVar11 = true;
          pcVar8 = pcVar4;
          pcVar10 = (char *)&DAT_00414008;
          do {
            if (iVar7 == 0) break;
            iVar7 = iVar7 + -1;
            bVar11 = *pcVar8 == *pcVar10;
            pcVar8 = pcVar8 + 1;
            pcVar10 = pcVar10 + 1;
          } while (bVar11);
          if ((((!bVar11) || (*(int *)(pcVar4 + 8) != 0)) || (*(int *)(pcVar4 + 0x14) != 0x10)) ||
             ((*(uint *)(pcVar4 + 0x18) < 0x28 ||
              (bVar11 = false, *(uint *)((int)this + 0x110) < *(uint *)(pcVar4 + 0x18))))) {
            uVar5 = *(uint *)((int)this + 0x110);
            pcVar8 = pcVar4;
            for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
              pcVar8[0] = '\0';
              pcVar8[1] = '\0';
              pcVar8[2] = '\0';
              pcVar8[3] = '\0';
              pcVar8 = pcVar8 + 4;
            }
            bVar11 = true;
            for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
              *pcVar8 = '\0';
              pcVar8 = pcVar8 + 1;
            }
          }
          if (!bVar11) {
            return 0;
          }
        }
        *(undefined4 *)pcVar4 = DAT_00414008;
        *(undefined4 *)(pcVar4 + 4) = DAT_0041400c;
        pcVar4[8] = '\0';
        pcVar4[9] = '\0';
        pcVar4[10] = '\0';
        pcVar4[0xb] = '\0';
        pcVar4[0xc] = '\0';
        pcVar4[0xd] = '\0';
        pcVar4[0xe] = '\0';
        pcVar4[0xf] = '\0';
        pcVar4[0x10] = '\0';
        pcVar4[0x11] = '\0';
        pcVar4[0x12] = '\0';
        pcVar4[0x13] = '\0';
        pcVar4[0x14] = '\x10';
        pcVar4[0x15] = '\0';
        pcVar4[0x16] = '\0';
        pcVar4[0x17] = '\0';
        pcVar4[0x18] = '(';
        pcVar4[0x19] = '\0';
        pcVar4[0x1a] = '\0';
        pcVar4[0x1b] = '\0';
        pcVar4[0x1c] = '\0';
        pcVar4[0x1d] = '\0';
        pcVar4[0x1e] = '\0';
        pcVar4[0x1f] = '\0';
        pcVar4[0x20] = '\0';
        pcVar4[0x21] = '\0';
        pcVar4[0x22] = '\0';
        pcVar4[0x23] = '\0';
        pcVar4[0x24] = '\0';
        pcVar4[0x25] = '\0';
        pcVar4[0x26] = '\0';
        pcVar4[0x27] = '\0';
        return 0;
      }
    }
  }
  DVar3 = GetLastError();
  if ((int)DVar3 < 1) {
    DVar3 = GetLastError();
  }
  else {
    DVar3 = GetLastError();
    DVar3 = DVar3 & 0xffff | 0x80070000;
  }
  FUN_004059f1((int)this);
  return DVar3;
}


// ==== FUN_004059f1 @ 004059f1 ====

undefined4 __fastcall FUN_004059f1(int param_1)

{
  if (*(int *)(param_1 + 0x104) != -1) {
    if (*(int *)(param_1 + 0x108) != -1) {
      if (*(LPCVOID *)(param_1 + 0x10c) != (LPCVOID)0x0) {
        UnmapViewOfFile(*(LPCVOID *)(param_1 + 0x10c));
        *(undefined4 *)(param_1 + 0x10c) = 0;
      }
      CloseHandle(*(HANDLE *)(param_1 + 0x108));
      *(undefined4 *)(param_1 + 0x108) = 0xffffffff;
    }
    CloseHandle(*(HANDLE *)(param_1 + 0x104));
    *(undefined4 *)(param_1 + 0x104) = 0xffffffff;
  }
  return 0;
}


// ==== FUN_00405a4c @ 00405a4c ====

undefined4 __fastcall FUN_00405a4c(LPCSTR param_1)

{
  param_1[0x114] = '\x01';
  param_1[0x115] = '\0';
  param_1[0x116] = '\0';
  param_1[0x117] = '\0';
  if (*(int *)(param_1 + 0x104) != -1) {
    FUN_004059f1((int)param_1);
    DeleteFileA(param_1);
  }
  return 0;
}


// ==== FUN_00405a72 @ 00405a72 ====

undefined4 FUN_00405a72(void)

{
  return 8;
}


// ==== FUN_00405a76 @ 00405a76 ====

int __thiscall FUN_00405a76(void *this,undefined4 param_1,int param_2)

{
  uint uVar1;
  LPCVOID lpBaseAddress;
  int iVar2;
  HANDLE hFileMappingObject;
  LPVOID pvVar3;
  undefined4 *puVar4;
  uint dwMaximumSizeLow;
  
  lpBaseAddress = *(LPCVOID *)((int)this + 0x10c);
  if (lpBaseAddress != (LPCVOID)0x0) {
    iVar2 = *(int *)((int)lpBaseAddress + 0x18);
    uVar1 = iVar2 + 0x10 + param_2;
    if (uVar1 <= *(uint *)((int)this + 0x110)) {
LAB_00405b1c:
      *(uint *)(*(int *)((int)this + 0x10c) + 0x18) = uVar1;
      puVar4 = (undefined4 *)(iVar2 + *(int *)((int)this + 0x10c));
      puVar4[1] = 0;
      puVar4[2] = 0;
      *puVar4 = param_1;
      puVar4[3] = param_2;
      return iVar2;
    }
    dwMaximumSizeLow = uVar1 + 0xfff & 0xfffff000;
    UnmapViewOfFile(lpBaseAddress);
    *(undefined4 *)((int)this + 0x10c) = 0;
    CloseHandle(*(HANDLE *)((int)this + 0x108));
    *(undefined4 *)((int)this + 0x108) = 0xffffffff;
    hFileMappingObject =
         CreateFileMappingA(*(HANDLE *)((int)this + 0x104),(LPSECURITY_ATTRIBUTES)0x0,4,0,
                            dwMaximumSizeLow,(LPCSTR)0x0);
    *(HANDLE *)((int)this + 0x108) = hFileMappingObject;
    if (hFileMappingObject != (HANDLE)0xffffffff) {
      *(uint *)((int)this + 0x110) = dwMaximumSizeLow;
      pvVar3 = MapViewOfFile(hFileMappingObject,0xf001f,0,0,dwMaximumSizeLow);
      *(LPVOID *)((int)this + 0x10c) = pvVar3;
      if (pvVar3 != (LPVOID)0x0) goto LAB_00405b1c;
    }
    FUN_00405a4c(this);
  }
  return 0;
}


// ==== FUN_00405b49 @ 00405b49 ====

bool __thiscall FUN_00405b49(void *this,uint param_1)

{
  int iVar1;
  char cVar2;
  
  iVar1 = *(int *)((int)this + 0x10c);
  if (((iVar1 == 0) || (param_1 < 8)) || (*(int *)(iVar1 + 0x18) - 0x10U < param_1)) {
    cVar2 = '\0';
  }
  else {
    cVar2 = '\x01' - ((*(int *)(iVar1 + 0x18) - *(int *)(param_1 + 0xc + iVar1)) - 0x10U < param_1);
  }
  return (bool)cVar2;
}


// ==== FUN_00405b7b @ 00405b7b ====

undefined4 __thiscall FUN_00405b7b(void *this,uint param_1)

{
  bool bVar1;
  undefined3 extraout_var;
  
  if (*(int *)((int)this + 0x10c) != 0) {
    bVar1 = FUN_00405b49(this,param_1);
    if (CONCAT31(extraout_var,bVar1) != 0) {
      return *(undefined4 *)(*(int *)((int)this + 0x10c) + param_1);
    }
    FUN_00405a4c(this);
  }
  return 0;
}


// ==== FUN_00405baf @ 00405baf ====

int __thiscall FUN_00405baf(void *this,uint param_1,undefined4 *param_2)

{
  bool bVar1;
  undefined3 extraout_var;
  
  if (*(int *)((int)this + 0x10c) != 0) {
    bVar1 = FUN_00405b49(this,param_1);
    if (CONCAT31(extraout_var,bVar1) != 0) {
      if (param_2 != (undefined4 *)0x0) {
        *param_2 = *(undefined4 *)(param_1 + 0xc + *(int *)((int)this + 0x10c));
      }
      return param_1 + 0x10 + *(int *)((int)this + 0x10c);
    }
    FUN_00405a4c(this);
  }
  if (param_2 != (undefined4 *)0x0) {
    *param_2 = 0;
  }
  return 0;
}


// ==== FUN_00405c03 @ 00405c03 ====

void __thiscall FUN_00405c03(void *this,uint param_1,undefined4 *param_2)

{
  FUN_00405baf(this,param_1,param_2);
  return;
}


// ==== FUN_00405c13 @ 00405c13 ====

undefined4 __thiscall FUN_00405c13(void *this,uint param_1)

{
  bool bVar1;
  undefined3 extraout_var;
  
  if (*(int *)((int)this + 0x10c) != 0) {
    bVar1 = FUN_00405b49(this,param_1);
    if (CONCAT31(extraout_var,bVar1) != 0) {
      return *(undefined4 *)(*(int *)((int)this + 0x10c) + 4 + param_1);
    }
    FUN_00405a4c(this);
  }
  return 0;
}


// ==== FUN_00405c48 @ 00405c48 ====

void __thiscall FUN_00405c48(void *this,uint param_1,uint param_2)

{
  bool bVar1;
  undefined3 extraout_var;
  undefined3 extraout_var_00;
  
  if (*(int *)((int)this + 0x10c) != 0) {
    bVar1 = FUN_00405b49(this,param_1);
    if ((CONCAT31(extraout_var,bVar1) == 0) ||
       ((param_2 != 0 && (bVar1 = FUN_00405b49(this,param_2), CONCAT31(extraout_var_00,bVar1) == 0))
       )) {
      FUN_00405a4c(this);
    }
    else {
      *(uint *)(param_1 + 4 + *(int *)((int)this + 0x10c)) = param_2;
    }
    return;
  }
  return;
}


// ==== FUN_00405c91 @ 00405c91 ====

undefined4 __thiscall FUN_00405c91(void *this,uint param_1)

{
  bool bVar1;
  undefined3 extraout_var;
  
  if (*(int *)((int)this + 0x10c) != 0) {
    bVar1 = FUN_00405b49(this,param_1);
    if (CONCAT31(extraout_var,bVar1) != 0) {
      return *(undefined4 *)(*(int *)((int)this + 0x10c) + 8 + param_1);
    }
    FUN_00405a4c(this);
  }
  return 0;
}


// ==== FUN_00405cc6 @ 00405cc6 ====

void __thiscall FUN_00405cc6(void *this,uint param_1,uint param_2)

{
  bool bVar1;
  undefined3 extraout_var;
  undefined3 extraout_var_00;
  
  if (*(int *)((int)this + 0x10c) != 0) {
    bVar1 = FUN_00405b49(this,param_1);
    if ((CONCAT31(extraout_var,bVar1) == 0) ||
       ((param_2 != 0 && (bVar1 = FUN_00405b49(this,param_2), CONCAT31(extraout_var_00,bVar1) == 0))
       )) {
      FUN_00405a4c(this);
    }
    else {
      *(uint *)(param_1 + 8 + *(int *)((int)this + 0x10c)) = param_2;
    }
    return;
  }
  return;
}


// ==== FUN_00405d0f @ 00405d0f ====

uint __thiscall FUN_00405d0f(void *this,uint param_1,int param_2)

{
  uint uVar1;
  int iVar2;
  
  uVar1 = FUN_00405c13(this,param_1);
  while( true ) {
    if (uVar1 == 0) {
      return 0;
    }
    iVar2 = FUN_00405b7b(this,uVar1);
    if (param_2 == iVar2) break;
    uVar1 = FUN_00405c91(this,uVar1);
  }
  return uVar1;
}


// ==== FUN_00405d41 @ 00405d41 ====

uint __thiscall FUN_00405d41(void *this,uint param_1,int param_2,char *param_3,uint param_4)

{
  uint uVar1;
  int iVar2;
  char *pcVar3;
  uint uVar4;
  char *pcVar5;
  bool bVar6;
  
  uVar1 = FUN_00405c13(this,param_1);
  do {
    if (uVar1 == 0) {
      return 0;
    }
    iVar2 = FUN_00405b7b(this,uVar1);
    if ((param_2 == iVar2) &&
       (pcVar3 = (char *)FUN_00405c03(this,uVar1,&param_1), param_4 == param_1)) {
      bVar6 = true;
      uVar4 = param_4;
      pcVar5 = param_3;
      do {
        if (uVar4 == 0) break;
        uVar4 = uVar4 - 1;
        bVar6 = *pcVar5 == *pcVar3;
        pcVar5 = pcVar5 + 1;
        pcVar3 = pcVar3 + 1;
      } while (bVar6);
      if (bVar6) {
        return uVar1;
      }
    }
    uVar1 = FUN_00405c91(this,uVar1);
  } while( true );
}


// ==== FUN_00405d9f @ 00405d9f ====

undefined4 __cdecl FUN_00405d9f(byte *param_1,int param_2,int *param_3,byte *param_4,int param_5)

{
  byte *pbVar1;
  undefined4 uVar2;
  byte *pbVar3;
  byte *pbVar4;
  byte *pbVar5;
  int iVar6;
  
  pbVar5 = param_4;
  if (param_4 == (byte *)0x0) {
    uVar2 = 0x80070057;
  }
  else {
    if (param_2 == -1) {
      param_4 = (byte *)0xffffffff;
    }
    else {
      param_4 = param_1 + param_2;
    }
    pbVar4 = pbVar5 + param_5;
    pbVar3 = param_1;
    while (pbVar1 = pbVar3, pbVar3 = pbVar1, pbVar5 < pbVar4) {
      if (param_4 <= pbVar1) {
        return 0x80004005;
      }
      iVar6 = 0;
      if (param_1 != (byte *)0x0) {
        *pbVar1 = 0;
      }
      pbVar3 = pbVar1 + 1;
      do {
        if (pbVar4 <= pbVar5) goto LAB_00405e15;
        if (*pbVar5 != 0) {
          if (param_4 <= pbVar3) {
            return 0x80004005;
          }
          if (param_1 != (byte *)0x0) {
            *pbVar3 = *pbVar5;
            *pbVar1 = *pbVar1 | '\x01' << ((byte)iVar6 & 0x1f);
          }
          pbVar3 = pbVar3 + 1;
        }
        iVar6 = iVar6 + 1;
        pbVar5 = pbVar5 + 1;
      } while (iVar6 < 8);
    }
LAB_00405e15:
    if (param_3 != (int *)0x0) {
      *param_3 = (int)pbVar3 - (int)param_1;
    }
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_00405e2f @ 00405e2f ====

undefined4 __cdecl FUN_00405e2f(byte *param_1,int param_2,byte *param_3,int param_4,int *param_5)

{
  byte bVar1;
  byte *pbVar2;
  undefined4 uVar3;
  uint uVar4;
  byte *pbVar5;
  
  if ((param_1 == (byte *)0x0) || (param_3 == (byte *)0x0)) {
    uVar3 = 0x80070057;
  }
  else {
    pbVar5 = param_1 + param_2;
    pbVar2 = param_3;
    while (param_1 < pbVar5) {
      if (param_3 + param_4 <= pbVar2) {
        return 0x80004005;
      }
      bVar1 = *pbVar2;
      pbVar2 = pbVar2 + 1;
      for (uVar4 = bVar1 + 0x100; 1 < uVar4; uVar4 = uVar4 >> 1) {
        if (pbVar5 <= param_1) goto LAB_00405e8e;
        if ((uVar4 & 1) == 0) {
          *param_1 = 0;
        }
        else {
          if (param_3 + param_4 <= pbVar2) {
            return 0x80004005;
          }
          *param_1 = *pbVar2;
          pbVar2 = pbVar2 + 1;
        }
        param_1 = param_1 + 1;
      }
    }
LAB_00405e8e:
    if (param_5 != (int *)0x0) {
      *param_5 = (int)pbVar2 - (int)param_3;
    }
    uVar3 = 0;
  }
  return uVar3;
}


// ==== FUN_00405eae @ 00405eae ====

void __fastcall FUN_00405eae(undefined4 *param_1)

{
  *param_1 = 0;
  param_1[0x18] = 0;
  param_1[0x19] = 0;
  param_1[0x1a] = 0;
  param_1[0x17] = &PTR_FUN_00414010;
  param_1[0x1b] = 0;
  param_1[0x15] = 0;
  param_1[0x16] = 0;
  param_1[1] = 0;
  param_1[2] = 0;
  param_1[0x12] = 0;
  param_1[0x13] = 0;
  param_1[0x14] = 0;
  param_1[8] = 0;
  param_1[9] = 0;
  param_1[0x1c] = 1;
  param_1[0xe] = 0;
  param_1[0xf] = 0;
  param_1[0x11] = 0;
  param_1[0x10] = 0;
  param_1[10] = 0;
  param_1[0xb] = 0;
  param_1[0xc] = 0;
  param_1[0xd] = 0;
  return;
}


// ==== FUN_00405f02 @ 00405f02 ====

void FUN_00405f02(void)

{
  LPVOID pvVar1;
  int *piVar2;
  int extraout_ECX;
  int unaff_EBP;
  
  FUN_0040bc54();
  *(int *)(unaff_EBP + -0x10) = extraout_ECX;
  pvVar1 = *(LPVOID *)(extraout_ECX + 8);
  *(undefined4 *)(unaff_EBP + -4) = 0;
  FUN_0040bc73(pvVar1);
  FUN_0040bc73(*(LPVOID *)(extraout_ECX + 0x48));
  FUN_0040bc73(*(LPVOID *)(extraout_ECX + 0x4c));
  FUN_0040bc73(*(LPVOID *)(extraout_ECX + 0x50));
  piVar2 = *(int **)(extraout_ECX + 0x24);
  if (piVar2 != (int *)0x0) {
    (**(code **)(*piVar2 + 8))(piVar2);
  }
  FUN_004061df(extraout_ECX);
  piVar2 = *(int **)(extraout_ECX + 0x20);
  if (piVar2 != (int *)0x0) {
    (**(code **)(*piVar2 + 8))(piVar2);
  }
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  *(undefined4 *)(extraout_ECX + 0x5c) = &PTR_FUN_00414028;
  FUN_00406ed9(extraout_ECX + 0x5c);
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_00405f7b @ 00405f7b ====

void __fastcall FUN_00405f7b(undefined4 *param_1)

{
  *param_1 = &PTR_FUN_00414028;
  FUN_00406ed9((int)param_1);
  return;
}


// ==== FUN_00405f86 @ 00405f86 ====

void __thiscall FUN_00405f86(void *this,int param_1,uint param_2,int param_3,int param_4)

{
  char cVar1;
  int iVar2;
  uint uVar3;
  uint uVar4;
  char *pcVar5;
  char *pcVar6;
  _OSVERSIONINFOA local_120;
  char local_8c [128];
  int local_c;
  undefined4 local_8;
  
  if ((param_2 & 0x10) == 0) {
    if (param_4 != 0) {
      *(int *)((int)this + 0x38) = *(int *)((int)this + 0x38) + -1;
    }
    if (*(int *)((int)this + 0x38) != 0) {
      return;
    }
  }
  else if (param_4 == 0) {
    *(int *)((int)this + 0x38) = *(int *)((int)this + 0x38) + 1;
  }
  if (param_3 != 0) {
    local_120.dwOSVersionInfoSize = 0x94;
    GetVersionExA(&local_120);
    if ((((local_120.dwMajorVersion == 4) && (local_120.dwMinorVersion != 0)) ||
        (4 < local_120.dwMajorVersion)) &&
       ((local_120.dwPlatformId == 1 ||
        ((4 < local_120.dwMajorVersion && (local_120.dwPlatformId == 2)))))) {
      iVar2 = (**(code **)(**(int **)((int)this + 0x20) + 0x50))
                        (*(int **)((int)this + 0x20),param_3,0x80);
      if (iVar2 < 0) {
        local_c = iVar2;
        uVar3 = 0xffffffff;
        pcVar5 = "CDDrawDeviceNode - SetCooperativeLevel failed to set focus window.";
        do {
          pcVar6 = pcVar5;
          if (uVar3 == 0) break;
          uVar3 = uVar3 - 1;
          pcVar6 = pcVar5 + 1;
          cVar1 = *pcVar5;
          pcVar5 = pcVar6;
        } while (cVar1 != '\0');
        uVar3 = ~uVar3;
        pcVar5 = pcVar6 + -uVar3;
        pcVar6 = local_8c;
        for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
          *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
          pcVar5 = pcVar5 + 4;
          pcVar6 = pcVar6 + 4;
        }
        for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
          *pcVar6 = *pcVar5;
          pcVar5 = pcVar5 + 1;
          pcVar6 = pcVar6 + 1;
        }
        local_8 = 0x53;
        pcVar5 = local_8c;
        pcVar6 = local_8c;
        for (iVar2 = 0x22; iVar2 != 0; iVar2 = iVar2 + -1) {
          *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
          pcVar5 = pcVar5 + 4;
          pcVar6 = pcVar6 + 4;
        }
        __CxxThrowException_8(local_8c,&DAT_00414ac0);
      }
      if (param_1 != 0) {
        param_2 = param_2 | 0x100;
      }
    }
  }
  local_c = (**(code **)(**(int **)((int)this + 0x20) + 0x50))
                      (*(int **)((int)this + 0x20),param_1,param_2);
  if (local_c < 0) {
    uVar3 = 0xffffffff;
    pcVar5 = "CDDrawDeviceNode - SetCooperativeLevel failed";
    do {
      pcVar6 = pcVar5;
      if (uVar3 == 0) break;
      uVar3 = uVar3 - 1;
      pcVar6 = pcVar5 + 1;
      cVar1 = *pcVar5;
      pcVar5 = pcVar6;
    } while (cVar1 != '\0');
    uVar3 = ~uVar3;
    pcVar5 = pcVar6 + -uVar3;
    pcVar6 = local_8c;
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
      pcVar5 = pcVar5 + 4;
      pcVar6 = pcVar6 + 4;
    }
    for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
      *pcVar6 = *pcVar5;
      pcVar5 = pcVar5 + 1;
      pcVar6 = pcVar6 + 1;
    }
    local_8 = 0x5b;
    pcVar5 = local_8c;
    pcVar6 = local_8c;
    for (iVar2 = 0x22; iVar2 != 0; iVar2 = iVar2 + -1) {
      *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
      pcVar5 = pcVar5 + 4;
      pcVar6 = pcVar6 + 4;
    }
    __CxxThrowException_8(local_8c,&DAT_00414ac0);
  }
  *(int *)((int)this + 0x40) = param_1;
  *(int *)((int)this + 0x44) = param_3;
  *(uint *)((int)this + 0x3c) = param_2;
  return;
}


// ==== FUN_00406106 @ 00406106 ====

undefined4 __fastcall FUN_00406106(int param_1)

{
  int *piVar1;
  
  piVar1 = *(int **)(param_1 + 0x28);
  if (piVar1 != (int *)0x0) {
    (**(code **)(*piVar1 + 4))(piVar1);
    return *(undefined4 *)(param_1 + 0x28);
  }
  return 0;
}


// ==== FUN_0040611f @ 0040611f ====

void __thiscall
FUN_0040611f(void *this,int param_1,int param_2,int param_3,int param_4,undefined4 param_5)

{
  char cVar1;
  int *piVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  char *pcVar6;
  char *pcVar7;
  char local_108 [128];
  int local_88;
  undefined4 local_84;
  undefined4 local_80 [2];
  int local_78;
  int local_74;
  int local_68;
  int local_2c;
  
  piVar2 = *(int **)((int)this + 0x20);
  if (piVar2 != (int *)0x0) {
    local_80[0] = 0x7c;
    (**(code **)(*piVar2 + 0x30))(piVar2,local_80);
    if ((((local_74 != param_1) || (local_78 != param_2)) || (local_2c != param_3)) ||
       ((param_4 != 0 && (local_68 != param_4)))) {
      local_88 = (**(code **)(**(int **)((int)this + 0x20) + 0x54))
                           (*(int **)((int)this + 0x20),param_1,param_2,param_3,param_4,param_5);
      if (local_88 < 0) {
        uVar3 = 0xffffffff;
        pcVar6 = "CDDrawDeviceNode::SetDisplayMode - Failed!";
        do {
          pcVar7 = pcVar6;
          if (uVar3 == 0) break;
          uVar3 = uVar3 - 1;
          pcVar7 = pcVar6 + 1;
          cVar1 = *pcVar6;
          pcVar6 = pcVar7;
        } while (cVar1 != '\0');
        uVar3 = ~uVar3;
        pcVar6 = pcVar7 + -uVar3;
        pcVar7 = local_108;
        for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
          *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
          pcVar6 = pcVar6 + 4;
          pcVar7 = pcVar7 + 4;
        }
        for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
          *pcVar7 = *pcVar6;
          pcVar6 = pcVar6 + 1;
          pcVar7 = pcVar7 + 1;
        }
        local_84 = 0x8a;
        pcVar6 = local_108;
        pcVar7 = local_108;
        for (iVar5 = 0x22; iVar5 != 0; iVar5 = iVar5 + -1) {
          *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
          pcVar6 = pcVar6 + 4;
          pcVar7 = pcVar7 + 4;
        }
        __CxxThrowException_8(local_108,&DAT_00414ac0);
      }
    }
  }
  return;
}


// ==== FUN_004061df @ 004061df ====

void __fastcall FUN_004061df(int param_1)

{
  int *piVar1;
  
  piVar1 = *(int **)(param_1 + 0x28);
  if (piVar1 != (int *)0x0) {
    (**(code **)(*piVar1 + 8))(piVar1);
    *(undefined4 *)(param_1 + 0x28) = 0;
    *(undefined4 *)(param_1 + 0x30) = 0;
    *(undefined4 *)(param_1 + 0x34) = 0;
    *(undefined4 *)(param_1 + 0x2c) = 0;
  }
  return;
}


// ==== FUN_00406201 @ 00406201 ====

void __thiscall FUN_00406201(void *this,int param_1,int param_2)

{
  char cVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  char *pcVar5;
  char *pcVar6;
  char local_114 [128];
  int local_94;
  undefined4 local_90;
  char local_8c [12];
  char local_80 [4];
  undefined4 local_7c [4];
  int local_6c;
  uint local_18;
  undefined4 local_c;
  undefined4 local_8;
  
  if (*(int *)((int)this + 0x30) != 0) {
    uVar2 = 0xffffffff;
    pcVar5 = "CreatePrimary - Currently in FullScreen mode";
    do {
      pcVar6 = pcVar5;
      if (uVar2 == 0) break;
      uVar2 = uVar2 - 1;
      pcVar6 = pcVar5 + 1;
      cVar1 = *pcVar5;
      pcVar5 = pcVar6;
    } while (cVar1 != '\0');
    uVar2 = ~uVar2;
    local_c = 0xc8770bd2;
    pcVar5 = pcVar6 + -uVar2;
    pcVar6 = local_8c;
    for (uVar3 = uVar2 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
      *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
      pcVar5 = pcVar5 + 4;
      pcVar6 = pcVar6 + 4;
    }
    for (uVar2 = uVar2 & 3; uVar2 != 0; uVar2 = uVar2 - 1) {
      *pcVar6 = *pcVar5;
      pcVar5 = pcVar5 + 1;
      pcVar6 = pcVar6 + 1;
    }
    local_8 = 0xa3;
    pcVar5 = local_8c;
    pcVar6 = local_114;
    for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
      *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
      pcVar5 = pcVar5 + 4;
      pcVar6 = pcVar6 + 4;
    }
    __CxxThrowException_8(local_114,&DAT_00414ac0);
  }
  if (*(int *)((int)this + 0x28) != 0) {
    if (param_1 == 0) {
      if (*(uint *)((int)this + 0x34) == (uint)(param_2 == 0)) {
        return;
      }
      uVar2 = 0xffffffff;
      pcVar5 = "CreatePrimary - 3D capabilities mismatch for the primary";
      do {
        pcVar6 = pcVar5;
        if (uVar2 == 0) break;
        uVar2 = uVar2 - 1;
        pcVar6 = pcVar5 + 1;
        cVar1 = *pcVar5;
        pcVar5 = pcVar6;
      } while (cVar1 != '\0');
      uVar2 = ~uVar2;
      local_94 = -0x7fffbffb;
      pcVar5 = pcVar6 + -uVar2;
      pcVar6 = local_114;
      for (uVar3 = uVar2 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
        *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
        pcVar5 = pcVar5 + 4;
        pcVar6 = pcVar6 + 4;
      }
      for (uVar2 = uVar2 & 3; uVar2 != 0; uVar2 = uVar2 - 1) {
        *pcVar6 = *pcVar5;
        pcVar5 = pcVar5 + 1;
        pcVar6 = pcVar6 + 1;
      }
      local_90 = 0xba;
      pcVar5 = local_114;
      pcVar6 = local_114;
      for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
        *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
        pcVar5 = pcVar5 + 4;
        pcVar6 = pcVar6 + 4;
      }
      goto LAB_00406338;
    }
    FUN_004061df((int)this);
  }
  local_80[0] = '|';
  local_80[1] = '\0';
  local_80[2] = '\0';
  local_80[3] = '\0';
  pcVar5 = local_8c + 0x10;
  for (iVar4 = 0x1e; iVar4 != 0; iVar4 = iVar4 + -1) {
    pcVar5[0] = '\0';
    pcVar5[1] = '\0';
    pcVar5[2] = '\0';
    pcVar5[3] = '\0';
    pcVar5 = pcVar5 + 4;
  }
  local_7c[0] = 1;
  local_18 = 0x200;
  if ((param_1 != 0) || (param_2 == 0)) {
    local_18 = 0x2200;
    *(undefined4 *)((int)this + 0x34) = 1;
  }
  if (param_2 != 0) {
    local_18 = local_18 | 0x18;
    local_7c[0] = 0x21;
    local_6c = param_2;
    *(int *)((int)this + 0x2c) = param_2;
  }
  local_94 = (**(code **)(**(int **)((int)this + 0x20) + 0x18))
                       (*(int **)((int)this + 0x20),local_8c + 0xc,(int *)((int)this + 0x28),0);
  if (-1 < local_94) {
    return;
  }
  uVar2 = 0xffffffff;
  pcVar5 = "CDDrawDeviceNode::CreatePrimary - Failed CreateSurface.";
  do {
    pcVar6 = pcVar5;
    if (uVar2 == 0) break;
    uVar2 = uVar2 - 1;
    pcVar6 = pcVar5 + 1;
    cVar1 = *pcVar5;
    pcVar5 = pcVar6;
  } while (cVar1 != '\0');
  uVar2 = ~uVar2;
  pcVar5 = pcVar6 + -uVar2;
  pcVar6 = local_114;
  for (uVar3 = uVar2 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
    *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
    pcVar5 = pcVar5 + 4;
    pcVar6 = pcVar6 + 4;
  }
  for (uVar2 = uVar2 & 3; uVar2 != 0; uVar2 = uVar2 - 1) {
    *pcVar6 = *pcVar5;
    pcVar5 = pcVar5 + 1;
    pcVar6 = pcVar6 + 1;
  }
  local_90 = 0xe9;
  pcVar5 = local_114;
  pcVar6 = local_114;
  for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
    *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
    pcVar5 = pcVar5 + 4;
    pcVar6 = pcVar6 + 4;
  }
LAB_00406338:
  __CxxThrowException_8(local_114,&DAT_00414ac0);
  return;
}


// ==== FUN_004063ac @ 004063ac ====

void __thiscall FUN_004063ac(void *this,undefined4 *param_1)

{
  char cVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  char *pcVar5;
  char *pcVar6;
  char local_108 [128];
  int local_88;
  undefined4 local_84;
  undefined4 local_80 [2];
  undefined4 local_78;
  undefined4 local_74;
  undefined4 local_68;
  undefined4 local_2c;
  
  local_80[0] = 0x7c;
  local_88 = (**(code **)(**(int **)((int)this + 0x20) + 0x30))
                       (*(int **)((int)this + 0x20),local_80);
  if (local_88 < 0) {
    uVar2 = 0xffffffff;
    pcVar5 = "CDDrawDeviceNode::GetCurrentVideoMode - Could not get current video mode.";
    do {
      pcVar6 = pcVar5;
      if (uVar2 == 0) break;
      uVar2 = uVar2 - 1;
      pcVar6 = pcVar5 + 1;
      cVar1 = *pcVar5;
      pcVar5 = pcVar6;
    } while (cVar1 != '\0');
    uVar2 = ~uVar2;
    pcVar5 = pcVar6 + -uVar2;
    pcVar6 = local_108;
    for (uVar3 = uVar2 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
      *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
      pcVar5 = pcVar5 + 4;
      pcVar6 = pcVar6 + 4;
    }
    for (uVar2 = uVar2 & 3; uVar2 != 0; uVar2 = uVar2 - 1) {
      *pcVar6 = *pcVar5;
      pcVar5 = pcVar5 + 1;
      pcVar6 = pcVar6 + 1;
    }
    local_84 = 0xf8;
    pcVar5 = local_108;
    pcVar6 = local_108;
    for (iVar4 = 0x22; iVar4 != 0; iVar4 = iVar4 + -1) {
      *(undefined4 *)pcVar6 = *(undefined4 *)pcVar5;
      pcVar5 = pcVar5 + 4;
      pcVar6 = pcVar6 + 4;
    }
    __CxxThrowException_8(local_108,&DAT_00414ac0);
  }
  *param_1 = local_74;
  param_1[1] = local_78;
  param_1[3] = local_68;
  param_1[2] = local_2c;
  return;
}


// ==== FUN_0040645f @ 0040645f ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __thiscall FUN_0040645f(void *this,int *param_1)

{
  char cVar1;
  ATOM AVar2;
  int iVar3;
  void *pvVar4;
  uint uVar5;
  uint uVar6;
  char *pcVar7;
  uint *puVar8;
  undefined4 *puVar9;
  char *pcVar10;
  int *piVar11;
  undefined4 local_57c [256];
  char local_17c [128];
  undefined4 local_fc;
  undefined4 local_f8;
  uint local_f4 [19];
  byte local_a8;
  uint local_8c;
  WNDCLASSA local_78;
  int local_50;
  int local_4c;
  int local_48;
  int *local_40;
  undefined4 local_3c;
  int local_38;
  undefined4 local_34;
  undefined4 uStack_30;
  undefined4 uStack_2c;
  undefined4 uStack_28;
  int local_24;
  int *local_20;
  HWND local_1c;
  void *local_18;
  int *local_14;
  int local_10;
  int *local_c;
  int local_8;
  
  local_c = (int *)0x0;
  local_14 = (int *)0x0;
  local_20 = (int *)0x0;
  local_18 = this;
  FUN_00405793(&local_40);
  local_1c = (HWND)0x0;
  FUN_004063ac(this,&local_50);
  local_24 = 0;
  local_10 = 0;
  if (param_1 == (int *)0x0) {
    local_10 = 0;
  }
  else if (((local_50 != *param_1) || (local_4c != param_1[1])) || (local_48 != param_1[2])) {
    local_10 = 1;
  }
  local_8 = 0;
  piVar11 = param_1;
  if (local_10 == 0) {
    piVar11 = &local_50;
  }
  iVar3 = FUN_004023ff((void *)((int)this + 0x5c),&local_8,piVar11);
  if (iVar3 == 0) {
LAB_0040688b:
    if (local_10 != 0) {
      (**(code **)(**(int **)((int)this + 0x20) + 0x4c))(*(int **)((int)this + 0x20));
    }
    if (local_24 != 0) {
      FUN_00405f86(this,0,8,0,1);
    }
    if (local_1c != (HWND)0x0) {
      DestroyWindow(local_1c);
      UnregisterClassA("D3DX Dummy",(HINSTANCE)0x0);
    }
    if (local_20 != (int *)0x0) {
      (**(code **)(*local_20 + 8))(local_20);
    }
    if (local_14 != (int *)0x0) {
      (**(code **)(*local_14 + 8))(local_14);
    }
    if (local_c != (int *)0x0) {
      (**(code **)(*local_c + 8))(local_c);
    }
    thunk_FUN_004059f1(*(int *)(DAT_00417e4c + 0x14));
    uVar5 = 0xffffffff;
    pcVar7 = "CD3duGlobals::ObtainCapsAtDisplayMode - Error while trying to obtain caps.";
    do {
      pcVar10 = pcVar7;
      if (uVar5 == 0) break;
      uVar5 = uVar5 - 1;
      pcVar10 = pcVar7 + 1;
      cVar1 = *pcVar7;
      pcVar7 = pcVar10;
    } while (cVar1 != '\0');
    uVar5 = ~uVar5;
    local_fc = 0xc8770bce;
    pcVar7 = pcVar10 + -uVar5;
    pcVar10 = local_17c;
    for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
      *(undefined4 *)pcVar10 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar10 = pcVar10 + 4;
    }
    for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
      *pcVar10 = *pcVar7;
      pcVar7 = pcVar7 + 1;
      pcVar10 = pcVar10 + 1;
    }
    local_f8 = 0x24d;
    pcVar7 = local_17c;
    pcVar10 = local_17c;
    for (iVar3 = 0x22; iVar3 != 0; iVar3 = iVar3 + -1) {
      *(undefined4 *)pcVar10 = *(undefined4 *)pcVar7;
      pcVar7 = pcVar7 + 4;
      pcVar10 = pcVar10 + 4;
    }
    __CxxThrowException_8(local_17c,&DAT_00414ac0);
  }
  else {
    if (*(int *)(local_8 + 0x10) == 0) {
      FUN_0040a6d7(*(LPCSTR *)(DAT_00417e4c + 0x14));
      FUN_0040ab20(*(void **)(DAT_00417e4c + 0x14),(int)this,local_8);
      if (*(int *)(local_8 + 0x10) == 0) {
        *(undefined4 *)(local_8 + 0x10) = 1;
        if (*(int *)((int)this + 0x38) == 0) {
          if (local_10 == 0) {
            if (*(int *)((int)this + 0x3c) == 0) {
              FUN_00405f86(this,0,8,0,0);
            }
          }
          else {
            local_78.style = 0;
            local_78.lpfnWndProc = (WNDPROC)&LAB_00406446;
            local_78.cbClsExtra = 0;
            local_78.cbWndExtra = 0;
            local_78.hInstance = (HINSTANCE)0x0;
            local_78.hIcon = LoadIconA((HINSTANCE)0x0,(LPCSTR)0x7f00);
            local_78.hCursor = LoadCursorA((HINSTANCE)0x0,(LPCSTR)0x7f00);
            local_78.hbrBackground = GetStockObject(0);
            local_78.lpszMenuName = (LPCSTR)0x0;
            local_78.lpszClassName = "D3DX Dummy";
            AVar2 = RegisterClassA(&local_78);
            if ((AVar2 == 0) ||
               (local_1c = CreateWindowExA(0,"D3DX Dummy","D3DX Dummy",0xcf0000,-0x80000000,
                                           -0x80000000,0,0,(HWND)0x0,(HMENU)0x0,(HINSTANCE)0x0,
                                           (LPVOID)0x0), local_1c == (HWND)0x0)) goto LAB_0040688b;
            FUN_00405f86(this,(int)local_1c,0x51,0,0);
            local_24 = 1;
          }
        }
        if (local_10 != 0) {
          FUN_0040611f(this,*param_1,param_1[1],param_1[2],0,0);
        }
        if (*(int *)(local_8 + 0x38) == 0) {
          pvVar4 = operator_new(0x17c);
          *(void **)(local_8 + 0x38) = pvVar4;
          if (*(undefined4 **)(local_8 + 0x38) == (undefined4 *)0x0) goto LAB_0040688b;
          **(undefined4 **)(local_8 + 0x38) = 0x17c;
          iVar3 = (**(code **)(**(int **)((int)this + 0x20) + 0x2c))
                            (*(int **)((int)this + 0x20),*(undefined4 *)(local_8 + 0x38),0);
          if (-1 < iVar3) {
            *(undefined4 *)(local_8 + 0x14) = 1;
          }
        }
        puVar8 = local_f4;
        for (iVar3 = 0x1f; iVar3 != 0; iVar3 = iVar3 + -1) {
          *puVar8 = 0;
          puVar8 = puVar8 + 1;
        }
        local_f4[0] = 0x7c;
        local_f4[2] = 0x40;
        local_f4[3] = 0x40;
        local_f4[1] = 7;
        local_8c = 0x6040;
        iVar3 = (**(code **)(**(int **)((int)this + 0x20) + 0x18))
                          (*(int **)((int)this + 0x20),local_f4,&local_14,0);
        if (iVar3 < 0) {
          local_8c = local_8c & 0xffffffbf;
          iVar3 = (**(code **)(**(int **)((int)this + 0x20) + 0x18))
                            (*(int **)((int)this + 0x20),local_f4,&local_14,0);
          if (iVar3 < 0) goto LAB_004069d5;
        }
        iVar3 = (**(code **)(*local_14 + 0x58))(local_14,local_f4);
        if (-1 < iVar3) {
          if (((local_f4[1] & 0x1000) != 0) && ((local_a8 & 0x20) != 0)) {
            puVar9 = local_57c;
            for (iVar3 = 0x100; iVar3 != 0; iVar3 = iVar3 + -1) {
              *puVar9 = 0;
              puVar9 = puVar9 + 1;
            }
            iVar3 = (**(code **)(**(int **)((int)this + 0x20) + 0x14))
                              (*(int **)((int)this + 0x20),4,local_57c,&local_20,0);
            if ((iVar3 < 0) ||
               (iVar3 = (**(code **)(*local_14 + 0x7c))(local_14,local_20), iVar3 < 0))
            goto LAB_0040688b;
          }
          local_40 = *(int **)((int)this + 0x24);
          local_3c = *(undefined4 *)((int)this + 0x20);
          if ((*(int *)((int)this + 0x54) != 0) &&
             (((*(int *)(local_8 + 0x18) == 0 || (*(int *)(local_8 + 0x1c) == 0)) &&
              (iVar3 = (**(code **)(*local_40 + 0x10))(local_40,&DAT_00414390,local_14,&local_c),
              -1 < iVar3)))) {
            if (*(int *)(local_8 + 0x18) == 0) {
              iVar3 = *(int *)(local_8 + 0x3c);
              if (iVar3 == 0) {
                pvVar4 = operator_new(0xec);
                *(void **)(local_8 + 0x3c) = pvVar4;
                iVar3 = *(int *)(local_8 + 0x3c);
                if (iVar3 == 0) goto LAB_0040688b;
              }
              iVar3 = (**(code **)(*local_c + 0xc))(local_c,iVar3);
              if (-1 < iVar3) {
                *(undefined4 *)(local_8 + 0x18) = 1;
              }
            }
            if (*(int *)(local_8 + 0x1c) == 0) {
              local_38 = local_8 + 0x40;
              local_34 = _DAT_00414390;
              uStack_30 = DAT_00414394;
              uStack_2c = DAT_00414398;
              uStack_28 = DAT_0041439c;
              iVar3 = (**(code **)(**(int **)((int)local_18 + 0x24) + 0x18))
                                (*(int **)((int)local_18 + 0x24),&local_34,FUN_00405751,&local_40);
              this = local_18;
              if (((-1 < iVar3) && (*(int *)(local_8 + 0x44) != 0)) &&
                 ((iVar3 = (**(code **)(*local_c + 0x10))(local_c,FUN_00405751,&local_40),
                  this = local_18, -1 < iVar3 && (*(int *)(local_8 + 0x44) != 0)))) {
                *(undefined4 *)(local_8 + 0x1c) = 1;
              }
            }
          }
          if ((*(int *)((int)this + 0x58) != 0) &&
             ((*(int *)(local_8 + 0x20) == 0 || (*(int *)(local_8 + 0x24) == 0)))) {
            if (local_c != (int *)0x0) {
              (**(code **)(*local_c + 8))(local_c);
              local_c = (int *)0x0;
            }
            iVar3 = (**(code **)(**(int **)((int)this + 0x24) + 0x10))
                              (*(int **)((int)this + 0x24),&DAT_00414360,local_14,&local_c);
            if (-1 < iVar3) {
              if (*(int *)(local_8 + 0x20) == 0) {
                iVar3 = *(int *)(local_8 + 0x50);
                if (iVar3 == 0) {
                  pvVar4 = operator_new(0xec);
                  *(void **)(local_8 + 0x50) = pvVar4;
                  iVar3 = *(int *)(local_8 + 0x50);
                  if (iVar3 == 0) goto LAB_0040688b;
                }
                iVar3 = (**(code **)(*local_c + 0xc))(local_c,iVar3);
                if (-1 < iVar3) {
                  *(undefined4 *)(local_8 + 0x20) = 1;
                }
              }
              if (*(int *)(local_8 + 0x24) == 0) {
                local_38 = local_8 + 0x54;
                local_34 = _DAT_00414360;
                uStack_30 = DAT_00414364;
                uStack_2c = DAT_00414368;
                uStack_28 = DAT_0041436c;
                iVar3 = (**(code **)(**(int **)((int)local_18 + 0x24) + 0x18))
                                  (*(int **)((int)local_18 + 0x24),&local_34,FUN_00405751,&local_40)
                ;
                this = local_18;
                if ((((-1 < iVar3) && (*(int *)(local_8 + 0x58) != 0)) &&
                    (iVar3 = (**(code **)(*local_c + 0x10))(local_c,FUN_00405751,&local_40),
                    this = local_18, -1 < iVar3)) && (*(int *)(local_8 + 0x58) != 0)) {
                  *(undefined4 *)(local_8 + 0x24) = 1;
                }
              }
            }
          }
        }
      }
      else {
        local_10 = 0;
      }
    }
LAB_004069d5:
    if (local_10 != 0) {
      (**(code **)(**(int **)((int)this + 0x20) + 0x4c))(*(int **)((int)this + 0x20));
    }
    if (local_24 != 0) {
      FUN_00405f86(this,0,8,0,1);
    }
    if (local_1c != (HWND)0x0) {
      DestroyWindow(local_1c);
      UnregisterClassA("D3DX Dummy",(HINSTANCE)0x0);
    }
    if (local_20 != (int *)0x0) {
      (**(code **)(*local_20 + 8))(local_20);
    }
    if (local_14 != (int *)0x0) {
      (**(code **)(*local_14 + 8))(local_14);
    }
    if (local_c != (int *)0x0) {
      (**(code **)(*local_c + 8))(local_c);
    }
    FUN_0040a6d7(*(LPCSTR *)(DAT_00417e4c + 0x14));
    FUN_0040adac(*(void **)(DAT_00417e4c + 0x14),(int)this,local_8);
    thunk_FUN_004059f1(*(int *)(DAT_00417e4c + 0x14));
  }
  return;
}


// ==== FUN_00406a73 @ 00406a73 ====

undefined4 * FUN_00406a73(void)

{
  char cVar1;
  int iVar2;
  undefined4 *extraout_ECX;
  uint uVar3;
  uint uVar4;
  int unaff_EBP;
  char *pcVar5;
  undefined4 *puVar6;
  char *pcVar7;
  undefined4 *puVar8;
  
  FUN_0040bc54();
  *(undefined4 **)(unaff_EBP + -0x10) = extraout_ECX;
  extraout_ECX[1] = 0;
  extraout_ECX[2] = 0;
  extraout_ECX[3] = 0;
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *extraout_ECX = &PTR_FUN_00414228;
  iVar2 = DirectDrawEnumerateExA(FUN_00406b25,extraout_ECX,7);
  if ((iVar2 < 0) || (extraout_ECX[1] == 0)) {
    FUN_00401848((int)extraout_ECX);
    uVar3 = 0xffffffff;
    pcVar5 = "CDDrawDeviceList::CDDrawDeviceList() - Could not generate list of devices.";
    do {
      pcVar7 = pcVar5;
      if (uVar3 == 0) break;
      uVar3 = uVar3 - 1;
      pcVar7 = pcVar5 + 1;
      cVar1 = *pcVar5;
      pcVar5 = pcVar7;
    } while (cVar1 != '\0');
    uVar3 = ~uVar3;
    *(undefined4 *)(unaff_EBP + -0x18) = 0xc8770bc5;
    pcVar5 = pcVar7 + -uVar3;
    pcVar7 = (char *)(unaff_EBP + -0x98);
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)pcVar7 = *(undefined4 *)pcVar5;
      pcVar5 = pcVar5 + 4;
      pcVar7 = pcVar7 + 4;
    }
    for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
      *pcVar7 = *pcVar5;
      pcVar5 = pcVar5 + 1;
      pcVar7 = pcVar7 + 1;
    }
    *(undefined4 *)(unaff_EBP + -0x14) = 0x27e;
    puVar6 = (undefined4 *)(unaff_EBP + -0x98);
    puVar8 = (undefined4 *)(unaff_EBP + -0x98);
    for (iVar2 = 0x22; iVar2 != 0; iVar2 = iVar2 + -1) {
      *puVar8 = *puVar6;
      puVar6 = puVar6 + 1;
      puVar8 = puVar8 + 1;
    }
    __CxxThrowException_8(unaff_EBP + -0x98,&DAT_00414ac0);
  }
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return extraout_ECX;
}


// ==== FUN_00406b25 @ 00406b25 ====

undefined4 FUN_00406b25(void)

{
  int *piVar1;
  undefined4 *puVar2;
  int iVar3;
  undefined4 *puVar4;
  char *pcVar5;
  undefined4 *puVar6;
  undefined4 uVar7;
  int iVar8;
  int unaff_EBP;
  char *pcVar9;
  bool bVar10;
  
  FUN_0040bc54();
  iVar8 = *(int *)(unaff_EBP + 0x14);
  puVar4 = *(undefined4 **)(iVar8 + 0xc);
  *(undefined4 *)(unaff_EBP + -0x10) = 0;
  *(undefined4 *)(unaff_EBP + -0x14) = 0;
  iVar3 = DirectDrawCreateEx(*(undefined4 *)(unaff_EBP + 8),unaff_EBP + -0x10,&DAT_00414350,0);
  if (iVar3 < 0) {
LAB_00406b85:
    uVar7 = 1;
    *(undefined4 *)(iVar8 + 4) = 1;
  }
  else {
    iVar3 = (**(code **)(**(int **)(unaff_EBP + -0x10) + 0x50))(*(int **)(unaff_EBP + -0x10),0,8);
    if (-1 < iVar3) {
      iVar3 = (**(code **)(**(int **)(unaff_EBP + -0x10) + 0x6c))
                        (*(int **)(unaff_EBP + -0x10),unaff_EBP + -0x444,0);
      if (iVar3 < 0) goto LAB_00406b85;
      for (; puVar4 != (undefined4 *)0x0; puVar4 = (undefined4 *)*puVar4) {
        iVar8 = 0x10;
        bVar10 = true;
        pcVar5 = (char *)(puVar4 + 3);
        pcVar9 = (char *)(unaff_EBP + -0x2c);
        do {
          if (iVar8 == 0) break;
          iVar8 = iVar8 + -1;
          bVar10 = *pcVar5 == *pcVar9;
          pcVar5 = pcVar5 + 1;
          pcVar9 = pcVar9 + 1;
        } while (bVar10);
        if ((bVar10) && (puVar4[7] == 0)) {
          if (puVar4[2] == 0) {
            if ((LPVOID)puVar4[0x12] != (LPVOID)0x0) {
              FUN_0040bc73((LPVOID)puVar4[0x12]);
              puVar4[0x12] = 0;
            }
            pcVar5 = FUN_004021eb(*(char **)(unaff_EBP + 0xc));
            puVar4[0x12] = pcVar5;
            if (pcVar5 == (char *)0x0) goto LAB_00406c9e;
            puVar6 = operator_new(0x10);
            puVar4[2] = puVar6;
            if (puVar6 == (undefined4 *)0x0) goto LAB_00406c9e;
            puVar2 = *(undefined4 **)(unaff_EBP + 8);
            *puVar6 = *puVar2;
            puVar6[1] = puVar2[1];
            puVar6[2] = puVar2[2];
            puVar6[3] = puVar2[3];
            piVar1 = *(int **)(unaff_EBP + -0x10);
            if (piVar1 != (int *)0x0) {
              (**(code **)(*piVar1 + 8))(piVar1);
            }
          }
          else {
            puVar6 = puVar4 + 8;
            puVar4[1] = 1;
            if (puVar4[8] != 0) {
              (**(code **)(*(int *)*puVar6 + 8))((int *)*puVar6);
              *puVar6 = 0;
            }
            *puVar6 = *(undefined4 *)(unaff_EBP + -0x10);
          }
          if (*(int *)(unaff_EBP + 0x18) != 0) {
            puVar4[7] = *(int *)(unaff_EBP + 0x18);
          }
          goto LAB_00406cd4;
        }
      }
      puVar4 = operator_new(0x74);
      *(undefined4 **)(unaff_EBP + -0x14) = puVar4;
      iVar8 = 0;
      *(undefined4 *)(unaff_EBP + -4) = 0;
      if (puVar4 != (undefined4 *)0x0) {
        iVar8 = FUN_00405eae(puVar4);
      }
      *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
      *(int *)(unaff_EBP + -0x14) = iVar8;
      if (iVar8 != 0) {
        *(undefined4 *)(iVar8 + 0x1c) = *(undefined4 *)(unaff_EBP + 0x18);
        *(undefined4 *)(iVar8 + 0xc) = *(undefined4 *)(unaff_EBP + -0x2c);
        *(undefined4 *)(iVar8 + 0x10) = *(undefined4 *)(unaff_EBP + -0x28);
        *(undefined4 *)(iVar8 + 0x14) = *(undefined4 *)(unaff_EBP + -0x24);
        *(undefined4 *)(iVar8 + 0x18) = *(undefined4 *)(unaff_EBP + -0x20);
        *(undefined4 *)(iVar8 + 0x70) = 1;
        iVar3 = (**(code **)(**(int **)(unaff_EBP + -0x10) + 0x20))
                          (*(int **)(unaff_EBP + -0x10),1,0,iVar8,FUN_00406e64);
        if ((-1 < iVar3) && (*(int *)(iVar8 + 0x70) != 0)) {
          *(undefined4 *)(iVar8 + 0x20) = *(undefined4 *)(unaff_EBP + -0x10);
          iVar3 = (**(code **)(**(int **)(unaff_EBP + -0x10) + 0x50))
                            (*(int **)(unaff_EBP + -0x10),0,8);
          if (-1 < iVar3) {
            iVar3 = (**(code **)**(undefined4 **)(iVar8 + 0x20))
                              (*(undefined4 **)(iVar8 + 0x20),&DAT_004143b0,
                               (undefined4 *)(iVar8 + 0x24));
            if (-1 < iVar3) {
              piVar1 = *(int **)(iVar8 + 0x24);
              *(undefined4 *)(iVar8 + 0x70) = 1;
              iVar3 = (**(code **)(*piVar1 + 0xc))(piVar1,&LAB_00406d75,iVar8);
              if ((-1 < iVar3) && (*(int *)(iVar8 + 0x70) != 0)) {
                if (*(LPVOID *)(iVar8 + 0x48) != (LPVOID)0x0) {
                  FUN_0040bc73(*(LPVOID *)(iVar8 + 0x48));
                  *(undefined4 *)(iVar8 + 0x48) = 0;
                }
                pcVar5 = FUN_004021eb(*(char **)(unaff_EBP + 0xc));
                *(char **)(iVar8 + 0x48) = pcVar5;
                if (pcVar5 != (char *)0x0) {
                  puVar4 = *(undefined4 **)(unaff_EBP + 8);
                  if (puVar4 == (undefined4 *)0x0) {
                    *(undefined4 *)(iVar8 + 4) = 1;
                  }
                  else {
                    puVar6 = operator_new(0x10);
                    *(undefined4 **)(iVar8 + 8) = puVar6;
                    if (puVar6 == (undefined4 *)0x0) goto LAB_00406c9e;
                    *puVar6 = *puVar4;
                    puVar6[1] = puVar4[1];
                    puVar6[2] = puVar4[2];
                    puVar6[3] = puVar4[3];
                  }
                  (**(code **)(**(int **)(unaff_EBP + 0x14) + 4))(iVar8);
LAB_00406cd4:
                  uVar7 = 1;
                  *(undefined4 *)(*(int *)(unaff_EBP + 0x14) + 4) = 1;
                  goto LAB_00406cdd;
                }
              }
            }
          }
        }
      }
    }
LAB_00406c9e:
    if (*(int *)(unaff_EBP + -0x14) != 0) {
      FUN_00405f02();
      FUN_0040bc73(*(LPVOID *)(unaff_EBP + -0x14));
    }
    *(undefined4 *)(*(int *)(unaff_EBP + 0x14) + 4) = 0;
    uVar7 = 0;
  }
LAB_00406cdd:
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return uVar7;
}


// ==== FUN_00406e64 @ 00406e64 ====

void FUN_00406e64(void)

{
  int iVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  int unaff_EBP;
  
  FUN_0040bc54();
  iVar1 = *(int *)(unaff_EBP + 8);
  uVar2 = *(undefined4 *)(iVar1 + 0xc);
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined4 *)(unaff_EBP + -0x20) = uVar2;
  *(undefined4 *)(unaff_EBP + -0x1c) = *(undefined4 *)(iVar1 + 8);
  uVar2 = *(undefined4 *)(iVar1 + 0x54);
  uVar3 = *(undefined4 *)(iVar1 + 0x18);
  *(undefined1 **)(unaff_EBP + -0x10) = &stack0xffffff58;
  *(undefined4 *)(unaff_EBP + -0x14) = uVar3;
  *(undefined4 *)(unaff_EBP + -0x18) = uVar2;
  FUN_004022f9();
  FUN_00406ec8();
  return;
}


// ==== Catch@00406eae @ 00406eae ====

undefined * Catch_00406eae(void)

{
  int unaff_EBP;
  
  FUN_004018be();
  *(undefined4 *)(*(int *)(unaff_EBP + 0xc) + 0x70) = 0;
  return &DAT_00406ec6;
}


// ==== FUN_00406ec8 @ 00406ec8 ====

void FUN_00406ec8(void)

{
  int unaff_EBP;
  
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_00406ed9 @ 00406ed9 ====

void __fastcall FUN_00406ed9(int param_1)

{
  undefined4 *puVar1;
  undefined4 *puVar2;
  
  puVar1 = *(undefined4 **)(param_1 + 0xc);
  while (puVar2 = puVar1, puVar2 != (undefined4 *)0x0) {
    puVar1 = (undefined4 *)*puVar2;
    if (puVar2 != (undefined4 *)0x0) {
      FUN_00406f1c();
      FUN_0040bc73(puVar2);
    }
  }
  *(undefined4 *)(param_1 + 0xc) = 0;
  *(undefined4 *)(param_1 + 8) = 0;
  return;
}


// ==== FUN_00406f11 @ 00406f11 ====

void __fastcall FUN_00406f11(undefined4 *param_1)

{
  *param_1 = &PTR_FUN_004130f0;
  FUN_00401848((int)param_1);
  return;
}


// ==== FUN_00406f1c @ 00406f1c ====

void FUN_00406f1c(void)

{
  LPVOID pvVar1;
  int extraout_ECX;
  int unaff_EBP;
  
  FUN_0040bc54();
  *(int *)(unaff_EBP + -0x10) = extraout_ECX;
  pvVar1 = *(LPVOID *)(extraout_ECX + 0x38);
  *(undefined4 *)(unaff_EBP + -4) = 2;
  FUN_0040bc73(pvVar1);
  FUN_0040bc73(*(LPVOID *)(extraout_ECX + 0x3c));
  FUN_0040bc73(*(LPVOID *)(extraout_ECX + 0x50));
  *(undefined1 *)(unaff_EBP + -4) = 1;
  *(undefined4 *)(extraout_ECX + 0x54) = &PTR_FUN_004130c0;
  FUN_004016e5(extraout_ECX + 0x54);
  *(undefined1 *)(unaff_EBP + -4) = 0;
  *(undefined4 *)(extraout_ECX + 0x40) = &PTR_FUN_004130c0;
  FUN_004016e5(extraout_ECX + 0x40);
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  *(undefined4 *)(extraout_ECX + 0x28) = &PTR_FUN_00414240;
  FUN_004016e5(extraout_ECX + 0x28);
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_00406f91 @ 00406f91 ====

void __fastcall FUN_00406f91(undefined4 *param_1)

{
  *param_1 = &PTR_FUN_00414240;
  FUN_004016e5((int)param_1);
  return;
}


// ==== FUN_00406f9c @ 00406f9c ====

undefined4 FUN_00406f9c(void)

{
  return 0;
}


// ==== FUN_00406f9f @ 00406f9f ====

void FUN_00406f9f(void)

{
  int unaff_EBP;
  
  FUN_0040bc54();
  *(undefined1 **)(unaff_EBP + -0x10) = &stack0xffffff68;
  *(undefined4 *)(unaff_EBP + -4) = 0;
  FUN_00409f4a(&DAT_00418168,2,FUN_00407523);
  FUN_00409f4a(&DAT_0041816c,4,FUN_00407735);
  FUN_00409f4a(&DAT_0041816c,8,&LAB_004077c4);
  FUN_00409f4a(&DAT_0041816c,0x10,&LAB_00407800);
  FUN_00409f4a(&DAT_0041816c,0x18,FUN_0040783b);
  FUN_00409f4a(&DAT_0041816c,0x20,&LAB_0040789f);
  FUN_00409f4a(&DAT_0041800c,0,FUN_004078d9);
  FUN_00409f4a(&DAT_00418010,0,&LAB_00408a87);
  FUN_00409f4a(&DAT_00418008,0,FUN_00408aba);
  FUN_00409f4a((int *)&DAT_0041801c,0,FUN_0040793f);
  FUN_00409f4a((int *)&DAT_00418020,0,&LAB_00407a3e);
  FUN_00409f4a((int *)&DAT_00418018,0,&LAB_0040799e);
  FUN_00409f4a((int *)&DAT_0041802c,0,FUN_004079e4);
  FUN_00409f4a((int *)&DAT_00418030,0,&LAB_00407a3e);
  FUN_00409f4a((int *)&DAT_00418028,0,&LAB_00407a54);
  FUN_00409f4a((int *)&DAT_0041803c,0,FUN_00407a97);
  FUN_00409f4a((int *)&DAT_00418040,0,FUN_00407b36);
  FUN_00409f4a((int *)&DAT_00418038,0,FUN_00407b8f);
  FUN_00409f4a((int *)&DAT_0041804c,0,FUN_00407c1d);
  FUN_00409f4a((int *)&DAT_00418050,0,FUN_00407cae);
  FUN_00409f4a((int *)&DAT_00418048,0,FUN_00407d0c);
  FUN_00409f4a((int *)&DAT_0041805c,0,FUN_00407d8a);
  FUN_00409f4a((int *)&DAT_00418060,0,FUN_00407e0d);
  FUN_00409f4a((int *)&DAT_00418058,0,FUN_00407e94);
  FUN_00409f4a((int *)&DAT_0041806c,0,FUN_00407f31);
  FUN_00409f4a((int *)&DAT_00418070,0,FUN_00407fa5);
  FUN_00409f4a((int *)&DAT_00418068,0,FUN_00407fee);
  FUN_00409f4a((int *)&DAT_0041807c,0,FUN_00408058);
  FUN_00409f4a((int *)&DAT_00418080,0,FUN_004080e9);
  FUN_00409f4a((int *)&DAT_00418078,0,FUN_00408157);
  FUN_00409f4a((int *)&DAT_0041808c,0,FUN_004081e0);
  FUN_00409f4a((int *)&DAT_00418090,0,FUN_00408268);
  FUN_00409f4a((int *)&DAT_00418088,0,FUN_004082c1);
  FUN_00409f4a((int *)&DAT_0041809c,0,FUN_00408337);
  FUN_00409f4a((int *)&DAT_004180a0,0,FUN_004083c2);
  FUN_00409f4a((int *)&DAT_00418098,0,FUN_00408428);
  FUN_00409f4a((int *)&DAT_004180ac,0,FUN_004084ab);
  FUN_00409f4a((int *)&DAT_004180b0,0,FUN_00408510);
  FUN_00409f4a((int *)&DAT_004180a8,0,FUN_00408571);
  FUN_00409f4a((int *)&DAT_0041815c,0,FUN_004085c9);
  FUN_00409f4a((int *)&DAT_00418160,0,&LAB_00408621);
  FUN_00409f4a((int *)&DAT_00418158,0,&LAB_00408659);
  FUN_00409f4a((int *)&DAT_004180bc,0,FUN_0040869b);
  FUN_00409f4a((int *)&DAT_004180c0,0,FUN_00408702);
  FUN_00409f4a((int *)&DAT_004180b8,0,FUN_00408766);
  FUN_00409f4a((int *)&DAT_0041811c,0,FUN_004087be);
  FUN_00409f4a((int *)&DAT_00418120,0,FUN_0040881c);
  FUN_00409f4a((int *)&DAT_00418118,0,FUN_00408866);
  FUN_00409f4a((int *)&DAT_0041812c,0,FUN_004087be);
  FUN_00409f4a((int *)&DAT_00418130,0,FUN_0040881c);
  FUN_00409f4a((int *)&DAT_00418128,0,FUN_00408866);
  FUN_00409f4a((int *)&DAT_0041813c,0,FUN_004087be);
  FUN_00409f4a((int *)&DAT_00418140,0,FUN_0040881c);
  FUN_00409f4a((int *)&DAT_00418138,0,FUN_00408866);
  FUN_00409f4a((int *)&DAT_0041814c,0,FUN_00408902);
  FUN_00409f4a((int *)&DAT_00418150,0,FUN_00408990);
  FUN_00409f4a((int *)&DAT_00418148,0,FUN_00408a06);
  FUN_00409f4a((int *)&DAT_004180ec,0,FUN_004078d9);
  FUN_00409f4a((int *)&DAT_004180f0,0,&LAB_00408a87);
  FUN_00409f4a((int *)&DAT_004180e8,0,FUN_00408aba);
  FUN_00409f4a((int *)&DAT_004180dc,0,FUN_00408b1c);
  FUN_00409f4a((int *)&DAT_004180e0,0,FUN_00408bb4);
  FUN_00409f4a((int *)&DAT_004180d8,0,FUN_00408c0d);
  FUN_00409f4a((int *)&DAT_004180cc,0,FUN_00408c93);
  FUN_00409f4a((int *)&DAT_004180d0,0,&LAB_00408cf1);
  FUN_00409f4a((int *)&DAT_004180c8,0,&LAB_00408d29);
  FUN_00409f4a((int *)&DAT_0041810c,0,FUN_00408d70);
  FUN_00409f4a((int *)&DAT_00418110,0,FUN_00408ef9);
  FUN_00409f4a((int *)&DAT_00418108,0,FUN_00409072);
  FUN_00409f4a((int *)&DAT_004180fc,0,FUN_004090fe);
  FUN_00409f4a((int *)&DAT_00418100,0,FUN_004091ac);
  FUN_00409f4a((int *)&DAT_004180f8,0,FUN_0040922e);
  FUN_00407514();
  return;
}


// ==== Catch@00407500 @ 00407500 ====

undefined * Catch_00407500(void)

{
  FUN_004018be();
  return &DAT_00407511;
}


// ==== FUN_00407514 @ 00407514 ====

void FUN_00407514(void)

{
  int unaff_EBP;
  
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return;
}


// ==== FUN_00407523 @ 00407523 ====

uint * __cdecl FUN_00407523(uint *param_1,uint *param_2,uint param_3)

{
  uint *puVar1;
  int iVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  uint uVar6;
  uint uVar7;
  int iVar8;
  uint *puVar9;
  uint uVar10;
  int local_6c;
  int local_68;
  int local_64;
  int local_60;
  undefined4 local_5c;
  uint local_58 [4];
  uint local_48 [4];
  int local_38;
  int local_34;
  int local_30;
  int local_2c;
  int local_28;
  uint *local_24;
  uint local_20;
  uint local_1c;
  int local_18;
  uint local_14;
  uint local_10;
  uint local_c;
  uint local_8;
  
  uVar3 = param_3;
  local_18 = *(int *)(param_3 + 0x24);
  local_38 = *(int *)(param_3 + 0x54);
  local_34 = *(int *)(param_3 + 0x58);
  puVar1 = (uint *)(param_3 + 0xac);
  *(int *)(param_3 + 0xa8) = *(int *)(param_3 + 0xa8) + -0x7fff;
  puVar9 = (uint *)(param_3 + 0x20);
  *puVar1 = *puVar1 - 0x7fff;
  local_30 = *(int *)(param_3 + 0x5c);
  local_2c = *(int *)(param_3 + 0x60);
  iVar5 = (int)*puVar1 >> 0x10;
  iVar8 = local_18 * iVar5;
  iVar2 = *(int *)(param_3 + 0x28);
  param_3 = 0;
  local_c = *puVar1 & 0xffff;
  uVar6 = *puVar9 >> 3;
  if (iVar5 < local_34) {
    param_3 = 3;
    if (iVar5 + 1 < local_34) {
      param_3 = 0xf;
    }
    local_c = 0xffff;
  }
  if (local_2c <= iVar5 + 1) {
    param_3 = param_3 | 0xc;
    if (local_2c <= iVar5) {
      param_3 = 0xf;
    }
    local_c = 0;
  }
  puVar9 = param_2;
  if (param_3 == 0xf) {
    for (; param_1 != (uint *)0x0; param_1 = (uint *)((int)param_1 + -1)) {
      *puVar9 = 0;
      puVar9 = puVar9 + 1;
    }
  }
  else if (0 < (int)param_1) {
    local_24 = param_1;
    param_1 = param_2;
    local_20 = uVar6;
    do {
      iVar5 = (int)*(uint *)(uVar3 + 0xa8) >> 0x10;
      uVar10 = *(uint *)(uVar3 + 0xa8) & 0xffff;
      local_8 = param_3;
      if (iVar5 < local_38) {
        local_8 = param_3 | 5;
        if (local_38 <= iVar5 + 1) {
          uVar10 = 0xffff;
          goto LAB_00407608;
        }
LAB_00407619:
        *param_1 = 0;
      }
      else {
LAB_00407608:
        if (local_30 <= iVar5 + 1) {
          local_8 = local_8 | 10;
          if (local_30 <= iVar5) goto LAB_00407619;
          uVar10 = 0;
        }
        local_6c = iVar5 * uVar6 + iVar8 + iVar2;
        *(uint *)(uVar3 + 0xb4) = local_8;
        local_68 = local_6c + uVar6;
        local_60 = local_68 + local_18;
        local_64 = local_60 - uVar6;
        local_5c = 0;
        (**(code **)(uVar3 + 0xb8))(&local_6c,local_58,uVar3);
        uVar6 = local_20;
        if (*(int *)(uVar3 + 0xb4) == 0xf) {
          *param_1 = 0;
        }
        else {
          uVar4 = uVar10 * local_c >> 0x10;
          local_48[1] = uVar10 - uVar4 >> 8;
          local_10 = 1;
          local_48[0] = ((0x10000 - uVar4) - (local_c - uVar4)) - (uVar10 - uVar4) >> 8;
          uVar7 = 0;
          local_48[2] = local_c - uVar4 >> 8;
          local_48[3] = uVar10 * local_c >> 0x18;
          local_1c = 0;
          local_14 = 0;
          local_8 = 0;
          do {
            if ((local_10 & *(uint *)(uVar3 + 0xb4)) == 0) {
              local_28 = *(int *)((int)local_48 + local_8);
              local_14 = local_14 + (*(uint *)((int)local_58 + local_8) >> 8 & 0xff00ff) * local_28;
              uVar7 = local_1c + (*(uint *)((int)local_58 + local_8) & 0xff00ff) * local_28;
              local_1c = uVar7;
            }
            local_8 = local_8 + 4;
            local_10 = local_10 << 1;
          } while ((int)local_8 < 0x10);
          *param_1 = uVar7 >> 8 & 0xff00ff | local_14 & 0xff00ff00;
        }
      }
      param_1 = param_1 + 1;
      *(int *)(uVar3 + 0xa8) = *(int *)(uVar3 + 0xa8) + *(int *)(uVar3 + 0x90);
      local_24 = (uint *)((int)local_24 + -1);
    } while (local_24 != (uint *)0x0);
  }
  return param_2;
}


// ==== FUN_00407735 @ 00407735 ====

void __cdecl FUN_00407735(int param_1,int param_2)

{
  int iVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  sbyte sVar5;
  uint uVar6;
  uint uVar7;
  uint uVar8;
  byte *pbVar9;
  
  iVar1 = *(int *)(param_2 + 0x7c);
  uVar8 = *(uint *)(param_2 + 0x80);
  iVar2 = *(int *)(param_2 + 0xb0);
  uVar7 = *(uint *)(param_2 + 0xa8);
  iVar3 = *(int *)(param_2 + 0x90);
  if (0 < param_1) {
    do {
      pbVar9 = (byte *)((uVar8 >> 1) + iVar1);
      uVar6 = ~uVar7;
      iVar4 = (int)uVar7 >> 0x11;
      sVar5 = (sbyte)((~uVar8 & 1) << 2);
      uVar7 = uVar7 + iVar3;
      uVar8 = uVar8 + 1;
      param_1 = param_1 + -1;
      *pbVar9 = (*(byte *)(iVar4 + iVar2) >> ((byte)((int)uVar6 >> 0xe) & 4) & 0xf) << sVar5 |
                ~('\x0f' << sVar5) & *pbVar9;
    } while (param_1 != 0);
  }
  return;
}


// ==== FUN_0040783b @ 0040783b ====

void __cdecl FUN_0040783b(int param_1,int param_2)

{
  undefined1 *puVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  undefined1 *puVar5;
  int iVar6;
  
  iVar2 = *(int *)(param_2 + 0x7c);
  iVar3 = *(int *)(param_2 + 0xb0);
  iVar4 = *(int *)(param_2 + 0x90);
  if (0 < param_1 * 3) {
    puVar5 = (undefined1 *)(iVar2 + 1);
    iVar6 = *(int *)(param_2 + 0xa8);
    do {
      puVar1 = (undefined1 *)(iVar3 + (iVar6 >> 0x10) * 3);
      puVar5[-1] = *puVar1;
      *puVar5 = puVar1[1];
      puVar5[1] = puVar1[2];
      puVar5 = puVar5 + 3;
      iVar6 = iVar6 + iVar4;
    } while ((int)(puVar5 + (-1 - iVar2)) < param_1 * 3);
  }
  return;
}


// ==== FUN_004078d9 @ 004078d9 ====

uint * __cdecl FUN_004078d9(int param_1,uint *param_2,int param_3)

{
  int *piVar1;
  byte *pbVar2;
  int iVar3;
  int iVar4;
  uint *puVar5;
  int iVar6;
  
  iVar3 = *(int *)(param_3 + 0x90);
  piVar1 = (int *)(param_3 + 0xa8);
  iVar4 = *(int *)(param_3 + 0xb0);
  if (0 < param_1) {
    param_3 = param_1;
    puVar5 = param_2;
    iVar6 = *piVar1;
    do {
      pbVar2 = (byte *)(iVar4 + (iVar6 >> 0x10) * 3);
      *puVar5 = ((pbVar2[2] | 0xffffff00) << 8 | (uint)pbVar2[1]) << 8 | (uint)*pbVar2;
      puVar5 = puVar5 + 1;
      param_3 = param_3 + -1;
      iVar6 = iVar6 + iVar3;
    } while (param_3 != 0);
  }
  return param_2;
}


// ==== FUN_0040793f @ 0040793f ====

undefined4 * __cdecl FUN_0040793f(int param_1,undefined4 *param_2,int param_3)

{
  int iVar1;
  int iVar2;
  int iVar3;
  undefined4 *puVar4;
  undefined4 *puVar5;
  undefined4 *puVar6;
  
  iVar1 = *(int *)(param_3 + 0x90);
  iVar3 = *(int *)(param_3 + 0xa8);
  iVar2 = *(int *)(param_3 + 0xb0);
  puVar4 = param_2;
  if (iVar1 == 0x10000) {
    puVar5 = (undefined4 *)(iVar2 + (iVar3 >> 0x10) * 4);
    puVar4 = puVar5;
    puVar6 = param_2;
    if (((uint)puVar5 & 7) != 0) {
      for (; puVar4 = param_2, param_1 != 0; param_1 = param_1 + -1) {
        *puVar6 = *puVar5;
        puVar5 = puVar5 + 1;
        puVar6 = puVar6 + 1;
      }
    }
  }
  else {
    puVar5 = param_2;
    if (0 < param_1) {
      do {
        *puVar5 = *(undefined4 *)(iVar2 + (iVar3 >> 0x10) * 4);
        param_1 = param_1 + -1;
        iVar3 = iVar3 + iVar1;
        puVar5 = puVar5 + 1;
      } while (param_1 != 0);
    }
  }
  return puVar4;
}


// ==== FUN_004079e4 @ 004079e4 ====

uint * __cdecl FUN_004079e4(int param_1,uint *param_2,uint param_3)

{
  int iVar1;
  int iVar2;
  uint uVar3;
  int iVar4;
  uint *puVar5;
  uint uVar6;
  
  iVar4 = *(int *)(param_3 + 0xa8);
  iVar1 = *(int *)(param_3 + 0x90);
  iVar2 = *(int *)(param_3 + 0xb0);
  uVar6 = 0xffffffff;
  param_3 = 0xffffffff;
  puVar5 = param_2;
  if (0 < param_1) {
    do {
      uVar3 = *(uint *)(iVar2 + (iVar4 >> 0x10) * 4);
      if (uVar3 != param_3) {
        uVar6 = uVar3 | 0xff000000;
        param_3 = uVar3;
      }
      *puVar5 = uVar6;
      iVar4 = iVar4 + iVar1;
      param_1 = param_1 + -1;
      puVar5 = puVar5 + 1;
    } while (param_1 != 0);
  }
  return param_2;
}


// ==== FUN_00407a97 @ 00407a97 ====

uint * __cdecl FUN_00407a97(int param_1,uint *param_2,uint *param_3)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  uint uVar5;
  uint local_8;
  
  local_8 = 0xffffffff;
  uVar4 = 0;
  uVar1 = param_3[0x24];
  uVar5 = param_3[0x2a];
  uVar2 = param_3[0x2c];
  if (0 < param_1) {
    param_3 = param_2;
    do {
      uVar3 = (uint)*(ushort *)(uVar2 + ((int)uVar5 >> 0x10) * 2);
      if (uVar3 != local_8) {
        uVar4 = (uVar3 & 0xf800) << 5;
        uVar4 = (uVar3 & 0x1f | uVar4) << 3 |
                (uVar3 & 0x600 | (uVar3 & 0x1f | uVar4) >> 1 & 0xe000e) >> 1 |
                (uVar3 & 0x7e0 | 0xfff80000) << 5;
        local_8 = uVar3;
      }
      uVar5 = uVar5 + uVar1;
      param_1 = param_1 + -1;
      *param_3 = uVar4;
      param_3 = param_3 + 1;
    } while (param_1 != 0);
  }
  return param_2;
}


// ==== FUN_00407b36 @ 00407b36 ====

void __cdecl FUN_00407b36(int param_1,uint *param_2,uint param_3)

{
  uint uVar1;
  uint uVar2;
  undefined2 *puVar3;
  
  puVar3 = *(undefined2 **)(param_3 + 0x7c);
  uVar2 = 0;
  param_3 = 0;
  if (0 < param_1) {
    do {
      uVar1 = *param_2;
      if (uVar1 != param_3) {
        uVar2 = ((uVar1 >> 3 & 0x1f0000 | uVar1 & 0xfc00) >> 2 | uVar1 & 0xf8) >> 3;
        param_3 = uVar1;
      }
      *puVar3 = (short)uVar2;
      param_2 = param_2 + 1;
      puVar3 = puVar3 + 1;
      param_1 = param_1 + -1;
    } while (param_1 != 0);
  }
  return;
}


// ==== FUN_00407b8f @ 00407b8f ====

void __cdecl FUN_00407b8f(int *param_1,int param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  int iVar3;
  uint uVar4;
  uint local_8;
  
  local_8 = 1;
  uVar1 = *(uint *)(param_3 + 0xb4);
  if (*param_1 != 0) {
    iVar3 = param_2 - (int)param_1;
    do {
      if ((local_8 & uVar1) == 0) {
        uVar2 = (uint)*(ushort *)*param_1;
        uVar4 = (uVar2 & 0xf800) << 5;
        *(uint *)(iVar3 + (int)param_1) =
             (uVar2 & 0x600 | (uVar2 & 0x1f | uVar4) >> 1 & 0xe000e) >> 1 |
             (uVar2 & 0x7e0 | 0xfff80000) << 5 | (uVar2 & 0x1f | uVar4) << 3;
      }
      local_8 = local_8 << 1;
      param_1 = param_1 + 1;
    } while (*param_1 != 0);
  }
  *(uint *)(param_3 + 0xb4) = uVar1;
  return;
}


// ==== FUN_00407c1d @ 00407c1d ====

uint * __cdecl FUN_00407c1d(int param_1,uint *param_2,uint *param_3)

{
  ushort uVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  uint uVar5;
  uint uVar6;
  uint local_8;
  
  local_8 = 0xffffffff;
  uVar6 = param_3[0x2a];
  uVar2 = param_3[0x24];
  uVar3 = param_3[0x2c];
  uVar4 = 0;
  if (0 < param_1) {
    param_3 = param_2;
    do {
      uVar1 = *(ushort *)(uVar3 + ((int)uVar6 >> 0x10) * 2);
      if (uVar1 != local_8) {
        uVar5 = (uint)uVar1;
        uVar4 = (uVar5 & 0x7c00) << 3;
        uVar4 = ((uVar4 | uVar5 & 0x3e0) << 3 | uVar5 & 0x1f) << 3 |
                ((uVar4 | uVar5 & 0x3e0) << 3 | uVar5 & 0x1f) >> 2 & 0x70707 | 0xff000000;
        local_8 = (uint)uVar1;
      }
      uVar6 = uVar6 + uVar2;
      param_1 = param_1 + -1;
      *param_3 = uVar4;
      param_3 = param_3 + 1;
    } while (param_1 != 0);
  }
  return param_2;
}


// ==== FUN_00407cae @ 00407cae ====

void __cdecl FUN_00407cae(int param_1,uint *param_2,uint param_3)

{
  uint uVar1;
  uint uVar2;
  undefined2 *puVar3;
  
  puVar3 = *(undefined2 **)(param_3 + 0x7c);
  uVar2 = 0;
  param_3 = 0;
  if (0 < param_1) {
    do {
      uVar1 = *param_2;
      if (uVar1 != param_3) {
        uVar2 = (((uVar1 & 0xf80000 | 0x1000000) >> 3 | uVar1 & 0xf800) >> 3 | uVar1 & 0xf8) >> 3;
        param_3 = uVar1;
      }
      *puVar3 = (short)uVar2;
      param_2 = param_2 + 1;
      puVar3 = puVar3 + 1;
      param_1 = param_1 + -1;
    } while (param_1 != 0);
  }
  return;
}


// ==== FUN_00407d0c @ 00407d0c ====

void __cdecl FUN_00407d0c(int *param_1,int param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  uint local_8;
  
  local_8 = 1;
  uVar1 = *(uint *)(param_3 + 0xb4);
  if (*param_1 != 0) {
    iVar4 = param_2 - (int)param_1;
    do {
      if ((local_8 & uVar1) == 0) {
        uVar2 = (uint)*(ushort *)*param_1;
        uVar3 = (uVar2 & 0x7c00) << 3;
        *(uint *)(iVar4 + (int)param_1) =
             ((uVar3 | uVar2 & 0x3e0) << 3 | uVar2 & 0x1f) >> 2 & 0x70707 |
             ((uVar3 | uVar2 & 0x3e0) << 3 | uVar2 & 0x1f) << 3 | 0xff000000;
      }
      local_8 = local_8 << 1;
      param_1 = param_1 + 1;
    } while (*param_1 != 0);
  }
  *(uint *)(param_3 + 0xb4) = uVar1;
  return;
}


// ==== FUN_00407d8a @ 00407d8a ====

uint * __cdecl FUN_00407d8a(int param_1,uint *param_2,uint *param_3)

{
  uint uVar1;
  uint uVar2;
  uint *puVar3;
  int iVar4;
  uint uVar5;
  uint uVar6;
  
  puVar3 = param_3;
  uVar1 = param_3[0x24];
  uVar2 = param_3[0x2c];
  uVar6 = param_3[0x2a];
  if (0 < param_1) {
    param_3 = param_2;
    do {
      iVar4 = (int)uVar6 >> 0x11;
      uVar5 = ~uVar6;
      uVar6 = uVar6 + uVar1;
      uVar5 = *(uint *)(puVar3[0xb] +
                       (*(byte *)(iVar4 + uVar2) >> ((byte)((int)uVar5 >> 0xe) & 4) & 0xf) * 4);
      param_1 = param_1 + -1;
      *param_3 = uVar5 >> 0x10 & 0xff | (uVar5 | 0xffffff00) << 0x10 | uVar5 & 0xff00;
      param_3 = param_3 + 1;
    } while (param_1 != 0);
  }
  return param_2;
}


// ==== FUN_00407e0d @ 00407e0d ====

void __cdecl FUN_00407e0d(int param_1,uint *param_2,int param_3)

{
  byte *pbVar1;
  int iVar2;
  uint uVar3;
  byte bVar4;
  undefined4 uVar5;
  int iVar6;
  byte bVar7;
  uint local_10;
  int local_c;
  char local_5;
  
  iVar2 = *(int *)(param_3 + 0x7c);
  local_10 = 0;
  local_5 = '\0';
  bVar7 = (~(byte)iVar2 & 1) << 2;
  local_c = 0;
  if (0 < param_1) {
    do {
      uVar3 = *param_2;
      if (uVar3 != local_10) {
        uVar5 = FUN_00409ff1(uVar3,*(int *)(param_3 + 0x4c));
        local_5 = (char)uVar5;
        local_10 = uVar3;
      }
      pbVar1 = (byte *)((local_c >> 1) + iVar2);
      iVar6 = 0xf0 >> bVar7;
      bVar4 = local_5 << bVar7;
      param_2 = param_2 + 1;
      bVar7 = bVar7 ^ 4;
      local_c = local_c + 1;
      *pbVar1 = bVar4 | (byte)iVar6 & *pbVar1;
    } while (local_c < param_1);
  }
  return;
}


// ==== FUN_00407e94 @ 00407e94 ====

void __cdecl FUN_00407e94(int *param_1,int param_2,uint param_3)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  uint local_8;
  
  uVar2 = param_3;
  param_3 = 0;
  local_8 = 1;
  uVar1 = *(uint *)(uVar2 + 0xb4);
  if (*param_1 != 0) {
    iVar4 = param_2 - (int)param_1;
    do {
      if ((local_8 & uVar1) == 0) {
        uVar3 = *(int *)(uVar2 + 0xa8) - 0x7fff;
        uVar3 = *(uint *)(*(int *)(uVar2 + 0x2c) +
                         (*(byte *)((param_3 & 1) + ((int)uVar3 >> 0x11) + *param_1) >>
                          ((byte)((int)~uVar3 >> 0xe) & 4) & 0xf) * 4);
        *(uint *)(iVar4 + (int)param_1) =
             uVar3 >> 0x10 & 0xff | (uVar3 | 0xffffff00) << 0x10 | uVar3 & 0xff00;
      }
      param_3 = param_3 + 1;
      param_1 = param_1 + 1;
      local_8 = local_8 << 1;
    } while (*param_1 != 0);
  }
  *(uint *)(uVar2 + 0xb4) = uVar1;
  return;
}


// ==== FUN_00407f31 @ 00407f31 ====

uint * __cdecl FUN_00407f31(int param_1,uint *param_2,int param_3)

{
  int iVar1;
  int iVar2;
  uint uVar3;
  int iVar4;
  uint *puVar5;
  
  iVar1 = *(int *)(param_3 + 0x90);
  iVar4 = *(int *)(param_3 + 0xa8);
  iVar2 = *(int *)(param_3 + 0xb0);
  puVar5 = param_2;
  if (0 < param_1) {
    do {
      uVar3 = *(uint *)(*(int *)(param_3 + 0x2c) + (uint)*(byte *)((iVar4 >> 0x10) + iVar2) * 4);
      iVar4 = iVar4 + iVar1;
      *puVar5 = uVar3 >> 0x10 & 0xff | (uVar3 | 0xffffff00) << 0x10 | uVar3 & 0xff00;
      param_1 = param_1 + -1;
      puVar5 = puVar5 + 1;
    } while (param_1 != 0);
  }
  return param_2;
}


// ==== FUN_00407fa5 @ 00407fa5 ====

void __cdecl FUN_00407fa5(int param_1,uint *param_2,uint *param_3)

{
  uint uVar1;
  uint uVar2;
  uint *puVar3;
  undefined4 uVar4;
  int iVar5;
  uint local_8;
  
  puVar3 = param_3;
  uVar1 = param_3[0x1f];
  uVar4 = 0;
  iVar5 = 0;
  local_8 = 0;
  if (0 < param_1) {
    param_3 = param_2;
    do {
      uVar2 = *param_3;
      if (uVar2 != local_8) {
        uVar4 = FUN_0040a075(uVar2,puVar3[0x13]);
        local_8 = uVar2;
      }
      param_3 = param_3 + 1;
      *(char *)(uVar1 + iVar5) = (char)uVar4;
      iVar5 = iVar5 + 1;
    } while (iVar5 < param_1);
  }
  return;
}


// ==== FUN_00407fee @ 00407fee ====

void __cdecl FUN_00407fee(int *param_1,int param_2,uint param_3)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  int *piVar4;
  int iVar5;
  
  uVar3 = param_3;
  param_3 = 1;
  uVar1 = *(uint *)(uVar3 + 0xb4);
  if (*param_1 != 0) {
    iVar5 = param_2 - (int)param_1;
    piVar4 = param_1;
    do {
      if ((param_3 & uVar1) == 0) {
        uVar2 = *(uint *)(*(int *)(uVar3 + 0x2c) + (uint)*(byte *)*piVar4 * 4);
        param_1._2_1_ = (undefined1)(uVar2 >> 0x10);
        *(uint *)(iVar5 + (int)piVar4) =
             (uVar2 | 0xffffff00) << 0x10 | (uint)CONCAT11((char)(uVar2 >> 8),param_1._2_1_);
      }
      param_3 = param_3 << 1;
      piVar4 = piVar4 + 1;
    } while (*piVar4 != 0);
  }
  *(uint *)(uVar3 + 0xb4) = uVar1;
  return;
}


// ==== FUN_00408058 @ 00408058 ====

uint * __cdecl FUN_00408058(int param_1,uint *param_2,uint *param_3)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  uint uVar5;
  uint local_8;
  
  uVar3 = 0;
  uVar5 = param_3[0x2a];
  uVar1 = param_3[0x24];
  uVar2 = param_3[0x2c];
  local_8 = 0;
  if (0 < param_1) {
    param_3 = param_2;
    do {
      uVar4 = (uint)*(short *)(uVar2 + ((int)uVar5 >> 0x10) * 2);
      if (uVar4 != local_8) {
        uVar3 = (uVar4 & 0x7c00) << 3;
        uVar3 = ((uVar3 | uVar4 & 0x3e0) << 3 | uVar4 & 0x1f) << 3 |
                ((uVar3 | uVar4 & 0x3e0) << 3 | uVar4 & 0x1f) >> 2 & 0x70707 | uVar4 & 0xff000000;
        local_8 = uVar4;
      }
      uVar5 = uVar5 + uVar1;
      param_1 = param_1 + -1;
      *param_3 = uVar3;
      param_3 = param_3 + 1;
    } while (param_1 != 0);
  }
  return param_2;
}


// ==== FUN_004080e9 @ 004080e9 ====

void __cdecl FUN_004080e9(int param_1,uint *param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  undefined2 *puVar3;
  uint uVar4;
  
  puVar3 = *(undefined2 **)(param_3 + 0x7c);
  uVar4 = 0;
  uVar2 = 0;
  if (0 < param_1) {
    param_3 = param_1;
    do {
      uVar1 = *param_2;
      if ((uVar1 != uVar4) && (uVar2 = 0, uVar4 = uVar1, uVar1 != 0)) {
        uVar2 = (((uVar1 & 0xf80000 | uVar1 >> 7 & 0x1000000) >> 3 | uVar1 & 0xf800) >> 3 |
                uVar1 & 0xf8) >> 3;
      }
      *puVar3 = (short)uVar2;
      param_2 = param_2 + 1;
      puVar3 = puVar3 + 1;
      param_3 = param_3 + -1;
    } while (param_3 != 0);
  }
  return;
}


// ==== FUN_00408157 @ 00408157 ====

void __cdecl FUN_00408157(int *param_1,int param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  uint local_8;
  
  local_8 = 1;
  uVar3 = *(uint *)(param_3 + 0xb4);
  if (*param_1 != 0) {
    iVar4 = param_2 - (int)param_1;
    do {
      if ((local_8 & uVar3) == 0) {
        uVar2 = (uint)*(short *)*param_1;
        if (uVar2 == 0) {
          uVar3 = uVar3 | local_8;
        }
        else {
          uVar1 = (uVar2 & 0x7c00) << 3;
          *(uint *)(iVar4 + (int)param_1) =
               ((uVar1 | uVar2 & 0x3e0) << 3 | uVar2 & 0x1f) >> 2 & 0x70707 | uVar2 & 0xff000000 |
               ((uVar1 | uVar2 & 0x3e0) << 3 | uVar2 & 0x1f) << 3;
        }
      }
      local_8 = local_8 << 1;
      param_1 = param_1 + 1;
    } while (*param_1 != 0);
  }
  *(uint *)(param_3 + 0xb4) = uVar3;
  return;
}


// ==== FUN_004081e0 @ 004081e0 ====

uint * __cdecl FUN_004081e0(int param_1,uint *param_2,uint *param_3)

{
  ushort uVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  uint uVar5;
  uint local_8;
  
  local_8 = 0xffffffff;
  uVar5 = param_3[0x2a];
  uVar2 = param_3[0x24];
  uVar3 = param_3[0x2c];
  uVar4 = 0;
  if (0 < param_1) {
    param_3 = param_2;
    do {
      uVar1 = *(ushort *)(uVar3 + ((int)uVar5 >> 0x10) * 2);
      if (uVar1 != local_8) {
        uVar4 = (uint)uVar1;
        uVar4 = (uVar4 & 0xf0 | (uVar4 & 0xf00) << 4) << 4 | uVar4 & 0xf;
        uVar4 = uVar4 | (uVar4 | 0xfff00000) << 4;
        local_8 = (uint)uVar1;
      }
      uVar5 = uVar5 + uVar2;
      param_1 = param_1 + -1;
      *param_3 = uVar4;
      param_3 = param_3 + 1;
    } while (param_1 != 0);
  }
  return param_2;
}


// ==== FUN_00408268 @ 00408268 ====

void __cdecl FUN_00408268(int param_1,uint *param_2,uint param_3)

{
  uint uVar1;
  uint uVar2;
  undefined2 *puVar3;
  
  puVar3 = *(undefined2 **)(param_3 + 0x7c);
  uVar2 = 0;
  param_3 = 0;
  if (0 < param_1) {
    do {
      uVar1 = *param_2;
      if (uVar1 != param_3) {
        uVar2 = ((uVar1 >> 4 & 0xf0000 | uVar1 & 0xf000) >> 4 | uVar1 & 0xf0) >> 4;
        param_3 = uVar1;
      }
      *puVar3 = (short)uVar2;
      param_2 = param_2 + 1;
      puVar3 = puVar3 + 1;
      param_1 = param_1 + -1;
    } while (param_1 != 0);
  }
  return;
}


// ==== FUN_004082c1 @ 004082c1 ====

void __cdecl FUN_004082c1(int *param_1,int param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  int iVar3;
  uint local_8;
  
  local_8 = 1;
  uVar1 = *(uint *)(param_3 + 0xb4);
  if (*param_1 != 0) {
    iVar3 = param_2 - (int)param_1;
    do {
      if ((local_8 & uVar1) == 0) {
        uVar2 = (uint)*(ushort *)*param_1;
        uVar2 = (uVar2 & 0xf0 | (uVar2 & 0xf00) << 4) << 4 | uVar2 & 0xf;
        *(uint *)(iVar3 + (int)param_1) = (uVar2 | 0xfff00000) << 4 | uVar2;
      }
      local_8 = local_8 << 1;
      param_1 = param_1 + 1;
    } while (*param_1 != 0);
  }
  *(uint *)(param_3 + 0xb4) = uVar1;
  return;
}


// ==== FUN_00408337 @ 00408337 ====

uint * __cdecl FUN_00408337(int param_1,uint *param_2,uint *param_3)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  uint uVar5;
  uint local_8;
  
  uVar3 = 0;
  uVar5 = param_3[0x2a];
  uVar1 = param_3[0x24];
  uVar2 = param_3[0x2c];
  local_8 = 0;
  if (0 < param_1) {
    param_3 = param_2;
    do {
      uVar4 = (uint)*(ushort *)(uVar2 + ((int)uVar5 >> 0x10) * 2);
      if (uVar4 != local_8) {
        uVar3 = ((uVar4 & 0xf00 | (uVar4 & 0xf000) << 4) << 4 | uVar4 & 0xf0) << 4 | uVar4 & 0xf;
        uVar3 = uVar3 | uVar3 << 4;
        local_8 = uVar4;
      }
      uVar5 = uVar5 + uVar1;
      param_1 = param_1 + -1;
      *param_3 = uVar3;
      param_3 = param_3 + 1;
    } while (param_1 != 0);
  }
  return param_2;
}


// ==== FUN_004083c2 @ 004083c2 ====

void __cdecl FUN_004083c2(int param_1,uint *param_2,uint param_3)

{
  uint uVar1;
  uint uVar2;
  undefined2 *puVar3;
  
  puVar3 = *(undefined2 **)(param_3 + 0x7c);
  uVar2 = 0;
  param_3 = 0;
  if (0 < param_1) {
    do {
      uVar1 = *param_2;
      if (uVar1 != param_3) {
        uVar2 = (((uVar1 & 0xf00000 | uVar1 >> 4 & 0xf000000) >> 4 | uVar1 & 0xf000) >> 4 |
                uVar1 & 0xf0) >> 4;
        param_3 = uVar1;
      }
      *puVar3 = (short)uVar2;
      param_2 = param_2 + 1;
      puVar3 = puVar3 + 1;
      param_1 = param_1 + -1;
    } while (param_1 != 0);
  }
  return;
}


// ==== FUN_00408428 @ 00408428 ====

void __cdecl FUN_00408428(int *param_1,int param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  int iVar3;
  uint local_8;
  
  local_8 = 1;
  uVar2 = *(uint *)(param_3 + 0xb4);
  if (*param_1 != 0) {
    iVar3 = param_2 - (int)param_1;
    do {
      if ((local_8 & uVar2) == 0) {
        uVar1 = (uint)*(ushort *)*param_1;
        if (uVar1 == 0) {
          uVar2 = uVar2 | local_8;
        }
        else {
          uVar1 = ((uVar1 & 0xf00 | (uVar1 & 0xf000) << 4) << 4 | uVar1 & 0xf0) << 4 | uVar1 & 0xf;
          *(uint *)(iVar3 + (int)param_1) = uVar1 << 4 | uVar1;
        }
      }
      local_8 = local_8 << 1;
      param_1 = param_1 + 1;
    } while (*param_1 != 0);
  }
  *(uint *)(param_3 + 0xb4) = uVar2;
  return;
}


// ==== FUN_004084ab @ 004084ab ====

uint * __cdecl FUN_004084ab(int param_1,uint *param_2,uint param_3)

{
  int iVar1;
  int iVar2;
  uint uVar3;
  int iVar4;
  uint *puVar5;
  uint uVar6;
  
  uVar3 = param_3;
  param_3 = 0xffffffff;
  iVar4 = *(int *)(uVar3 + 0xa8);
  iVar1 = *(int *)(uVar3 + 0x90);
  iVar2 = *(int *)(uVar3 + 0xb0);
  uVar3 = 0;
  puVar5 = param_2;
  if (0 < param_1) {
    do {
      uVar6 = (uint)*(byte *)((iVar4 >> 0x10) + iVar2);
      if (uVar6 != param_3) {
        uVar3 = ((uVar6 | 0xffffff00) << 8 | uVar6) << 8 | uVar6;
        param_3 = uVar6;
      }
      *puVar5 = uVar3;
      iVar4 = iVar4 + iVar1;
      param_1 = param_1 + -1;
      puVar5 = puVar5 + 1;
    } while (param_1 != 0);
  }
  return param_2;
}


// ==== FUN_00408510 @ 00408510 ====

void __cdecl FUN_00408510(int param_1,uint *param_2,uint param_3)

{
  int iVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  
  uVar3 = 0;
  iVar1 = *(int *)(param_3 + 0x7c);
  iVar4 = 0;
  param_3 = 0;
  if (0 < param_1) {
    do {
      uVar2 = *param_2;
      if (uVar2 != param_3) {
        uVar3 = (uVar2 >> 0x10 & 0xff) * 0x4c + (uVar2 & 0xff) * 0x1c + (uVar2 >> 8 & 0xff) * 0x97;
        uVar3 = (uVar3 >> 8) + uVar3 >> 8;
        param_3 = uVar2;
      }
      *(char *)(iVar1 + iVar4) = (char)uVar3;
      iVar4 = iVar4 + 1;
      param_2 = param_2 + 1;
    } while (iVar4 < param_1);
  }
  return;
}


// ==== FUN_00408571 @ 00408571 ====

void __cdecl FUN_00408571(int *param_1,int param_2,uint param_3)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  
  uVar2 = param_3;
  param_3 = 1;
  uVar1 = *(uint *)(uVar2 + 0xb4);
  if (*param_1 != 0) {
    iVar4 = param_2 - (int)param_1;
    do {
      if ((param_3 & uVar1) == 0) {
        uVar3 = (uint)*(byte *)*param_1;
        *(uint *)(iVar4 + (int)param_1) = ((uVar3 | 0xffffff00) << 8 | uVar3) << 8 | uVar3;
      }
      param_3 = param_3 << 1;
      param_1 = param_1 + 1;
    } while (*param_1 != 0);
  }
  *(uint *)(uVar2 + 0xb4) = uVar1;
  return;
}


// ==== FUN_004085c9 @ 004085c9 ====

int * __cdecl FUN_004085c9(int param_1,int *param_2,uint param_3)

{
  int iVar1;
  int iVar2;
  uint uVar3;
  int iVar4;
  int *piVar5;
  int iVar6;
  
  uVar3 = param_3;
  param_3 = 0xffffffff;
  iVar4 = *(int *)(uVar3 + 0xa8);
  iVar1 = *(int *)(uVar3 + 0x90);
  iVar2 = *(int *)(uVar3 + 0xb0);
  iVar6 = 0;
  piVar5 = param_2;
  if (0 < param_1) {
    do {
      uVar3 = (uint)*(byte *)((iVar4 >> 0x10) + iVar2);
      if (uVar3 != param_3) {
        iVar6 = uVar3 << 0x18;
        param_3 = uVar3;
      }
      *piVar5 = iVar6;
      iVar4 = iVar4 + iVar1;
      param_1 = param_1 + -1;
      piVar5 = piVar5 + 1;
    } while (param_1 != 0);
  }
  return param_2;
}


// ==== FUN_0040869b @ 0040869b ====

uint * __cdecl FUN_0040869b(int param_1,uint *param_2,uint param_3)

{
  int iVar1;
  int iVar2;
  uint uVar3;
  int iVar4;
  uint *puVar5;
  uint uVar6;
  
  uVar6 = param_3;
  param_3 = 0xffffffff;
  iVar4 = *(int *)(uVar6 + 0xa8);
  iVar1 = *(int *)(uVar6 + 0x90);
  iVar2 = *(int *)(uVar6 + 0xb0);
  uVar6 = 0;
  puVar5 = param_2;
  if (0 < param_1) {
    do {
      uVar3 = (uint)*(ushort *)(iVar2 + (iVar4 >> 0x10) * 2);
      if (uVar3 != param_3) {
        uVar6 = (uVar3 << 8 | uVar3 & 0xff) << 8 | uVar3 & 0xff;
        param_3 = uVar3;
      }
      *puVar5 = uVar6;
      iVar4 = iVar4 + iVar1;
      param_1 = param_1 + -1;
      puVar5 = puVar5 + 1;
    } while (param_1 != 0);
  }
  return param_2;
}


// ==== FUN_00408702 @ 00408702 ====

void __cdecl FUN_00408702(int param_1,uint *param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  undefined2 *puVar4;
  
  uVar3 = 0;
  puVar4 = *(undefined2 **)(param_3 + 0x7c);
  uVar2 = 0;
  if (0 < param_1) {
    param_3 = param_1;
    do {
      uVar1 = *param_2;
      if (uVar1 != uVar3) {
        uVar3 = (uVar1 >> 8 & 0xff) * 0x97 + (uVar1 & 0xff) * 0x1c + (uVar1 >> 0x10 & 0xff) * 0x4c;
        uVar2 = (uVar3 >> 8) + uVar3 >> 8;
        uVar3 = uVar1;
      }
      *puVar4 = (short)uVar2;
      param_2 = param_2 + 1;
      puVar4 = puVar4 + 1;
      param_3 = param_3 + -1;
    } while (param_3 != 0);
  }
  return;
}


// ==== FUN_00408766 @ 00408766 ====

void __cdecl FUN_00408766(int *param_1,int param_2,uint param_3)

{
  undefined1 uVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  
  uVar3 = param_3;
  param_3 = 1;
  uVar2 = *(uint *)(uVar3 + 0xb4);
  if (*param_1 != 0) {
    iVar4 = param_2 - (int)param_1;
    do {
      if ((param_3 & uVar2) == 0) {
        uVar1 = *(undefined1 *)*param_1;
        *(uint *)(iVar4 + (int)param_1) = (uint)CONCAT21(CONCAT11(uVar1,uVar1),uVar1);
      }
      param_3 = param_3 << 1;
      param_1 = param_1 + 1;
    } while (*param_1 != 0);
  }
  *(uint *)(uVar3 + 0xb4) = uVar2;
  return;
}


// ==== FUN_004087be @ 004087be ====

int * __cdecl FUN_004087be(int param_1,int *param_2,int param_3)

{
  int iVar1;
  int iVar2;
  int *piVar3;
  int *piVar4;
  int iVar5;
  int *piVar6;
  
  iVar1 = *(int *)(param_3 + 0x90);
  iVar2 = *(int *)(param_3 + 0xac);
  iVar5 = *(int *)(param_3 + 0xa8);
  if (0 < param_1) {
    piVar3 = (int *)(param_3 + 0x14);
    param_3 = param_1;
    piVar6 = param_2;
    do {
      piVar4 = FUN_0040a391(iVar5 >> 0x10,iVar2 >> 0x10,piVar3);
      iVar5 = iVar5 + iVar1;
      *piVar6 = *piVar4;
      piVar6 = piVar6 + 1;
      param_3 = param_3 + -1;
    } while (param_3 != 0);
  }
  return param_2;
}


// ==== FUN_0040881c @ 0040881c ====

void __cdecl FUN_0040881c(int param_1,int *param_2,int param_3)

{
  int *piVar1;
  uint *puVar2;
  uint uVar3;
  int iVar4;
  int *piVar5;
  uint uVar6;
  
  uVar3 = *(uint *)(param_3 + 0x84);
  puVar2 = (uint *)(param_3 + 0x80);
  if (0 < param_1) {
    piVar1 = (int *)(param_3 + 0x34);
    param_3 = param_1;
    uVar6 = *puVar2;
    do {
      piVar5 = FUN_0040a391(uVar6,uVar3,piVar1);
      iVar4 = *param_2;
      param_2 = param_2 + 1;
      param_3 = param_3 + -1;
      *piVar5 = iVar4;
      uVar6 = uVar6 + 1;
    } while (param_3 != 0);
  }
  return;
}


// ==== FUN_00408866 @ 00408866 ====

void __cdecl FUN_00408866(int *param_1,int param_2,uint param_3)

{
  int iVar1;
  int iVar2;
  uint uVar3;
  uint uVar4;
  int *piVar5;
  int iVar6;
  uint local_8;
  
  uVar3 = param_3;
  param_3 = 0;
  local_8 = *(uint *)(uVar3 + 0xb4);
  iVar1 = *(int *)(uVar3 + 0xa8);
  iVar2 = *(int *)(uVar3 + 0xac);
  if (*param_1 != 0) {
    iVar6 = param_2 - (int)param_1;
    do {
      uVar4 = 1 << ((byte)param_3 & 0x1f);
      if ((local_8 & uVar4) == 0) {
        piVar5 = FUN_0040a391((param_3 & 1) + (iVar1 >> 0x10),(param_3 >> 1) + (iVar2 >> 0x10),
                              (int *)(uVar3 + 0x14));
        if (*piVar5 == 0) {
          local_8 = local_8 | uVar4;
        }
        else {
          *(int *)(iVar6 + (int)param_1) = *piVar5;
        }
      }
      param_1 = param_1 + 1;
      param_3 = param_3 + 1;
    } while (*param_1 != 0);
  }
  *(uint *)(uVar3 + 0xb4) = local_8;
  return;
}


// ==== FUN_00408902 @ 00408902 ====

uint * __cdecl FUN_00408902(int param_1,uint *param_2,uint *param_3)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  uint uVar5;
  uint local_8;
  
  local_8 = 0xffffffff;
  uVar5 = param_3[0x2a];
  uVar1 = param_3[0x2c];
  uVar2 = param_3[0x24];
  uVar4 = 0;
  if (0 < param_1) {
    param_3 = param_2;
    do {
      uVar3 = (uint)*(byte *)(((int)uVar5 >> 0x10) + uVar1);
      if (uVar3 != local_8) {
        uVar4 = (uVar3 & 0x1c) * 0x920 & 0xff00 | (uVar3 & 0xe0) * 0x12400 & 0xffff0000 |
                (uVar3 & 3) * 0x55 | 0xff000000;
        local_8 = uVar3;
      }
      uVar5 = uVar5 + uVar2;
      param_1 = param_1 + -1;
      *param_3 = uVar4;
      param_3 = param_3 + 1;
    } while (param_1 != 0);
  }
  return param_2;
}


// ==== FUN_00408990 @ 00408990 ====

void __cdecl FUN_00408990(int param_1,uint *param_2,uint param_3)

{
  int iVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  
  iVar4 = 0;
  uVar3 = 0;
  iVar1 = *(int *)(param_3 + 0x7c);
  param_3 = 0;
  if (0 < param_1) {
    do {
      uVar2 = *param_2;
      if (uVar2 != param_3) {
        uVar3 = uVar2 - (uVar2 >> 3 & 0x1f1f00);
        uVar3 = uVar3 + (0x101020 - (uVar3 >> 2 & 0x3f));
        uVar3 = ((uVar3 >> 5 & 0x70000 | uVar3 & 0xe000) >> 5 | uVar3 & 0xc0) >> 6;
        param_3 = uVar2;
      }
      *(char *)(iVar1 + iVar4) = (char)uVar3;
      iVar4 = iVar4 + 1;
      param_2 = param_2 + 1;
    } while (iVar4 < param_1);
  }
  return;
}


// ==== FUN_00408a06 @ 00408a06 ====

void __cdecl FUN_00408a06(int *param_1,int param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  int iVar3;
  uint local_8;
  
  local_8 = 1;
  uVar1 = *(uint *)(param_3 + 0xb4);
  if (*param_1 != 0) {
    iVar3 = param_2 - (int)param_1;
    do {
      if ((local_8 & uVar1) == 0) {
        uVar2 = (uint)*(byte *)*param_1;
        *(uint *)(iVar3 + (int)param_1) =
             (uVar2 & 0x1c) * 0x920 & 0xff00 | (uVar2 & 0xe0) * 0x12400 & 0xffff0000 |
             (uVar2 & 3) * 0x55 | 0xff000000;
      }
      local_8 = local_8 << 1;
      param_1 = param_1 + 1;
    } while (*param_1 != 0);
  }
  *(uint *)(param_3 + 0xb4) = uVar1;
  return;
}


// ==== FUN_00408aba @ 00408aba ====

void __cdecl FUN_00408aba(int *param_1,int param_2,int param_3)

{
  uint uVar1;
  byte *pbVar2;
  int iVar3;
  uint local_8;
  
  local_8 = 1;
  uVar1 = *(uint *)(param_3 + 0xb4);
  if (*param_1 != 0) {
    iVar3 = param_2 - (int)param_1;
    do {
      if ((local_8 & uVar1) == 0) {
        pbVar2 = (byte *)*param_1;
        *(uint *)(iVar3 + (int)param_1) =
             ((pbVar2[2] | 0xffffff00) << 8 | (uint)pbVar2[1]) << 8 | (uint)*pbVar2;
      }
      local_8 = local_8 << 1;
      param_1 = param_1 + 1;
    } while (*param_1 != 0);
  }
  *(uint *)(param_3 + 0xb4) = uVar1;
  return;
}


// ==== FUN_00408b1c @ 00408b1c ====

uint * __cdecl FUN_00408b1c(int param_1,uint *param_2,uint *param_3)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  uint uVar5;
  uint local_8;
  
  local_8 = 0xffffffff;
  uVar5 = param_3[0x2a];
  uVar1 = param_3[0x24];
  uVar2 = param_3[0x2c];
  uVar3 = 0;
  if (0 < param_1) {
    param_3 = param_2;
    do {
      uVar4 = (uint)*(ushort *)(uVar2 + ((int)uVar5 >> 0x10) * 2);
      if (uVar4 != local_8) {
        uVar3 = (uVar4 & 0xf800) << 3;
        uVar3 = (uVar4 & 0x7c0 | uVar3) << 5 |
                (uVar4 & 0x7c0 | uVar3) & 0x70700 | (uVar4 & 0x3f) << 2 |
                (uVar4 & 0x3f) >> 4 | 0xff000000;
        local_8 = uVar4;
      }
      uVar5 = uVar5 + uVar1;
      param_1 = param_1 + -1;
      *param_3 = uVar3;
      param_3 = param_3 + 1;
    } while (param_1 != 0);
  }
  return param_2;
}


// ==== FUN_00408bb4 @ 00408bb4 ====

void __cdecl FUN_00408bb4(int param_1,uint *param_2,uint param_3)

{
  uint uVar1;
  uint uVar2;
  undefined2 *puVar3;
  
  puVar3 = *(undefined2 **)(param_3 + 0x7c);
  uVar2 = 0;
  param_3 = 0;
  if (0 < param_1) {
    do {
      uVar1 = *param_2;
      if (uVar1 != param_3) {
        uVar2 = ((uVar1 >> 3 & 0x1f0000 | uVar1 & 0xf800) >> 3 | uVar1 & 0xfc) >> 2;
        param_3 = uVar1;
      }
      *puVar3 = (short)uVar2;
      param_2 = param_2 + 1;
      puVar3 = puVar3 + 1;
      param_1 = param_1 + -1;
    } while (param_1 != 0);
  }
  return;
}


// ==== FUN_00408c0d @ 00408c0d ====

void __cdecl FUN_00408c0d(int *param_1,int param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  uint local_8;
  
  local_8 = 1;
  uVar1 = *(uint *)(param_3 + 0xb4);
  if (*param_1 != 0) {
    iVar4 = param_2 - (int)param_1;
    do {
      if ((local_8 & uVar1) == 0) {
        uVar2 = (uint)*(ushort *)*param_1;
        uVar3 = (uVar2 & 0xf800) << 3;
        *(uint *)(iVar4 + (int)param_1) =
             (uVar2 & 0x3f) >> 4 |
             (uVar2 & 0x7c0 | uVar3) << 5 | (uVar2 & 0x7c0 | uVar3) & 0x70700 | (uVar2 & 0x3f) << 2
             | 0xff000000;
      }
      local_8 = local_8 << 1;
      param_1 = param_1 + 1;
    } while (*param_1 != 0);
  }
  *(uint *)(param_3 + 0xb4) = uVar1;
  return;
}


// ==== FUN_00408c93 @ 00408c93 ====

int * __cdecl FUN_00408c93(int param_1,int *param_2,uint param_3)

{
  int iVar1;
  int iVar2;
  uint uVar3;
  int iVar4;
  int *piVar5;
  int iVar6;
  
  uVar3 = param_3;
  param_3 = 0xffffffff;
  iVar4 = *(int *)(uVar3 + 0xa8);
  iVar1 = *(int *)(uVar3 + 0x90);
  iVar2 = *(int *)(uVar3 + 0xb0);
  iVar6 = 0;
  piVar5 = param_2;
  if (0 < param_1) {
    do {
      uVar3 = (uint)*(ushort *)(iVar2 + (iVar4 >> 0x10) * 2);
      if (uVar3 != param_3) {
        iVar6 = (uVar3 | 0xffff0000) << 8;
        param_3 = uVar3;
      }
      *piVar5 = iVar6;
      iVar4 = iVar4 + iVar1;
      param_1 = param_1 + -1;
      piVar5 = piVar5 + 1;
    } while (param_1 != 0);
  }
  return param_2;
}


// ==== FUN_00408d70 @ 00408d70 ====

undefined8 __fastcall
FUN_00408d70(uint param_1,uint param_2,uint *param_3,uint *param_4,int param_5)

{
  byte *pbVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  byte bVar5;
  uint uVar6;
  byte bVar7;
  uint *puVar8;
  undefined8 uVar9;
  uint *local_8;
  
  iVar4 = param_5;
  local_8 = (uint *)0x0;
  iVar2 = *(int *)(param_5 + 0xb0);
  iVar3 = *(int *)(param_5 + 0x90);
  if (0 < (int)param_3) {
    local_8 = param_3;
    puVar8 = param_4;
    param_5 = *(int *)(param_5 + 0xa8);
    do {
      uVar6 = param_5 >> 0x10;
      pbVar1 = (byte *)(iVar2 + uVar6 * 2);
      if ((uVar6 & 1) == 0) {
        bVar7 = *pbVar1;
        bVar5 = *(byte *)(iVar2 + 2 + uVar6 * 2);
      }
      else {
        bVar7 = pbVar1[-2];
        bVar5 = *pbVar1;
      }
      param_2 = (uint)bVar7;
      param_1 = (uint)bVar5;
      *puVar8 = (CONCAT11((char)((ushort)*(undefined2 *)pbVar1 >> 8),bVar7) | 0xffff0000) << 8 |
                param_1;
      param_5 = param_5 + iVar3;
      puVar8 = puVar8 + 1;
      param_3 = (uint *)((int)param_3 + -1);
    } while (param_3 != (uint *)0x0);
  }
  if (*(int *)(iVar4 + 4) != 0) {
    uVar9 = FUN_00408e04(param_1,param_2,local_8,param_4);
    param_2 = (uint)((ulonglong)uVar9 >> 0x20);
  }
  return CONCAT44(param_2,param_4);
}


// ==== FUN_00408e04 @ 00408e04 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_00408e04(undefined4 param_1,undefined4 param_2,uint *param_3,uint *param_4)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  longlong lVar4;
  uint *local_8;
  
  local_8 = param_3;
  if (0 < (int)param_3) {
    param_3 = param_4;
    do {
      lVar4 = __ftol();
      uVar3 = (uint)lVar4;
      lVar4 = __ftol();
      uVar2 = (uint)lVar4;
      lVar4 = __ftol();
      param_2 = (undefined4)((ulonglong)lVar4 >> 0x20);
      uVar1 = (uint)lVar4;
      if ((int)uVar3 < 0) {
        uVar3 = 0;
      }
      else if (0xff < (int)uVar3) {
        uVar3 = 0xff;
      }
      if ((int)uVar2 < 0) {
        uVar2 = 0;
      }
      else if (0xff < (int)uVar2) {
        uVar2 = 0xff;
      }
      if ((int)uVar1 < 0) {
        uVar1 = 0;
      }
      else if (0xff < (int)uVar1) {
        uVar1 = 0xff;
      }
      local_8 = (uint *)((int)local_8 + -1);
      *param_3 = ((uVar3 | 0xffffff00) << 8 | uVar2) << 8 | uVar1;
      param_3 = param_3 + 1;
    } while (local_8 != (uint *)0x0);
  }
  return CONCAT44(param_2,param_4);
}


// ==== FUN_00408ef9 @ 00408ef9 ====

void __fastcall
FUN_00408ef9(undefined4 param_1,undefined4 param_2,uint param_3,uint *param_4,int param_5)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  undefined2 *puVar5;
  
  if (*(int *)(param_5 + 4) != 0) {
    FUN_00408f80(param_1,param_2,param_3,param_4);
  }
  puVar5 = *(undefined2 **)(param_5 + 0x7c);
  if (0 < (int)(param_3 - 1)) {
    param_3 = param_3 >> 1;
    do {
      uVar1 = param_4[1];
      uVar2 = *param_4;
      uVar3 = *param_4;
      uVar4 = param_4[1];
      param_4 = param_4 + 2;
      *puVar5 = (short)CONCAT21((short)(uVar2 >> 0x10),
                                (char)((int)((uVar1 >> 8 & 0xff) + (uVar2 >> 8 & 0xff)) >> 1));
      param_5._0_1_ = (undefined1)((int)((uint)(byte)uVar4 + (uint)(byte)uVar3) >> 1);
      puVar5[1] = CONCAT11((char)(uVar1 >> 0x10),(undefined1)param_5);
      puVar5 = puVar5 + 2;
      param_3 = param_3 - 1;
    } while (param_3 != 0);
  }
  return;
}


// ==== FUN_00408f80 @ 00408f80 ====

undefined8 __fastcall FUN_00408f80(undefined4 param_1,undefined4 param_2,int param_3,uint *param_4)

{
  uint *puVar1;
  longlong lVar2;
  longlong lVar3;
  longlong lVar4;
  
  puVar1 = param_4;
  if (0 < param_3) {
    do {
      lVar2 = __ftol();
      lVar3 = __ftol();
      lVar4 = __ftol();
      param_2 = (undefined4)((ulonglong)lVar4 >> 0x20);
      *puVar1 = ((uint)lVar2 & 0xff | ((uint)lVar3 & 0xff | 0xffffff00) << 8) << 8 |
                (uint)lVar4 & 0xff;
      param_3 = param_3 + -1;
      puVar1 = puVar1 + 1;
    } while (param_3 != 0);
  }
  return CONCAT44(param_2,param_4);
}


// ==== FUN_00409072 @ 00409072 ====

void __fastcall
FUN_00409072(undefined4 param_1,uint param_2,int *param_3,uint *param_4,uint param_5)

{
  uint uVar1;
  byte *pbVar2;
  uint uVar3;
  byte bVar4;
  byte bVar5;
  int iVar6;
  uint *local_8;
  
  uVar3 = param_5;
  local_8 = (uint *)0x0;
  param_5 = 1;
  uVar1 = *(uint *)(uVar3 + 0xb4);
  if (*param_3 != 0) {
    iVar6 = (int)param_4 - (int)param_3;
    do {
      if ((param_5 & uVar1) == 0) {
        pbVar2 = (byte *)*param_3;
        if (((uint)pbVar2 & 2) == 0) {
          bVar4 = *pbVar2;
          bVar5 = pbVar2[2];
        }
        else {
          bVar4 = pbVar2[-2];
          bVar5 = *pbVar2;
        }
        param_2 = (uint)bVar5;
        *(uint *)(iVar6 + (int)param_3) =
             (CONCAT11((char)((ushort)*(undefined2 *)pbVar2 >> 8),bVar4) | 0xffff0000) << 8 |
             param_2;
      }
      local_8 = (uint *)((int)local_8 + 1);
      param_3 = param_3 + 1;
      param_5 = param_5 << 1;
    } while (*param_3 != 0);
  }
  if (*(int *)(uVar3 + 4) != 0) {
    FUN_00408e04(param_3,param_2,local_8,param_4);
  }
  *(uint *)(uVar3 + 0xb4) = uVar1;
  return;
}


// ==== FUN_004090fe @ 004090fe ====

undefined8 __fastcall
FUN_004090fe(uint param_1,uint param_2,uint *param_3,uint *param_4,uint *param_5)

{
  ushort uVar1;
  uint uVar2;
  uint uVar3;
  uint *puVar4;
  uint uVar5;
  byte bVar6;
  byte bVar7;
  undefined8 uVar8;
  uint *local_c;
  uint local_8;
  
  puVar4 = param_5;
  local_c = (uint *)0x0;
  local_8 = param_5[0x2a];
  uVar2 = param_5[0x2c];
  uVar3 = param_5[0x24];
  if (0 < (int)param_3) {
    param_5 = param_4;
    local_c = param_3;
    do {
      uVar5 = (int)local_8 >> 0x10;
      if ((uVar5 & 1) == 0) {
        uVar1 = *(ushort *)(uVar2 + uVar5 * 2);
        bVar7 = (byte)(uVar1 >> 8);
        bVar6 = *(byte *)(uVar2 + 3 + uVar5 * 2);
      }
      else {
        uVar1 = *(ushort *)(uVar2 + uVar5 * 2);
        bVar7 = *(byte *)(uVar2 + uVar5 * 2 + -1);
        bVar6 = (byte)(uVar1 >> 8);
      }
      param_1 = (uint)bVar6;
      param_2 = ((uVar1 | 0xffffff00) << 8 | (uint)bVar7) << 8 | param_1;
      *param_5 = param_2;
      local_8 = local_8 + uVar3;
      param_3 = (uint *)((int)param_3 + -1);
      param_5 = param_5 + 1;
    } while (param_3 != (uint *)0x0);
  }
  if (puVar4[1] != 0) {
    uVar8 = FUN_00408e04(param_1,param_2,local_c,param_4);
    param_2 = (uint)((ulonglong)uVar8 >> 0x20);
  }
  return CONCAT44(param_2,param_4);
}


// ==== FUN_004091ac @ 004091ac ====

void __fastcall
FUN_004091ac(undefined4 param_1,undefined4 param_2,uint param_3,uint *param_4,int param_5)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  undefined2 *puVar5;
  uint uVar6;
  
  if (*(int *)(param_5 + 4) != 0) {
    FUN_00408f80(param_1,param_2,param_3,param_4);
  }
  puVar5 = *(undefined2 **)(param_5 + 0x7c);
  if (0 < (int)(param_3 - 1)) {
    uVar6 = param_3 >> 1;
    do {
      uVar1 = *param_4;
      uVar2 = param_4[1];
      uVar3 = param_4[1];
      uVar4 = *param_4;
      param_4 = param_4 + 2;
      *puVar5 = (short)CONCAT31((int3)((int)((uVar1 >> 8 & 0xff) + (uVar2 >> 8 & 0xff)) >> 1),
                                (char)(uVar1 >> 0x10));
      puVar5[1] = (short)CONCAT31((int3)((int)((uint)(byte)uVar3 + (uint)(byte)uVar4) >> 1),
                                  (char)(uVar2 >> 0x10));
      puVar5 = puVar5 + 2;
      uVar6 = uVar6 - 1;
    } while (uVar6 != 0);
  }
  return;
}


// ==== FUN_0040922e @ 0040922e ====

void __fastcall FUN_0040922e(uint param_1,uint param_2,int *param_3,uint *param_4,int param_5)

{
  ushort uVar1;
  uint uVar2;
  ushort *puVar3;
  byte bVar4;
  byte bVar5;
  int iVar6;
  uint *local_c;
  uint local_8;
  
  local_c = (uint *)0x0;
  uVar2 = *(uint *)(param_5 + 0xb4);
  local_8 = 1;
  if (*param_3 != 0) {
    iVar6 = (int)param_4 - (int)param_3;
    do {
      if ((local_8 & uVar2) == 0) {
        puVar3 = (ushort *)*param_3;
        if (((uint)puVar3 & 2) == 0) {
          uVar1 = *puVar3;
          bVar5 = (byte)(uVar1 >> 8);
          bVar4 = *(byte *)((int)puVar3 + 3);
        }
        else {
          uVar1 = *puVar3;
          bVar5 = *(byte *)((int)puVar3 + -1);
          bVar4 = (byte)(uVar1 >> 8);
        }
        param_1 = (uint)bVar4;
        *(uint *)(iVar6 + (int)param_3) = ((uVar1 | 0xffffff00) << 8 | (uint)bVar5) << 8 | param_1;
        param_2 = param_1;
      }
      local_c = (uint *)((int)local_c + 1);
      param_3 = param_3 + 1;
      local_8 = local_8 << 1;
    } while (*param_3 != 0);
  }
  if (*(int *)(param_5 + 4) != 0) {
    FUN_00408e04(param_1,param_2,local_c,param_4);
  }
  *(uint *)(param_5 + 0xb4) = uVar2;
  return;
}


// ==== FUN_004092d0 @ 004092d0 ====

void __thiscall FUN_004092d0(void *this,byte *param_1,ushort *param_2)

{
  undefined4 local_c;
  undefined4 local_8;
  
  local_c._3_1_ = (byte)((uint)this >> 0x18);
  local_c = (float)CONCAT13(local_c._3_1_,0xffffff);
  local_8 = (float)((uint)local_c._3_1_ << 0x18);
  FUN_00409302(param_1,param_2,local_c,local_8);
  return;
}


// ==== FUN_00409302 @ 00409302 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00409302(byte *param_1,ushort *param_2,float param_3,float param_4)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  bool bVar5;
  byte *pbVar6;
  int iVar7;
  float *pfVar8;
  float *pfVar9;
  uint uVar10;
  float *pfVar11;
  int iVar12;
  int iVar13;
  ushort *puVar14;
  ushort uVar15;
  float *pfVar16;
  ushort *puVar17;
  int iVar18;
  uint uVar19;
  longlong lVar20;
  float local_1a0 [60];
  float local_b0 [4];
  float local_a0 [9];
  float local_7c [4];
  float local_6c [4];
  float local_5c [4];
  float local_4c [4];
  float local_3c [4];
  float local_2c;
  undefined4 local_28;
  undefined4 local_24;
  undefined4 local_20;
  float local_1c;
  float *local_18;
  float *local_14;
  int local_10;
  int local_c;
  uint local_8;
  
  local_8 = 0;
  if (param_2 != (ushort *)0x0) {
    iVar12 = 0x10;
    local_c = 0;
    pbVar6 = param_1 + 0x3d;
    bVar5 = true;
    do {
      if ((pbVar6[1] < param_3._2_1_) || (param_4._2_1_ < pbVar6[1])) {
LAB_0040935d:
        local_8 = local_8 << 1 | 1;
        local_c = local_c + 1;
      }
      else {
        if ((*pbVar6 < param_3._1_1_) || (param_4._1_1_ < *pbVar6)) goto LAB_0040935d;
        if ((pbVar6[-1] < param_3._0_1_) || (param_4._0_1_ < pbVar6[-1])) goto LAB_0040935d;
        local_8 = local_8 << 1 & 0xfffe;
      }
      pbVar6 = pbVar6 + -4;
      iVar12 = iVar12 + -1;
    } while (iVar12 != 0);
    if (local_c == 0) {
      *param_2 = 0;
      param_2[1] = 0xffff;
      param_2[2] = 0xffff;
      param_2[3] = 0xffff;
    }
    else {
      iVar12 = 0;
      pbVar6 = param_1;
      do {
        if (((bVar5) && (0 < iVar12)) &&
           ((pbVar6[2] != pbVar6[-2] || ((pbVar6[1] != pbVar6[-3] || (*pbVar6 != pbVar6[-4])))))) {
          bVar5 = false;
        }
        iVar12 = iVar12 + 1;
        pbVar6 = pbVar6 + 4;
      } while (iVar12 < 0x10);
      if (!bVar5) {
        pfVar8 = local_1a0;
        iVar12 = 0x10;
        pbVar6 = param_1;
        do {
          FUN_004097a7((int)pbVar6,pfVar8);
          pfVar8 = pfVar8 + 4;
          pbVar6 = pbVar6 + 4;
          iVar12 = iVar12 + -1;
        } while (iVar12 != 0);
        iVar12 = 0;
        do {
          pfVar8 = (float *)((int)local_7c + iVar12);
          uVar15 = 1;
          pfVar9 = (float *)((int)local_1a0 + iVar12);
          *pfVar8 = 0.0;
          iVar18 = 0x10;
          do {
            if ((uVar15 & (ushort)local_8) != 0) {
              *pfVar8 = *pfVar8 + *pfVar9;
            }
            uVar15 = uVar15 << 1;
            pfVar9 = pfVar9 + 4;
            iVar18 = iVar18 + -1;
          } while (iVar18 != 0);
          iVar12 = iVar12 + 4;
          *pfVar8 = *pfVar8 / (float)local_c;
        } while (iVar12 < 0xc);
        iVar12 = 0;
        do {
          pfVar8 = (float *)((int)local_1a0 + iVar12);
          iVar18 = 0x10;
          do {
            *pfVar8 = *pfVar8 - *(float *)((int)local_7c + iVar12);
            pfVar8 = pfVar8 + 4;
            iVar18 = iVar18 + -1;
          } while (iVar18 != 0);
          iVar12 = iVar12 + 4;
        } while (iVar12 < 0xc);
        param_4 = 0.0;
        pfVar8 = local_1a0;
        local_18 = local_3c;
        do {
          iVar12 = 3 - (int)param_4;
          local_14 = pfVar8;
          pfVar9 = local_18;
          do {
            param_3 = 1.4013e-45;
            local_10 = 0x10;
            *pfVar9 = 0.0;
            pfVar11 = pfVar8;
            pfVar16 = local_14;
            do {
              if ((ushort)(SUB42(param_3,0) & (ushort)local_8) != 0) {
                *pfVar9 = *pfVar16 * *pfVar11 + *pfVar9;
              }
              param_3 = (float)((int)param_3 << 1);
              pfVar11 = pfVar11 + 4;
              pfVar16 = pfVar16 + 4;
              local_10 = local_10 + -1;
            } while (local_10 != 0);
            local_14 = local_14 + 1;
            pfVar9 = pfVar9 + 1;
            iVar12 = iVar12 + -1;
          } while (iVar12 != 0);
          iVar12 = 3;
          param_4 = (float)((int)param_4 + 1);
          local_18 = local_18 + 4;
          pfVar8 = pfVar8 + 1;
        } while ((int)param_4 < 3);
        iVar18 = 0;
        local_10 = 0;
        do {
          FUN_004097db(local_3c,local_a0);
          FUN_004097db(local_a0,local_3c);
          fVar1 = local_3c[0] + local_2c + local_1c;
          if (fVar1 == _DAT_004142e0) goto LAB_004096a2;
          iVar13 = 0;
          pfVar8 = local_3c;
          do {
            iVar7 = 3 - iVar13;
            pfVar9 = pfVar8;
            do {
              *pfVar9 = (_DAT_004142e4 / fVar1) * *pfVar9;
              pfVar9 = pfVar9 + 1;
              iVar7 = iVar7 + -1;
            } while (iVar7 != 0);
            iVar13 = iVar13 + 1;
            pfVar8 = pfVar8 + 4;
          } while (iVar13 < 3);
          iVar18 = iVar18 + 1;
        } while (iVar18 < 9);
        local_3c[3] = local_3c[1];
        local_24 = local_3c[2];
        local_20 = local_28;
        puVar17 = (ushort *)0x0;
        fVar1 = 0.0;
        pfVar8 = local_3c;
        puVar14 = param_2;
        do {
          if (fVar1 < *pfVar8) {
            fVar1 = *pfVar8;
            puVar14 = puVar17;
          }
          puVar17 = (ushort *)((int)puVar17 + 1);
          pfVar8 = pfVar8 + 4;
        } while ((int)puVar17 < 3);
        pfVar9 = local_3c + (int)puVar14;
        pfVar8 = local_6c;
        iVar18 = iVar12;
        do {
          fVar2 = *pfVar9;
          pfVar9 = pfVar9 + 3;
          *pfVar8 = (_DAT_004142e8 / SQRT(fVar1)) * fVar2;
          pfVar8 = pfVar8 + 1;
          iVar18 = iVar18 + -1;
        } while (iVar18 != 0);
        fVar1 = 0.0;
        pfVar8 = local_6c;
        iVar18 = iVar12;
        do {
          fVar2 = *pfVar8;
          pfVar8 = pfVar8 + 1;
          iVar18 = iVar18 + -1;
          fVar1 = fVar2 * fVar2 + fVar1;
        } while (iVar18 != 0);
        if (fVar1 != _DAT_004142e0) {
          param_4 = -99999.0;
          uVar15 = 1;
          param_3 = 99999.0;
          pfVar8 = local_1a0;
          local_10 = 0x10;
          do {
            if ((uVar15 & (ushort)local_8) != 0) {
              fVar2 = 0.0;
              pfVar9 = local_6c;
              pfVar11 = pfVar8;
              iVar18 = iVar12;
              do {
                fVar3 = *pfVar11;
                fVar4 = *pfVar9;
                pfVar11 = pfVar11 + 1;
                pfVar9 = pfVar9 + 1;
                iVar18 = iVar18 + -1;
                fVar2 = fVar3 * fVar4 + fVar2;
              } while (iVar18 != 0);
              fVar2 = fVar2 / fVar1;
              if (fVar2 < param_3) {
                param_3 = fVar2;
              }
              if (param_4 < fVar2) {
                param_4 = fVar2;
              }
            }
            uVar15 = uVar15 << 1;
            pfVar8 = pfVar8 + 4;
            local_10 = local_10 + -1;
          } while (local_10 != 0);
          iVar12 = 0;
          do {
            iVar18 = iVar12 + 4;
            *(float *)((int)local_4c + iVar12) =
                 param_3 * *(float *)((int)local_6c + iVar12) + *(float *)((int)local_7c + iVar12);
            *(float *)((int)local_5c + iVar12) =
                 param_4 * *(float *)((int)local_6c + iVar12) + *(float *)((int)local_7c + iVar12);
            iVar12 = iVar18;
          } while (iVar18 < 0xc);
          FUN_004099e4(local_4c,local_5c);
          FUN_00409882(local_4c,local_5c,param_2,local_c);
          iVar12 = 0;
          fVar1 = 0.0;
          do {
            fVar2 = *(float *)((int)local_5c + iVar12) - *(float *)((int)local_4c + iVar12);
            iVar12 = iVar12 + 4;
            fVar1 = fVar2 * fVar2 + fVar1;
          } while (iVar12 < 0xc);
          if ((fVar1 != _DAT_004142e0) || (local_c != 0x10)) {
            param_3 = 4.59177e-41;
            pfVar8 = local_b0;
            param_1 = (byte *)0x10;
            do {
              if ((ushort)(SUB42(param_3,0) & (ushort)local_8) == 0) {
                uVar10 = *(int *)(param_2 + 2) << 2 | 3;
              }
              else {
                iVar12 = 0;
                pfVar9 = pfVar8;
                do {
                  pfVar11 = (float *)((int)local_7c + iVar12);
                  iVar12 = iVar12 + 4;
                  *pfVar9 = *pfVar11 + *pfVar9;
                  pfVar9 = pfVar9 + 1;
                } while (iVar12 < 0xc);
                if (local_c == 0x10) {
                  *(int *)(param_2 + 2) = *(int *)(param_2 + 2) << 2;
                  uVar19 = *(uint *)(param_2 + 2);
                  lVar20 = __ftol();
                  uVar10 = *(uint *)(&DAT_00416158 + (int)lVar20 * 4);
                }
                else {
                  *(int *)(param_2 + 2) = *(int *)(param_2 + 2) << 2;
                  uVar19 = *(uint *)(param_2 + 2);
                  lVar20 = __ftol();
                  uVar10 = *(uint *)(&DAT_00416168 + (int)lVar20 * 4);
                }
                uVar10 = uVar10 | uVar19;
              }
              param_3 = (float)(uint)(ushort)(SUB42(param_3,0) >> 1);
              pfVar8 = pfVar8 + -4;
              param_1 = param_1 + -1;
              *(uint *)(param_2 + 2) = uVar10;
            } while (param_1 != (byte *)0x0);
            return;
          }
        }
      }
LAB_004096a2:
      FUN_00409b1b(param_1,param_2,local_8);
    }
  }
  return;
}


// ==== FUN_004097a7 @ 004097a7 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_004097a7(int param_1,float *param_2)

{
  byte *pbVar1;
  int iVar2;
  int iVar3;
  
  iVar2 = 0;
  iVar3 = (int)&DAT_00416148 - (int)param_2;
  do {
    pbVar1 = (byte *)(iVar2 + param_1);
    iVar2 = iVar2 + 1;
    *param_2 = (float)*pbVar1 * *(float *)(iVar3 + (int)param_2) * _DAT_004142fc;
    param_2 = param_2 + 1;
  } while (iVar2 < 3);
  return;
}


// ==== FUN_004097db @ 004097db ====

void __cdecl FUN_004097db(float *param_1,float *param_2)

{
  *param_2 = *param_1 * *param_1 + param_1[2] * param_1[2] + param_1[1] * param_1[1];
  param_2[1] = param_1[5] * param_1[2] + (*param_1 + param_1[4]) * param_1[1];
  param_2[2] = param_1[5] * param_1[1] + (*param_1 + param_1[8]) * param_1[2];
  param_2[4] = param_1[5] * param_1[5] + param_1[4] * param_1[4] + param_1[1] * param_1[1];
  param_2[5] = param_1[2] * param_1[1] + (param_1[8] + param_1[4]) * param_1[5];
  param_2[8] = param_1[8] * param_1[8] + param_1[5] * param_1[5] + param_1[2] * param_1[2];
  return;
}


// ==== FUN_00409882 @ 00409882 ====

void __cdecl FUN_00409882(float *param_1,float *param_2,ushort *param_3,int param_4)

{
  ushort *puVar1;
  ushort uVar2;
  byte local_8 [4];
  
  FUN_0040991c(param_1,(int)local_8);
  FUN_00409953(local_8,param_3);
  FUN_0040991c(param_2,(int)local_8);
  puVar1 = param_3 + 1;
  FUN_00409953(local_8,puVar1);
  uVar2 = *param_3;
  if (*puVar1 < uVar2 != (param_4 == 0x10)) {
    *param_3 = *puVar1;
    *puVar1 = uVar2;
  }
  FUN_00409992(param_3,(undefined4 *)local_8);
  FUN_004097a7((int)local_8,param_1);
  FUN_00409992(puVar1,(undefined4 *)local_8);
  FUN_004097a7((int)local_8,param_2);
  return;
}


// ==== FUN_0040991c @ 0040991c ====

void __cdecl FUN_0040991c(undefined4 param_1,int param_2)

{
  int iVar1;
  undefined4 *puVar2;
  longlong lVar3;
  
  puVar2 = &DAT_00416148;
  iVar1 = 0;
  do {
    lVar3 = __ftol();
    puVar2 = puVar2 + 1;
    *(char *)(iVar1 + param_2) = (char)lVar3;
    iVar1 = iVar1 + 1;
  } while ((int)puVar2 < 0x416154);
  return;
}


// ==== FUN_00409953 @ 00409953 ====

void __cdecl FUN_00409953(byte *param_1,ushort *param_2)

{
  *param_2 = ((ushort)(param_1[2] >> 3) << 6 | (ushort)(param_1[1] >> 2)) << 5 |
             (ushort)(*param_1 >> 3);
  return;
}


// ==== FUN_00409992 @ 00409992 ====

void __cdecl FUN_00409992(ushort *param_1,undefined4 *param_2)

{
  ushort uVar1;
  byte bVar2;
  byte bVar3;
  byte bVar4;
  ushort *puVar5;
  byte bVar6;
  
  puVar5 = param_1;
  uVar1 = *param_1;
  param_1._0_1_ = (byte)uVar1;
  bVar4 = (byte)param_1;
  param_1._0_1_ = (byte)(uVar1 >> 5);
  bVar3 = (byte)(uVar1 >> 8);
  bVar6 = (byte)param_1 << 2;
  bVar2 = (byte)param_1 & 0x3f;
  param_1._3_1_ = SUB41(puVar5,3);
  param_1._0_3_ =
       CONCAT12(bVar3 & 0xf8 | bVar3 >> 5,
                CONCAT11(bVar6 | bVar2 >> 4,bVar4 << 3 | (bVar4 & 0x1f) >> 2));
  *param_2 = param_1;
  return;
}


// ==== FUN_004099e4 @ 004099e4 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_004099e4(float *param_1,float *param_2)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float *pfVar4;
  float *pfVar5;
  float *pfVar6;
  float *pfVar7;
  int iVar8;
  int local_c;
  
  pfVar4 = param_2;
  fVar3 = _DAT_004142e8;
  fVar2 = _DAT_004142e0;
  iVar8 = (int)param_2 - (int)param_1;
  local_c = 3;
  pfVar7 = param_1;
  do {
    if (*(float *)(iVar8 + (int)pfVar7) < fVar2 != *pfVar7 < fVar2) {
      fVar1 = -(*pfVar7 / (*(float *)(iVar8 + (int)pfVar7) - *pfVar7));
      pfVar5 = param_1;
      if (fVar2 <= *pfVar7) {
        fVar1 = fVar1 - fVar3;
        pfVar5 = pfVar4;
      }
      pfVar5[2] = (pfVar4[2] - param_1[2]) * fVar1 + pfVar5[2];
      pfVar5[1] = (pfVar4[1] - param_1[1]) * fVar1 + pfVar5[1];
      *pfVar5 = (*pfVar4 - *param_1) * fVar1 + *pfVar5;
    }
    pfVar5 = (float *)(((int)&DAT_00416148 - (int)param_1) + (int)pfVar7);
    param_2 = (float *)(uint)(*(float *)(((int)&DAT_00416148 - (int)param_1) + (int)pfVar7) <
                             *pfVar7);
    if ((float *)(uint)(*pfVar5 < *(float *)(iVar8 + (int)pfVar7)) != param_2) {
      fVar1 = (*pfVar5 - *pfVar7) / (*(float *)(iVar8 + (int)pfVar7) - *pfVar7);
      pfVar6 = param_1;
      if (*pfVar7 <= *pfVar5) {
        fVar1 = fVar1 - fVar3;
        pfVar6 = pfVar4;
      }
      pfVar6[2] = (pfVar4[2] - param_1[2]) * fVar1 + pfVar6[2];
      pfVar6[1] = (pfVar4[1] - param_1[1]) * fVar1 + pfVar6[1];
      *pfVar6 = (*pfVar4 - *param_1) * fVar1 + *pfVar6;
    }
    pfVar7 = pfVar7 + 1;
    local_c = local_c + -1;
  } while (local_c != 0);
  return;
}


// ==== FUN_00409b1b @ 00409b1b ====

void __cdecl FUN_00409b1b(byte *param_1,ushort *param_2,undefined4 param_3)

{
  ushort *puVar1;
  uint uVar2;
  ushort uVar3;
  int iVar4;
  byte *pbVar5;
  
  puVar1 = param_2;
  pbVar5 = param_1;
  param_1 = *(byte **)param_1;
  FUN_00409953(pbVar5,param_2);
  uVar3 = *puVar1;
  puVar1[2] = 0;
  puVar1[3] = 0;
  puVar1[1] = uVar3;
  if ((ushort)param_3 != 0xffff) {
    uVar3 = 1;
    uVar2 = 3;
    iVar4 = 0x10;
    do {
      if ((uVar3 & (ushort)param_3) == 0) {
        *(uint *)(puVar1 + 2) = *(uint *)(puVar1 + 2) | uVar2;
      }
      else {
        param_1 = *(byte **)pbVar5;
      }
      pbVar5 = pbVar5 + 4;
      uVar3 = uVar3 << 1;
      uVar2 = uVar2 << 2;
      iVar4 = iVar4 + -1;
    } while (iVar4 != 0);
    FUN_00409953((byte *)&param_1,puVar1);
    puVar1[1] = *puVar1;
  }
  return;
}


// ==== FUN_00409b88 @ 00409b88 ====

void __cdecl FUN_00409b88(ushort *param_1,undefined2 *param_2)

{
  byte *pbVar1;
  byte bVar2;
  ushort uVar3;
  ushort uVar4;
  int iVar5;
  int iVar6;
  uint uVar7;
  int iVar8;
  byte local_18 [16];
  int local_8;
  
  if (param_1 != (ushort *)0x0) {
    uVar3 = *param_1;
    uVar4 = param_1[1];
    FUN_00409992(param_1,(undefined4 *)local_18);
    FUN_00409992(param_1 + 1,(undefined4 *)(local_18 + 4));
    local_18[0xb] = 0xff;
    local_18[7] = 0xff;
    local_18[3] = 0xff;
    if (uVar4 < uVar3) {
      local_8 = 0;
      do {
        iVar5 = local_8;
        iVar6 = local_8 + 4;
        pbVar1 = local_18 + local_8;
        local_18[local_8 + 8] = (byte)((ulonglong)(local_18[iVar6] + 1 + (uint)*pbVar1 * 2) / 3);
        iVar8 = local_8 + 1;
        local_8 = iVar8;
        local_18[iVar5 + 0xc] = (byte)((ulonglong)(*pbVar1 + 1 + (uint)local_18[iVar6] * 2) / 3);
      } while (iVar8 < 3);
      local_18[0xf] = 0xff;
    }
    else {
      iVar8 = 0;
      do {
        local_18[iVar8 + 8] = (byte)(((uint)local_18[iVar8 + 4] + (uint)local_18[iVar8]) / 2);
        local_18[iVar8 + 0xc] = 0;
        iVar8 = iVar8 + 1;
      } while (iVar8 < 3);
      local_18[0xf] = 0;
    }
    uVar7 = *(uint *)(param_1 + 2);
    iVar8 = 0x10;
    do {
      iVar6 = (uVar7 & 3) * 4;
      uVar7 = uVar7 >> 2;
      bVar2 = local_18[iVar6 + 3];
      *param_2 = *(undefined2 *)(local_18 + iVar6);
      *(byte *)(param_2 + 1) = local_18[iVar6 + 2];
      *(byte *)((int)param_2 + 3) = bVar2;
      iVar8 = iVar8 + -1;
      param_2 = param_2 + 2;
    } while (iVar8 != 0);
  }
  return;
}


// ==== FUN_00409c72 @ 00409c72 ====

void __cdecl FUN_00409c72(byte *param_1,ushort *param_2)

{
  byte bVar1;
  ushort *puVar2;
  byte *this;
  int iVar3;
  byte *pbVar4;
  int local_8;
  
  pbVar4 = param_1 + 0xf;
  local_8 = 4;
  puVar2 = param_2;
  do {
    iVar3 = 4;
    this = pbVar4;
    do {
      *puVar2 = *puVar2 << 4;
      bVar1 = *this;
      this = this + -4;
      iVar3 = iVar3 + -1;
      *puVar2 = (ushort)(bVar1 >> 4) | *puVar2;
    } while (iVar3 != 0);
    pbVar4 = pbVar4 + 0x10;
    puVar2 = puVar2 + 1;
    local_8 = local_8 + -1;
  } while (local_8 != 0);
  FUN_004092d0(this,param_1,param_2 + 4);
  return;
}


// ==== FUN_00409cc9 @ 00409cc9 ====

void __cdecl FUN_00409cc9(ushort *param_1,undefined2 *param_2)

{
  ushort uVar1;
  byte *pbVar2;
  int iVar3;
  int iVar4;
  
  FUN_00409b88(param_1 + 4,param_2);
  pbVar2 = (byte *)((int)param_2 + 3);
  iVar3 = 4;
  do {
    uVar1 = *param_1;
    iVar4 = 4;
    do {
      param_2._0_1_ = (byte)uVar1;
      uVar1 = uVar1 >> 4;
      *pbVar2 = (byte)param_2 << 4 | (byte)param_2 & 0xf;
      pbVar2 = pbVar2 + 4;
      iVar4 = iVar4 + -1;
    } while (iVar4 != 0);
    param_1 = param_1 + 1;
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  return;
}


// ==== FUN_00409d13 @ 00409d13 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __thiscall FUN_00409d13(void *this,byte *param_1,byte *param_2)

{
  byte *pbVar1;
  byte bVar2;
  byte bVar3;
  uint uVar4;
  void *this_00;
  byte bVar5;
  uint uVar6;
  byte *pbVar7;
  longlong lVar8;
  
  pbVar1 = param_1;
  uVar6 = 0;
  param_1 = (byte *)0xf;
  bVar2 = pbVar1[3];
  pbVar7 = pbVar1 + 7;
  this_00 = (void *)CONCAT31((int3)((uint)this >> 8),bVar2);
  do {
    bVar3 = *pbVar7;
    if (bVar3 < (byte)this_00) {
      this_00 = (void *)CONCAT31((int3)((uint)this_00 >> 8),bVar3);
    }
    if (bVar2 < bVar3) {
      bVar2 = bVar3;
    }
    pbVar7 = pbVar7 + 4;
    param_1 = param_1 + -1;
  } while (param_1 != (byte *)0x0);
  bVar3 = (byte)this_00;
  if (bVar3 < bVar2) {
    this_00 = (void *)CONCAT31((int3)((uint)this_00 >> 8),bVar2);
    bVar2 = bVar3;
  }
  *param_2 = (byte)this_00;
  param_2[1] = bVar2;
  if ((byte)this_00 == bVar2) {
    param_2[7] = 0;
    param_2[6] = 0;
    param_2[5] = 0;
    param_2[4] = 0;
    param_2[3] = 0;
    param_2[2] = 0;
  }
  else {
    uVar4 = (uint)this_00 & 0xff;
    param_1 = (byte *)0xf;
    do {
      FUN_0040be97((double)(((float)(int)(pbVar1[(int)param_1 * 4 + 3] - uVar4) /
                            (float)(int)(bVar2 - uVar4)) * _DAT_00414304));
      lVar8 = __ftol();
      this_00 = (void *)(uVar6 << 3);
      uVar6 = *(uint *)(&DAT_00416178 + (int)lVar8 * 4) | (uint)this_00;
      if (((uint)param_1 & 7) == 0) {
        bVar3 = (byte)(uVar6 >> 8);
        bVar5 = (byte)(uVar6 >> 0x10);
        if (param_1 == (byte *)0x8) {
          param_2[5] = (byte)uVar6;
          param_2[6] = bVar3;
          uVar6 = uVar6 >> 0x10;
          param_2[7] = bVar5;
        }
        else {
          param_2[2] = (byte)uVar6;
          param_2[3] = bVar3;
          uVar6 = uVar6 >> 0x10;
          param_2[4] = bVar5;
        }
      }
      param_1 = param_1 + -1;
    } while (-1 < (int)param_1);
  }
  FUN_004092d0(this_00,pbVar1,(ushort *)(param_2 + 8));
  return;
}


// ==== FUN_00409e33 @ 00409e33 ====

void __cdecl FUN_00409e33(byte *param_1,undefined2 *param_2)

{
  byte bVar1;
  undefined2 uVar2;
  uint uVar3;
  uint uVar4;
  uint local_28 [4];
  uint local_18;
  uint local_14;
  uint local_10;
  uint local_c;
  uint local_8;
  
  local_8 = 0;
  FUN_00409b88((ushort *)(param_1 + 8),param_2);
  local_28[1] = (uint)param_1[1];
  local_28[0] = (uint)*param_1;
  if (local_28[1] < local_28[0]) {
    local_28[2] = (local_28[0] + 3 + local_28[1] * 6) / 7;
    local_28[3] = (local_28[1] * 5 + 3 + local_28[0] * 2) / 7;
    local_18 = ((local_28[0] + 1) * 3 + local_28[1] * 4) / 7;
    local_14 = ((local_28[1] + 1) * 3 + local_28[0] * 4) / 7;
    local_10 = (local_28[0] * 5 + 3 + local_28[1] * 2) / 7;
    local_c = (local_28[1] + 3 + local_28[0] * 6) / 7;
  }
  else {
    local_c = 0xff;
    local_28[2] = (local_28[0] + 3 + local_28[1] * 4) / 5;
    local_28[3] = ((local_28[1] + 1) * 3 + local_28[0] * 2) / 5;
    local_18 = ((local_28[0] + 1) * 3 + local_28[1] * 2) / 5;
    local_10 = 0;
    local_14 = (local_28[1] + 3 + local_28[0] * 4) / 5;
  }
  uVar3 = 0;
  do {
    if ((uVar3 & 7) == 0) {
      if (uVar3 == 0) {
        bVar1 = param_1[2];
        uVar2 = *(undefined2 *)(param_1 + 3);
      }
      else {
        bVar1 = param_1[5];
        uVar2 = *(undefined2 *)(param_1 + 6);
      }
      local_8 = (uint)CONCAT21(uVar2,bVar1);
    }
    uVar4 = local_8 & 7;
    local_8 = local_8 >> 3;
    *(char *)((int)param_2 + uVar3 * 4 + 3) = (char)local_28[uVar4];
    uVar3 = uVar3 + 1;
  } while ((int)uVar3 < 0x10);
  return;
}


// ==== FUN_00409f4a @ 00409f4a ====

void __cdecl FUN_00409f4a(int *param_1,undefined4 param_2,undefined4 param_3)

{
  char cVar1;
  undefined4 *puVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  char *pcVar6;
  char *pcVar7;
  char local_94 [128];
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  if (*param_1 == 0) {
    puVar2 = operator_new(0xc);
    if (puVar2 == (undefined4 *)0x0) {
      puVar2 = (undefined4 *)0x0;
    }
    else {
      puVar2[1] = 0;
      puVar2[2] = 0;
      *puVar2 = 0;
    }
    *param_1 = (int)puVar2;
    if (puVar2 == (undefined4 *)0x0) {
      uVar3 = 0xffffffff;
      pcVar6 = "RegisterLine - out of memory";
      do {
        pcVar7 = pcVar6;
        if (uVar3 == 0) break;
        uVar3 = uVar3 - 1;
        pcVar7 = pcVar6 + 1;
        cVar1 = *pcVar6;
        pcVar6 = pcVar7;
      } while (cVar1 != '\0');
      uVar3 = ~uVar3;
      local_14 = 0xc8770bb8;
      pcVar6 = pcVar7 + -uVar3;
      pcVar7 = local_94;
      for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
        *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
        pcVar6 = pcVar6 + 4;
        pcVar7 = pcVar7 + 4;
      }
      for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
        *pcVar7 = *pcVar6;
        pcVar6 = pcVar6 + 1;
        pcVar7 = pcVar7 + 1;
      }
      local_10 = 0x15;
      pcVar6 = local_94;
      pcVar7 = local_94;
      for (iVar5 = 0x22; iVar5 != 0; iVar5 = iVar5 + -1) {
        *(undefined4 *)pcVar7 = *(undefined4 *)pcVar6;
        pcVar6 = pcVar6 + 4;
        pcVar7 = pcVar7 + 4;
      }
      __CxxThrowException_8(local_94,&DAT_00414ac0);
    }
  }
  local_c = param_2;
  local_8 = param_3;
  FUN_0040a448((void *)*param_1,&local_c);
  return;
}


// ==== FUN_00409ff1 @ 00409ff1 ====

undefined4 __cdecl FUN_00409ff1(uint param_1,int param_2)

{
  int iVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  byte *pbVar6;
  uint uVar7;
  uint uVar8;
  uint uVar9;
  int iVar10;
  int local_10;
  int local_c;
  int local_8;
  
  local_10 = 0;
  local_8 = 0;
  local_c = 0x3fc;
  pbVar6 = (byte *)(param_2 + 2);
  do {
    uVar2 = (uint)*pbVar6 - (param_1 & 0xff);
    uVar7 = (int)uVar2 >> 0x1f;
    uVar3 = (uint)pbVar6[-2] - (param_1 >> 0x10 & 0xff);
    uVar8 = (int)uVar3 >> 0x1f;
    uVar4 = (uint)pbVar6[-1] - (param_1 >> 8 & 0xff);
    uVar9 = (int)uVar4 >> 0x1f;
    iVar5 = (uVar4 ^ uVar9) - uVar9;
    iVar10 = ((uVar2 ^ uVar7) - uVar7) + ((uVar3 ^ uVar8) - uVar8) + iVar5;
    iVar1 = local_10;
    if (iVar10 < local_c) {
      local_10 = local_8;
      iVar1 = local_10;
      local_10._0_1_ = (undefined1)local_8;
      iVar5 = local_8;
      local_c = iVar10;
      if (iVar10 == 0) break;
    }
    local_10 = iVar1;
    pbVar6 = pbVar6 + 4;
    local_8 = local_8 + 1;
  } while (local_8 < 0xf);
  return CONCAT31((int3)((uint)iVar5 >> 8),(undefined1)local_10);
}


// ==== FUN_0040a075 @ 0040a075 ====

undefined4 __cdecl FUN_0040a075(uint param_1,int param_2)

{
  int iVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  byte *pbVar6;
  uint uVar7;
  uint uVar8;
  uint uVar9;
  int iVar10;
  int local_10;
  int local_c;
  int local_8;
  
  local_10 = 0;
  local_8 = 0;
  local_c = 0x3fc;
  pbVar6 = (byte *)(param_2 + 2);
  do {
    uVar2 = (uint)*pbVar6 - (param_1 & 0xff);
    uVar7 = (int)uVar2 >> 0x1f;
    uVar3 = (uint)pbVar6[-2] - (param_1 >> 0x10 & 0xff);
    uVar8 = (int)uVar3 >> 0x1f;
    uVar4 = (uint)pbVar6[-1] - (param_1 >> 8 & 0xff);
    uVar9 = (int)uVar4 >> 0x1f;
    iVar5 = (uVar4 ^ uVar9) - uVar9;
    iVar10 = ((uVar2 ^ uVar7) - uVar7) + ((uVar3 ^ uVar8) - uVar8) + iVar5;
    iVar1 = local_10;
    if (iVar10 < local_c) {
      local_10 = local_8;
      iVar1 = local_10;
      local_10._0_1_ = (undefined1)local_8;
      iVar5 = local_8;
      local_c = iVar10;
      if (iVar10 == 0) break;
    }
    local_10 = iVar1;
    pbVar6 = pbVar6 + 4;
    local_8 = local_8 + 1;
  } while (local_8 < 0xff);
  return CONCAT31((int3)((uint)iVar5 >> 8),(undefined1)local_10);
}


// ==== FUN_0040a0fc @ 0040a0fc ====

void __cdecl FUN_0040a0fc(float *param_1,ushort *param_2)

{
  float *pfVar1;
  int iVar2;
  float fVar3;
  
  fVar3 = 0.0;
  iVar2 = 0;
  pfVar1 = param_1;
  do {
    if (-1 < (int)*pfVar1) break;
    iVar2 = iVar2 + 1;
    pfVar1 = pfVar1 + 1;
  } while (iVar2 < 0x10);
  if (iVar2 == 0x10) {
    FUN_004092d0((void *)0x10,(byte *)param_1,param_2);
    return;
  }
  do {
    iVar2 = 0;
    pfVar1 = param_1;
    do {
      if (((int)*pfVar1 < 0) && ((float)((uint)*pfVar1 & 0xffffff) == fVar3)) break;
      iVar2 = iVar2 + 1;
      pfVar1 = pfVar1 + 1;
    } while (iVar2 < 0x10);
    if (iVar2 == 0x10) {
      iVar2 = 0x10;
      pfVar1 = param_1;
      do {
        if (-1 < (int)*pfVar1) {
          *pfVar1 = fVar3;
        }
        pfVar1 = pfVar1 + 1;
        iVar2 = iVar2 + -1;
      } while (iVar2 != 0);
      FUN_00409302((byte *)param_1,param_2,fVar3,fVar3);
      return;
    }
    fVar3 = (float)((int)fVar3 + 1);
  } while( true );
}


// ==== FUN_0040a170 @ 0040a170 ====

void __cdecl FUN_0040a170(ushort *param_1,undefined4 *param_2)

{
  int iVar1;
  
  FUN_00409b88(param_1,(undefined2 *)param_2);
  iVar1 = 0x10;
  do {
    if (*(char *)((int)param_2 + 3) == '\0') {
      *param_2 = 0;
    }
    param_2 = param_2 + 1;
    iVar1 = iVar1 + -1;
  } while (iVar1 != 0);
  return;
}


// ==== FUN_0040a196 @ 0040a196 ====

void __cdecl FUN_0040a196(int param_1,int param_2)

{
  int iVar1;
  int iVar2;
  void *this;
  
  if ((*(int *)(param_1 + 8) != -1) && (*(int *)(param_1 + 0xc) != -1)) {
    iVar1 = *(int *)(param_1 + 4);
    this = (void *)(*(int *)(param_1 + 0xc) >> 2);
    iVar2 = *(int *)(param_1 + 8) >> 2;
    if (iVar1 == 0x31545844) {
      FUN_0040a0fc((float *)(param_1 + 0x10),
                   (ushort *)
                   (*(int *)(param_2 + 0x14) + (*(int *)(param_2 + 0x10) * (int)this + iVar2) * 8));
    }
    else if ((iVar1 == 0x32545844) || (iVar1 == 0x33545844)) {
      FUN_00409c72((byte *)(param_1 + 0x10),
                   (ushort *)
                   ((*(int *)(param_2 + 0x10) * (int)this + iVar2) * 0x10 + *(int *)(param_2 + 0x14)
                   ));
    }
    else if ((iVar1 == 0x34545844) || (iVar1 == 0x35545844)) {
      FUN_00409d13(this,(byte *)(param_1 + 0x10),
                   (byte *)((*(int *)(param_2 + 0x10) * (int)this + iVar2) * 0x10 +
                           *(int *)(param_2 + 0x14)));
    }
  }
  return;
}


// ==== FUN_0040a24e @ 0040a24e ====

void __cdecl FUN_0040a24e(int param_1,int param_2)

{
  uint uVar1;
  byte bVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  uint *puVar6;
  uint uVar7;
  
  uVar1 = *(uint *)(param_1 + 8);
  *(uint *)(param_1 + 8) = uVar1 & 0xfffffffc;
  uVar7 = *(uint *)(param_1 + 0xc);
  *(uint *)(param_1 + 0xc) = uVar7 & 0xfffffffc;
  iVar5 = *(int *)(param_1 + 4);
  iVar3 = (int)uVar7 >> 2;
  iVar4 = (int)uVar1 >> 2;
  if (iVar5 == 0x31545844) {
    FUN_0040a170((ushort *)
                 (*(int *)(param_2 + 0x14) + (iVar3 * *(int *)(param_2 + 0x10) + iVar4) * 8),
                 (undefined4 *)(param_1 + 0x10));
  }
  else if ((iVar5 == 0x32545844) || (iVar5 == 0x33545844)) {
    FUN_00409cc9((ushort *)
                 ((iVar3 * *(int *)(param_2 + 0x10) + iVar4) * 0x10 + *(int *)(param_2 + 0x14)),
                 (undefined2 *)(param_1 + 0x10));
  }
  else if ((iVar5 == 0x34545844) || (iVar5 == 0x35545844)) {
    FUN_00409e33((byte *)((iVar3 * *(int *)(param_2 + 0x10) + iVar4) * 0x10 +
                         *(int *)(param_2 + 0x14)),(undefined2 *)(param_1 + 0x10));
  }
  if ((*(int *)(param_1 + 4) == 0x32545844) || (*(int *)(param_1 + 4) == 0x34545844)) {
    puVar6 = (uint *)(param_1 + 0x10);
    iVar5 = 0x10;
    do {
      uVar1 = *puVar6;
      bVar2 = (byte)(uVar1 >> 0x18);
      if (bVar2 == 0) {
        *puVar6 = 0;
      }
      else if (bVar2 != 0xff) {
        uVar7 = 0;
        if (bVar2 < (byte)(uVar1 >> 0x10)) {
          uVar7 = 0xff0000;
        }
        if (bVar2 < (byte)(uVar1 >> 8)) {
          uVar7 = uVar7 | 0xff00;
        }
        if (bVar2 < (byte)uVar1) {
          uVar7 = uVar7 | 0xff;
        }
        if (uVar7 != 0) {
          *puVar6 = ~uVar7 & uVar1 | (uVar1 >> 0x18) * 0x10101 & uVar7;
        }
      }
      puVar6 = puVar6 + 1;
      iVar5 = iVar5 + -1;
    } while (iVar5 != 0);
  }
  return;
}


// ==== FUN_0040a36e @ 0040a36e ====

undefined4 __cdecl FUN_0040a36e(uint param_1,uint param_2,int param_3)

{
  if (((param_1 & 0xfffffffc) == *(uint *)(param_3 + 8)) &&
     ((param_2 & 0xfffffffc) == *(uint *)(param_3 + 0xc))) {
    return 1;
  }
  return 0;
}


// ==== FUN_0040a391 @ 0040a391 ====

int * __cdecl FUN_0040a391(uint param_1,uint param_2,int *param_3)

{
  int *piVar1;
  int iVar2;
  int *piVar3;
  int *piVar4;
  uint uVar5;
  int *piVar6;
  int *local_8;
  
  uVar5 = (param_2 & 3) << 2 | param_1 & 3;
  piVar4 = (int *)param_3[7];
  iVar2 = FUN_0040a36e(param_1,param_2,(int)piVar4);
  if (iVar2 == 0) {
    piVar1 = (int *)*piVar4;
    local_8 = piVar4;
    while (piVar6 = piVar1, piVar6 != (int *)0x0) {
      iVar2 = FUN_0040a36e(param_1,param_2,(int)piVar6);
      if (iVar2 != 0) {
        if (piVar6 != (int *)0x0) goto LAB_0040a42c;
        break;
      }
      local_8 = piVar6;
      piVar1 = (int *)*piVar6;
    }
    local_8 = (int *)0x0;
    piVar1 = (int *)*piVar4;
    piVar3 = piVar4;
    while (piVar6 = piVar3, piVar3 = piVar1, piVar3 != (int *)0x0) {
      piVar1 = (int *)*piVar3;
      local_8 = piVar6;
    }
    if (*param_3 != 0) {
      FUN_0040a196((int)piVar6,(int)param_3);
    }
    piVar6[2] = param_1;
    piVar6[3] = param_2;
    FUN_0040a24e((int)piVar6,(int)param_3);
LAB_0040a42c:
    if (piVar4 != piVar6) {
      *local_8 = *piVar6;
      *piVar6 = (int)piVar4;
      param_3[7] = (int)piVar6;
    }
    piVar4 = piVar6 + uVar5 + 4;
  }
  else {
    piVar4 = piVar4 + uVar5 + 4;
  }
  return piVar4;
}


// ==== FUN_0040a448 @ 0040a448 ====

int __thiscall FUN_0040a448(void *this,undefined4 *param_1)

{
  int iVar1;
  int *piVar2;
  
  iVar1 = *(int *)((int)this + 4);
  piVar2 = (int *)((int)this + 4);
  if (*(int *)((int)this + 8) == iVar1) {
    if (iVar1 == 0) {
      *piVar2 = 2;
    }
    else {
      *piVar2 = iVar1 * 2;
    }
    piVar2 = FUN_0040bcad(*(int **)this,(uint *)(*piVar2 << 3));
    *(int **)this = piVar2;
  }
  FUN_0040bf70((undefined4 *)(*(int *)this + *(int *)((int)this + 8) * 8),param_1,8);
  *(int *)((int)this + 8) = *(int *)((int)this + 8) + 1;
  return *(int *)((int)this + 8) + -1;
}


// ==== FUN_0040a49b @ 0040a49b ====

undefined4 FUN_0040a49b(char *param_1)

{
  char *pcVar1;
  int iVar2;
  int iVar3;
  char *pcVar4;
  char *pcVar5;
  bool bVar6;
  
  iVar3 = 0;
  if (param_1 != (char *)0x0) {
    pcVar1 = &DAT_00416198;
    do {
      iVar2 = 0x20;
      bVar6 = true;
      pcVar4 = param_1;
      pcVar5 = pcVar1;
      do {
        if (iVar2 == 0) break;
        iVar2 = iVar2 + -1;
        bVar6 = *pcVar4 == *pcVar5;
        pcVar4 = pcVar4 + 1;
        pcVar5 = pcVar5 + 1;
      } while (bVar6);
      if (bVar6) {
        return *(undefined4 *)(iVar3 * 0x28 + 0x4161bc);
      }
      pcVar1 = pcVar1 + 0x28;
      iVar3 = iVar3 + 1;
    } while (pcVar1 < &DAT_00416828);
  }
  return 0;
}


// ==== FUN_0040a4d9 @ 0040a4d9 ====

uint __cdecl FUN_0040a4d9(int param_1,int param_2,byte param_3)

{
  uint uVar1;
  
  uVar1 = param_1 >> (param_3 & 0x1f);
  if (param_2 == 1) {
    return (uint)(byte)(&DAT_00416834)[uVar1 & 1];
  }
  if (param_2 != 2) {
    if (param_2 != 3) {
      return uVar1 & 0xffffff00;
    }
    return (uint)(byte)(&DAT_00416828)[uVar1 & 7];
  }
  return (uint)(byte)(&DAT_00416830)[uVar1 & 3];
}


// ==== FUN_0040a511 @ 0040a511 ====

void __cdecl FUN_0040a511(byte *param_1)

{
  HPALETTE hpal;
  undefined1 *puVar1;
  byte *pbVar2;
  byte *pbVar3;
  int iVar4;
  byte *pbVar5;
  byte *pbVar6;
  int *piVar7;
  int local_10;
  int *local_c;
  byte *local_8;
  
  hpal = GetStockObject(0xf);
  GetPaletteEntries(hpal,0,0x14,(LPPALETTEENTRY)&DAT_00416888);
  puVar1 = (undefined1 *)((int)&DAT_00416888 + 3);
  iVar4 = 0x14;
  do {
    *puVar1 = 0;
    puVar1 = puVar1 + 4;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  iVar4 = 0x100;
  pbVar2 = param_1 + 3;
  pbVar3 = pbVar2;
  do {
    *pbVar3 = 0;
    pbVar3 = pbVar3 + 4;
    iVar4 = iVar4 + -1;
  } while (iVar4 != 0);
  pbVar3 = (byte *)((int)&DAT_00416888 + 2);
  piVar7 = &DAT_00416838;
  do {
    iVar4 = 0;
    pbVar5 = param_1;
    do {
      if (((pbVar3[-2] == *pbVar5) && (pbVar3[-1] == pbVar5[1])) && (*pbVar3 == pbVar5[2])) {
        pbVar3[1] = 1;
        pbVar5[3] = 1;
        *piVar7 = iVar4;
        break;
      }
      pbVar5 = pbVar5 + 4;
      iVar4 = iVar4 + 1;
    } while (iVar4 < 0x100);
    piVar7 = piVar7 + 1;
    pbVar3 = pbVar3 + 4;
    if (0x416887 < (int)piVar7) {
      pbVar5 = (byte *)&DAT_00416888;
      local_c = &DAT_00416838;
      pbVar3 = param_1;
      do {
        if (pbVar5[3] != 1) {
          local_8 = (byte *)0x0;
          local_10 = 0x30001;
          pbVar6 = param_1;
          do {
            if ((pbVar6[3] != 1) &&
               (iVar4 = ((uint)*pbVar6 - (uint)*pbVar5) * ((uint)*pbVar6 - (uint)*pbVar5) +
                        ((uint)pbVar6[1] - (uint)pbVar5[1]) * ((uint)pbVar6[1] - (uint)pbVar5[1]) +
                        ((uint)pbVar6[2] - (uint)pbVar5[2]) * ((uint)pbVar6[2] - (uint)pbVar5[2]),
               iVar4 < local_10)) {
              pbVar3 = local_8;
              local_10 = iVar4;
            }
            pbVar6 = pbVar6 + 4;
            local_8 = local_8 + 1;
          } while ((int)local_8 < 0x100);
          *local_c = (int)pbVar3;
          param_1[(int)pbVar3 * 4 + 3] = 1;
        }
        local_c = local_c + 1;
        pbVar5 = pbVar5 + 4;
      } while ((int)local_c < 0x416888);
      puVar1 = (undefined1 *)((int)&DAT_00416888 + 3);
      iVar4 = 0x14;
      do {
        *puVar1 = 0;
        puVar1 = puVar1 + 4;
        iVar4 = iVar4 + -1;
      } while (iVar4 != 0);
      iVar4 = 0x100;
      do {
        *pbVar2 = 4;
        pbVar2 = pbVar2 + 4;
        iVar4 = iVar4 + -1;
      } while (iVar4 != 0);
      return;
    }
  } while( true );
}


// ==== FUN_0040a658 @ 0040a658 ====

void __cdecl FUN_0040a658(byte *param_1)

{
  int *piVar1;
  undefined4 *puVar2;
  byte *pbVar3;
  int iVar4;
  int iVar5;
  undefined4 local_3b4 [236];
  
  FUN_0040a511(param_1);
  iVar4 = 0;
  puVar2 = local_3b4;
  pbVar3 = param_1;
  do {
    iVar5 = 0;
    piVar1 = &DAT_00416838;
    do {
      if (iVar4 == *piVar1) break;
      piVar1 = piVar1 + 1;
      iVar5 = iVar5 + 1;
    } while ((int)piVar1 < 0x416888);
    if (iVar5 == 0x14) {
      *puVar2 = *(undefined4 *)pbVar3;
      puVar2 = puVar2 + 1;
    }
    iVar4 = iVar4 + 1;
    pbVar3 = pbVar3 + 4;
    if (0xff < iVar4) {
      puVar2 = &DAT_00416888;
      pbVar3 = param_1;
      for (iVar4 = 10; iVar4 != 0; iVar4 = iVar4 + -1) {
        *(undefined4 *)pbVar3 = *puVar2;
        puVar2 = puVar2 + 1;
        pbVar3 = pbVar3 + 4;
      }
      puVar2 = local_3b4;
      pbVar3 = param_1 + 0x28;
      for (iVar4 = 0xec; iVar4 != 0; iVar4 = iVar4 + -1) {
        *(undefined4 *)pbVar3 = *puVar2;
        puVar2 = puVar2 + 1;
        pbVar3 = pbVar3 + 4;
      }
      puVar2 = &DAT_004168b0;
      pbVar3 = param_1 + 0x3d8;
      for (iVar4 = 10; iVar4 != 0; iVar4 = iVar4 + -1) {
        *(undefined4 *)pbVar3 = *puVar2;
        puVar2 = puVar2 + 1;
        pbVar3 = pbVar3 + 4;
      }
      return;
    }
  } while( true );
}


// ==== FUN_0040a6d7 @ 0040a6d7 ====

/* WARNING: Type propagation algorithm not settling */

DWORD __fastcall FUN_0040a6d7(LPCSTR param_1)

{
  char cVar1;
  bool bVar2;
  undefined3 extraout_var;
  UINT UVar3;
  DWORD DVar4;
  uint uVar5;
  uint uVar6;
  undefined4 *puVar7;
  char *pcVar8;
  undefined4 *puVar9;
  CHAR local_104;
  undefined4 auStack_103 [63];
  
  bVar2 = FUN_00405838((int)param_1);
  if (CONCAT31(extraout_var,bVar2) == 0) {
    UVar3 = GetWindowsDirectoryA(&local_104,0x100);
    uVar5 = 0xffffffff;
    (&local_104)[UVar3] = '\\';
    pcVar8 = "d3dx.dat";
    do {
      if (uVar5 == 0) break;
      uVar5 = uVar5 - 1;
      cVar1 = *pcVar8;
      pcVar8 = pcVar8 + 1;
    } while (cVar1 != '\0');
    puVar7 = &DAT_0041440c;
    puVar9 = (undefined4 *)((int)auStack_103 + UVar3);
    for (uVar6 = ~uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
      *puVar9 = *puVar7;
      puVar7 = puVar7 + 1;
      puVar9 = puVar9 + 1;
    }
    for (uVar5 = ~uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
      *(undefined1 *)puVar9 = *(undefined1 *)puVar7;
      puVar7 = (undefined4 *)((int)puVar7 + 1);
      puVar9 = (undefined4 *)((int)puVar9 + 1);
    }
    DVar4 = FUN_00405853(param_1,&local_104);
    if ((int)DVar4 < 0) {
      return DVar4;
    }
    uVar5 = FUN_0040584c((int)param_1);
    if (0x100000 < uVar5) {
      FUN_00405a4c(param_1);
      DVar4 = FUN_00405853(param_1,&local_104);
      if ((int)DVar4 < 0) {
        return DVar4;
      }
    }
  }
  return 0;
}


// ==== FUN_0040a774 @ 0040a774 ====

int FUN_0040a774(void)

{
  byte *pbVar1;
  LPVOID pvVar2;
  bool bVar3;
  int iVar4;
  undefined3 extraout_var;
  uint uVar5;
  undefined4 *puVar6;
  int *piVar7;
  int iVar8;
  void *this;
  byte *pbVar9;
  int unaff_EBP;
  
  FUN_0040bc54();
  pbVar1 = *(byte **)(unaff_EBP + 8);
  *(void **)(unaff_EBP + -0x10) = this;
  if (pbVar1 == (byte *)0x0) {
    iVar4 = -0x3788f447;
    goto LAB_0040a960;
  }
  bVar3 = FUN_00405838((int)this);
  if (CONCAT31(extraout_var,bVar3) != 0) {
    uVar5 = FUN_0040b043(this);
    if ((uVar5 == 0) || (uVar5 = FUN_00405d0f(this,uVar5,0x5753), uVar5 == 0)) {
      iVar4 = 1;
      goto LAB_0040a960;
    }
    iVar4 = FUN_00405c13(this,uVar5);
    *(int *)(unaff_EBP + 8) = iVar4;
    if (iVar4 != 0) {
      pbVar9 = *(byte **)(unaff_EBP + 8);
      do {
        iVar4 = FUN_00405b7b(*(void **)(unaff_EBP + -0x10),*(uint *)(unaff_EBP + 8));
        if (iVar4 == 0x4432) {
          iVar4 = FUN_0040b0ca(*(void **)(unaff_EBP + -0x10),*(uint *)(unaff_EBP + 8),pbVar1,
                               (int *)0x0);
          if (iVar4 < 0) goto LAB_0040a8ed;
        }
        else if (((iVar4 == 0x4433) || (iVar4 == 0x46524433)) || (iVar4 == 0x4c4e4433)) {
          if (iVar4 == 0x4433) {
            pbVar9 = pbVar1 + 0x188;
            *(undefined4 *)(unaff_EBP + -0x14) = *(undefined4 *)(pbVar1 + 0x17c);
          }
          else if (iVar4 == 0x46524433) {
            pbVar9 = pbVar1 + 0x18c;
            *(undefined4 *)(unaff_EBP + -0x14) = *(undefined4 *)(pbVar1 + 0x180);
          }
          else if (iVar4 == 0x4c4e4433) {
            pbVar9 = pbVar1 + 400;
            *(undefined4 *)(unaff_EBP + -0x14) = *(undefined4 *)(pbVar1 + 0x184);
          }
          if ((*(int *)(unaff_EBP + -0x14) != 0) && (*(int *)pbVar9 == 0)) {
            puVar6 = operator_new(0x104);
            *(undefined4 **)(unaff_EBP + -0x18) = puVar6;
            *(undefined4 *)(unaff_EBP + -4) = 0;
            if (puVar6 == (undefined4 *)0x0) {
              piVar7 = (int *)0x0;
            }
            else {
              piVar7 = FUN_004057a9(puVar6);
            }
            *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
            *(int **)pbVar9 = piVar7;
            if (piVar7 == (int *)0x0) {
              iVar4 = -0x3788f448;
              goto LAB_0040a8ed;
            }
            iVar4 = FUN_0040b180(*(void **)(unaff_EBP + -0x10),*(uint *)(unaff_EBP + 8),
                                 (byte *)(piVar7 + 2),piVar7,piVar7 + 0x3d);
            if (iVar4 < 0) goto LAB_0040a8ed;
            *(undefined4 *)(*(int *)pbVar9 + 4) = 1;
          }
        }
        iVar4 = FUN_00405c91(*(void **)(unaff_EBP + -0x10),*(uint *)(unaff_EBP + 8));
        *(int *)(unaff_EBP + 8) = iVar4;
      } while (iVar4 != 0);
    }
    iVar4 = 0;
LAB_0040a8ed:
    iVar8 = FUN_00405845(*(int *)(unaff_EBP + -0x10));
    if (iVar8 == 0) goto LAB_0040a960;
    pvVar2 = *(LPVOID *)(pbVar1 + 0x188);
    pbVar1[0] = 0;
    pbVar1[1] = 0;
    pbVar1[2] = 0;
    pbVar1[3] = 0;
    if (pvVar2 != (LPVOID)0x0) {
      FUN_004057d8();
      FUN_0040bc73(pvVar2);
      pbVar1[0x188] = 0;
      pbVar1[0x189] = 0;
      pbVar1[0x18a] = 0;
      pbVar1[0x18b] = 0;
    }
    pvVar2 = *(LPVOID *)(pbVar1 + 0x18c);
    if (pvVar2 != (LPVOID)0x0) {
      FUN_004057d8();
      FUN_0040bc73(pvVar2);
      pbVar1[0x18c] = 0;
      pbVar1[0x18d] = 0;
      pbVar1[0x18e] = 0;
      pbVar1[399] = 0;
    }
    pvVar2 = *(LPVOID *)(pbVar1 + 400);
    if (pvVar2 != (LPVOID)0x0) {
      FUN_004057d8();
      FUN_0040bc73(pvVar2);
      pbVar1[400] = 0;
      pbVar1[0x191] = 0;
      pbVar1[0x192] = 0;
      pbVar1[0x193] = 0;
    }
  }
  iVar4 = -0x7fffbffb;
LAB_0040a960:
  ExceptionList = *(void **)(unaff_EBP + -0xc);
  return iVar4;
}


// ==== FUN_0040a97b @ 0040a97b ====

undefined4 __thiscall FUN_0040a97b(void *this,byte *param_1)

{
  byte *pbVar1;
  bool bVar2;
  undefined3 extraout_var;
  uint uVar3;
  uint uVar4;
  undefined4 uVar5;
  byte *pbVar6;
  uint local_10;
  int local_c;
  int local_8;
  
  pbVar1 = param_1;
  if (param_1 == (byte *)0x0) {
    return 0x80070057;
  }
  bVar2 = FUN_00405838((int)this);
  if (CONCAT31(extraout_var,bVar2) == 0) {
    return 0x80004005;
  }
  local_10 = FUN_0040b061(this);
  if (local_10 == 0) {
LAB_0040ab19:
    uVar5 = 0xc8770bb8;
  }
  else {
    param_1 = (byte *)FUN_00405d0f(this,local_10,0x5753);
    if (param_1 == (byte *)0x0) {
      param_1 = (byte *)FUN_00405a76(this,0x5753,0);
      if (param_1 == (byte *)0x0) goto LAB_0040ab19;
      uVar3 = FUN_00405c13(this,local_10);
      FUN_00405cc6(this,(uint)param_1,uVar3);
      FUN_00405c48(this,local_10,(uint)param_1);
    }
    uVar3 = FUN_00405d0f(this,(uint)param_1,0x4432);
    if (uVar3 == 0) {
      uVar3 = FUN_0040b313(this,0x4432,pbVar1,(char *)0x0);
      if (uVar3 == 0) goto LAB_0040ab19;
      uVar4 = FUN_00405c13(this,(uint)param_1);
      FUN_00405cc6(this,uVar3,uVar4);
      FUN_00405c48(this,(uint)param_1,uVar3);
    }
    local_c = 0;
    pbVar6 = param_1;
    do {
      if (local_c == 0) {
        local_10 = *(uint *)(pbVar1 + 0x17c);
        pbVar6 = *(byte **)(pbVar1 + 0x188);
        local_8 = 0x4433;
      }
      else if (local_c == 1) {
        local_10 = *(uint *)(pbVar1 + 0x180);
        pbVar6 = *(byte **)(pbVar1 + 0x18c);
        local_8 = 0x46524433;
      }
      else if (local_c == 2) {
        local_10 = *(uint *)(pbVar1 + 0x184);
        pbVar6 = *(byte **)(pbVar1 + 400);
        local_8 = 0x4c4e4433;
      }
      if (((local_10 != 0) && (pbVar6 != (byte *)0x0)) &&
         (uVar3 = FUN_00405d0f(this,(uint)param_1,local_8), uVar3 == 0)) {
        uVar3 = FUN_0040b39b(this,local_8,pbVar6 + 8,(char *)0x0,pbVar6 + 0xf4);
        if (uVar3 == 0) goto LAB_0040ab19;
        uVar4 = FUN_00405c13(this,(uint)param_1);
        FUN_00405cc6(this,uVar3,uVar4);
        FUN_00405c48(this,(uint)param_1,uVar3);
      }
      local_c = local_c + 1;
    } while (local_c < 3);
    uVar5 = 0;
  }
  return uVar5;
}


// ==== FUN_0040ab20 @ 0040ab20 ====

int __thiscall FUN_0040ab20(void *this,int param_1,int param_2)

{
  bool bVar1;
  undefined3 extraout_var;
  int iVar2;
  uint uVar3;
  byte *pbVar4;
  int iVar5;
  int *piVar6;
  int local_14;
  int local_10;
  
  if ((param_1 == 0) || (param_2 == 0)) {
    iVar2 = -0x7ff8ffa9;
  }
  else {
    bVar1 = FUN_00405838((int)this);
    if (CONCAT31(extraout_var,bVar1) == 0) {
      iVar2 = -0x7fffbffb;
    }
    else {
      uVar3 = FUN_0040b043(this);
      if (((uVar3 != 0) && (uVar3 = FUN_00405d0f(this,uVar3,0x5748), uVar3 != 0)) &&
         (uVar3 = FUN_00405d41(this,uVar3,0x564544,(char *)(param_1 + 0xc),0x10), uVar3 != 0)) {
        FUN_0040c400();
        uVar3 = FUN_00405d41(this,uVar3,0x45444f4d,&stack0xffffffe0,0xc);
        if (uVar3 != 0) {
          bVar1 = false;
          local_10 = 0;
          local_14 = 0;
          uVar3 = FUN_00405c13(this,uVar3);
          do {
            if (uVar3 == 0) {
              if (((bVar1) && (local_10 == *(int *)(param_1 + 0x54))) &&
                 (local_14 == *(int *)(param_1 + 0x58))) {
                *(undefined4 *)(param_2 + 0x10) = 1;
              }
              iVar2 = 0;
LAB_0040ad33:
              iVar5 = FUN_00405845((int)this);
              if (iVar5 == 0) {
                return iVar2;
              }
              if (*(LPVOID *)(param_2 + 0x38) != (LPVOID)0x0) {
                FUN_0040bc73(*(LPVOID *)(param_2 + 0x38));
              }
              if (*(LPVOID *)(param_2 + 0x3c) != (LPVOID)0x0) {
                FUN_0040bc73(*(LPVOID *)(param_2 + 0x3c));
              }
              if (*(LPVOID *)(param_2 + 0x50) != (LPVOID)0x0) {
                FUN_0040bc73(*(LPVOID *)(param_2 + 0x50));
              }
              *(undefined4 *)(param_2 + 0x38) = 0;
              *(undefined4 *)(param_2 + 0x3c) = 0;
              *(undefined4 *)(param_2 + 0x50) = 0;
              *(undefined4 *)(param_2 + 0x14) = 0;
              *(undefined4 *)(param_2 + 0x18) = 0;
              *(undefined4 *)(param_2 + 0x20) = 0;
              (*(code *)**(undefined4 **)(param_2 + 0x40))();
              (*(code *)**(undefined4 **)(param_2 + 0x54))();
              *(undefined4 *)(param_2 + 0x1c) = 0;
              *(undefined4 *)(param_2 + 0x24) = 0;
              *(undefined4 *)(param_2 + 0x10) = 0;
              return -0x7fffbffb;
            }
            iVar2 = FUN_00405b7b(this,uVar3);
            if (iVar2 == 0x4432) {
              if (*(int *)(param_2 + 0x38) == 0) {
                pbVar4 = operator_new(0x17c);
                *(byte **)(param_2 + 0x38) = pbVar4;
                if (pbVar4 == (byte *)0x0) goto LAB_0040ad0b;
                iVar2 = FUN_0040b0ca(this,uVar3,pbVar4,(int *)0x0);
                if (iVar2 < 0) goto LAB_0040ad33;
                *(undefined4 *)(param_2 + 0x14) = 1;
                bVar1 = true;
              }
            }
            else if (iVar2 == 0x4433) {
              if ((*(int *)(param_1 + 0x54) != 0) && (*(int *)(param_2 + 0x3c) == 0)) {
                pbVar4 = operator_new(0xec);
                *(byte **)(param_2 + 0x3c) = pbVar4;
                if (pbVar4 == (byte *)0x0) goto LAB_0040ad0b;
                if (*(int *)(param_2 + 0x1c) == 0) {
                  piVar6 = (int *)(param_2 + 0x40);
                }
                else {
                  piVar6 = (int *)0x0;
                }
                iVar2 = FUN_0040b180(this,uVar3,pbVar4,(int *)0x0,piVar6);
                if (iVar2 < 0) goto LAB_0040ad33;
                *(uint *)(param_2 + 0x1c) =
                     *(uint *)(param_2 + 0x1c) | (uint)(*(int *)(param_2 + 0x4c) != 0);
                *(undefined4 *)(param_2 + 0x18) = 1;
                local_10 = 1;
              }
            }
            else if (((iVar2 == 0x4c544433) && (*(int *)(param_1 + 0x58) != 0)) &&
                    (*(int *)(param_2 + 0x50) == 0)) {
              pbVar4 = operator_new(0xec);
              *(byte **)(param_2 + 0x50) = pbVar4;
              if (pbVar4 == (byte *)0x0) {
LAB_0040ad0b:
                iVar2 = -0x3788f448;
                goto LAB_0040ad33;
              }
              if (*(int *)(param_2 + 0x24) == 0) {
                piVar6 = (int *)(param_2 + 0x54);
              }
              else {
                piVar6 = (int *)0x0;
              }
              iVar2 = FUN_0040b180(this,uVar3,pbVar4,(int *)0x0,piVar6);
              if (iVar2 < 0) goto LAB_0040ad33;
              *(uint *)(param_2 + 0x24) =
                   *(uint *)(param_2 + 0x24) | (uint)(*(int *)(param_2 + 0x60) != 0);
              *(undefined4 *)(param_2 + 0x20) = 1;
              local_14 = 1;
            }
            uVar3 = FUN_00405c91(this,uVar3);
          } while( true );
        }
      }
      iVar2 = 1;
    }
  }
  return iVar2;
}


// ==== FUN_0040adac @ 0040adac ====

undefined4 __thiscall FUN_0040adac(void *this,int param_1,int param_2)

{
  undefined4 uVar1;
  undefined4 uVar2;
  bool bVar3;
  undefined3 extraout_var;
  uint uVar4;
  uint uVar5;
  undefined4 *puVar6;
  undefined4 uVar7;
  uint local_c;
  uint local_8;
  
  if ((param_1 == 0) || (param_2 == 0)) {
    return 0x80070057;
  }
  bVar3 = FUN_00405838((int)this);
  if (CONCAT31(extraout_var,bVar3) == 0) {
    return 0x80004005;
  }
  uVar4 = FUN_0040b061(this);
  if (uVar4 == 0) {
LAB_0040b00b:
    uVar7 = 0xc8770bb8;
  }
  else {
    local_8 = FUN_00405d0f(this,uVar4,0x5748);
    if (local_8 == 0) {
      local_8 = FUN_00405a76(this,0x5748,0);
      if (local_8 == 0) goto LAB_0040b00b;
      uVar5 = FUN_00405c13(this,uVar4);
      FUN_00405cc6(this,local_8,uVar5);
      FUN_00405c48(this,uVar4,local_8);
    }
    local_c = FUN_00405d41(this,local_8,0x564544,(char *)(param_1 + 0xc),0x10);
    if (local_c == 0) {
      local_c = FUN_00405a76(this,0x564544,0x10);
      if (local_c == 0) goto LAB_0040b00b;
      puVar6 = (undefined4 *)FUN_00405baf(this,local_c,(undefined4 *)0x0);
      *puVar6 = *(undefined4 *)(param_1 + 0xc);
      puVar6[1] = *(undefined4 *)(param_1 + 0x10);
      puVar6[2] = *(undefined4 *)(param_1 + 0x14);
      puVar6[3] = *(undefined4 *)(param_1 + 0x18);
      uVar4 = FUN_00405c13(this,local_8);
      FUN_00405cc6(this,local_c,uVar4);
      FUN_00405c48(this,local_8,local_c);
    }
    FUN_0040c400();
    uVar7 = *(undefined4 *)(param_2 + 4);
    uVar1 = *(undefined4 *)(param_2 + 8);
    uVar2 = *(undefined4 *)(param_2 + 0xc);
    local_8 = FUN_00405d41(this,local_c,0x45444f4d,&stack0xffffffe4,0xc);
    if (local_8 == 0) {
      local_8 = FUN_00405a76(this,0x45444f4d,0xc);
      if (local_8 == 0) goto LAB_0040b00b;
      puVar6 = (undefined4 *)FUN_00405baf(this,local_8,(undefined4 *)0x0);
      *puVar6 = uVar7;
      puVar6[1] = uVar1;
      puVar6[2] = uVar2;
      uVar4 = FUN_00405c13(this,local_c);
      FUN_00405cc6(this,local_8,uVar4);
      FUN_00405c48(this,local_c,local_8);
    }
    if ((*(int *)(param_2 + 0x38) != 0) && (uVar4 = FUN_00405d0f(this,local_8,0x4432), uVar4 == 0))
    {
      uVar4 = FUN_0040b313(this,0x4432,*(byte **)(param_2 + 0x38),(char *)0x0);
      if (uVar4 == 0) goto LAB_0040b00b;
      uVar5 = FUN_00405c13(this,local_8);
      FUN_00405cc6(this,uVar4,uVar5);
      FUN_00405c48(this,local_8,uVar4);
    }
    if (((*(int *)(param_1 + 0x54) != 0) && (*(int *)(param_2 + 0x3c) != 0)) &&
       (uVar4 = FUN_00405d0f(this,local_8,0x4433), uVar4 == 0)) {
      uVar4 = FUN_0040b39b(this,0x4433,*(byte **)(param_2 + 0x3c),(char *)0x0,
                           (byte *)(param_2 + 0x40));
      if (uVar4 == 0) goto LAB_0040b00b;
      uVar5 = FUN_00405c13(this,local_8);
      FUN_00405cc6(this,uVar4,uVar5);
      FUN_00405c48(this,local_8,uVar4);
    }
    if (((*(int *)(param_1 + 0x58) != 0) && (*(int *)(param_2 + 0x50) != 0)) &&
       (uVar4 = FUN_00405d0f(this,local_8,0x4c544433), uVar4 == 0)) {
      uVar4 = FUN_0040b39b(this,0x4c544433,*(byte **)(param_2 + 0x50),(char *)0x0,
                           (byte *)(param_2 + 0x54));
      if (uVar4 == 0) goto LAB_0040b00b;
      uVar5 = FUN_00405c13(this,local_8);
      FUN_00405cc6(this,uVar4,uVar5);
      FUN_00405c48(this,local_8,uVar4);
    }
    uVar7 = 0;
  }
  return uVar7;
}


// ==== FUN_0040b043 @ 0040b043 ====

void __fastcall FUN_0040b043(void *param_1)

{
  uint uVar1;
  int iVar2;
  char *pcVar3;
  uint uVar4;
  
  uVar4 = 4;
  pcVar3 = "";
  iVar2 = 0x524556;
  uVar1 = FUN_00405a72();
  FUN_00405d41(param_1,uVar1,iVar2,pcVar3,uVar4);
  return;
}


// ==== FUN_0040b061 @ 0040b061 ====

uint __fastcall FUN_0040b061(void *param_1)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  undefined4 *puVar4;
  
  uVar1 = FUN_00405a72();
  uVar2 = FUN_00405d41(param_1,uVar1,0x524556,"",4);
  if ((uVar2 == 0) && (uVar2 = FUN_00405a76(param_1,0x524556,4), uVar2 != 0)) {
    uVar3 = FUN_00405c13(param_1,uVar1);
    FUN_00405cc6(param_1,uVar2,uVar3);
    FUN_00405c48(param_1,uVar1,uVar2);
    puVar4 = (undefined4 *)FUN_00405baf(param_1,uVar2,(undefined4 *)0x0);
    *puVar4 = 0x7000000;
  }
  return uVar2;
}


// ==== FUN_0040b0ca @ 0040b0ca ====

undefined4 __thiscall FUN_0040b0ca(void *this,uint param_1,byte *param_2,int *param_3)

{
  int *piVar1;
  byte *pbVar2;
  int iVar3;
  undefined4 *puVar4;
  undefined4 *puVar5;
  uint uVar6;
  void *local_8;
  
  local_8 = this;
  pbVar2 = (byte *)FUN_00405c03(this,param_1,&local_8);
  if (pbVar2 != (byte *)0x0) {
    iVar3 = FUN_00405e2f(param_2,0x17c,pbVar2,(int)local_8,(int *)&param_1);
    piVar1 = param_3;
    if (-1 < iVar3) {
      local_8 = (void *)((int)local_8 - param_1);
      if (local_8 == (void *)0x4) {
        if (((param_3 != (int *)0x0) && (*param_3 == 0)) && (*(uint *)(pbVar2 + param_1) != 0)) {
          puVar4 = (undefined4 *)FUN_00405c03(this,*(uint *)(pbVar2 + param_1),&param_1);
          if (puVar4 == (undefined4 *)0x0) {
            return 0x80004005;
          }
          puVar5 = operator_new(param_1 + 1);
          *piVar1 = (int)puVar5;
          if (puVar5 == (undefined4 *)0x0) {
            return 0xc8770bb8;
          }
          for (uVar6 = param_1 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
            *puVar5 = *puVar4;
            puVar4 = puVar4 + 1;
            puVar5 = puVar5 + 1;
          }
          for (uVar6 = param_1 & 3; uVar6 != 0; uVar6 = uVar6 - 1) {
            *(undefined1 *)puVar5 = *(undefined1 *)puVar4;
            puVar4 = (undefined4 *)((int)puVar4 + 1);
            puVar5 = (undefined4 *)((int)puVar5 + 1);
          }
          *(undefined1 *)(*piVar1 + param_1) = 0;
        }
        return 0;
      }
    }
    FUN_00405a4c(this);
  }
  return 0x80004005;
}


// ==== FUN_0040b180 @ 0040b180 ====

undefined4 __thiscall FUN_0040b180(void *this,uint param_1,byte *param_2,int *param_3,int *param_4)

{
  uint *puVar1;
  int *piVar2;
  byte *pbVar3;
  byte *pbVar4;
  int iVar5;
  undefined4 *puVar6;
  undefined4 *puVar7;
  uint uVar8;
  int local_10;
  uint *local_c;
  LPCSTR local_8;
  
  local_8 = this;
  pbVar4 = (byte *)FUN_00405c03(this,param_1,&param_1);
  if (pbVar4 != (byte *)0x0) {
    iVar5 = FUN_00405e2f(param_2,0xec,pbVar4,param_1,&local_10);
    piVar2 = param_3;
    pbVar3 = param_2;
    if (-1 < iVar5) {
      param_1 = param_1 - local_10;
      local_c = (uint *)(pbVar4 + local_10);
      if (3 < param_1) {
        if (((param_3 != (int *)0x0) && (*param_3 == 0)) && (*local_c != 0)) {
          puVar6 = (undefined4 *)FUN_00405c03(this,*local_c,&param_2);
          if (puVar6 == (undefined4 *)0x0) {
            return 0x80004005;
          }
          puVar7 = operator_new((uint)(param_2 + 1));
          *piVar2 = (int)puVar7;
          if (puVar7 == (undefined4 *)0x0) {
            return 0xc8770bb8;
          }
          for (uVar8 = (uint)param_2 >> 2; uVar8 != 0; uVar8 = uVar8 - 1) {
            *puVar7 = *puVar6;
            puVar6 = puVar6 + 1;
            puVar7 = puVar7 + 1;
          }
          for (uVar8 = (uint)param_2 & 3; uVar8 != 0; uVar8 = uVar8 - 1) {
            *(undefined1 *)puVar7 = *(undefined1 *)puVar6;
            puVar6 = (undefined4 *)((int)puVar6 + 1);
            puVar7 = (undefined4 *)((int)puVar7 + 1);
          }
          param_2[*piVar2] = 0;
        }
        local_c = local_c + 1;
        param_1 = param_1 - 4;
        if (param_4 != (int *)0x0) {
          while (3 < param_1) {
            puVar1 = local_c + 1;
            uVar8 = *local_c;
            param_1 = param_1 - 4;
            local_c = puVar1;
            if (uVar8 != 0) {
              puVar6 = operator_new(0x2c);
              if (puVar6 == (undefined4 *)0x0) {
                puVar6 = (undefined4 *)0x0;
              }
              else {
                *puVar6 = 0;
                puVar7 = puVar6 + 2;
                for (iVar5 = 8; iVar5 != 0; iVar5 = iVar5 + -1) {
                  *puVar7 = 0;
                  puVar7 = puVar7 + 1;
                }
                puVar6[1] = 0;
                puVar6[10] = 0;
              }
              if (puVar6 == (undefined4 *)0x0) {
                return 0xc8770bb8;
              }
              puVar7 = (undefined4 *)FUN_00405c03(local_8,uVar8,&param_2);
              if (puVar7 == (undefined4 *)0x0) {
                return 0x80004005;
              }
              this = local_8;
              pbVar3 = param_2;
              if (param_2 < (byte *)0x4) goto LAB_0040b2fe;
              puVar6[1] = *puVar7;
              pbVar3 = param_2 + -4;
              if (param_2 + -4 < (byte *)0x4) goto LAB_0040b2fe;
              puVar6[10] = puVar7[1];
              param_2 = param_2 + -8;
              iVar5 = FUN_00405e2f((byte *)(puVar6 + 2),0x20,(byte *)(puVar7 + 2),(int)param_2,
                                   (int *)0x0);
              this = local_8;
              pbVar3 = param_2;
              if ((iVar5 < 0) || (puVar6[2] != 0x20)) goto LAB_0040b2fe;
              *puVar6 = 0;
              (**(code **)(*param_4 + 4))(puVar6);
            }
          }
        }
        this = local_8;
        pbVar3 = param_2;
        if (param_1 == 0) {
          return 0;
        }
      }
    }
LAB_0040b2fe:
    param_2 = pbVar3;
    FUN_00405a4c(this);
  }
  return 0x80004005;
}


// ==== FUN_0040b313 @ 0040b313 ====

uint __thiscall FUN_0040b313(void *this,undefined4 param_1,byte *param_2,char *param_3)

{
  uint uVar1;
  byte *pbVar2;
  uint local_8;
  
  local_8 = 0;
  if ((param_3 == (char *)0x0) || (local_8 = FUN_0040b48f(this,param_3), local_8 != 0)) {
    FUN_00405d9f((byte *)0x0,-1,(int *)&param_3,param_2,0x17c);
    uVar1 = FUN_00405a76(this,param_1,(int)(param_3 + 4));
    if ((uVar1 != 0) &&
       (pbVar2 = (byte *)FUN_00405baf(this,uVar1,(undefined4 *)0x0), pbVar2 != (byte *)0x0)) {
      FUN_00405d9f(pbVar2,-1,(int *)0x0,param_2,0x17c);
      *(uint *)(pbVar2 + (int)param_3) = local_8;
      return uVar1;
    }
  }
  return 0;
}


// ==== FUN_0040b39b @ 0040b39b ====

uint __thiscall
FUN_0040b39b(void *this,undefined4 param_1,byte *param_2,char *param_3,byte *param_4)

{
  undefined4 *puVar1;
  uint uVar2;
  byte *pbVar3;
  int iVar4;
  uint uVar5;
  uint *puVar6;
  
  pbVar3 = param_4;
  puVar6 = (uint *)&stack0xffffffec;
  iVar4 = 0;
  if (param_4 != (byte *)0x0) {
    for (puVar1 = *(undefined4 **)(param_4 + 0xc); puVar1 != (undefined4 *)0x0;
        puVar1 = (undefined4 *)*puVar1) {
      iVar4 = iVar4 + 1;
    }
  }
  uVar5 = iVar4 * 4 + 4;
  FUN_0040c400();
  param_4 = &stack0xffffffec;
  if ((param_3 == (char *)0x0) ||
     (param_4 = &stack0xffffffec, uVar2 = FUN_0040b48f(this,param_3), uVar2 != 0)) {
    if (pbVar3 != (byte *)0x0) {
      for (puVar1 = *(undefined4 **)(pbVar3 + 0xc); puVar6 = puVar6 + 1, puVar1 != (undefined4 *)0x0
          ; puVar1 = (undefined4 *)*puVar1) {
        uVar2 = FUN_0040b581(this,(uint)puVar1);
        *puVar6 = uVar2;
        if (uVar2 == 0) {
          return 0;
        }
      }
    }
    FUN_00405d9f((byte *)0x0,-1,(int *)&param_3,param_2,0xec);
    uVar2 = FUN_00405a76(this,param_1,(int)(param_3 + uVar5));
    if ((uVar2 != 0) &&
       (pbVar3 = (byte *)FUN_00405baf(this,uVar2,(undefined4 *)0x0), pbVar3 != (byte *)0x0)) {
      FUN_00405d9f(pbVar3,-1,(int *)0x0,param_2,0xec);
      pbVar3 = pbVar3 + (int)param_3;
      for (uVar5 = uVar5 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pbVar3 = *(undefined4 *)param_4;
        param_4 = param_4 + 4;
        pbVar3 = pbVar3 + 4;
      }
      for (iVar4 = 0; iVar4 != 0; iVar4 = iVar4 + -1) {
        *pbVar3 = *param_4;
        param_4 = param_4 + 1;
        pbVar3 = pbVar3 + 1;
      }
      return uVar2;
    }
  }
  return 0;
}


// ==== FUN_0040b48f @ 0040b48f ====

uint __thiscall FUN_0040b48f(void *this,char *param_1)

{
  char cVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  char *pcVar5;
  uint local_8;
  
  if ((param_1 != (char *)0x0) && (uVar2 = FUN_0040b061(this), uVar2 != 0)) {
    local_8 = FUN_00405d0f(this,uVar2,0x53525453);
    if (local_8 == 0) {
      local_8 = FUN_00405a76(this,0x53525453,0);
      if (local_8 == 0) {
        return 0;
      }
      uVar3 = FUN_00405c13(this,uVar2);
      FUN_00405cc6(this,local_8,uVar3);
      FUN_00405c48(this,uVar2,local_8);
    }
    uVar2 = 0xffffffff;
    pcVar5 = param_1;
    do {
      if (uVar2 == 0) break;
      uVar2 = uVar2 - 1;
      cVar1 = *pcVar5;
      pcVar5 = pcVar5 + 1;
    } while (cVar1 != '\0');
    uVar3 = ~uVar2 - 1;
    uVar2 = FUN_00405d41(this,local_8,0x525453,param_1,uVar3);
    if (uVar2 != 0) {
      return uVar2;
    }
    uVar2 = FUN_00405a76(this,0x525453,uVar3);
    if (uVar2 != 0) {
      uVar4 = FUN_00405c13(this,local_8);
      FUN_00405cc6(this,uVar2,uVar4);
      FUN_00405c48(this,local_8,uVar2);
      pcVar5 = (char *)FUN_00405baf(this,uVar2,(undefined4 *)0x0);
      if (pcVar5 != (char *)0x0) {
        for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
          *(undefined4 *)pcVar5 = *(undefined4 *)param_1;
          param_1 = param_1 + 4;
          pcVar5 = pcVar5 + 4;
        }
        for (uVar3 = uVar3 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
          *pcVar5 = *param_1;
          param_1 = param_1 + 1;
          pcVar5 = pcVar5 + 1;
        }
        return uVar2;
      }
    }
  }
  return 0;
}


// ==== FUN_0040b581 @ 0040b581 ====

uint __thiscall FUN_0040b581(void *this,uint param_1)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  undefined4 *puVar4;
  undefined4 *puVar5;
  uint local_c;
  
  uVar3 = param_1;
  if ((param_1 != 0) && (uVar1 = FUN_0040b061(this), uVar1 != 0)) {
    local_c = FUN_00405d0f(this,uVar1,0x53544d46);
    if (local_c == 0) {
      local_c = FUN_00405a76(this,0x53544d46,0);
      if (local_c == 0) {
        return 0;
      }
      uVar2 = FUN_00405c13(this,uVar1);
      FUN_00405cc6(this,local_c,uVar2);
      FUN_00405c48(this,uVar1,local_c);
    }
    FUN_00405d9f((byte *)0x0,-1,(int *)&param_1,(byte *)(uVar3 + 8),0x20);
    param_1 = param_1 + 8;
    FUN_0040c400();
    FUN_00405d9f(&stack0xffffffec,-1,(int *)0x0,(byte *)(uVar3 + 8),0x20);
    uVar3 = FUN_00405d41(this,local_c,0x544d46,&stack0xffffffe4,param_1);
    if (uVar3 != 0) {
      return uVar3;
    }
    uVar3 = FUN_00405a76(this,0x544d46,param_1);
    if ((uVar3 != 0) &&
       (puVar4 = (undefined4 *)FUN_00405baf(this,uVar3,(undefined4 *)0x0),
       puVar4 != (undefined4 *)0x0)) {
      puVar5 = (undefined4 *)&stack0xffffffe4;
      for (uVar1 = param_1 >> 2; uVar1 != 0; uVar1 = uVar1 - 1) {
        *puVar4 = *puVar5;
        puVar5 = puVar5 + 1;
        puVar4 = puVar4 + 1;
      }
      for (uVar1 = param_1 & 3; uVar1 != 0; uVar1 = uVar1 - 1) {
        *(undefined1 *)puVar4 = *(undefined1 *)puVar5;
        puVar5 = (undefined4 *)((int)puVar5 + 1);
        puVar4 = (undefined4 *)((int)puVar4 + 1);
      }
      uVar1 = FUN_00405c13(this,local_c);
      FUN_00405cc6(this,uVar3,uVar1);
      FUN_00405c48(this,local_c,uVar3);
      return uVar3;
    }
  }
  return 0;
}


// ==== operator_new @ 0040b6c8 ====

/* Library Function - Single Match
    void * __cdecl operator new(unsigned int)
   
   Library: Visual Studio 2003 Release */

void * __cdecl operator_new(uint param_1)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(param_1,1);
  return pvVar1;
}


// ==== entry @ 0040b6d6 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void entry(void)

{
  DWORD DVar1;
  int iVar2;
  byte *pbVar3;
  uint uVar4;
  HMODULE pHVar5;
  UINT UVar6;
  HINSTANCE pHVar7;
  _STARTUPINFOA local_60;
  undefined1 *local_1c;
  _EXCEPTION_POINTERS *local_18;
  void *pvStack_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_00414438;
  puStack_10 = &LAB_0040cda8;
  pvStack_14 = ExceptionList;
  local_1c = &stack0xffffff88;
  ExceptionList = &pvStack_14;
  DVar1 = GetVersion();
  _DAT_0041819c = DVar1 >> 8 & 0xff;
  _DAT_00418198 = DVar1 & 0xff;
  _DAT_00418194 = _DAT_00418198 * 0x100 + _DAT_0041819c;
  _DAT_00418190 = DVar1 >> 0x10;
  iVar2 = FUN_0040cd64(0);
  if (iVar2 == 0) {
    FUN_0040b7f1(0x1c);
  }
  local_8 = 0;
  FUN_0040cbb9();
  DAT_00419714 = GetCommandLineA();
  DAT_00418170 = FUN_0040ca87();
  FUN_0040c83a();
  FUN_0040c781();
  FUN_0040c4a3();
  local_60.dwFlags = 0;
  GetStartupInfoA(&local_60);
  pbVar3 = FUN_0040c729();
  if ((local_60.dwFlags & 1) == 0) {
    uVar4 = 10;
  }
  else {
    uVar4 = (uint)local_60.wShowWindow;
  }
  pHVar7 = (HINSTANCE)0x0;
  pHVar5 = GetModuleHandleA((LPCSTR)0x0);
  UVar6 = FUN_00401280(pHVar5,pHVar7,(char *)pbVar3,uVar4);
  FUN_0040c4d0(UVar6);
  FUN_0040c5a5(local_18->ExceptionRecord->ExceptionCode,local_18);
  return;
}


// ==== __amsg_exit @ 0040b7cc ====

/* Library Function - Single Match
    __amsg_exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __amsg_exit(int param_1)

{
  if (DAT_00418178 == 1) {
    FUN_0040ce80();
  }
  FUN_0040ceb9(param_1);
  (*(code *)PTR___exit_0041711c)(0xff);
  return;
}


// ==== FUN_0040b7f1 @ 0040b7f1 ====

void __cdecl FUN_0040b7f1(DWORD param_1)

{
  if (DAT_00418178 == 1) {
    FUN_0040ce80();
  }
  FUN_0040ceb9(param_1);
                    /* WARNING: Subroutine does not return */
  ExitProcess(0xff);
}


// ==== FUN_0040b815 @ 0040b815 ====

void __fastcall FUN_0040b815(undefined4 *param_1)

{
  *param_1 = &type_info::vftable;
  if ((LPVOID)param_1[1] != (LPVOID)0x0) {
    FUN_0040bc7e((LPVOID)param_1[1]);
  }
  return;
}


// ==== FUN_0040b82a @ 0040b82a ====

undefined4 * __thiscall FUN_0040b82a(void *this,byte param_1)

{
  FUN_0040b815(this);
  if ((param_1 & 1) != 0) {
    FUN_0040bc73(this);
  }
  return this;
}


// ==== __CxxThrowException@8 @ 0040b846 ====

/* Library Function - Single Match
    __CxxThrowException@8
   
   Library: Visual Studio 2003 Release */

void __CxxThrowException_8(undefined4 param_1,undefined4 param_2)

{
  int iVar1;
  DWORD *pDVar2;
  DWORD *pDVar3;
  DWORD local_24 [4];
  DWORD local_14;
  ULONG_PTR local_10;
  undefined4 local_c;
  undefined4 local_8;
  
  pDVar2 = &DAT_00414450;
  pDVar3 = local_24;
  for (iVar1 = 8; iVar1 != 0; iVar1 = iVar1 + -1) {
    *pDVar3 = *pDVar2;
    pDVar2 = pDVar2 + 1;
    pDVar3 = pDVar3 + 1;
  }
  local_c = param_1;
  local_8 = param_2;
  RaiseException(local_24[0],local_24[1],local_14,&local_10);
  return;
}


// ==== FUN_0040b880 @ 0040b880 ====

void FUN_0040b880(undefined *UNRECOVERED_JUMPTABLE)

{
  ExceptionList = *(void **)ExceptionList;
                    /* WARNING: Could not recover jumptable at 0x0040b8ab. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_0040b8b4 @ 0040b8b4 ====

void FUN_0040b8b4(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x0040b8b9. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_0040b8bb @ 0040b8bb ====

void FUN_0040b8bb(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x0040b8c0. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_0040b8c2 @ 0040b8c2 ====

void FUN_0040b8c2(PVOID param_1,PEXCEPTION_RECORD param_2)

{
  void *pvVar1;
  
  pvVar1 = ExceptionList;
  RtlUnwind(param_1,(PVOID)0x40b8ea,param_2,(PVOID)0x0);
  param_2->ExceptionFlags = param_2->ExceptionFlags & 0xfffffffd;
  *(void **)pvVar1 = ExceptionList;
  ExceptionList = pvVar1;
  return;
}


// ==== FUN_0040b911 @ 0040b911 ====

undefined4 __cdecl
FUN_0040b911(PEXCEPTION_RECORD param_1,PVOID param_2,undefined4 param_3,undefined4 param_4)

{
  int *in_EAX;
  undefined4 uVar1;
  
  uVar1 = FUN_0040d0f8(param_1,param_2,param_3,param_4,in_EAX,0,(PVOID)0x0,'\0');
  return uVar1;
}


// ==== FUN_0040b947 @ 0040b947 ====

undefined4 __cdecl
FUN_0040b947(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4,int param_5)

{
  undefined4 uVar1;
  void *local_18;
  code *local_14;
  undefined4 local_10;
  undefined4 local_c;
  int local_8;
  
  local_10 = param_2;
  local_14 = FUN_0040b99b;
  local_8 = param_4 + 1;
  local_c = param_1;
  local_18 = ExceptionList;
  ExceptionList = &local_18;
  uVar1 = __CallSettingFrame_12(param_3,param_1,param_5);
  ExceptionList = local_18;
  return uVar1;
}


// ==== FUN_0040b99b @ 0040b99b ====

void __cdecl FUN_0040b99b(PEXCEPTION_RECORD param_1,PVOID param_2,undefined4 param_3)

{
  FUN_0040d0f8(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),param_2,'\0');
  return;
}


// ==== FUN_0040b9c0 @ 0040b9c0 ====

undefined4 __cdecl
FUN_0040b9c0(undefined4 *param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
            undefined4 param_5,undefined4 param_6,undefined4 param_7)

{
  undefined4 *local_34;
  undefined4 local_30;
  undefined4 *local_2c;
  code *local_28;
  undefined4 local_24;
  undefined4 local_20;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_14;
  undefined1 *local_10;
  undefined1 *local_c;
  int local_8;
  
  local_c = &stack0xfffffffc;
  local_10 = &stack0xffffffbc;
  local_28 = FUN_0040ba74;
  local_24 = param_5;
  local_20 = param_2;
  local_1c = param_6;
  local_18 = param_7;
  local_8 = 0;
  local_14 = 0x40ba46;
  local_2c = ExceptionList;
  ExceptionList = &local_2c;
  local_34 = param_1;
  local_30 = param_3;
  (*DAT_004182ec)(*param_1,&local_34);
  if (local_8 != 0) {
    *local_2c = *(undefined4 *)ExceptionList;
  }
  ExceptionList = local_2c;
  return 0;
}


// ==== FUN_0040ba74 @ 0040ba74 ====

undefined4 __cdecl FUN_0040ba74(PEXCEPTION_RECORD param_1,PVOID param_2,undefined4 param_3)

{
  undefined4 uVar1;
  
  if ((param_1->ExceptionFlags & 0x66) != 0) {
    *(undefined4 *)((int)param_2 + 0x24) = 1;
    return 1;
  }
  FUN_0040d0f8(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),*(PVOID *)((int)param_2 + 0x14),'\x01');
  if (*(int *)((int)param_2 + 0x24) == 0) {
    FUN_0040b8c2(param_2,param_1);
  }
                    /* WARNING: Could not recover jumptable at 0x0040bade. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  uVar1 = (**(code **)((int)param_2 + 0x18))();
  return uVar1;
}


// ==== FUN_0040bae9 @ 0040bae9 ====

int __cdecl FUN_0040bae9(int param_1,int param_2,int param_3,uint *param_4,uint *param_5)

{
  int iVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  uint uVar5;
  
  uVar5 = *(uint *)(param_1 + 0xc);
  iVar1 = *(int *)(param_1 + 0x10);
  uVar4 = uVar5;
  uVar3 = uVar5;
  while (uVar2 = uVar4, -1 < param_2) {
    if (uVar5 == 0xffffffff) {
      FUN_0040d9a2();
    }
    uVar5 = uVar5 - 1;
    if (((*(int *)(iVar1 + 4 + uVar5 * 0x14) < param_3) &&
        (param_3 <= *(int *)(iVar1 + uVar5 * 0x14 + 8))) || (uVar4 = uVar2, uVar5 == 0xffffffff)) {
      param_2 = param_2 + -1;
      uVar4 = uVar5;
      uVar3 = uVar2;
    }
  }
  uVar5 = uVar5 + 1;
  *param_4 = uVar5;
  *param_5 = uVar3;
  if ((*(uint *)(param_1 + 0xc) < uVar3) || (uVar3 < uVar5)) {
    FUN_0040d9a2();
  }
  return iVar1 + uVar5 * 0x14;
}


// ==== __global_unwind2 @ 0040bb64 ====

/* Library Function - Single Match
    __global_unwind2
   
   Library: Visual Studio */

void __cdecl __global_unwind2(PVOID param_1)

{
  RtlUnwind(param_1,(PVOID)0x40bb7c,(PEXCEPTION_RECORD)0x0,(PVOID)0x0);
  return;
}


// ==== __local_unwind2 @ 0040bba6 ====

/* Library Function - Single Match
    __local_unwind2
   
   Libraries: Visual Studio 1998 Debug, Visual Studio 1998 Release, Visual Studio 2003 Debug, Visual
   Studio 2003 Release */

void __cdecl __local_unwind2(int param_1,int param_2)

{
  int iVar1;
  int iVar2;
  void *pvStack_1c;
  undefined1 *puStack_18;
  undefined4 local_14;
  int iStack_10;
  
  iStack_10 = param_1;
  puStack_18 = &LAB_0040bb84;
  pvStack_1c = ExceptionList;
  ExceptionList = &pvStack_1c;
  while( true ) {
    iVar1 = *(int *)(param_1 + 8);
    iVar2 = *(int *)(param_1 + 0xc);
    if ((iVar2 == -1) || (iVar2 == param_2)) break;
    local_14 = *(undefined4 *)(iVar1 + iVar2 * 0xc);
    *(undefined4 *)(param_1 + 0xc) = local_14;
    if (*(int *)(iVar1 + 4 + iVar2 * 0xc) == 0) {
      FUN_0040bc3a();
      (**(code **)(iVar1 + 8 + iVar2 * 0xc))();
    }
  }
  ExceptionList = pvStack_1c;
  return;
}


// ==== __abnormal_termination @ 0040bc0e ====

/* Library Function - Single Match
    __abnormal_termination
   
   Library: Visual Studio */

int __cdecl __abnormal_termination(void)

{
  int iVar1;
  
  iVar1 = 0;
  if ((*(undefined1 **)((int)ExceptionList + 4) == &LAB_0040bb84) &&
     (*(int *)((int)ExceptionList + 8) == *(int *)(*(int *)((int)ExceptionList + 0xc) + 0xc))) {
    iVar1 = 1;
  }
  return iVar1;
}


// ==== __NLG_Notify1 @ 0040bc31 ====

/* Library Function - Single Match
    __NLG_Notify1
   
   Libraries: Visual Studio 2017 Debug, Visual Studio 2017 Release, Visual Studio 2019 Debug, Visual
   Studio 2019 Release */

void __fastcall __NLG_Notify1(undefined4 param_1)

{
  undefined4 in_EAX;
  undefined4 unaff_EBP;
  
  DAT_0041714c = param_1;
  DAT_00417148 = in_EAX;
  DAT_00417150 = unaff_EBP;
  return;
}


// ==== FUN_0040bc3a @ 0040bc3a ====

void FUN_0040bc3a(void)

{
  undefined4 in_EAX;
  int unaff_EBP;
  
  DAT_0041714c = *(undefined4 *)(unaff_EBP + 8);
  DAT_00417148 = in_EAX;
  DAT_00417150 = unaff_EBP;
  return;
}


// ==== FUN_0040bc54 @ 0040bc54 ====

void FUN_0040bc54(void)

{
  undefined1 auStack_c [12];
  
  ExceptionList = auStack_c;
  return;
}


// ==== FUN_0040bc73 @ 0040bc73 ====

void __cdecl FUN_0040bc73(LPVOID param_1)

{
  FUN_0040bc7e(param_1);
  return;
}


// ==== FUN_0040bc7e @ 0040bc7e ====

void __cdecl FUN_0040bc7e(LPVOID param_1)

{
  uint *puVar1;
  
  if (param_1 != (LPVOID)0x0) {
    puVar1 = (uint *)FUN_0040e355((int)param_1);
    if (puVar1 != (uint *)0x0) {
      FUN_0040e380(puVar1,(uint)param_1);
      return;
    }
    HeapFree(DAT_004195e0,0,param_1);
  }
  return;
}


// ==== FUN_0040bcad @ 0040bcad ====

int * __cdecl FUN_0040bcad(int *param_1,uint *param_2)

{
  int *piVar1;
  uint *puVar2;
  int iVar3;
  uint *puVar4;
  
  if (param_1 == (int *)0x0) {
    piVar1 = _malloc((size_t)param_2);
  }
  else {
    if (param_2 == (uint *)0x0) {
      FUN_0040bc7e(param_1);
    }
    else {
      do {
        if (param_2 < (uint *)0xffffffe1) {
          puVar2 = (uint *)FUN_0040e355((int)param_1);
          if (puVar2 == (uint *)0x0) {
            if (param_2 == (uint *)0x0) {
              param_2 = (uint *)0x1;
            }
            param_2 = (uint *)((int)param_2 + 0xfU & 0xfffffff0);
            piVar1 = HeapReAlloc(DAT_004195e0,0,param_1,(SIZE_T)param_2);
          }
          else {
            if (param_2 <= DAT_004172d0) {
              iVar3 = FUN_0040eb60(puVar2,(int)param_1,(int)param_2);
              piVar1 = param_1;
              if (iVar3 == 0) {
                piVar1 = FUN_0040e6ab(param_2);
                if (piVar1 == (int *)0x0) goto LAB_0040bd46;
                puVar4 = (uint *)(param_1[-1] - 1U);
                if (param_2 <= (uint *)(param_1[-1] - 1U)) {
                  puVar4 = param_2;
                }
                FUN_0040ee80(piVar1,param_1,(uint)puVar4);
                FUN_0040e380(puVar2,(uint)param_1);
              }
              if (piVar1 != (int *)0x0) {
                return piVar1;
              }
            }
LAB_0040bd46:
            if (param_2 == (uint *)0x0) {
              param_2 = (uint *)0x1;
            }
            param_2 = (uint *)((int)param_2 + 0xfU & 0xfffffff0);
            piVar1 = HeapAlloc(DAT_004195e0,0,(SIZE_T)param_2);
            if (piVar1 == (int *)0x0) goto LAB_0040bda9;
            puVar4 = (uint *)(param_1[-1] - 1U);
            if (param_2 <= (uint *)(param_1[-1] - 1U)) {
              puVar4 = param_2;
            }
            FUN_0040ee80(piVar1,param_1,(uint)puVar4);
            FUN_0040e380(puVar2,(uint)param_1);
          }
          if (piVar1 != (int *)0x0) {
            return piVar1;
          }
        }
LAB_0040bda9:
        if (DAT_004182f8 == 0) {
          return (int *)0x0;
        }
        iVar3 = FUN_0040ee56(param_2);
      } while (iVar3 != 0);
    }
    piVar1 = (int *)0x0;
  }
  return piVar1;
}


// ==== FUN_0040bdcd @ 0040bdcd ====

int __cdecl FUN_0040bdcd(undefined1 *param_1,byte *param_2)

{
  int iVar1;
  undefined1 *local_24;
  int local_20;
  undefined1 *local_1c;
  undefined4 local_18;
  
  local_1c = param_1;
  local_24 = param_1;
  local_18 = 0x42;
  local_20 = 0x7fffffff;
  iVar1 = FUN_0040db0d((int *)&local_24,param_2,(undefined4 *)&stack0x0000000c);
  local_20 = local_20 + -1;
  if (local_20 < 0) {
    FUN_0040d9f8(0,(int *)&local_24);
  }
  else {
    *local_24 = 0;
  }
  return iVar1;
}


// ==== FUN_0040be1f @ 0040be1f ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_0040be1f(void)

{
  void *extraout_ECX;
  
  FUN_0040be37();
  _DAT_00418180 = FUN_0040f205();
  FUN_0040f1b5(extraout_ECX);
  return;
}


// ==== FUN_0040be37 @ 0040be37 ====

void FUN_0040be37(void)

{
  PTR_FUN_004172e4 = &LAB_0040f288;
  PTR_FUN_004172e0 = __cfltcvt;
  PTR_FUN_004172e8 = __fassign;
  PTR_FUN_004172ec = FUN_0040f22e;
  PTR_FUN_004172f0 = &LAB_0040f2d6;
  PTR_FUN_004172f4 = __cfltcvt;
  return;
}


// ==== __ftol @ 0040be70 ====

/* Library Function - Single Match
    __ftol
   
   Library: Visual Studio */

longlong __ftol(void)

{
  float10 in_ST0;
  
  return (longlong)ROUND(in_ST0);
}


// ==== FUN_0040be97 @ 0040be97 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 __cdecl FUN_0040be97(double param_1)

{
  double dVar1;
  uint uVar2;
  int iVar3;
  float10 fVar4;
  uint uVar5;
  
  uVar2 = FUN_0040fe91();
  if ((param_1._6_2_ & 0x7ff0) == 0x7ff0) {
    iVar3 = FUN_0040fd59(SUB84(param_1,0),(uint)((ulonglong)param_1 >> 0x20));
    if (0 < iVar3) {
      if (iVar3 < 3) {
        FUN_0040fe91();
        return (float10)param_1;
      }
      if (iVar3 == 3) {
        fVar4 = FUN_0040f669(0xb,param_1);
        return fVar4;
      }
    }
    dVar1 = param_1 + _DAT_00414470;
    uVar5 = 8;
  }
  else {
    fVar4 = __frnd(param_1);
    dVar1 = (double)fVar4;
    if ((dVar1 == param_1) || ((uVar2 & 0x20) != 0)) {
      FUN_0040fe91();
      return (float10)dVar1;
    }
    uVar5 = 0x10;
  }
  fVar4 = FUN_0040f6bc(uVar5,0xb,param_1,dVar1,uVar2);
  return fVar4;
}


// ==== FUN_0040bf70 @ 0040bf70 ====

undefined4 * __cdecl FUN_0040bf70(undefined4 *param_1,undefined4 *param_2,uint param_3)

{
  uint uVar1;
  uint uVar2;
  undefined4 *puVar3;
  undefined4 *puVar4;
  
  if ((param_2 < param_1) && (param_1 < (undefined4 *)(param_3 + (int)param_2))) {
    puVar3 = (undefined4 *)((param_3 - 4) + (int)param_2);
    puVar4 = (undefined4 *)((param_3 - 4) + (int)param_1);
    if (((uint)puVar4 & 3) == 0) {
      uVar1 = param_3 >> 2;
      uVar2 = param_3 & 3;
      if (7 < uVar1) {
        for (; uVar1 != 0; uVar1 = uVar1 - 1) {
          *puVar4 = *puVar3;
          puVar3 = puVar3 + -1;
          puVar4 = puVar4 + -1;
        }
        switch(uVar2) {
        case 0:
          return param_1;
        case 2:
          goto switchD_0040c127_caseD_2;
        case 3:
          goto switchD_0040c127_caseD_3;
        }
        goto switchD_0040c127_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_0040c127_caseD_0;
      case 1:
        goto switchD_0040c127_caseD_1;
      case 2:
        goto switchD_0040c127_caseD_2;
      case 3:
        goto switchD_0040c127_caseD_3;
      default:
        uVar1 = param_3 - ((uint)puVar4 & 3);
        switch((uint)puVar4 & 3) {
        case 1:
          uVar2 = uVar1 & 3;
          *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
          puVar3 = (undefined4 *)((int)puVar3 + -1);
          uVar1 = uVar1 >> 2;
          puVar4 = (undefined4 *)((int)puVar4 - 1);
          if (7 < uVar1) {
            for (; uVar1 != 0; uVar1 = uVar1 - 1) {
              *puVar4 = *puVar3;
              puVar3 = puVar3 + -1;
              puVar4 = puVar4 + -1;
            }
            switch(uVar2) {
            case 0:
              return param_1;
            case 2:
              goto switchD_0040c127_caseD_2;
            case 3:
              goto switchD_0040c127_caseD_3;
            }
            goto switchD_0040c127_caseD_1;
          }
          break;
        case 2:
          uVar2 = uVar1 & 3;
          *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
          uVar1 = uVar1 >> 2;
          *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
          puVar3 = (undefined4 *)((int)puVar3 + -2);
          puVar4 = (undefined4 *)((int)puVar4 - 2);
          if (7 < uVar1) {
            for (; uVar1 != 0; uVar1 = uVar1 - 1) {
              *puVar4 = *puVar3;
              puVar3 = puVar3 + -1;
              puVar4 = puVar4 + -1;
            }
            switch(uVar2) {
            case 0:
              return param_1;
            case 2:
              goto switchD_0040c127_caseD_2;
            case 3:
              goto switchD_0040c127_caseD_3;
            }
            goto switchD_0040c127_caseD_1;
          }
          break;
        case 3:
          uVar2 = uVar1 & 3;
          *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
          *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
          uVar1 = uVar1 >> 2;
          *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
          puVar3 = (undefined4 *)((int)puVar3 + -3);
          puVar4 = (undefined4 *)((int)puVar4 - 3);
          if (7 < uVar1) {
            for (; uVar1 != 0; uVar1 = uVar1 - 1) {
              *puVar4 = *puVar3;
              puVar3 = puVar3 + -1;
              puVar4 = puVar4 + -1;
            }
            switch(uVar2) {
            case 0:
              return param_1;
            case 2:
              goto switchD_0040c127_caseD_2;
            case 3:
              goto switchD_0040c127_caseD_3;
            }
            goto switchD_0040c127_caseD_1;
          }
        }
      }
    }
    switch(uVar1) {
    case 7:
      puVar4[7 - uVar1] = puVar3[7 - uVar1];
    case 6:
      puVar4[6 - uVar1] = puVar3[6 - uVar1];
    case 5:
      puVar4[5 - uVar1] = puVar3[5 - uVar1];
    case 4:
      puVar4[4 - uVar1] = puVar3[4 - uVar1];
    case 3:
      puVar4[3 - uVar1] = puVar3[3 - uVar1];
    case 2:
      puVar4[2 - uVar1] = puVar3[2 - uVar1];
    case 1:
      puVar4[1 - uVar1] = puVar3[1 - uVar1];
      puVar3 = puVar3 + -uVar1;
      puVar4 = puVar4 + -uVar1;
    }
    switch(uVar2) {
    case 1:
switchD_0040c127_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_0040c127_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_0040c127_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_0040c127_caseD_0:
    return param_1;
  }
  puVar3 = param_1;
  if (((uint)param_1 & 3) == 0) {
    uVar1 = param_3 >> 2;
    uVar2 = param_3 & 3;
    if (7 < uVar1) {
      for (; uVar1 != 0; uVar1 = uVar1 - 1) {
        *puVar3 = *param_2;
        param_2 = param_2 + 1;
        puVar3 = puVar3 + 1;
      }
      switch(uVar2) {
      case 0:
        return param_1;
      case 2:
        goto switchD_0040bfa5_caseD_2;
      case 3:
        goto switchD_0040bfa5_caseD_3;
      }
      goto switchD_0040bfa5_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_0040bfa5_caseD_0;
    case 1:
      goto switchD_0040bfa5_caseD_1;
    case 2:
      goto switchD_0040bfa5_caseD_2;
    case 3:
      goto switchD_0040bfa5_caseD_3;
    default:
      uVar1 = (param_3 - 4) + ((uint)param_1 & 3);
      switch((uint)param_1 & 3) {
      case 1:
        uVar2 = uVar1 & 3;
        *(undefined1 *)param_1 = *(undefined1 *)param_2;
        *(undefined1 *)((int)param_1 + 1) = *(undefined1 *)((int)param_2 + 1);
        uVar1 = uVar1 >> 2;
        *(undefined1 *)((int)param_1 + 2) = *(undefined1 *)((int)param_2 + 2);
        param_2 = (undefined4 *)((int)param_2 + 3);
        puVar3 = (undefined4 *)((int)param_1 + 3);
        if (7 < uVar1) {
          for (; uVar1 != 0; uVar1 = uVar1 - 1) {
            *puVar3 = *param_2;
            param_2 = param_2 + 1;
            puVar3 = puVar3 + 1;
          }
          switch(uVar2) {
          case 0:
            return param_1;
          case 2:
            goto switchD_0040bfa5_caseD_2;
          case 3:
            goto switchD_0040bfa5_caseD_3;
          }
          goto switchD_0040bfa5_caseD_1;
        }
        break;
      case 2:
        uVar2 = uVar1 & 3;
        *(undefined1 *)param_1 = *(undefined1 *)param_2;
        uVar1 = uVar1 >> 2;
        *(undefined1 *)((int)param_1 + 1) = *(undefined1 *)((int)param_2 + 1);
        param_2 = (undefined4 *)((int)param_2 + 2);
        puVar3 = (undefined4 *)((int)param_1 + 2);
        if (7 < uVar1) {
          for (; uVar1 != 0; uVar1 = uVar1 - 1) {
            *puVar3 = *param_2;
            param_2 = param_2 + 1;
            puVar3 = puVar3 + 1;
          }
          switch(uVar2) {
          case 0:
            return param_1;
          case 2:
            goto switchD_0040bfa5_caseD_2;
          case 3:
            goto switchD_0040bfa5_caseD_3;
          }
          goto switchD_0040bfa5_caseD_1;
        }
        break;
      case 3:
        uVar2 = uVar1 & 3;
        *(undefined1 *)param_1 = *(undefined1 *)param_2;
        param_2 = (undefined4 *)((int)param_2 + 1);
        uVar1 = uVar1 >> 2;
        puVar3 = (undefined4 *)((int)param_1 + 1);
        if (7 < uVar1) {
          for (; uVar1 != 0; uVar1 = uVar1 - 1) {
            *puVar3 = *param_2;
            param_2 = param_2 + 1;
            puVar3 = puVar3 + 1;
          }
          switch(uVar2) {
          case 0:
            return param_1;
          case 2:
            goto switchD_0040bfa5_caseD_2;
          case 3:
            goto switchD_0040bfa5_caseD_3;
          }
          goto switchD_0040bfa5_caseD_1;
        }
      }
    }
  }
  switch(uVar1) {
  case 7:
    puVar3[uVar1 - 7] = param_2[uVar1 - 7];
  case 6:
    puVar3[uVar1 - 6] = param_2[uVar1 - 6];
  case 5:
    puVar3[uVar1 - 5] = param_2[uVar1 - 5];
  case 4:
    puVar3[uVar1 - 4] = param_2[uVar1 - 4];
  case 3:
    puVar3[uVar1 - 3] = param_2[uVar1 - 3];
  case 2:
    puVar3[uVar1 - 2] = param_2[uVar1 - 2];
  case 1:
    puVar3[uVar1 - 1] = param_2[uVar1 - 1];
    param_2 = param_2 + uVar1;
    puVar3 = puVar3 + uVar1;
  }
  switch(uVar2) {
  case 1:
switchD_0040bfa5_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_0040bfa5_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_0040bfa5_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_0040bfa5_caseD_0:
  return param_1;
}


// ==== _strrchr @ 0040c2b0 ====

/* Library Function - Single Match
    _strrchr
   
   Libraries: Visual Studio 1998 Debug, Visual Studio 1998 Release */

char * __cdecl _strrchr(char *_Str,int _Ch)

{
  char cVar1;
  int iVar2;
  char *pcVar3;
  char *pcVar4;
  
  iVar2 = -1;
  do {
    pcVar4 = _Str;
    if (iVar2 == 0) break;
    iVar2 = iVar2 + -1;
    pcVar4 = _Str + 1;
    cVar1 = *_Str;
    _Str = pcVar4;
  } while (cVar1 != '\0');
  iVar2 = -(iVar2 + 1);
  pcVar4 = pcVar4 + -1;
  do {
    pcVar3 = pcVar4;
    if (iVar2 == 0) break;
    iVar2 = iVar2 + -1;
    pcVar3 = pcVar4 + -1;
    cVar1 = *pcVar4;
    pcVar4 = pcVar3;
  } while ((char)_Ch != cVar1);
  pcVar3 = pcVar3 + 1;
  if (*pcVar3 != (char)_Ch) {
    pcVar3 = (char *)0x0;
  }
  return pcVar3;
}


// ==== FUN_0040c2d7 @ 0040c2d7 ====

undefined4 __cdecl FUN_0040c2d7(int *param_1)

{
  int iVar1;
  undefined4 uVar2;
  
  uVar2 = 0xffffffff;
  if ((param_1[3] & 0x40U) == 0) {
    if ((param_1[3] & 0x83U) != 0) {
      uVar2 = FUN_00410023(param_1);
      FUN_0040ffbd(param_1);
      iVar1 = FUN_0040ff0a(param_1[4]);
      if (iVar1 < 0) {
        uVar2 = 0xffffffff;
      }
      else if ((LPVOID)param_1[7] != (LPVOID)0x0) {
        FUN_0040bc7e((LPVOID)param_1[7]);
        param_1[7] = 0;
      }
    }
  }
  else {
    uVar2 = 0xffffffff;
  }
  param_1[3] = 0;
  return uVar2;
}


// ==== FUN_0040c330 @ 0040c330 ====

void FUN_0040c330(void)

{
  float10 in_ST0;
  double dVar1;
  
  dVar1 = (double)in_ST0;
  FUN_00410448(SUB84(dVar1,0),(uint)((ulonglong)dVar1 >> 0x20));
  FUN_0040c34d(SUB84(dVar1,0),(uint)((ulonglong)dVar1 >> 0x20));
  return;
}


// ==== FUN_0040c34d @ 0040c34d ====

void __cdecl FUN_0040c34d(int param_1,uint param_2)

{
  uint in_EAX;
  bool in_ZF;
  ushort in_FPUControlWord;
  float10 in_ST0;
  float10 extraout_ST0;
  undefined4 unaff_retaddr;
  
  if (in_ZF) {
    if (((in_EAX & 0xfffff) != 0) || (param_1 != 0)) {
      FUN_004103ec();
    }
LAB_0040c3dc:
    if (DAT_0041817c == 0) {
      __startOneArgErrorHandling(&DAT_00417170,0xd,in_FPUControlWord,unaff_retaddr,param_1,param_2);
      return;
    }
  }
  else {
    if (in_FPUControlWord != 0x27f) {
      in_EAX = FUN_004103d5();
      in_ST0 = extraout_ST0;
    }
    if (in_EAX < 0x3ff00000) {
      fpatan(SQRT(((float10)1 - in_ST0) * ((float10)1 + in_ST0)),in_ST0);
    }
    else if ((0x3ff00000 < in_EAX) || ((param_2 & 0xfffff) != 0 || param_1 != 0)) goto LAB_0040c3dc;
    if (DAT_0041817c == 0) {
      __math_exit(&DAT_00417170,0xd,unaff_retaddr,param_1,param_2);
      return;
    }
  }
  return;
}


// ==== FUN_0040c400 @ 0040c400 ====

/* WARNING: Unable to track spacebase fully for stack */

void FUN_0040c400(void)

{
  uint in_EAX;
  undefined1 *puVar1;
  undefined4 unaff_retaddr;
  
  puVar1 = &stack0x00000004;
  for (; 0xfff < in_EAX; in_EAX = in_EAX - 0x1000) {
    puVar1 = puVar1 + -0x1000;
  }
  *(undefined4 *)(puVar1 + (-4 - in_EAX)) = unaff_retaddr;
  return;
}


// ==== _malloc @ 0040c42f ====

/* Library Function - Single Match
    _malloc
   
   Library: Visual Studio 2003 Release */

void * __cdecl _malloc(size_t _Size)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(_Size,DAT_004182f8);
  return pvVar1;
}


// ==== __nh_malloc @ 0040c441 ====

/* Library Function - Single Match
    __nh_malloc
   
   Library: Visual Studio 2003 Release */

void * __cdecl __nh_malloc(size_t _Size,int _NhFlag)

{
  void *pvVar1;
  int iVar2;
  
  if (_Size < 0xffffffe1) {
    do {
      pvVar1 = (void *)FUN_0040c46d((uint *)_Size);
      if (pvVar1 != (void *)0x0) {
        return pvVar1;
      }
      if (_NhFlag == 0) {
        return (void *)0x0;
      }
      iVar2 = FUN_0040ee56(_Size);
    } while (iVar2 != 0);
  }
  return (void *)0x0;
}


// ==== FUN_0040c46d @ 0040c46d ====

void __cdecl FUN_0040c46d(uint *param_1)

{
  int *piVar1;
  
  if ((param_1 <= DAT_004172d0) && (piVar1 = FUN_0040e6ab(param_1), piVar1 != (int *)0x0)) {
    return;
  }
  if (param_1 == (uint *)0x0) {
    param_1 = (uint *)0x1;
  }
  HeapAlloc(DAT_004195e0,0,(int)param_1 + 0xfU & 0xfffffff0);
  return;
}


// ==== FUN_0040c4a3 @ 0040c4a3 ====

void FUN_0040c4a3(void)

{
  if (PTR_FUN_0041715c != (undefined *)0x0) {
    (*(code *)PTR_FUN_0041715c)();
  }
  FUN_0040c58b((undefined4 *)&DAT_00416008,(undefined4 *)&DAT_00416018);
  FUN_0040c58b((undefined4 *)&DAT_00416000,(undefined4 *)&DAT_00416004);
  return;
}


// ==== FUN_0040c4d0 @ 0040c4d0 ====

void __cdecl FUN_0040c4d0(UINT param_1)

{
  FUN_0040c4f2(param_1,0,0);
  return;
}


// ==== __exit @ 0040c4e1 ====

/* Library Function - Single Match
    __exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __exit(int _Code)

{
  FUN_0040c4f2(_Code,1,0);
  return;
}


// ==== FUN_0040c4f2 @ 0040c4f2 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040c4f2(UINT param_1,int param_2,int param_3)

{
  HANDLE hProcess;
  undefined4 *puVar1;
  UINT uExitCode;
  
  if (DAT_004181cc == 1) {
    uExitCode = param_1;
    hProcess = GetCurrentProcess();
    TerminateProcess(hProcess,uExitCode);
  }
  _DAT_004181c8 = 1;
  DAT_004181c4 = (undefined1)param_3;
  if (param_2 == 0) {
    if ((DAT_00419710 != (undefined4 *)0x0) &&
       (puVar1 = (undefined4 *)(DAT_0041970c - 4), DAT_00419710 <= puVar1)) {
      do {
        if ((code *)*puVar1 != (code *)0x0) {
          (*(code *)*puVar1)();
        }
        puVar1 = puVar1 + -1;
      } while (DAT_00419710 <= puVar1);
    }
    FUN_0040c58b((undefined4 *)&DAT_0041601c,(undefined4 *)&DAT_00416024);
  }
  FUN_0040c58b((undefined4 *)&DAT_00416028,(undefined4 *)&DAT_00416030);
  if (param_3 != 0) {
    return;
  }
  DAT_004181cc = 1;
                    /* WARNING: Subroutine does not return */
  ExitProcess(param_1);
}


// ==== FUN_0040c58b @ 0040c58b ====

void __cdecl FUN_0040c58b(undefined4 *param_1,undefined4 *param_2)

{
  for (; param_1 < param_2; param_1 = param_1 + 1) {
    if ((code *)*param_1 != (code *)0x0) {
      (*(code *)*param_1)();
    }
  }
  return;
}


// ==== FUN_0040c5a5 @ 0040c5a5 ====

LONG __cdecl FUN_0040c5a5(int param_1,_EXCEPTION_POINTERS *param_2)

{
  code *pcVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  int *piVar4;
  LONG LVar5;
  int iVar6;
  undefined4 *puVar7;
  
  piVar4 = FUN_0040c6e6(param_1);
  uVar3 = DAT_004181d0;
  if ((piVar4 == (int *)0x0) || (pcVar1 = (code *)piVar4[2], pcVar1 == (code *)0x0)) {
    LVar5 = UnhandledExceptionFilter(param_2);
  }
  else if (pcVar1 == (code *)0x5) {
    piVar4[2] = 0;
    LVar5 = 1;
  }
  else {
    if (pcVar1 != (code *)0x1) {
      DAT_004181d0 = param_2;
      if (piVar4[1] == 8) {
        if (DAT_004171f8 < DAT_004171fc + DAT_004171f8) {
          iVar6 = (DAT_004171fc + DAT_004171f8) - DAT_004171f8;
          puVar7 = (undefined4 *)(DAT_004171f8 * 0xc + 0x417188);
          do {
            *puVar7 = 0;
            puVar7 = puVar7 + 3;
            iVar6 = iVar6 + -1;
          } while (iVar6 != 0);
        }
        uVar2 = DAT_00417204;
        iVar6 = *piVar4;
        if (iVar6 == -0x3fffff72) {
          DAT_00417204 = 0x83;
        }
        else if (iVar6 == -0x3fffff70) {
          DAT_00417204 = 0x81;
        }
        else if (iVar6 == -0x3fffff6f) {
          DAT_00417204 = 0x84;
        }
        else if (iVar6 == -0x3fffff6d) {
          DAT_00417204 = 0x85;
        }
        else if (iVar6 == -0x3fffff73) {
          DAT_00417204 = 0x82;
        }
        else if (iVar6 == -0x3fffff71) {
          DAT_00417204 = 0x86;
        }
        else if (iVar6 == -0x3fffff6e) {
          DAT_00417204 = 0x8a;
        }
        (*pcVar1)(8,DAT_00417204);
        DAT_00417204 = uVar2;
      }
      else {
        piVar4[2] = 0;
        (*pcVar1)(piVar4[1]);
      }
    }
    LVar5 = -1;
    DAT_004181d0 = (_EXCEPTION_POINTERS *)uVar3;
  }
  return LVar5;
}


// ==== FUN_0040c6e6 @ 0040c6e6 ====

int * __cdecl FUN_0040c6e6(int param_1)

{
  int *piVar1;
  
  piVar1 = &DAT_00417180;
  if (DAT_00417180 != param_1) {
    do {
      piVar1 = piVar1 + 3;
      if (&DAT_00417180 + DAT_00417200 * 3 <= piVar1) break;
    } while (*piVar1 != param_1);
  }
  if ((&DAT_00417180 + DAT_00417200 * 3 <= piVar1) || (*piVar1 != param_1)) {
    piVar1 = (int *)0x0;
  }
  return piVar1;
}


// ==== FUN_0040c729 @ 0040c729 ====

byte * FUN_0040c729(void)

{
  byte bVar1;
  int iVar2;
  byte *pbVar3;
  byte *pbVar4;
  
  if (DAT_00419708 == 0) {
    FUN_00410952();
  }
  bVar1 = *DAT_00419714;
  pbVar4 = DAT_00419714;
  if (bVar1 == 0x22) {
    while( true ) {
      pbVar3 = pbVar4;
      bVar1 = pbVar3[1];
      pbVar4 = pbVar3 + 1;
      if ((bVar1 == 0x22) || (bVar1 == 0)) break;
      iVar2 = FUN_0041054c(bVar1);
      if (iVar2 != 0) {
        pbVar4 = pbVar3 + 2;
      }
    }
    if (*pbVar4 == 0x22) goto LAB_0040c766;
  }
  else {
    while (0x20 < bVar1) {
      bVar1 = pbVar4[1];
      pbVar4 = pbVar4 + 1;
    }
  }
  for (; (*pbVar4 != 0 && (*pbVar4 < 0x21)); pbVar4 = pbVar4 + 1) {
LAB_0040c766:
  }
  return pbVar4;
}


// ==== FUN_0040c781 @ 0040c781 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_0040c781(void)

{
  char cVar1;
  size_t sVar2;
  undefined4 *puVar3;
  void *pvVar4;
  int iVar5;
  uint *puVar6;
  
  if (DAT_00419708 == 0) {
    FUN_00410952();
  }
  iVar5 = 0;
  for (puVar6 = DAT_00418170; (char)*puVar6 != '\0'; puVar6 = (uint *)((int)puVar6 + sVar2 + 1)) {
    if ((char)*puVar6 != '=') {
      iVar5 = iVar5 + 1;
    }
    sVar2 = _strlen((char *)puVar6);
  }
  puVar3 = _malloc(iVar5 * 4 + 4);
  _DAT_004181ac = puVar3;
  if (puVar3 == (undefined4 *)0x0) {
    __amsg_exit(9);
  }
  cVar1 = (char)*DAT_00418170;
  puVar6 = DAT_00418170;
  while (cVar1 != '\0') {
    sVar2 = _strlen((char *)puVar6);
    if ((char)*puVar6 != '=') {
      pvVar4 = _malloc(sVar2 + 1);
      *puVar3 = pvVar4;
      if (pvVar4 == (void *)0x0) {
        __amsg_exit(9);
      }
      FUN_00410970((uint *)*puVar3,puVar6);
      puVar3 = puVar3 + 1;
    }
    puVar6 = (uint *)((int)puVar6 + sVar2 + 1);
    cVar1 = (char)*puVar6;
  }
  FUN_0040bc7e(DAT_00418170);
  DAT_00418170 = (uint *)0x0;
  *puVar3 = 0;
  _DAT_00419704 = 1;
  return;
}


// ==== FUN_0040c83a @ 0040c83a ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_0040c83a(void)

{
  undefined4 *puVar1;
  byte *pbVar2;
  int local_c;
  int local_8;
  
  if (DAT_00419708 == 0) {
    FUN_00410952();
  }
  GetModuleFileNameA((HMODULE)0x0,&DAT_004181d4,0x104);
  _DAT_004181bc = &DAT_004181d4;
  pbVar2 = &DAT_004181d4;
  if (*DAT_00419714 != 0) {
    pbVar2 = DAT_00419714;
  }
  FUN_0040c8d3(pbVar2,(undefined4 *)0x0,(byte *)0x0,&local_8,&local_c);
  puVar1 = _malloc(local_c + local_8 * 4);
  if (puVar1 == (undefined4 *)0x0) {
    __amsg_exit(8);
  }
  FUN_0040c8d3(pbVar2,puVar1,(byte *)(puVar1 + local_8),&local_8,&local_c);
  _DAT_004181a4 = puVar1;
  _DAT_004181a0 = local_8 + -1;
  return;
}


// ==== FUN_0040c8d3 @ 0040c8d3 ====

void __cdecl FUN_0040c8d3(byte *param_1,undefined4 *param_2,byte *param_3,int *param_4,int *param_5)

{
  byte bVar1;
  bool bVar2;
  bool bVar3;
  byte *pbVar4;
  byte *pbVar5;
  uint uVar6;
  undefined4 *puVar7;
  
  *param_5 = 0;
  *param_4 = 1;
  if (param_2 != (undefined4 *)0x0) {
    *param_2 = param_3;
    param_2 = param_2 + 1;
  }
  if (*param_1 == 0x22) {
    while( true ) {
      bVar1 = param_1[1];
      pbVar4 = param_1 + 1;
      if ((bVar1 == 0x22) || (bVar1 == 0)) break;
      if (((*(byte *)((int)&DAT_004194c0 + bVar1 + 1) & 4) != 0) &&
         (*param_5 = *param_5 + 1, param_3 != (byte *)0x0)) {
        *param_3 = *pbVar4;
        param_3 = param_3 + 1;
        pbVar4 = param_1 + 2;
      }
      *param_5 = *param_5 + 1;
      param_1 = pbVar4;
      if (param_3 != (byte *)0x0) {
        *param_3 = *pbVar4;
        param_3 = param_3 + 1;
      }
    }
    *param_5 = *param_5 + 1;
    if (param_3 != (byte *)0x0) {
      *param_3 = 0;
      param_3 = param_3 + 1;
    }
    if (*pbVar4 == 0x22) {
      pbVar4 = param_1 + 2;
    }
  }
  else {
    do {
      *param_5 = *param_5 + 1;
      if (param_3 != (byte *)0x0) {
        *param_3 = *param_1;
        param_3 = param_3 + 1;
      }
      bVar1 = *param_1;
      pbVar4 = param_1 + 1;
      if ((*(byte *)((int)&DAT_004194c0 + bVar1 + 1) & 4) != 0) {
        *param_5 = *param_5 + 1;
        if (param_3 != (byte *)0x0) {
          *param_3 = *pbVar4;
          param_3 = param_3 + 1;
        }
        pbVar4 = param_1 + 2;
      }
      if (bVar1 == 0x20) break;
      if (bVar1 == 0) goto LAB_0040c97e;
      param_1 = pbVar4;
    } while (bVar1 != 9);
    if (bVar1 == 0) {
LAB_0040c97e:
      pbVar4 = pbVar4 + -1;
    }
    else if (param_3 != (byte *)0x0) {
      param_3[-1] = 0;
    }
  }
  bVar2 = false;
  puVar7 = param_2;
  while (*pbVar4 != 0) {
    for (; (*pbVar4 == 0x20 || (*pbVar4 == 9)); pbVar4 = pbVar4 + 1) {
    }
    if (*pbVar4 == 0) break;
    if (puVar7 != (undefined4 *)0x0) {
      *puVar7 = param_3;
      puVar7 = puVar7 + 1;
      param_2 = puVar7;
    }
    *param_4 = *param_4 + 1;
    while( true ) {
      bVar3 = true;
      uVar6 = 0;
      for (; *pbVar4 == 0x5c; pbVar4 = pbVar4 + 1) {
        uVar6 = uVar6 + 1;
      }
      if (*pbVar4 == 0x22) {
        pbVar5 = pbVar4;
        if ((uVar6 & 1) == 0) {
          if ((!bVar2) || (pbVar5 = pbVar4 + 1, pbVar4[1] != 0x22)) {
            bVar3 = false;
            pbVar5 = pbVar4;
          }
          bVar2 = !bVar2;
          puVar7 = param_2;
        }
        uVar6 = uVar6 >> 1;
        pbVar4 = pbVar5;
      }
      for (; uVar6 != 0; uVar6 = uVar6 - 1) {
        if (param_3 != (byte *)0x0) {
          *param_3 = 0x5c;
          param_3 = param_3 + 1;
        }
        *param_5 = *param_5 + 1;
      }
      bVar1 = *pbVar4;
      if ((bVar1 == 0) || ((!bVar2 && ((bVar1 == 0x20 || (bVar1 == 9)))))) break;
      if (bVar3) {
        if (param_3 == (byte *)0x0) {
          if ((*(byte *)((int)&DAT_004194c0 + bVar1 + 1) & 4) != 0) {
            pbVar4 = pbVar4 + 1;
            *param_5 = *param_5 + 1;
          }
        }
        else {
          if ((*(byte *)((int)&DAT_004194c0 + bVar1 + 1) & 4) != 0) {
            *param_3 = bVar1;
            param_3 = param_3 + 1;
            pbVar4 = pbVar4 + 1;
            *param_5 = *param_5 + 1;
          }
          *param_3 = *pbVar4;
          param_3 = param_3 + 1;
        }
        *param_5 = *param_5 + 1;
      }
      pbVar4 = pbVar4 + 1;
    }
    if (param_3 != (byte *)0x0) {
      *param_3 = 0;
      param_3 = param_3 + 1;
    }
    *param_5 = *param_5 + 1;
  }
  if (puVar7 != (undefined4 *)0x0) {
    *puVar7 = 0;
  }
  *param_4 = *param_4 + 1;
  return;
}


// ==== FUN_0040ca87 @ 0040ca87 ====

LPSTR FUN_0040ca87(void)

{
  char cVar1;
  WCHAR WVar2;
  WCHAR *pWVar3;
  WCHAR *pWVar4;
  int iVar5;
  size_t _Size;
  LPSTR pCVar6;
  char *pcVar7;
  LPWCH lpWideCharStr;
  LPCH pCVar9;
  LPSTR local_8;
  char *pcVar8;
  
  lpWideCharStr = (LPWCH)0x0;
  pCVar9 = (LPCH)0x0;
  if (DAT_004182d8 == 0) {
    lpWideCharStr = GetEnvironmentStringsW();
    if (lpWideCharStr != (LPWCH)0x0) {
      DAT_004182d8 = 1;
LAB_0040cade:
      if ((lpWideCharStr == (LPWCH)0x0) &&
         (lpWideCharStr = GetEnvironmentStringsW(), lpWideCharStr == (LPWCH)0x0)) {
        return (LPSTR)0x0;
      }
      WVar2 = *lpWideCharStr;
      pWVar4 = lpWideCharStr;
      while (WVar2 != L'\0') {
        do {
          pWVar3 = pWVar4;
          pWVar4 = pWVar3 + 1;
        } while (*pWVar4 != L'\0');
        pWVar4 = pWVar3 + 2;
        WVar2 = *pWVar4;
      }
      iVar5 = ((int)pWVar4 - (int)lpWideCharStr >> 1) + 1;
      _Size = WideCharToMultiByte(0,0,lpWideCharStr,iVar5,(LPSTR)0x0,0,(LPCSTR)0x0,(LPBOOL)0x0);
      local_8 = (LPSTR)0x0;
      if (((_Size != 0) && (pCVar6 = _malloc(_Size), pCVar6 != (LPSTR)0x0)) &&
         (iVar5 = WideCharToMultiByte(0,0,lpWideCharStr,iVar5,pCVar6,_Size,(LPCSTR)0x0,(LPBOOL)0x0),
         local_8 = pCVar6, iVar5 == 0)) {
        FUN_0040bc7e(pCVar6);
        local_8 = (LPSTR)0x0;
      }
      FreeEnvironmentStringsW(lpWideCharStr);
      return local_8;
    }
    pCVar9 = GetEnvironmentStrings();
    if (pCVar9 == (LPCH)0x0) {
      return (LPSTR)0x0;
    }
    DAT_004182d8 = 2;
  }
  else {
    if (DAT_004182d8 == 1) goto LAB_0040cade;
    if (DAT_004182d8 != 2) {
      return (LPSTR)0x0;
    }
  }
  if ((pCVar9 == (LPCH)0x0) && (pCVar9 = GetEnvironmentStrings(), pCVar9 == (LPCH)0x0)) {
    return (LPSTR)0x0;
  }
  cVar1 = *pCVar9;
  pcVar7 = pCVar9;
  while (cVar1 != '\0') {
    do {
      pcVar8 = pcVar7;
      pcVar7 = pcVar8 + 1;
    } while (*pcVar7 != '\0');
    pcVar7 = pcVar8 + 2;
    cVar1 = *pcVar7;
  }
  pCVar6 = _malloc((size_t)(pcVar7 + (1 - (int)pCVar9)));
  if (pCVar6 == (LPSTR)0x0) {
    pCVar6 = (LPSTR)0x0;
  }
  else {
    FUN_0040ee80((undefined4 *)pCVar6,(undefined4 *)pCVar9,(uint)(pcVar7 + (1 - (int)pCVar9)));
  }
  FreeEnvironmentStringsA(pCVar9);
  return pCVar6;
}


// ==== FUN_0040cbb9 @ 0040cbb9 ====

void FUN_0040cbb9(void)

{
  undefined4 *puVar1;
  undefined4 *puVar2;
  undefined4 *puVar3;
  DWORD DVar4;
  HANDLE hFile;
  byte *pbVar5;
  int iVar6;
  UINT *pUVar7;
  UINT UVar8;
  UINT UVar9;
  uint uVar10;
  _STARTUPINFOA local_44;
  
  puVar2 = _malloc(0x100);
  if (puVar2 == (undefined4 *)0x0) {
    __amsg_exit(0x1b);
  }
  DAT_00419700 = 0x20;
  DAT_00419600 = puVar2;
  for (; puVar2 < DAT_00419600 + 0x40; puVar2 = puVar2 + 2) {
    *(undefined1 *)(puVar2 + 1) = 0;
    *puVar2 = 0xffffffff;
    *(undefined1 *)((int)puVar2 + 5) = 10;
  }
  GetStartupInfoA(&local_44);
  if ((local_44.cbReserved2 != 0) && ((UINT *)local_44.lpReserved2 != (UINT *)0x0)) {
    UVar8 = *(UINT *)local_44.lpReserved2;
    pUVar7 = (UINT *)((int)local_44.lpReserved2 + 4);
    pbVar5 = (byte *)(UVar8 + (int)pUVar7);
    if (0x7ff < (int)UVar8) {
      UVar8 = 0x800;
    }
    UVar9 = UVar8;
    if ((int)DAT_00419700 < (int)UVar8) {
      puVar2 = &DAT_00419604;
      do {
        puVar3 = _malloc(0x100);
        UVar9 = DAT_00419700;
        if (puVar3 == (undefined4 *)0x0) break;
        DAT_00419700 = DAT_00419700 + 0x20;
        *puVar2 = puVar3;
        puVar1 = puVar3;
        for (; puVar3 < puVar1 + 0x40; puVar3 = puVar3 + 2) {
          *(undefined1 *)(puVar3 + 1) = 0;
          *puVar3 = 0xffffffff;
          *(undefined1 *)((int)puVar3 + 5) = 10;
          puVar1 = (undefined4 *)*puVar2;
        }
        puVar2 = puVar2 + 1;
        UVar9 = UVar8;
      } while ((int)DAT_00419700 < (int)UVar8);
    }
    uVar10 = 0;
    if (0 < (int)UVar9) {
      do {
        if (((*(HANDLE *)pbVar5 != (HANDLE)0xffffffff) && ((*pUVar7 & 1) != 0)) &&
           (((*pUVar7 & 8) != 0 || (DVar4 = GetFileType(*(HANDLE *)pbVar5), DVar4 != 0)))) {
          puVar2 = (undefined4 *)((int)(&DAT_00419600)[(int)uVar10 >> 5] + (uVar10 & 0x1f) * 8);
          *puVar2 = *(undefined4 *)pbVar5;
          *(byte *)(puVar2 + 1) = (byte)*pUVar7;
        }
        uVar10 = uVar10 + 1;
        pUVar7 = (UINT *)((int)pUVar7 + 1);
        pbVar5 = pbVar5 + 4;
      } while ((int)uVar10 < (int)UVar9);
    }
  }
  iVar6 = 0;
  do {
    puVar2 = DAT_00419600 + iVar6 * 2;
    if (DAT_00419600[iVar6 * 2] == -1) {
      *(undefined1 *)(puVar2 + 1) = 0x81;
      if (iVar6 == 0) {
        DVar4 = 0xfffffff6;
      }
      else {
        DVar4 = 0xfffffff5 - (iVar6 != 1);
      }
      hFile = GetStdHandle(DVar4);
      if ((hFile != (HANDLE)0xffffffff) && (DVar4 = GetFileType(hFile), DVar4 != 0)) {
        *puVar2 = hFile;
        if ((DVar4 & 0xff) != 2) {
          if ((DVar4 & 0xff) == 3) {
            *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 8;
          }
          goto LAB_0040cd4a;
        }
      }
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x40;
    }
    else {
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x80;
    }
LAB_0040cd4a:
    iVar6 = iVar6 + 1;
    if (2 < iVar6) {
      SetHandleCount(DAT_00419700);
      return;
    }
  } while( true );
}


// ==== FUN_0040cd64 @ 0040cd64 ====

undefined4 __cdecl FUN_0040cd64(int param_1)

{
  int iVar1;
  
  DAT_004195e0 = HeapCreate((uint)(param_1 == 0),0x1000,0);
  if (DAT_004195e0 != (HANDLE)0x0) {
    iVar1 = FUN_0040e317();
    if (iVar1 != 0) {
      return 1;
    }
    HeapDestroy(DAT_004195e0);
  }
  return 0;
}


// ==== FUN_0040ce65 @ 0040ce65 ====

void FUN_0040ce65(int param_1)

{
  __local_unwind2(*(int *)(param_1 + 0x18),*(int *)(param_1 + 0x1c));
  return;
}


// ==== FUN_0040ce80 @ 0040ce80 ====

void FUN_0040ce80(void)

{
  if ((DAT_00418178 == 1) || ((DAT_00418178 == 0 && (DAT_00417120 == 1)))) {
    FUN_0040ceb9(0xfc);
    if (DAT_004182dc != (code *)0x0) {
      (*DAT_004182dc)();
    }
    FUN_0040ceb9(0xff);
  }
  return;
}


// ==== FUN_0040ceb9 @ 0040ceb9 ====

void __cdecl FUN_0040ceb9(DWORD param_1)

{
  undefined4 *puVar1;
  DWORD *pDVar2;
  DWORD DVar3;
  size_t sVar4;
  HANDLE hFile;
  int iVar5;
  uint *_Dest;
  undefined1 auStackY_1e3 [7];
  LPCVOID lpBuffer;
  LPOVERLAPPED lpOverlapped;
  uint local_1a8 [65];
  uint local_a4 [40];
  
  iVar5 = 0;
  pDVar2 = &DAT_00417218;
  do {
    if (param_1 == *pDVar2) break;
    pDVar2 = pDVar2 + 2;
    iVar5 = iVar5 + 1;
  } while ((int)pDVar2 < 0x4172a8);
  if (param_1 == (&DAT_00417218)[iVar5 * 2]) {
    if ((DAT_00418178 == 1) || ((DAT_00418178 == 0 && (DAT_00417120 == 1)))) {
      pDVar2 = &param_1;
      puVar1 = (undefined4 *)(iVar5 * 8 + 0x41721c);
      lpOverlapped = (LPOVERLAPPED)0x0;
      sVar4 = _strlen((char *)*puVar1);
      lpBuffer = (LPCVOID)*puVar1;
      hFile = GetStdHandle(0xfffffff4);
      WriteFile(hFile,lpBuffer,sVar4,pDVar2,lpOverlapped);
    }
    else if (param_1 != 0xfc) {
      DVar3 = GetModuleFileNameA((HMODULE)0x0,(LPSTR)local_1a8,0x104);
      if (DVar3 == 0) {
        FUN_00410970(local_1a8,(uint *)"<program name unknown>");
      }
      _Dest = local_1a8;
      sVar4 = _strlen((char *)local_1a8);
      if (0x3c < sVar4 + 1) {
        sVar4 = _strlen((char *)local_1a8);
        _Dest = (uint *)(auStackY_1e3 + sVar4);
        _strncpy((char *)_Dest,"...",3);
      }
      FUN_00410970(local_a4,(uint *)"Runtime Error!\n\nProgram: ");
      FUN_00410980(local_a4,_Dest);
      FUN_00410980(local_a4,(uint *)&DAT_00414730);
      FUN_00410980(local_a4,*(uint **)(iVar5 * 8 + 0x41721c));
      auStackY_1e3._3_4_ = 0x40cfdd;
      FUN_00410adb(local_a4,"Microsoft Visual C++ Runtime Library",0x12010);
    }
  }
  return;
}


// ==== _strcmp @ 0040d010 ====

/* Library Function - Single Match
    _strcmp
   
   Libraries: Visual Studio 1998 Debug, Visual Studio 1998 Release */

int __cdecl _strcmp(char *_Str1,char *_Str2)

{
  undefined2 uVar1;
  undefined4 uVar2;
  byte bVar3;
  byte bVar4;
  bool bVar5;
  
  if (((uint)_Str1 & 3) != 0) {
    if (((uint)_Str1 & 1) != 0) {
      bVar4 = *_Str1;
      _Str1 = _Str1 + 1;
      bVar5 = bVar4 < (byte)*_Str2;
      if (bVar4 != *_Str2) goto LAB_0040d054;
      _Str2 = _Str2 + 1;
      if (bVar4 == 0) {
        return 0;
      }
      if (((uint)_Str1 & 2) == 0) goto LAB_0040d020;
    }
    uVar1 = *(undefined2 *)_Str1;
    _Str1 = _Str1 + 2;
    bVar4 = (byte)uVar1;
    bVar5 = bVar4 < (byte)*_Str2;
    if (bVar4 != *_Str2) goto LAB_0040d054;
    if (bVar4 == 0) {
      return 0;
    }
    bVar4 = (byte)((ushort)uVar1 >> 8);
    bVar5 = bVar4 < (byte)_Str2[1];
    if (bVar4 != _Str2[1]) goto LAB_0040d054;
    if (bVar4 == 0) {
      return 0;
    }
    _Str2 = _Str2 + 2;
  }
LAB_0040d020:
  while( true ) {
    uVar2 = *(undefined4 *)_Str1;
    bVar4 = (byte)uVar2;
    bVar5 = bVar4 < (byte)*_Str2;
    if (bVar4 != *_Str2) break;
    if (bVar4 == 0) {
      return 0;
    }
    bVar4 = (byte)((uint)uVar2 >> 8);
    bVar5 = bVar4 < (byte)_Str2[1];
    if (bVar4 != _Str2[1]) break;
    if (bVar4 == 0) {
      return 0;
    }
    bVar4 = (byte)((uint)uVar2 >> 0x10);
    bVar5 = bVar4 < (byte)_Str2[2];
    if (bVar4 != _Str2[2]) break;
    bVar3 = (byte)((uint)uVar2 >> 0x18);
    if (bVar4 == 0) {
      return 0;
    }
    bVar5 = bVar3 < (byte)_Str2[3];
    if (bVar3 != _Str2[3]) break;
    _Str2 = _Str2 + 4;
    _Str1 = _Str1 + 4;
    if (bVar3 == 0) {
      return 0;
    }
  }
LAB_0040d054:
  return (uint)bVar5 * -2 + 1;
}


// ==== FUN_0040d094 @ 0040d094 ====

int FUN_0040d094(int *param_1)

{
  int *piVar1;
  bool bVar2;
  int iVar3;
  undefined3 extraout_var;
  
  piVar1 = (int *)*param_1;
  if (((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) {
    iVar3 = FUN_0040d94c();
    return iVar3;
  }
  if ((DAT_004182e0 != (FARPROC)0x0) &&
     (bVar2 = FUN_00410ca6(DAT_004182e0), CONCAT31(extraout_var,bVar2) != 0)) {
    iVar3 = (*DAT_004182e0)(param_1);
    return iVar3;
  }
  return 0;
}


// ==== FUN_0040d0f8 @ 0040d0f8 ====

undefined4 __cdecl
FUN_0040d0f8(PEXCEPTION_RECORD param_1,PVOID param_2,undefined4 param_3,undefined4 param_4,
            int *param_5,int param_6,PVOID param_7,char param_8)

{
  code *pcVar1;
  undefined4 uVar2;
  
  if (*param_5 != 0x19930520) {
    FUN_0040d9a2();
  }
  if ((param_1->ExceptionFlags & 0x66) == 0) {
    if (param_5[3] != 0) {
      if (((param_1->ExceptionCode == 0xe06d7363) && (0x19930520 < param_1->ExceptionInformation[0])
          ) && (pcVar1 = *(code **)(param_1->ExceptionInformation[2] + 8), pcVar1 != (code *)0x0)) {
        uVar2 = (*pcVar1)(param_1,param_2,param_3,param_4,param_5,param_6,param_7,param_8);
        return uVar2;
      }
      FUN_0040d193(param_1,param_2,param_3,param_4,(int)param_5,param_8,param_6,param_7);
    }
  }
  else if ((param_5[1] != 0) && (param_6 == 0)) {
    FUN_0040d43f((int)param_2,param_4,(int)param_5,-1);
  }
  return 1;
}


// ==== FUN_0040d193 @ 0040d193 ====

void __cdecl
FUN_0040d193(PEXCEPTION_RECORD param_1,PVOID param_2,undefined4 param_3,undefined4 param_4,
            int param_5,char param_6,int param_7,PVOID param_8)

{
  byte *pbVar1;
  PEXCEPTION_RECORD pEVar2;
  bool bVar3;
  undefined3 extraout_var;
  int *piVar4;
  int iVar5;
  int *piVar6;
  uint local_1c;
  uint local_18;
  int local_14;
  int local_10;
  int local_c;
  uint local_8;
  
  local_18 = local_18 & 0xffffff00;
  local_14 = *(int *)((int)param_2 + 8);
  if ((local_14 < -1) || (*(int *)(param_5 + 4) <= local_14)) {
    FUN_0040d9a2();
  }
  pEVar2 = DAT_004182e4;
  if (param_1->ExceptionCode == 0xe06d7363) {
    if (((param_1->NumberParameters == 3) && (param_1->ExceptionInformation[0] == 0x19930520)) &&
       (param_1->ExceptionInformation[2] == 0)) {
      if (DAT_004182e4 == (PEXCEPTION_RECORD)0x0) {
        return;
      }
      param_3 = DAT_004182e8;
      local_18 = CONCAT31(local_18._1_3_,1);
      bVar3 = FUN_00410c6e(DAT_004182e4,1);
      if (CONCAT31(extraout_var,bVar3) == 0) {
        FUN_0040d9a2();
      }
      param_1 = pEVar2;
      if (pEVar2->ExceptionCode != 0xe06d7363) goto LAB_0040d30f;
      if (((pEVar2->NumberParameters == 3) && (pEVar2->ExceptionInformation[0] == 0x19930520)) &&
         (pEVar2->ExceptionInformation[2] == 0)) {
        FUN_0040d9a2();
      }
    }
    iVar5 = local_14;
    if (((param_1->ExceptionCode == 0xe06d7363) && (param_1->NumberParameters == 3)) &&
       (param_1->ExceptionInformation[0] == 0x19930520)) {
      piVar4 = (int *)FUN_0040bae9(param_5,param_7,local_14,&local_8,&local_1c);
      do {
        if (local_1c <= local_8) {
          if (param_6 == '\0') {
            return;
          }
          FUN_0040d868((int)param_1);
          return;
        }
        if ((*piVar4 <= iVar5) && (iVar5 <= piVar4[1])) {
          pbVar1 = (byte *)piVar4[4];
          for (local_10 = piVar4[3]; iVar5 = local_14, 0 < local_10; local_10 = local_10 + -1) {
            piVar6 = *(int **)(param_1->ExceptionInformation[2] + 0xc);
            for (local_c = *piVar6; 0 < local_c; local_c = local_c + -1) {
              piVar6 = piVar6 + 1;
              iVar5 = FUN_0040d3e2(pbVar1,(byte *)*piVar6,(uint *)param_1->ExceptionInformation[2]);
              if (iVar5 != 0) {
                FUN_0040d4f3(param_1,param_2,param_3,param_4,param_5,pbVar1,(byte *)*piVar6,piVar4,
                             param_7,param_8);
                iVar5 = local_14;
                goto LAB_0040d2ef;
              }
            }
            pbVar1 = pbVar1 + 0x10;
          }
        }
LAB_0040d2ef:
        local_8 = local_8 + 1;
        piVar4 = piVar4 + 5;
      } while( true );
    }
  }
LAB_0040d30f:
  if (param_6 == '\0') {
    FUN_0040d33a(param_1,param_2,param_3,param_4,param_5,local_14,param_7,param_8);
    return;
  }
  FUN_0040d94c();
  return;
}


// ==== FUN_0040d33a @ 0040d33a ====

void __cdecl
FUN_0040d33a(PEXCEPTION_RECORD param_1,PVOID param_2,undefined4 param_3,undefined4 param_4,
            int param_5,int param_6,int param_7,PVOID param_8)

{
  int iVar1;
  int *piVar2;
  int iVar3;
  uint local_c;
  uint local_8;
  
  if ((DAT_004182ec != 0) &&
     (iVar1 = FUN_0040b9c0(&param_1->ExceptionCode,param_2,param_3,param_4,param_5,param_7,param_8),
     iVar1 != 0)) {
    return;
  }
  piVar2 = (int *)FUN_0040bae9(param_5,param_7,param_6,&local_8,&local_c);
  for (; local_8 < local_c; local_8 = local_8 + 1) {
    if ((*piVar2 <= param_6) && (param_6 <= piVar2[1])) {
      iVar3 = piVar2[3] * 0x10 + piVar2[4];
      iVar1 = *(int *)(iVar3 + -0xc);
      if ((iVar1 == 0) || (*(char *)(iVar1 + 8) == '\0')) {
        FUN_0040d4f3(param_1,param_2,param_3,param_4,param_5,(byte *)(iVar3 + -0x10),(byte *)0x0,
                     piVar2,param_7,param_8);
      }
    }
    piVar2 = piVar2 + 5;
  }
  return;
}


// ==== FUN_0040d3e2 @ 0040d3e2 ====

undefined4 __cdecl FUN_0040d3e2(byte *param_1,byte *param_2,uint *param_3)

{
  int iVar1;
  undefined4 uVar2;
  
  iVar1 = *(int *)(param_1 + 4);
  if ((iVar1 == 0) || (*(char *)(iVar1 + 8) == '\0')) {
LAB_0040d439:
    uVar2 = 1;
  }
  else {
    if (iVar1 == *(int *)(param_2 + 4)) {
LAB_0040d413:
      if (((((*param_2 & 2) == 0) || ((*param_1 & 8) != 0)) &&
          (((*param_3 & 1) == 0 || ((*param_1 & 1) != 0)))) &&
         (((*param_3 & 2) == 0 || ((*param_1 & 2) != 0)))) goto LAB_0040d439;
    }
    else {
      iVar1 = _strcmp((char *)(iVar1 + 8),(char *)(*(int *)(param_2 + 4) + 8));
      if (iVar1 == 0) goto LAB_0040d413;
    }
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_0040d43f @ 0040d43f ====

void __cdecl FUN_0040d43f(int param_1,undefined4 param_2,int param_3,int param_4)

{
  int iVar1;
  int iVar2;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_00414770;
  puStack_10 = &LAB_0040cda8;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  for (iVar2 = *(int *)(param_1 + 8); local_8 = 0xffffffff, iVar2 != param_4;
      iVar2 = *(int *)(*(int *)(param_3 + 8) + iVar2 * 8)) {
    if ((iVar2 < 0) || (*(int *)(param_3 + 4) <= iVar2)) {
      FUN_0040d9a2();
    }
    local_8 = 0;
    iVar1 = *(int *)(*(int *)(param_3 + 8) + 4 + iVar2 * 8);
    if (iVar1 != 0) {
      __CallSettingFrame_12(iVar1,param_1,0x103);
    }
  }
  *(int *)(param_1 + 8) = iVar2;
  ExceptionList = local_14;
  return;
}


// ==== FUN_0040d4dd @ 0040d4dd ====

undefined4 __cdecl FUN_0040d4dd(undefined4 *param_1)

{
  undefined4 uVar1;
  
  if (*(int *)*param_1 != -0x1f928c9d) {
    return 0;
  }
  uVar1 = FUN_0040d94c();
  return uVar1;
}


// ==== FUN_0040d4f3 @ 0040d4f3 ====

void __cdecl
FUN_0040d4f3(PEXCEPTION_RECORD param_1,PVOID param_2,undefined4 param_3,undefined4 param_4,
            int param_5,byte *param_6,byte *param_7,int *param_8,int param_9,PVOID param_10)

{
  undefined *UNRECOVERED_JUMPTABLE;
  
  if (param_7 != (byte *)0x0) {
    FUN_0040d6a4((int)param_1,(int)param_2,param_6,param_7);
  }
  if (param_10 == (PVOID)0x0) {
    param_10 = param_2;
  }
  FUN_0040b8c2(param_10,param_1);
  FUN_0040d43f((int)param_2,param_4,param_5,*param_8);
  *(int *)((int)param_2 + 8) = param_8[1] + 1;
  UNRECOVERED_JUMPTABLE =
       (undefined *)
       FUN_0040d56e(param_1,param_2,param_3,param_5,*(undefined4 *)(param_6 + 0xc),param_9,0x100);
  if (UNRECOVERED_JUMPTABLE != (undefined *)0x0) {
    FUN_0040b880(UNRECOVERED_JUMPTABLE);
  }
  return;
}


// ==== FUN_0040d56e @ 0040d56e ====

undefined4 __cdecl
FUN_0040d56e(undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
            undefined4 param_5,int param_6,int param_7)

{
  undefined4 uVar1;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_00414780;
  puStack_10 = &LAB_0040cda8;
  local_14 = ExceptionList;
  DAT_004182e4 = param_1;
  DAT_004182e8 = param_3;
  local_8 = 1;
  ExceptionList = &local_14;
  uVar1 = FUN_0040b947(param_2,param_4,param_5,param_6,param_7);
  local_8 = 0xffffffff;
  FUN_0040d634();
  ExceptionList = local_14;
  return uVar1;
}


// ==== FUN_0040d634 @ 0040d634 ====

void FUN_0040d634(void)

{
  int unaff_EBX;
  int unaff_EBP;
  int unaff_ESI;
  int *unaff_EDI;
  
  *(undefined4 *)(unaff_ESI + -4) = *(undefined4 *)(unaff_EBP + -0x28);
  DAT_004182e4 = *(undefined4 *)(unaff_EBP + -0x1c);
  DAT_004182e8 = *(undefined4 *)(unaff_EBP + -0x20);
  if ((((*unaff_EDI == -0x1f928c9d) && (unaff_EDI[4] == 3)) && (unaff_EDI[5] == 0x19930520)) &&
     ((*(int *)(unaff_EBP + -0x24) == unaff_EBX && (*(int *)(unaff_EBP + -0x2c) != unaff_EBX)))) {
    __abnormal_termination();
    FUN_0040d868((int)unaff_EDI);
  }
  return;
}


// ==== FUN_0040d67a @ 0040d67a ====

undefined4 __cdecl FUN_0040d67a(int *param_1)

{
  int *piVar1;
  
  piVar1 = (int *)*param_1;
  if ((((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) &&
     (piVar1[7] == 0)) {
    return 1;
  }
  return 0;
}


// ==== FUN_0040d6a4 @ 0040d6a4 ====

void __cdecl FUN_0040d6a4(int param_1,int param_2,byte *param_3,byte *param_4)

{
  int *piVar1;
  bool bVar2;
  undefined3 extraout_var;
  undefined3 extraout_var_00;
  int iVar3;
  undefined3 extraout_var_01;
  undefined3 extraout_var_02;
  undefined3 extraout_var_03;
  undefined3 extraout_var_04;
  undefined4 *puVar4;
  undefined3 extraout_var_05;
  undefined3 extraout_var_06;
  undefined3 extraout_var_07;
  uint uVar5;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_00414798;
  puStack_10 = &LAB_0040cda8;
  local_14 = ExceptionList;
  if (*(int *)(param_3 + 4) == 0) {
    return;
  }
  if (*(char *)(*(int *)(param_3 + 4) + 8) == '\0') {
    return;
  }
  if (*(int *)(param_3 + 8) == 0) {
    return;
  }
  piVar1 = (int *)(*(int *)(param_3 + 8) + 0xc + param_2);
  local_8 = 0;
  if ((*param_3 & 8) == 0) {
    if ((*param_4 & 1) == 0) {
      if (*(int *)(param_4 + 0x18) == 0) {
        ExceptionList = &local_14;
        bVar2 = FUN_00410c6e(*(void **)(param_1 + 0x18),1);
        if ((CONCAT31(extraout_var_03,bVar2) != 0) &&
           (bVar2 = FUN_00410c8a(piVar1,1), CONCAT31(extraout_var_04,bVar2) != 0)) {
          uVar5 = *(uint *)(param_4 + 0x14);
          puVar4 = (undefined4 *)FUN_0040d8cf(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_0040bf70(piVar1,puVar4,uVar5);
          ExceptionList = local_14;
          return;
        }
      }
      else {
        ExceptionList = &local_14;
        bVar2 = FUN_00410c6e(*(void **)(param_1 + 0x18),1);
        if (((CONCAT31(extraout_var_05,bVar2) != 0) &&
            (bVar2 = FUN_00410c8a(piVar1,1), CONCAT31(extraout_var_06,bVar2) != 0)) &&
           (bVar2 = FUN_00410ca6(*(FARPROC *)(param_4 + 0x18)), CONCAT31(extraout_var_07,bVar2) != 0
           )) {
          if ((*param_4 & 4) != 0) {
            FUN_0040d8cf(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
            FUN_0040b8bb(piVar1,*(undefined **)(param_4 + 0x18));
            ExceptionList = local_14;
            return;
          }
          FUN_0040d8cf(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_0040b8b4(piVar1,*(undefined **)(param_4 + 0x18));
          ExceptionList = local_14;
          return;
        }
      }
    }
    else {
      ExceptionList = &local_14;
      bVar2 = FUN_00410c6e(*(void **)(param_1 + 0x18),1);
      if ((CONCAT31(extraout_var_01,bVar2) != 0) &&
         (bVar2 = FUN_00410c8a(piVar1,1), CONCAT31(extraout_var_02,bVar2) != 0)) {
        FUN_0040bf70(piVar1,*(undefined4 **)(param_1 + 0x18),*(uint *)(param_4 + 0x14));
        if (*(int *)(param_4 + 0x14) != 4) {
          ExceptionList = local_14;
          return;
        }
        iVar3 = *piVar1;
        if (iVar3 == 0) {
          ExceptionList = local_14;
          return;
        }
        goto LAB_0040d732;
      }
    }
  }
  else {
    ExceptionList = &local_14;
    bVar2 = FUN_00410c6e(*(void **)(param_1 + 0x18),1);
    if ((CONCAT31(extraout_var,bVar2) != 0) &&
       (bVar2 = FUN_00410c8a(piVar1,1), CONCAT31(extraout_var_00,bVar2) != 0)) {
      iVar3 = *(int *)(param_1 + 0x18);
      *piVar1 = iVar3;
LAB_0040d732:
      iVar3 = FUN_0040d8cf(iVar3,(int *)(param_4 + 8));
      *piVar1 = iVar3;
      ExceptionList = local_14;
      return;
    }
  }
  FUN_0040d9a2();
  ExceptionList = local_14;
  return;
}


// ==== FUN_0040d868 @ 0040d868 ====

void __cdecl FUN_0040d868(int param_1)

{
  undefined *UNRECOVERED_JUMPTABLE;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_004147a8;
  puStack_10 = &LAB_0040cda8;
  local_14 = ExceptionList;
  if ((param_1 != 0) &&
     (UNRECOVERED_JUMPTABLE = *(undefined **)(*(int *)(param_1 + 0x1c) + 4),
     UNRECOVERED_JUMPTABLE != (undefined *)0x0)) {
    local_8 = 0;
    ExceptionList = &local_14;
    FUN_0040b8b4(*(undefined4 *)(param_1 + 0x18),UNRECOVERED_JUMPTABLE);
  }
  ExceptionList = local_14;
  return;
}


// ==== FUN_0040d8cf @ 0040d8cf ====

int __cdecl FUN_0040d8cf(int param_1,int *param_2)

{
  int iVar1;
  int iVar2;
  
  iVar1 = param_2[1];
  iVar2 = *param_2 + param_1;
  if (-1 < iVar1) {
    iVar2 = iVar2 + *(int *)(*(int *)(iVar1 + param_1) + param_2[2]) + iVar1;
  }
  return iVar2;
}


// ==== __CallSettingFrame@12 @ 0040d900 ====

/* WARNING: Restarted to delay deadcode elimination for space: stack */
/* Library Function - Single Match
    __CallSettingFrame@12
   
   Libraries: Visual Studio 2017 Debug, Visual Studio 2017 Release, Visual Studio 2019 Debug, Visual
   Studio 2019 Release */

void __CallSettingFrame_12(undefined4 param_1,undefined4 param_2,int param_3)

{
  code *pcVar1;
  
  pcVar1 = (code *)__NLG_Notify1(param_3);
  (*pcVar1)();
  if (param_3 == 0x100) {
    param_3 = 2;
  }
  __NLG_Notify1(param_3);
  return;
}


// ==== FUN_0040d94c @ 0040d94c ====

void FUN_0040d94c(void)

{
  void *pvStack_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_004147b8;
  puStack_10 = &LAB_0040cda8;
  pvStack_14 = ExceptionList;
  ExceptionList = &pvStack_14;
  if (DAT_004182f0 != (code *)0x0) {
    local_8 = 1;
    ExceptionList = &pvStack_14;
    (*DAT_004182f0)();
  }
  local_8 = 0xffffffff;
  FUN_00410cbe();
  return;
}


// ==== FUN_0040d9a2 @ 0040d9a2 ====

void FUN_0040d9a2(void)

{
  void *pvStack_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_004147d0;
  puStack_10 = &LAB_0040cda8;
  pvStack_14 = ExceptionList;
  ExceptionList = &pvStack_14;
  if (PTR_FUN_004172c4 != (undefined *)0x0) {
    local_8 = 1;
    ExceptionList = &pvStack_14;
    (*(code *)PTR_FUN_004172c4)();
  }
  local_8 = 0xffffffff;
  FUN_0040d94c();
  return;
}


// ==== FUN_0040d9f8 @ 0040d9f8 ====

uint __cdecl FUN_0040d9f8(uint param_1,int *param_2)

{
  uint uVar1;
  uint uVar2;
  char *pcVar3;
  int *piVar4;
  byte bVar5;
  undefined3 extraout_var;
  undefined *puVar6;
  int *piVar7;
  
  piVar4 = param_2;
  uVar1 = param_2[3];
  uVar2 = param_2[4];
  if (((uVar1 & 0x82) == 0) || ((uVar1 & 0x40) != 0)) {
LAB_0040db01:
    param_2[3] = uVar1 | 0x20;
  }
  else {
    if ((uVar1 & 1) != 0) {
      param_2[1] = 0;
      if ((uVar1 & 0x10) == 0) goto LAB_0040db01;
      *param_2 = param_2[2];
      param_2[3] = uVar1 & 0xfffffffe;
    }
    uVar1 = param_2[3];
    param_2[1] = 0;
    param_2 = (int *)0x0;
    piVar4[3] = uVar1 & 0xffffffef | 2;
    if (((uVar1 & 0x10c) == 0) &&
       (((piVar4 != (int *)&DAT_00417560 && (piVar4 != (int *)&DAT_00417580)) ||
        (bVar5 = FUN_00410ec6(uVar2), CONCAT31(extraout_var,bVar5) == 0)))) {
      FUN_00410e82(piVar4);
    }
    if ((*(ushort *)(piVar4 + 3) & 0x108) == 0) {
      piVar7 = (int *)0x1;
      param_2 = (int *)FUN_00410cd5(uVar2,(char *)&param_1,1);
    }
    else {
      pcVar3 = (char *)piVar4[2];
      piVar7 = (int *)(*piVar4 - (int)pcVar3);
      *piVar4 = (int)(pcVar3 + 1);
      piVar4[1] = piVar4[6] + -1;
      if ((int)piVar7 < 1) {
        if (uVar2 == 0xffffffff) {
          puVar6 = &DAT_00417208;
        }
        else {
          puVar6 = (undefined *)((&DAT_00419600)[(int)uVar2 >> 5] + (uVar2 & 0x1f) * 8);
        }
        if ((puVar6[4] & 0x20) != 0) {
          FUN_004100f5(uVar2,0,2);
        }
      }
      else {
        param_2 = (int *)FUN_00410cd5(uVar2,pcVar3,(uint)piVar7);
      }
      *(undefined1 *)piVar4[2] = (undefined1)param_1;
    }
    if (param_2 == piVar7) {
      return param_1 & 0xff;
    }
    piVar4[3] = piVar4[3] | 0x20;
  }
  return 0xffffffff;
}


// ==== FUN_0040db0d @ 0040db0d ====

int __cdecl FUN_0040db0d(int *param_1,byte *param_2,undefined4 *param_3)

{
  byte *pbVar1;
  uint uVar2;
  WCHAR *pWVar3;
  WCHAR *pWVar4;
  undefined4 uVar5;
  short *psVar6;
  int *piVar7;
  int iVar8;
  byte bVar9;
  int iVar10;
  uint uVar11;
  undefined1 *puVar12;
  ulonglong uVar13;
  undefined8 uVar14;
  ulonglong uVar15;
  undefined1 local_24c [511];
  undefined1 local_4d;
  undefined4 local_4c;
  undefined4 local_48;
  uint local_44;
  uint local_40;
  CHAR local_3c [4];
  undefined4 local_38;
  int local_34;
  int local_30;
  int local_2c;
  int local_28;
  int local_24;
  int local_20;
  char local_1a;
  char local_19;
  int local_18;
  int local_14;
  undefined1 *local_10;
  WCHAR *local_c;
  uint local_8;
  
  local_34 = 0;
  bVar9 = *param_2;
  local_10 = (undefined1 *)0x0;
  local_18 = 0;
  pbVar1 = param_2;
  do {
    if ((bVar9 == 0) || (param_2 = pbVar1 + 1, local_18 < 0)) {
      return local_18;
    }
    if (((char)bVar9 < ' ') || ('x' < (char)bVar9)) {
      uVar2 = 0;
    }
    else {
      uVar2 = *(byte *)((int)&PTR_LAB_004147c8 + (int)(char)bVar9) & 0xf;
    }
    local_34 = (int)(char)(&DAT_004147e8)[uVar2 * 8 + local_34] >> 4;
    switch(local_34) {
    case 0:
switchD_0040db7b_caseD_0:
      local_28 = 0;
      if ((PTR_DAT_004177c0[(uint)bVar9 * 2 + 1] & 0x80) != 0) {
        FUN_0040e24e((int)(char)bVar9,param_1,&local_18);
        bVar9 = *param_2;
        param_2 = pbVar1 + 2;
      }
      FUN_0040e24e((int)(char)bVar9,param_1,&local_18);
      break;
    case 1:
      local_14 = -1;
      local_38 = 0;
      local_2c = 0;
      local_24 = 0;
      local_20 = 0;
      local_8 = 0;
      local_28 = 0;
      break;
    case 2:
      if (bVar9 == 0x20) {
        local_8 = local_8 | 2;
      }
      else if (bVar9 == 0x23) {
        local_8 = local_8 | 0x80;
      }
      else if (bVar9 == 0x2b) {
        local_8 = local_8 | 1;
      }
      else if (bVar9 == 0x2d) {
        local_8 = local_8 | 4;
      }
      else if (bVar9 == 0x30) {
        local_8 = local_8 | 8;
      }
      break;
    case 3:
      if (bVar9 == 0x2a) {
        local_24 = FUN_0040e2ec((int *)&param_3);
        if (local_24 < 0) {
          local_8 = local_8 | 4;
          local_24 = -local_24;
        }
      }
      else {
        local_24 = (char)bVar9 + -0x30 + local_24 * 10;
      }
      break;
    case 4:
      local_14 = 0;
      break;
    case 5:
      if (bVar9 == 0x2a) {
        local_14 = FUN_0040e2ec((int *)&param_3);
        if (local_14 < 0) {
          local_14 = -1;
        }
      }
      else {
        local_14 = (char)bVar9 + -0x30 + local_14 * 10;
      }
      break;
    case 6:
      if (bVar9 == 0x49) {
        if ((*param_2 != 0x36) || (pbVar1[2] != 0x34)) {
          local_34 = 0;
          goto switchD_0040db7b_caseD_0;
        }
        param_2 = pbVar1 + 3;
        local_8 = local_8 | 0x8000;
      }
      else if (bVar9 == 0x68) {
        local_8 = local_8 | 0x20;
      }
      else if (bVar9 == 0x6c) {
        local_8 = local_8 | 0x10;
      }
      else if (bVar9 == 0x77) {
        local_8 = local_8 | 0x800;
      }
      break;
    case 7:
      pWVar4 = local_c;
      if ((char)bVar9 < 'h') {
        if ((char)bVar9 < 'e') {
          if ((char)bVar9 < 'Y') {
            if (bVar9 == 0x58) {
LAB_0040df8c:
              local_30 = 7;
LAB_0040df93:
              local_10 = (undefined1 *)0x10;
              if ((local_8 & 0x80) != 0) {
                local_1a = '0';
                local_19 = (char)local_30 + 'Q';
                local_20 = 2;
              }
              goto LAB_0040dffd;
            }
            if (bVar9 != 0x43) {
              if ((bVar9 != 0x45) && (bVar9 != 0x47)) {
                if (bVar9 == 0x53) {
                  if ((local_8 & 0x830) == 0) {
                    local_8 = local_8 | 0x800;
                  }
                  goto LAB_0040dd3a;
                }
                goto LAB_0040e117;
              }
              local_38 = 1;
              bVar9 = bVar9 + 0x20;
              goto LAB_0040dd9b;
            }
            if ((local_8 & 0x830) == 0) {
              local_8 = local_8 | 0x800;
            }
LAB_0040ddc8:
            if ((local_8 & 0x810) == 0) {
              uVar5 = FUN_0040e2ec((int *)&param_3);
              local_24c[0] = (char)uVar5;
              local_10 = (undefined1 *)0x1;
            }
            else {
              uVar5 = FUN_0040e309((int *)&param_3);
              local_10 = (undefined1 *)FUN_00410fa5(local_24c,(WCHAR)uVar5);
              if ((int)local_10 < 0) {
                local_2c = 1;
              }
            }
            pWVar4 = (WCHAR *)local_24c;
          }
          else if (bVar9 == 0x5a) {
            psVar6 = (short *)FUN_0040e2ec((int *)&param_3);
            if ((psVar6 == (short *)0x0) ||
               (pWVar4 = *(WCHAR **)(psVar6 + 2), pWVar4 == (WCHAR *)0x0)) {
              local_c = (WCHAR *)PTR_DAT_004172c8;
              pWVar4 = (WCHAR *)PTR_DAT_004172c8;
              goto LAB_0040df0d;
            }
            if ((local_8 & 0x800) == 0) {
              local_28 = 0;
              local_10 = (undefined1 *)(int)*psVar6;
            }
            else {
              local_28 = 1;
              local_10 = (undefined1 *)((uint)(int)*psVar6 >> 1);
            }
          }
          else {
            if (bVar9 == 99) goto LAB_0040ddc8;
            if (bVar9 == 100) goto LAB_0040dff2;
          }
        }
        else {
LAB_0040dd9b:
          local_8 = local_8 | 0x40;
          pWVar4 = (WCHAR *)local_24c;
          if (local_14 < 0) {
            local_14 = 6;
          }
          else if ((local_14 == 0) && (bVar9 == 0x67)) {
            local_14 = 1;
          }
          local_4c = *param_3;
          local_48 = param_3[1];
          param_3 = param_3 + 2;
          local_c = pWVar4;
          (*(code *)PTR_FUN_004172e0)(&local_4c,local_24c,(int)(char)bVar9,local_14,local_38);
          uVar2 = local_8 & 0x80;
          if ((uVar2 != 0) && (local_14 == 0)) {
            (*(code *)PTR_FUN_004172ec)(local_24c);
          }
          if ((bVar9 == 0x67) && (uVar2 == 0)) {
            (*(code *)PTR_FUN_004172e4)(local_24c);
          }
          if (local_24c[0] == '-') {
            local_8 = local_8 | 0x100;
            pWVar4 = (WCHAR *)(local_24c + 1);
            local_c = pWVar4;
          }
LAB_0040df0d:
          local_10 = (undefined1 *)_strlen((char *)pWVar4);
          pWVar4 = local_c;
        }
      }
      else {
        if (bVar9 == 0x69) {
LAB_0040dff2:
          local_8 = local_8 | 0x40;
        }
        else {
          if (bVar9 == 0x6e) {
            piVar7 = (int *)FUN_0040e2ec((int *)&param_3);
            if ((local_8 & 0x20) == 0) {
              *piVar7 = local_18;
            }
            else {
              *(undefined2 *)piVar7 = (undefined2)local_18;
            }
            local_2c = 1;
            break;
          }
          if (bVar9 == 0x6f) {
            local_10 = (undefined1 *)0x8;
            if ((local_8 & 0x80) != 0) {
              local_8 = local_8 | 0x200;
            }
            goto LAB_0040dffd;
          }
          if (bVar9 == 0x70) {
            local_14 = 8;
            goto LAB_0040df8c;
          }
          if (bVar9 == 0x73) {
LAB_0040dd3a:
            iVar10 = local_14;
            if (local_14 == -1) {
              iVar10 = 0x7fffffff;
            }
            pWVar3 = (WCHAR *)FUN_0040e2ec((int *)&param_3);
            if ((local_8 & 0x810) == 0) {
              pWVar4 = pWVar3;
              if (pWVar3 == (WCHAR *)0x0) {
                pWVar3 = (WCHAR *)PTR_DAT_004172c8;
                pWVar4 = (WCHAR *)PTR_DAT_004172c8;
              }
              for (; (iVar10 != 0 && ((char)*pWVar3 != '\0')); pWVar3 = (WCHAR *)((int)pWVar3 + 1))
              {
                iVar10 = iVar10 + -1;
              }
              local_10 = (undefined1 *)((int)pWVar3 - (int)pWVar4);
            }
            else {
              if (pWVar3 == (WCHAR *)0x0) {
                pWVar3 = (WCHAR *)PTR_DAT_004172cc;
              }
              local_28 = 1;
              for (pWVar4 = pWVar3; (iVar10 != 0 && (*pWVar4 != L'\0')); pWVar4 = pWVar4 + 1) {
                iVar10 = iVar10 + -1;
              }
              local_10 = (undefined1 *)((int)pWVar4 - (int)pWVar3 >> 1);
              pWVar4 = pWVar3;
            }
            goto LAB_0040e117;
          }
          if (bVar9 != 0x75) {
            if (bVar9 != 0x78) goto LAB_0040e117;
            local_30 = 0x27;
            goto LAB_0040df93;
          }
        }
        local_10 = (undefined1 *)0xa;
LAB_0040dffd:
        if ((local_8 & 0x8000) == 0) {
          if ((local_8 & 0x20) == 0) {
            if ((local_8 & 0x40) == 0) {
              uVar2 = FUN_0040e2ec((int *)&param_3);
              uVar13 = (ulonglong)uVar2;
              goto LAB_0040e050;
            }
            uVar2 = FUN_0040e2ec((int *)&param_3);
          }
          else if ((local_8 & 0x40) == 0) {
            uVar2 = FUN_0040e2ec((int *)&param_3);
            uVar2 = uVar2 & 0xffff;
          }
          else {
            uVar5 = FUN_0040e2ec((int *)&param_3);
            uVar2 = (uint)(short)uVar5;
          }
          uVar13 = (ulonglong)(int)uVar2;
        }
        else {
          uVar13 = FUN_0040e2f9((int *)&param_3);
        }
LAB_0040e050:
        iVar10 = (int)(uVar13 >> 0x20);
        if ((((local_8 & 0x40) != 0) && (iVar10 == 0 || (longlong)uVar13 < 0)) &&
           ((longlong)uVar13 < 0)) {
          local_8 = local_8 | 0x100;
          uVar13 = CONCAT44(-(iVar10 + (uint)((int)uVar13 != 0)),-(int)uVar13);
        }
        uVar2 = (uint)(uVar13 >> 0x20);
        uVar15 = uVar13 & 0xffffffff;
        if ((local_8 & 0x8000) == 0) {
          uVar2 = 0;
        }
        if (local_14 < 0) {
          local_14 = 1;
        }
        else {
          local_8 = local_8 & 0xfffffff7;
        }
        if ((int)uVar13 == 0 && uVar2 == 0) {
          local_20 = 0;
        }
        local_c = (WCHAR *)&local_4d;
        while( true ) {
          uVar11 = (uint)uVar15;
          iVar10 = local_14 + -1;
          if ((local_14 < 1) && (uVar11 == 0 && uVar2 == 0)) break;
          local_40 = (int)local_10 >> 0x1f;
          local_44 = (uint)local_10;
          local_14 = iVar10;
          uVar14 = __aullrem(uVar11,uVar2,(uint)local_10,local_40);
          iVar10 = (int)uVar14 + 0x30;
          uVar15 = __aulldiv(uVar11,uVar2,local_44,local_40);
          uVar2 = (uint)(uVar15 >> 0x20);
          if (0x39 < iVar10) {
            iVar10 = iVar10 + local_30;
          }
          pWVar4 = (WCHAR *)((int)local_c + -1);
          *(char *)local_c = (char)iVar10;
          local_c = pWVar4;
        }
        iVar8 = -(int)local_c;
        local_10 = &local_4d + iVar8;
        pWVar4 = (WCHAR *)((int)local_c + 1);
        local_14 = iVar10;
        if (((local_8 & 0x200) != 0) &&
           ((*(char *)pWVar4 != '0' || (local_10 == (undefined1 *)0x0)))) {
          *(char *)local_c = '0';
          local_10 = (undefined1 *)((int)&local_4c + iVar8);
          pWVar4 = local_c;
        }
      }
LAB_0040e117:
      local_c = pWVar4;
      uVar2 = local_8;
      if (local_2c == 0) {
        if ((local_8 & 0x40) != 0) {
          if ((local_8 & 0x100) == 0) {
            if ((local_8 & 1) == 0) {
              if ((local_8 & 2) == 0) goto LAB_0040e14f;
              local_1a = ' ';
            }
            else {
              local_1a = '+';
            }
          }
          else {
            local_1a = '-';
          }
          local_20 = 1;
        }
LAB_0040e14f:
        iVar10 = (local_24 - local_20) - (int)local_10;
        if ((local_8 & 0xc) == 0) {
          FUN_0040e283(0x20,iVar10,param_1,&local_18);
        }
        FUN_0040e2b4(&local_1a,local_20,param_1,&local_18);
        if (((uVar2 & 8) != 0) && ((uVar2 & 4) == 0)) {
          FUN_0040e283(0x30,iVar10,param_1,&local_18);
        }
        if ((local_28 == 0) || (puVar12 = local_10, pWVar4 = local_c, (int)local_10 < 1)) {
          FUN_0040e2b4((char *)local_c,(int)local_10,param_1,&local_18);
        }
        else {
          do {
            puVar12 = puVar12 + -1;
            iVar8 = FUN_00410fa5(local_3c,*pWVar4);
            if (iVar8 < 1) break;
            FUN_0040e2b4(local_3c,iVar8,param_1,&local_18);
            pWVar4 = pWVar4 + 1;
          } while (puVar12 != (undefined1 *)0x0);
        }
        if ((local_8 & 4) != 0) {
          FUN_0040e283(0x20,iVar10,param_1,&local_18);
        }
      }
    }
    bVar9 = *param_2;
    pbVar1 = param_2;
  } while( true );
}


// ==== FUN_0040e24e @ 0040e24e ====

void __cdecl FUN_0040e24e(uint param_1,int *param_2,int *param_3)

{
  int *piVar1;
  uint uVar2;
  
  piVar1 = param_2 + 1;
  *piVar1 = *piVar1 + -1;
  if (*piVar1 < 0) {
    uVar2 = FUN_0040d9f8(param_1,param_2);
  }
  else {
    *(undefined1 *)*param_2 = (undefined1)param_1;
    *param_2 = *param_2 + 1;
    uVar2 = param_1 & 0xff;
  }
  if (uVar2 == 0xffffffff) {
    *param_3 = -1;
    return;
  }
  *param_3 = *param_3 + 1;
  return;
}


// ==== FUN_0040e283 @ 0040e283 ====

void __cdecl FUN_0040e283(uint param_1,int param_2,int *param_3,int *param_4)

{
  do {
    if (param_2 < 1) {
      return;
    }
    param_2 = param_2 + -1;
    FUN_0040e24e(param_1,param_3,param_4);
  } while (*param_4 != -1);
  return;
}


// ==== FUN_0040e2b4 @ 0040e2b4 ====

void __cdecl FUN_0040e2b4(char *param_1,int param_2,int *param_3,int *param_4)

{
  char cVar1;
  
  do {
    if (param_2 < 1) {
      return;
    }
    param_2 = param_2 + -1;
    cVar1 = *param_1;
    param_1 = param_1 + 1;
    FUN_0040e24e((int)cVar1,param_3,param_4);
  } while (*param_4 != -1);
  return;
}


// ==== FUN_0040e2ec @ 0040e2ec ====

undefined4 __cdecl FUN_0040e2ec(int *param_1)

{
  *param_1 = *param_1 + 4;
  return *(undefined4 *)(*param_1 + -4);
}


// ==== FUN_0040e2f9 @ 0040e2f9 ====

undefined8 __cdecl FUN_0040e2f9(int *param_1)

{
  *param_1 = *param_1 + 8;
  return *(undefined8 *)(*param_1 + -8);
}


// ==== FUN_0040e309 @ 0040e309 ====

undefined4 __cdecl FUN_0040e309(int *param_1)

{
  *param_1 = *param_1 + 4;
  return CONCAT22((short)((uint)*param_1 >> 0x10),*(undefined2 *)(*param_1 + -4));
}


// ==== FUN_0040e317 @ 0040e317 ====

undefined4 FUN_0040e317(void)

{
  DAT_004195dc = HeapAlloc(DAT_004195e0,0,0x140);
  if (DAT_004195dc == (LPVOID)0x0) {
    return 0;
  }
  DAT_004195d4 = 0;
  DAT_004195d8 = 0;
  DAT_004195d0 = DAT_004195dc;
  DAT_004195c8 = 0x10;
  return 1;
}


// ==== FUN_0040e355 @ 0040e355 ====

uint __cdecl FUN_0040e355(int param_1)

{
  uint uVar1;
  
  uVar1 = DAT_004195dc;
  while( true ) {
    if (DAT_004195dc + DAT_004195d8 * 0x14 <= uVar1) {
      return 0;
    }
    if ((uint)(param_1 - *(int *)(uVar1 + 0xc)) < 0x100000) break;
    uVar1 = uVar1 + 0x14;
  }
  return uVar1;
}


// ==== FUN_0040e380 @ 0040e380 ====

void __cdecl FUN_0040e380(uint *param_1,uint param_2)

{
  char *pcVar1;
  uint *puVar2;
  int *piVar3;
  char cVar4;
  uint uVar5;
  int iVar6;
  uint uVar7;
  byte bVar8;
  int *piVar9;
  uint uVar10;
  uint uVar11;
  uint uVar12;
  int local_10;
  
  uVar5 = param_1[4];
  iVar6 = *(int *)(param_2 - 4);
  piVar9 = (int *)(param_2 - 4);
  uVar10 = param_2 - param_1[3] >> 0xf;
  uVar7 = *(uint *)(param_2 - 8);
  local_10 = iVar6 + -1;
  piVar3 = (int *)(uVar10 * 0x204 + 0x144 + uVar5);
  uVar12 = *(uint *)(local_10 + (int)piVar9);
  if ((uVar12 & 1) == 0) {
    param_2 = ((int)uVar12 >> 4) - 1;
    if (0x3f < param_2) {
      param_2 = 0x3f;
    }
    if (*(int *)(iVar6 + 3 + (int)piVar9) == *(int *)(iVar6 + 7 + (int)piVar9)) {
      if (param_2 < 0x20) {
        pcVar1 = (char *)(param_2 + 4 + uVar5);
        uVar11 = ~(0x80000000U >> ((byte)param_2 & 0x1f));
        puVar2 = (uint *)(uVar5 + 0x44 + uVar10 * 4);
        *puVar2 = *puVar2 & uVar11;
        *pcVar1 = *pcVar1 + -1;
        if (*pcVar1 == '\0') {
          *param_1 = *param_1 & uVar11;
        }
      }
      else {
        pcVar1 = (char *)(param_2 + 4 + uVar5);
        uVar11 = ~(0x80000000U >> ((byte)param_2 - 0x20 & 0x1f));
        puVar2 = (uint *)(uVar5 + 0xc4 + uVar10 * 4);
        *puVar2 = *puVar2 & uVar11;
        *pcVar1 = *pcVar1 + -1;
        if (*pcVar1 == '\0') {
          param_1[1] = param_1[1] & uVar11;
        }
      }
    }
    *(undefined4 *)(*(int *)(iVar6 + 7 + (int)piVar9) + 4) =
         *(undefined4 *)(iVar6 + 3 + (int)piVar9);
    local_10 = local_10 + uVar12;
    *(undefined4 *)(*(int *)(iVar6 + 3 + (int)piVar9) + 8) =
         *(undefined4 *)(iVar6 + 7 + (int)piVar9);
  }
  uVar12 = (local_10 >> 4) - 1;
  if (0x3f < uVar12) {
    uVar12 = 0x3f;
  }
  if ((uVar7 & 1) == 0) {
    piVar9 = (int *)((int)piVar9 - uVar7);
    param_2 = ((int)uVar7 >> 4) - 1;
    if (0x3f < param_2) {
      param_2 = 0x3f;
    }
    local_10 = local_10 + uVar7;
    uVar12 = (local_10 >> 4) - 1;
    if (0x3f < uVar12) {
      uVar12 = 0x3f;
    }
    if (param_2 != uVar12) {
      if (piVar9[1] == piVar9[2]) {
        if (param_2 < 0x20) {
          pcVar1 = (char *)(param_2 + 4 + uVar5);
          uVar11 = ~(0x80000000U >> ((byte)param_2 & 0x1f));
          puVar2 = (uint *)(uVar5 + 0x44 + uVar10 * 4);
          *puVar2 = *puVar2 & uVar11;
          *pcVar1 = *pcVar1 + -1;
          if (*pcVar1 == '\0') {
            *param_1 = *param_1 & uVar11;
          }
        }
        else {
          pcVar1 = (char *)(param_2 + 4 + uVar5);
          uVar11 = ~(0x80000000U >> ((byte)param_2 - 0x20 & 0x1f));
          puVar2 = (uint *)(uVar5 + 0xc4 + uVar10 * 4);
          *puVar2 = *puVar2 & uVar11;
          *pcVar1 = *pcVar1 + -1;
          if (*pcVar1 == '\0') {
            param_1[1] = param_1[1] & uVar11;
          }
        }
      }
      *(int *)(piVar9[2] + 4) = piVar9[1];
      *(int *)(piVar9[1] + 8) = piVar9[2];
    }
  }
  if (((uVar7 & 1) != 0) || (param_2 != uVar12)) {
    piVar9[1] = piVar3[uVar12 * 2 + 1];
    piVar9[2] = (int)(piVar3 + uVar12 * 2);
    (piVar3 + uVar12 * 2)[1] = (int)piVar9;
    *(int **)(piVar9[1] + 8) = piVar9;
    if (piVar9[1] == piVar9[2]) {
      cVar4 = *(char *)(uVar12 + 4 + uVar5);
      *(char *)(uVar12 + 4 + uVar5) = cVar4 + '\x01';
      bVar8 = (byte)uVar12;
      if (uVar12 < 0x20) {
        if (cVar4 == '\0') {
          *param_1 = *param_1 | 0x80000000U >> (bVar8 & 0x1f);
        }
        puVar2 = (uint *)(uVar5 + 0x44 + uVar10 * 4);
        *puVar2 = *puVar2 | 0x80000000U >> (bVar8 & 0x1f);
      }
      else {
        if (cVar4 == '\0') {
          param_1[1] = param_1[1] | 0x80000000U >> (bVar8 - 0x20 & 0x1f);
        }
        puVar2 = (uint *)(uVar5 + 0xc4 + uVar10 * 4);
        *puVar2 = *puVar2 | 0x80000000U >> (bVar8 - 0x20 & 0x1f);
      }
    }
  }
  *piVar9 = local_10;
  *(int *)(local_10 + -4 + (int)piVar9) = local_10;
  *piVar3 = *piVar3 + -1;
  uVar5 = DAT_004195cc;
  puVar2 = DAT_004195d4;
  if ((*piVar3 == 0) && (uVar5 = uVar10, puVar2 = param_1, DAT_004195d4 != (uint *)0x0)) {
    VirtualFree((LPVOID)(DAT_004195cc * 0x8000 + DAT_004195d4[3]),0x8000,0x4000);
    DAT_004195d4[2] = DAT_004195d4[2] | 0x80000000U >> ((byte)DAT_004195cc & 0x1f);
    *(undefined4 *)(DAT_004195d4[4] + 0xc4 + DAT_004195cc * 4) = 0;
    *(char *)(DAT_004195d4[4] + 0x43) = *(char *)(DAT_004195d4[4] + 0x43) + -1;
    if (*(char *)(DAT_004195d4[4] + 0x43) == '\0') {
      DAT_004195d4[1] = DAT_004195d4[1] & 0xfffffffe;
    }
    puVar2 = param_1;
    if (DAT_004195d4[2] == 0xffffffff) {
      VirtualFree((LPVOID)DAT_004195d4[3],0,0x8000);
      HeapFree(DAT_004195e0,0,(LPVOID)DAT_004195d4[4]);
      FUN_0040bf70(DAT_004195d4,DAT_004195d4 + 5,
                   (DAT_004195d8 * 0x14 - (int)DAT_004195d4) + -0x14 + DAT_004195dc);
      DAT_004195d8 = DAT_004195d8 + -1;
      if (DAT_004195d4 < param_1) {
        param_1 = param_1 + -5;
      }
      DAT_004195d0 = DAT_004195dc;
      puVar2 = param_1;
    }
  }
  DAT_004195d4 = puVar2;
  DAT_004195cc = uVar5;
  return;
}


// ==== FUN_0040e6ab @ 0040e6ab ====

int * __cdecl FUN_0040e6ab(uint *param_1)

{
  char *pcVar1;
  int *piVar2;
  char cVar3;
  int *piVar4;
  byte bVar5;
  uint uVar6;
  int iVar7;
  uint *puVar8;
  int iVar9;
  int *piVar10;
  uint *puVar11;
  uint *puVar12;
  uint uVar13;
  int iVar14;
  uint local_10;
  uint local_c;
  int local_8;
  
  puVar8 = DAT_004195dc + DAT_004195d8 * 5;
  uVar6 = (int)param_1 + 0x17U & 0xfffffff0;
  iVar7 = ((int)((int)param_1 + 0x17U) >> 4) + -1;
  bVar5 = (byte)iVar7;
  param_1 = DAT_004195d0;
  if (iVar7 < 0x20) {
    local_10 = 0xffffffff >> (bVar5 & 0x1f);
    local_c = 0xffffffff;
  }
  else {
    local_c = 0xffffffff >> (bVar5 - 0x20 & 0x1f);
    local_10 = 0;
  }
  for (; (param_1 < puVar8 && ((param_1[1] & local_c) == 0 && (*param_1 & local_10) == 0));
      param_1 = param_1 + 5) {
  }
  puVar11 = DAT_004195dc;
  if (param_1 == puVar8) {
    for (; (puVar11 < DAT_004195d0 && ((puVar11[1] & local_c) == 0 && (*puVar11 & local_10) == 0));
        puVar11 = puVar11 + 5) {
    }
    param_1 = puVar11;
    if (puVar11 == DAT_004195d0) {
      for (; (puVar11 < puVar8 && (puVar11[2] == 0)); puVar11 = puVar11 + 5) {
      }
      puVar12 = DAT_004195dc;
      param_1 = puVar11;
      if (puVar11 == puVar8) {
        for (; (puVar12 < DAT_004195d0 && (puVar12[2] == 0)); puVar12 = puVar12 + 5) {
        }
        param_1 = puVar12;
        if ((puVar12 == DAT_004195d0) && (param_1 = FUN_0040e9b4(), param_1 == (uint *)0x0)) {
          return (int *)0x0;
        }
      }
      iVar7 = FUN_0040ea65((int)param_1);
      *(int *)param_1[4] = iVar7;
      if (*(int *)param_1[4] == -1) {
        return (int *)0x0;
      }
    }
  }
  piVar4 = (int *)param_1[4];
  local_8 = *piVar4;
  if ((local_8 == -1) ||
     ((piVar4[local_8 + 0x31] & local_c) == 0 && (piVar4[local_8 + 0x11] & local_10) == 0)) {
    local_8 = 0;
    puVar8 = (uint *)(piVar4 + 0x11);
    if ((piVar4[0x31] & local_c) == 0 && (piVar4[0x11] & local_10) == 0) {
      do {
        puVar11 = puVar8 + 0x21;
        local_8 = local_8 + 1;
        puVar8 = puVar8 + 1;
      } while ((*puVar11 & local_c) == 0 && (local_10 & *puVar8) == 0);
    }
  }
  iVar7 = 0;
  piVar2 = piVar4 + local_8 * 0x81 + 0x51;
  local_10 = piVar4[local_8 + 0x11] & local_10;
  if (local_10 == 0) {
    local_10 = piVar4[local_8 + 0x31] & local_c;
    iVar7 = 0x20;
  }
  for (; -1 < (int)local_10; local_10 = local_10 << 1) {
    iVar7 = iVar7 + 1;
  }
  piVar10 = (int *)piVar2[iVar7 * 2 + 1];
  iVar9 = *piVar10 - uVar6;
  iVar14 = (iVar9 >> 4) + -1;
  if (0x3f < iVar14) {
    iVar14 = 0x3f;
  }
  DAT_004195d0 = param_1;
  if (iVar14 != iVar7) {
    if (piVar10[1] == piVar10[2]) {
      if (iVar7 < 0x20) {
        pcVar1 = (char *)((int)piVar4 + iVar7 + 4);
        uVar13 = ~(0x80000000U >> ((byte)iVar7 & 0x1f));
        piVar4[local_8 + 0x11] = uVar13 & piVar4[local_8 + 0x11];
        *pcVar1 = *pcVar1 + -1;
        if (*pcVar1 == '\0') {
          *param_1 = *param_1 & uVar13;
        }
      }
      else {
        pcVar1 = (char *)((int)piVar4 + iVar7 + 4);
        uVar13 = ~(0x80000000U >> ((byte)iVar7 - 0x20 & 0x1f));
        piVar4[local_8 + 0x31] = piVar4[local_8 + 0x31] & uVar13;
        *pcVar1 = *pcVar1 + -1;
        if (*pcVar1 == '\0') {
          param_1[1] = param_1[1] & uVar13;
        }
      }
    }
    *(int *)(piVar10[2] + 4) = piVar10[1];
    *(int *)(piVar10[1] + 8) = piVar10[2];
    if (iVar9 == 0) goto LAB_0040e971;
    piVar10[1] = piVar2[iVar14 * 2 + 1];
    piVar10[2] = (int)(piVar2 + iVar14 * 2);
    (piVar2 + iVar14 * 2)[1] = (int)piVar10;
    *(int **)(piVar10[1] + 8) = piVar10;
    if (piVar10[1] == piVar10[2]) {
      cVar3 = *(char *)(iVar14 + 4 + (int)piVar4);
      bVar5 = (byte)iVar14;
      if (iVar14 < 0x20) {
        *(char *)(iVar14 + 4 + (int)piVar4) = cVar3 + '\x01';
        if (cVar3 == '\0') {
          *param_1 = *param_1 | 0x80000000U >> (bVar5 & 0x1f);
        }
        piVar4[local_8 + 0x11] = piVar4[local_8 + 0x11] | 0x80000000U >> (bVar5 & 0x1f);
      }
      else {
        *(char *)(iVar14 + 4 + (int)piVar4) = cVar3 + '\x01';
        if (cVar3 == '\0') {
          param_1[1] = param_1[1] | 0x80000000U >> (bVar5 - 0x20 & 0x1f);
        }
        piVar4[local_8 + 0x31] = piVar4[local_8 + 0x31] | 0x80000000U >> (bVar5 - 0x20 & 0x1f);
      }
    }
  }
  if (iVar9 != 0) {
    *piVar10 = iVar9;
    *(int *)(iVar9 + -4 + (int)piVar10) = iVar9;
  }
LAB_0040e971:
  piVar10 = (int *)((int)piVar10 + iVar9);
  *piVar10 = uVar6 + 1;
  *(uint *)((int)piVar10 + (uVar6 - 4)) = uVar6 + 1;
  iVar7 = *piVar2;
  *piVar2 = iVar7 + 1;
  if (((iVar7 == 0) && (param_1 == DAT_004195d4)) && (local_8 == DAT_004195cc)) {
    DAT_004195d4 = (uint *)0x0;
  }
  *piVar4 = local_8;
  return piVar10 + 1;
}


// ==== FUN_0040e9b4 @ 0040e9b4 ====

undefined4 * FUN_0040e9b4(void)

{
  undefined4 *puVar1;
  LPVOID pvVar2;
  
  if (DAT_004195d8 == DAT_004195c8) {
    pvVar2 = HeapReAlloc(DAT_004195e0,0,DAT_004195dc,(DAT_004195c8 * 5 + 0x50) * 4);
    if (pvVar2 == (LPVOID)0x0) {
      return (undefined4 *)0x0;
    }
    DAT_004195c8 = DAT_004195c8 + 0x10;
    DAT_004195dc = pvVar2;
  }
  puVar1 = (undefined4 *)((int)DAT_004195dc + DAT_004195d8 * 0x14);
  pvVar2 = HeapAlloc(DAT_004195e0,8,0x41c4);
  puVar1[4] = pvVar2;
  if (pvVar2 != (LPVOID)0x0) {
    pvVar2 = VirtualAlloc((LPVOID)0x0,0x100000,0x2000,4);
    puVar1[3] = pvVar2;
    if (pvVar2 != (LPVOID)0x0) {
      puVar1[2] = 0xffffffff;
      *puVar1 = 0;
      puVar1[1] = 0;
      DAT_004195d8 = DAT_004195d8 + 1;
      *(undefined4 *)puVar1[4] = 0xffffffff;
      return puVar1;
    }
    HeapFree(DAT_004195e0,0,(LPVOID)puVar1[4]);
  }
  return (undefined4 *)0x0;
}


// ==== FUN_0040ea65 @ 0040ea65 ====

int __cdecl FUN_0040ea65(int param_1)

{
  int *piVar1;
  char cVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  LPVOID pvVar6;
  int *piVar7;
  int iVar8;
  int iVar9;
  int *lpAddress;
  
  iVar3 = *(int *)(param_1 + 0x10);
  iVar9 = 0;
  for (iVar4 = *(int *)(param_1 + 8); -1 < iVar4; iVar4 = iVar4 << 1) {
    iVar9 = iVar9 + 1;
  }
  iVar8 = 0x3f;
  iVar4 = iVar9 * 0x204 + 0x144 + iVar3;
  iVar5 = iVar4;
  do {
    *(int *)(iVar5 + 8) = iVar5;
    *(int *)(iVar5 + 4) = iVar5;
    iVar5 = iVar5 + 8;
    iVar8 = iVar8 + -1;
  } while (iVar8 != 0);
  lpAddress = (int *)(iVar9 * 0x8000 + *(int *)(param_1 + 0xc));
  pvVar6 = VirtualAlloc(lpAddress,0x8000,0x1000,4);
  if (pvVar6 == (LPVOID)0x0) {
    iVar9 = -1;
  }
  else {
    if (lpAddress <= lpAddress + 0x1c00) {
      piVar7 = lpAddress + 4;
      do {
        piVar7[-2] = -1;
        piVar7[0x3fb] = -1;
        piVar7[-1] = 0xff0;
        *piVar7 = (int)(piVar7 + 0x3ff);
        piVar7[1] = (int)(piVar7 + -0x401);
        piVar7[0x3fa] = 0xff0;
        piVar1 = piVar7 + 0x3fc;
        piVar7 = piVar7 + 0x400;
      } while (piVar1 <= lpAddress + 0x1c00);
    }
    *(int **)(iVar4 + 0x1fc) = lpAddress + 3;
    lpAddress[5] = iVar4 + 0x1f8;
    *(int **)(iVar4 + 0x200) = lpAddress + 0x1c03;
    lpAddress[0x1c04] = iVar4 + 0x1f8;
    *(undefined4 *)(iVar3 + 0x44 + iVar9 * 4) = 0;
    *(undefined4 *)(iVar3 + 0xc4 + iVar9 * 4) = 1;
    cVar2 = *(char *)(iVar3 + 0x43);
    *(char *)(iVar3 + 0x43) = cVar2 + '\x01';
    if (cVar2 == '\0') {
      *(uint *)(param_1 + 4) = *(uint *)(param_1 + 4) | 1;
    }
    *(uint *)(param_1 + 8) = *(uint *)(param_1 + 8) & ~(0x80000000U >> ((byte)iVar9 & 0x1f));
  }
  return iVar9;
}


// ==== FUN_0040eb60 @ 0040eb60 ====

undefined4 __cdecl FUN_0040eb60(uint *param_1,int param_2,int param_3)

{
  char *pcVar1;
  int *piVar2;
  int iVar3;
  char cVar4;
  uint uVar5;
  int iVar6;
  uint *puVar7;
  byte bVar8;
  int iVar9;
  uint uVar10;
  uint uVar11;
  uint uVar12;
  uint uVar13;
  uint local_c;
  
  uVar5 = param_1[4];
  uVar12 = param_3 + 0x17U & 0xfffffff0;
  uVar10 = param_2 - param_1[3] >> 0xf;
  iVar3 = uVar10 * 0x204 + 0x144 + uVar5;
  iVar6 = *(int *)(param_2 + -4);
  iVar9 = iVar6 + -1;
  uVar13 = *(uint *)(iVar6 + -5 + param_2);
  iVar6 = iVar6 + -5 + param_2;
  if (iVar9 < (int)uVar12) {
    if (((uVar13 & 1) != 0) || ((int)(uVar13 + iVar9) < (int)uVar12)) {
      return 0;
    }
    local_c = ((int)uVar13 >> 4) - 1;
    if (0x3f < local_c) {
      local_c = 0x3f;
    }
    if (*(int *)(iVar6 + 4) == *(int *)(iVar6 + 8)) {
      if (local_c < 0x20) {
        pcVar1 = (char *)(local_c + 4 + uVar5);
        uVar11 = ~(0x80000000U >> ((byte)local_c & 0x1f));
        puVar7 = (uint *)(uVar5 + 0x44 + uVar10 * 4);
        *puVar7 = *puVar7 & uVar11;
        *pcVar1 = *pcVar1 + -1;
        if (*pcVar1 == '\0') {
          *param_1 = *param_1 & uVar11;
        }
      }
      else {
        pcVar1 = (char *)(local_c + 4 + uVar5);
        uVar11 = ~(0x80000000U >> ((byte)local_c - 0x20 & 0x1f));
        puVar7 = (uint *)(uVar5 + 0xc4 + uVar10 * 4);
        *puVar7 = *puVar7 & uVar11;
        *pcVar1 = *pcVar1 + -1;
        if (*pcVar1 == '\0') {
          param_1[1] = param_1[1] & uVar11;
        }
      }
    }
    *(undefined4 *)(*(int *)(iVar6 + 8) + 4) = *(undefined4 *)(iVar6 + 4);
    *(undefined4 *)(*(int *)(iVar6 + 4) + 8) = *(undefined4 *)(iVar6 + 8);
    iVar6 = uVar13 + (iVar9 - uVar12);
    if (0 < iVar6) {
      uVar13 = (iVar6 >> 4) - 1;
      iVar9 = param_2 + -4 + uVar12;
      if (0x3f < uVar13) {
        uVar13 = 0x3f;
      }
      iVar3 = iVar3 + uVar13 * 8;
      *(undefined4 *)(iVar9 + 4) = *(undefined4 *)(iVar3 + 4);
      *(int *)(iVar9 + 8) = iVar3;
      *(int *)(iVar3 + 4) = iVar9;
      *(int *)(*(int *)(iVar9 + 4) + 8) = iVar9;
      if (*(int *)(iVar9 + 4) == *(int *)(iVar9 + 8)) {
        cVar4 = *(char *)(uVar13 + 4 + uVar5);
        *(char *)(uVar13 + 4 + uVar5) = cVar4 + '\x01';
        bVar8 = (byte)uVar13;
        if (uVar13 < 0x20) {
          if (cVar4 == '\0') {
            *param_1 = *param_1 | 0x80000000U >> (bVar8 & 0x1f);
          }
          puVar7 = (uint *)(uVar5 + 0x44 + uVar10 * 4);
        }
        else {
          if (cVar4 == '\0') {
            param_1[1] = param_1[1] | 0x80000000U >> (bVar8 - 0x20 & 0x1f);
          }
          puVar7 = (uint *)(uVar5 + 0xc4 + uVar10 * 4);
          bVar8 = bVar8 - 0x20;
        }
        *puVar7 = *puVar7 | 0x80000000U >> (bVar8 & 0x1f);
      }
      piVar2 = (int *)(param_2 + -4 + uVar12);
      *piVar2 = iVar6;
      *(int *)(iVar6 + -4 + (int)piVar2) = iVar6;
    }
    *(uint *)(param_2 + -4) = uVar12 + 1;
    *(uint *)(param_2 + -8 + uVar12) = uVar12 + 1;
  }
  else if ((int)uVar12 < iVar9) {
    param_3 = iVar9 - uVar12;
    *(uint *)(param_2 + -4) = uVar12 + 1;
    piVar2 = (int *)(param_2 + -4 + uVar12);
    uVar11 = (param_3 >> 4) - 1;
    piVar2[-1] = uVar12 + 1;
    if (0x3f < uVar11) {
      uVar11 = 0x3f;
    }
    if ((uVar13 & 1) == 0) {
      uVar12 = ((int)uVar13 >> 4) - 1;
      if (0x3f < uVar12) {
        uVar12 = 0x3f;
      }
      if (*(int *)(iVar6 + 4) == *(int *)(iVar6 + 8)) {
        if (uVar12 < 0x20) {
          pcVar1 = (char *)(uVar12 + 4 + uVar5);
          uVar12 = ~(0x80000000U >> ((byte)uVar12 & 0x1f));
          puVar7 = (uint *)(uVar5 + 0x44 + uVar10 * 4);
          *puVar7 = *puVar7 & uVar12;
          *pcVar1 = *pcVar1 + -1;
          if (*pcVar1 == '\0') {
            *param_1 = *param_1 & uVar12;
          }
        }
        else {
          pcVar1 = (char *)(uVar12 + 4 + uVar5);
          uVar12 = ~(0x80000000U >> ((byte)uVar12 - 0x20 & 0x1f));
          puVar7 = (uint *)(uVar5 + 0xc4 + uVar10 * 4);
          *puVar7 = *puVar7 & uVar12;
          *pcVar1 = *pcVar1 + -1;
          if (*pcVar1 == '\0') {
            param_1[1] = param_1[1] & uVar12;
          }
        }
      }
      *(undefined4 *)(*(int *)(iVar6 + 8) + 4) = *(undefined4 *)(iVar6 + 4);
      *(undefined4 *)(*(int *)(iVar6 + 4) + 8) = *(undefined4 *)(iVar6 + 8);
      param_3 = param_3 + uVar13;
      uVar11 = (param_3 >> 4) - 1;
      if (0x3f < uVar11) {
        uVar11 = 0x3f;
      }
    }
    iVar6 = iVar3 + uVar11 * 8;
    piVar2[1] = *(int *)(iVar3 + 4 + uVar11 * 8);
    piVar2[2] = iVar6;
    *(int **)(iVar6 + 4) = piVar2;
    *(int **)(piVar2[1] + 8) = piVar2;
    if (piVar2[1] == piVar2[2]) {
      cVar4 = *(char *)(uVar11 + 4 + uVar5);
      *(char *)(uVar11 + 4 + uVar5) = cVar4 + '\x01';
      bVar8 = (byte)uVar11;
      if (uVar11 < 0x20) {
        if (cVar4 == '\0') {
          *param_1 = *param_1 | 0x80000000U >> (bVar8 & 0x1f);
        }
        puVar7 = (uint *)(uVar5 + 0x44 + uVar10 * 4);
      }
      else {
        if (cVar4 == '\0') {
          param_1[1] = param_1[1] | 0x80000000U >> (bVar8 - 0x20 & 0x1f);
        }
        puVar7 = (uint *)(uVar5 + 0xc4 + uVar10 * 4);
        bVar8 = bVar8 - 0x20;
      }
      *puVar7 = *puVar7 | 0x80000000U >> (bVar8 & 0x1f);
    }
    *piVar2 = param_3;
    *(int *)(param_3 + -4 + (int)piVar2) = param_3;
  }
  return 1;
}


// ==== FUN_0040ee56 @ 0040ee56 ====

undefined4 __cdecl FUN_0040ee56(undefined4 param_1)

{
  int iVar1;
  
  if (DAT_004182f4 != (code *)0x0) {
    iVar1 = (*DAT_004182f4)(param_1);
    if (iVar1 != 0) {
      return 1;
    }
  }
  return 0;
}


// ==== FUN_0040ee80 @ 0040ee80 ====

undefined4 * __cdecl FUN_0040ee80(undefined4 *param_1,undefined4 *param_2,uint param_3)

{
  uint uVar1;
  uint uVar2;
  undefined4 *puVar3;
  undefined4 *puVar4;
  
  if ((param_2 < param_1) && (param_1 < (undefined4 *)(param_3 + (int)param_2))) {
    puVar3 = (undefined4 *)((param_3 - 4) + (int)param_2);
    puVar4 = (undefined4 *)((param_3 - 4) + (int)param_1);
    if (((uint)puVar4 & 3) == 0) {
      uVar1 = param_3 >> 2;
      uVar2 = param_3 & 3;
      if (7 < uVar1) {
        for (; uVar1 != 0; uVar1 = uVar1 - 1) {
          *puVar4 = *puVar3;
          puVar3 = puVar3 + -1;
          puVar4 = puVar4 + -1;
        }
        switch(uVar2) {
        case 0:
          return param_1;
        case 2:
          goto switchD_0040f037_caseD_2;
        case 3:
          goto switchD_0040f037_caseD_3;
        }
        goto switchD_0040f037_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_0040f037_caseD_0;
      case 1:
        goto switchD_0040f037_caseD_1;
      case 2:
        goto switchD_0040f037_caseD_2;
      case 3:
        goto switchD_0040f037_caseD_3;
      default:
        uVar1 = param_3 - ((uint)puVar4 & 3);
        switch((uint)puVar4 & 3) {
        case 1:
          uVar2 = uVar1 & 3;
          *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
          puVar3 = (undefined4 *)((int)puVar3 + -1);
          uVar1 = uVar1 >> 2;
          puVar4 = (undefined4 *)((int)puVar4 - 1);
          if (7 < uVar1) {
            for (; uVar1 != 0; uVar1 = uVar1 - 1) {
              *puVar4 = *puVar3;
              puVar3 = puVar3 + -1;
              puVar4 = puVar4 + -1;
            }
            switch(uVar2) {
            case 0:
              return param_1;
            case 2:
              goto switchD_0040f037_caseD_2;
            case 3:
              goto switchD_0040f037_caseD_3;
            }
            goto switchD_0040f037_caseD_1;
          }
          break;
        case 2:
          uVar2 = uVar1 & 3;
          *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
          uVar1 = uVar1 >> 2;
          *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
          puVar3 = (undefined4 *)((int)puVar3 + -2);
          puVar4 = (undefined4 *)((int)puVar4 - 2);
          if (7 < uVar1) {
            for (; uVar1 != 0; uVar1 = uVar1 - 1) {
              *puVar4 = *puVar3;
              puVar3 = puVar3 + -1;
              puVar4 = puVar4 + -1;
            }
            switch(uVar2) {
            case 0:
              return param_1;
            case 2:
              goto switchD_0040f037_caseD_2;
            case 3:
              goto switchD_0040f037_caseD_3;
            }
            goto switchD_0040f037_caseD_1;
          }
          break;
        case 3:
          uVar2 = uVar1 & 3;
          *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
          *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
          uVar1 = uVar1 >> 2;
          *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
          puVar3 = (undefined4 *)((int)puVar3 + -3);
          puVar4 = (undefined4 *)((int)puVar4 - 3);
          if (7 < uVar1) {
            for (; uVar1 != 0; uVar1 = uVar1 - 1) {
              *puVar4 = *puVar3;
              puVar3 = puVar3 + -1;
              puVar4 = puVar4 + -1;
            }
            switch(uVar2) {
            case 0:
              return param_1;
            case 2:
              goto switchD_0040f037_caseD_2;
            case 3:
              goto switchD_0040f037_caseD_3;
            }
            goto switchD_0040f037_caseD_1;
          }
        }
      }
    }
    switch(uVar1) {
    case 7:
      puVar4[7 - uVar1] = puVar3[7 - uVar1];
    case 6:
      puVar4[6 - uVar1] = puVar3[6 - uVar1];
    case 5:
      puVar4[5 - uVar1] = puVar3[5 - uVar1];
    case 4:
      puVar4[4 - uVar1] = puVar3[4 - uVar1];
    case 3:
      puVar4[3 - uVar1] = puVar3[3 - uVar1];
    case 2:
      puVar4[2 - uVar1] = puVar3[2 - uVar1];
    case 1:
      puVar4[1 - uVar1] = puVar3[1 - uVar1];
      puVar3 = puVar3 + -uVar1;
      puVar4 = puVar4 + -uVar1;
    }
    switch(uVar2) {
    case 1:
switchD_0040f037_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_0040f037_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_0040f037_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_0040f037_caseD_0:
    return param_1;
  }
  puVar3 = param_1;
  if (((uint)param_1 & 3) == 0) {
    uVar1 = param_3 >> 2;
    uVar2 = param_3 & 3;
    if (7 < uVar1) {
      for (; uVar1 != 0; uVar1 = uVar1 - 1) {
        *puVar3 = *param_2;
        param_2 = param_2 + 1;
        puVar3 = puVar3 + 1;
      }
      switch(uVar2) {
      case 0:
        return param_1;
      case 2:
        goto switchD_0040eeb5_caseD_2;
      case 3:
        goto switchD_0040eeb5_caseD_3;
      }
      goto switchD_0040eeb5_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_0040eeb5_caseD_0;
    case 1:
      goto switchD_0040eeb5_caseD_1;
    case 2:
      goto switchD_0040eeb5_caseD_2;
    case 3:
      goto switchD_0040eeb5_caseD_3;
    default:
      uVar1 = (param_3 - 4) + ((uint)param_1 & 3);
      switch((uint)param_1 & 3) {
      case 1:
        uVar2 = uVar1 & 3;
        *(undefined1 *)param_1 = *(undefined1 *)param_2;
        *(undefined1 *)((int)param_1 + 1) = *(undefined1 *)((int)param_2 + 1);
        uVar1 = uVar1 >> 2;
        *(undefined1 *)((int)param_1 + 2) = *(undefined1 *)((int)param_2 + 2);
        param_2 = (undefined4 *)((int)param_2 + 3);
        puVar3 = (undefined4 *)((int)param_1 + 3);
        if (7 < uVar1) {
          for (; uVar1 != 0; uVar1 = uVar1 - 1) {
            *puVar3 = *param_2;
            param_2 = param_2 + 1;
            puVar3 = puVar3 + 1;
          }
          switch(uVar2) {
          case 0:
            return param_1;
          case 2:
            goto switchD_0040eeb5_caseD_2;
          case 3:
            goto switchD_0040eeb5_caseD_3;
          }
          goto switchD_0040eeb5_caseD_1;
        }
        break;
      case 2:
        uVar2 = uVar1 & 3;
        *(undefined1 *)param_1 = *(undefined1 *)param_2;
        uVar1 = uVar1 >> 2;
        *(undefined1 *)((int)param_1 + 1) = *(undefined1 *)((int)param_2 + 1);
        param_2 = (undefined4 *)((int)param_2 + 2);
        puVar3 = (undefined4 *)((int)param_1 + 2);
        if (7 < uVar1) {
          for (; uVar1 != 0; uVar1 = uVar1 - 1) {
            *puVar3 = *param_2;
            param_2 = param_2 + 1;
            puVar3 = puVar3 + 1;
          }
          switch(uVar2) {
          case 0:
            return param_1;
          case 2:
            goto switchD_0040eeb5_caseD_2;
          case 3:
            goto switchD_0040eeb5_caseD_3;
          }
          goto switchD_0040eeb5_caseD_1;
        }
        break;
      case 3:
        uVar2 = uVar1 & 3;
        *(undefined1 *)param_1 = *(undefined1 *)param_2;
        param_2 = (undefined4 *)((int)param_2 + 1);
        uVar1 = uVar1 >> 2;
        puVar3 = (undefined4 *)((int)param_1 + 1);
        if (7 < uVar1) {
          for (; uVar1 != 0; uVar1 = uVar1 - 1) {
            *puVar3 = *param_2;
            param_2 = param_2 + 1;
            puVar3 = puVar3 + 1;
          }
          switch(uVar2) {
          case 0:
            return param_1;
          case 2:
            goto switchD_0040eeb5_caseD_2;
          case 3:
            goto switchD_0040eeb5_caseD_3;
          }
          goto switchD_0040eeb5_caseD_1;
        }
      }
    }
  }
  switch(uVar1) {
  case 7:
    puVar3[uVar1 - 7] = param_2[uVar1 - 7];
  case 6:
    puVar3[uVar1 - 6] = param_2[uVar1 - 6];
  case 5:
    puVar3[uVar1 - 5] = param_2[uVar1 - 5];
  case 4:
    puVar3[uVar1 - 4] = param_2[uVar1 - 4];
  case 3:
    puVar3[uVar1 - 3] = param_2[uVar1 - 3];
  case 2:
    puVar3[uVar1 - 2] = param_2[uVar1 - 2];
  case 1:
    puVar3[uVar1 - 1] = param_2[uVar1 - 1];
    param_2 = param_2 + uVar1;
    puVar3 = puVar3 + uVar1;
  }
  switch(uVar2) {
  case 1:
switchD_0040eeb5_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_0040eeb5_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_0040eeb5_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_0040eeb5_caseD_0:
  return param_1;
}


// ==== FUN_0040f1b5 @ 0040f1b5 ====

void __fastcall FUN_0040f1b5(void *param_1)

{
  FUN_0041112a(param_1,0x10000,0x30000);
  return;
}


// ==== FUN_0040f1c7 @ 0040f1c7 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_0040f1c7(void)

{
  if (_DAT_00414470 < _DAT_00414860 - (_DAT_00414860 / _DAT_00414868) * _DAT_00414868) {
    return 1;
  }
  return 0;
}


// ==== FUN_0040f205 @ 0040f205 ====

void FUN_0040f205(void)

{
  HMODULE hModule;
  FARPROC pFVar1;
  
  hModule = GetModuleHandleA("KERNEL32");
  if (hModule != (HMODULE)0x0) {
    pFVar1 = GetProcAddress(hModule,"IsProcessorFeaturePresent");
    if (pFVar1 != (FARPROC)0x0) {
      (*pFVar1)(0);
      return;
    }
  }
  FUN_0040f1c7();
  return;
}


// ==== FUN_0040f22e @ 0040f22e ====

void __thiscall FUN_0040f22e(void *this,char *param_1)

{
  char cVar1;
  char cVar2;
  undefined *this_00;
  uint uVar3;
  undefined *puVar4;
  
  this_00 = (undefined *)(int)*param_1;
  uVar3 = FUN_004112d0(this,(uint)this_00);
  if (uVar3 != 0x65) {
    do {
      param_1 = param_1 + 1;
      if (DAT_004179d0 < 2) {
        uVar3 = (byte)PTR_DAT_004177c0[*param_1 * 2] & 4;
        this_00 = PTR_DAT_004177c0;
      }
      else {
        puVar4 = (undefined *)0x4;
        uVar3 = FUN_0041125b(this_00,(int)*param_1,4);
        this_00 = puVar4;
      }
    } while (uVar3 != 0);
  }
  cVar2 = *param_1;
  *param_1 = DAT_004179d4;
  do {
    param_1 = param_1 + 1;
    cVar1 = *param_1;
    *param_1 = cVar2;
    cVar2 = cVar1;
  } while (*param_1 != '\0');
  return;
}


// ==== __fassign @ 0040f2ee ====

/* Library Function - Single Match
    __fassign
   
   Library: Visual Studio 2003 Release */

void __cdecl __fassign(int flag,char *argument,char *number)

{
  void *in_ECX;
  void *local_c;
  void *local_8;
  
  if (flag != 0) {
    local_c = in_ECX;
    local_8 = in_ECX;
    FUN_0041172d(in_ECX,(uint *)&local_c,(byte *)number);
    *(void **)argument = local_c;
    *(void **)(argument + 4) = local_8;
    return;
  }
  FUN_0041175a(in_ECX,(uint *)&number,(byte *)number);
  *(char **)argument = number;
  return;
}


// ==== FUN_0040f32c @ 0040f32c ====

undefined1 * __cdecl FUN_0040f32c(undefined4 param_1,undefined1 *param_2,int param_3,int param_4)

{
  int *piVar1;
  undefined1 *puVar2;
  undefined1 *puVar3;
  uint *puVar4;
  int iVar5;
  
  piVar1 = DAT_004182fc;
  if (DAT_00418300 == '\0') {
    piVar1 = (int *)FUN_004117fe();
    FUN_00411787(param_2 + (uint)(0 < param_3) + (uint)(*piVar1 == 0x2d),param_3 + 1,(int)piVar1);
  }
  else {
    FUN_0040f644(param_2 + (*DAT_004182fc == 0x2d),(uint)(0 < param_3));
  }
  puVar2 = param_2;
  if (*piVar1 == 0x2d) {
    *param_2 = 0x2d;
    puVar2 = param_2 + 1;
  }
  puVar3 = puVar2;
  if (0 < param_3) {
    puVar3 = puVar2 + 1;
    *puVar2 = puVar2[1];
    *puVar3 = DAT_004179d4;
  }
  puVar4 = FUN_00410970((uint *)(puVar3 + param_3 + (uint)(DAT_00418300 == '\0')),(uint *)"e+000");
  if (param_4 != 0) {
    *(undefined1 *)puVar4 = 0x45;
  }
  if (*(char *)piVar1[3] != '0') {
    iVar5 = piVar1[1] + -1;
    if (iVar5 < 0) {
      iVar5 = -iVar5;
      *(undefined1 *)((int)puVar4 + 1) = 0x2d;
    }
    if (99 < iVar5) {
      *(char *)((int)puVar4 + 2) = *(char *)((int)puVar4 + 2) + (char)(iVar5 / 100);
      iVar5 = iVar5 % 100;
    }
    if (9 < iVar5) {
      *(char *)((int)puVar4 + 3) = *(char *)((int)puVar4 + 3) + (char)(iVar5 / 10);
      iVar5 = iVar5 % 10;
    }
    *(char *)(puVar4 + 1) = (char)puVar4[1] + (char)iVar5;
  }
  return param_2;
}


// ==== FUN_0040f430 @ 0040f430 ====

char * __cdecl FUN_0040f430(undefined4 param_1,char *param_2,size_t param_3)

{
  int *piVar1;
  int iVar2;
  char *pcVar3;
  
  piVar1 = DAT_004182fc;
  if (DAT_00418300 == '\0') {
    piVar1 = (int *)FUN_004117fe();
    FUN_00411787(param_2 + (*piVar1 == 0x2d),piVar1[1] + param_3,(int)piVar1);
  }
  else if (DAT_00418304 == param_3) {
    iVar2 = (*DAT_004182fc == 0x2d) + DAT_00418304;
    param_2[iVar2] = '0';
    (param_2 + iVar2)[1] = '\0';
  }
  pcVar3 = param_2;
  if (*piVar1 == 0x2d) {
    *param_2 = '-';
    pcVar3 = param_2 + 1;
  }
  if (piVar1[1] < 1) {
    FUN_0040f644(pcVar3,1);
    *pcVar3 = '0';
    pcVar3 = pcVar3 + 1;
  }
  else {
    pcVar3 = pcVar3 + piVar1[1];
  }
  if (0 < (int)param_3) {
    FUN_0040f644(pcVar3,1);
    *pcVar3 = DAT_004179d4;
    iVar2 = piVar1[1];
    if (iVar2 < 0) {
      if ((DAT_00418300 != '\0') || (-iVar2 <= (int)param_3)) {
        param_3 = -iVar2;
      }
      FUN_0040f644(pcVar3 + 1,param_3);
      _memset(pcVar3 + 1,0x30,param_3);
    }
  }
  return param_2;
}


// ==== FUN_0040f50e @ 0040f50e ====

void __cdecl FUN_0040f50e(undefined4 param_1,char *param_2,size_t param_3,int param_4)

{
  int iVar1;
  char *pcVar2;
  char *pcVar3;
  
  DAT_004182fc = (int *)FUN_004117fe();
  DAT_00418304 = DAT_004182fc[1] + -1;
  iVar1 = *DAT_004182fc;
  FUN_00411787(param_2 + (iVar1 == 0x2d),param_3,(int)DAT_004182fc);
  DAT_00418308 = DAT_00418304 < DAT_004182fc[1] + -1;
  DAT_00418304 = DAT_004182fc[1] + -1;
  if ((DAT_00418304 < -4) || ((int)param_3 <= DAT_00418304)) {
    FUN_0040f5a9(param_1,param_2,param_3,param_4);
  }
  else {
    pcVar2 = param_2 + (iVar1 == 0x2d);
    if ((bool)DAT_00418308) {
      do {
        pcVar3 = pcVar2;
        pcVar2 = pcVar3 + 1;
      } while (*pcVar3 != '\0');
      pcVar3[-1] = '\0';
    }
    FUN_0040f5d0(param_1,param_2,param_3);
  }
  return;
}


// ==== FUN_0040f5a9 @ 0040f5a9 ====

void __cdecl FUN_0040f5a9(undefined4 param_1,undefined1 *param_2,int param_3,int param_4)

{
  DAT_00418300 = 1;
  FUN_0040f32c(param_1,param_2,param_3,param_4);
  DAT_00418300 = 0;
  return;
}


// ==== FUN_0040f5d0 @ 0040f5d0 ====

void __cdecl FUN_0040f5d0(undefined4 param_1,char *param_2,size_t param_3)

{
  DAT_00418300 = 1;
  FUN_0040f430(param_1,param_2,param_3);
  DAT_00418300 = 0;
  return;
}


// ==== __cfltcvt @ 0040f5f3 ====

/* Library Function - Single Match
    __cfltcvt
   
   Library: Visual Studio 2003 Release */

errno_t __cdecl
__cfltcvt(double *arg,char *buffer,size_t sizeInBytes,int format,int precision,int caps)

{
  char *pcVar1;
  undefined1 *puVar2;
  
  if ((sizeInBytes == 0x65) || (sizeInBytes == 0x45)) {
    puVar2 = FUN_0040f32c(arg,buffer,format,precision);
  }
  else {
    if (sizeInBytes == 0x66) {
      pcVar1 = FUN_0040f430(arg,buffer,format);
      return (errno_t)pcVar1;
    }
    puVar2 = (undefined1 *)FUN_0040f50e(arg,buffer,format,precision);
  }
  return (errno_t)puVar2;
}


// ==== FUN_0040f644 @ 0040f644 ====

void __cdecl FUN_0040f644(char *param_1,int param_2)

{
  size_t sVar1;
  
  if (param_2 != 0) {
    sVar1 = _strlen(param_1);
    FUN_0040bf70((undefined4 *)(param_1 + param_2),(undefined4 *)param_1,sVar1 + 1);
  }
  return;
}


// ==== FUN_0040f669 @ 0040f669 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 __cdecl FUN_0040f669(int param_1,double param_2)

{
  float10 fVar1;
  
  if (DAT_00417a10 == 0) {
    fVar1 = FUN_0040fc1e(1,param_1);
    return fVar1;
  }
  _DAT_00418184 = 0x21;
  FUN_0040fe91();
  return (float10)param_2;
}


// ==== FUN_0040f6bc @ 0040f6bc ====

float10 __cdecl
FUN_0040f6bc(uint param_1,uint param_2,undefined8 param_3,double param_4,uint param_5)

{
  bool bVar1;
  undefined3 extraout_var;
  int iVar2;
  float10 fVar3;
  uint local_5c [14];
  uint local_24;
  
  bVar1 = FUN_0040fa07(param_1,&param_4,param_5);
  if (CONCAT31(extraout_var,bVar1) == 0) {
    local_24 = local_24 & 0xfffffffe;
    FUN_0040f754(local_5c,&param_5,param_1,param_2,&param_3,&param_4);
  }
  iVar2 = FUN_0040fcf1((byte)param_1);
  if ((DAT_00417a10 == 0) && (iVar2 != 0)) {
    fVar3 = FUN_0040fc1e(iVar2,param_2);
    return fVar3;
  }
  FUN_0040fca6(iVar2);
  FUN_0040fe91();
  return (float10)param_4;
}


// ==== FUN_0040f754 @ 0040f754 ====

void __cdecl
FUN_0040f754(uint *param_1,uint *param_2,uint param_3,uint param_4,undefined8 *param_5,
            undefined8 *param_6)

{
  uint *puVar1;
  undefined8 *puVar2;
  uint uVar3;
  
  uVar3 = param_3;
  puVar1 = param_2;
  param_1[1] = 0;
  param_1[2] = 0;
  param_1[3] = 0;
  if ((param_3 & 0x10) != 0) {
    param_3 = 0xc000008f;
    param_1[1] = param_1[1] | 1;
  }
  if ((uVar3 & 2) != 0) {
    param_3 = 0xc0000093;
    param_1[1] = param_1[1] | 2;
  }
  if ((uVar3 & 1) != 0) {
    param_3 = 0xc0000091;
    param_1[1] = param_1[1] | 4;
  }
  if ((uVar3 & 4) != 0) {
    param_3 = 0xc000008e;
    param_1[1] = param_1[1] | 8;
  }
  if ((uVar3 & 8) != 0) {
    param_3 = 0xc0000090;
    param_1[1] = param_1[1] | 0x10;
  }
  param_1[2] = (~*param_2 & 1) << 4 | param_1[2] & 0xffffffef;
  param_1[2] = (~*param_2 & 4) << 1 | param_1[2] & 0xfffffff7;
  param_1[2] = ~*param_2 >> 1 & 4 | param_1[2] & 0xfffffffb;
  param_1[2] = ~*param_2 >> 3 & 2 | param_1[2] & 0xfffffffd;
  param_1[2] = ~*param_2 >> 5 & 1 | param_1[2] & 0xfffffffe;
  uVar3 = FUN_0040fe74();
  puVar2 = param_6;
  if ((uVar3 & 1) != 0) {
    param_1[3] = param_1[3] | 0x10;
  }
  if ((uVar3 & 4) != 0) {
    param_1[3] = param_1[3] | 8;
  }
  if ((uVar3 & 8) != 0) {
    param_1[3] = param_1[3] | 4;
  }
  if ((uVar3 & 0x10) != 0) {
    param_1[3] = param_1[3] | 2;
  }
  if ((uVar3 & 0x20) != 0) {
    param_1[3] = param_1[3] | 1;
  }
  uVar3 = *puVar1 & 0xc00;
  if (uVar3 == 0) {
    *param_1 = *param_1 & 0xfffffffc;
  }
  else {
    if (uVar3 == 0x400) {
      uVar3 = *param_1 & 0xfffffffd | 1;
    }
    else {
      if (uVar3 != 0x800) {
        if (uVar3 == 0xc00) {
          *param_1 = *param_1 | 3;
        }
        goto LAB_0040f8c9;
      }
      uVar3 = *param_1 & 0xfffffffe | 2;
    }
    *param_1 = uVar3;
  }
LAB_0040f8c9:
  uVar3 = *puVar1 & 0x300;
  if (uVar3 == 0) {
    uVar3 = *param_1 & 0xffffffeb | 8;
LAB_0040f8ff:
    *param_1 = uVar3;
  }
  else {
    if (uVar3 == 0x200) {
      uVar3 = *param_1 & 0xffffffe7 | 4;
      goto LAB_0040f8ff;
    }
    if (uVar3 == 0x300) {
      *param_1 = *param_1 & 0xffffffe3;
    }
  }
  *param_1 = (param_4 & 0xfff) << 5 | *param_1 & 0xfffe001f;
  param_1[8] = param_1[8] | 1;
  param_1[8] = param_1[8] & 0xffffffe3 | 2;
  *(undefined8 *)(param_1 + 4) = *param_5;
  param_1[0x14] = param_1[0x14] | 1;
  param_1[0x14] = param_1[0x14] & 0xffffffe3 | 2;
  *(undefined8 *)(param_1 + 0x10) = *param_6;
  FUN_0040fe82();
  RaiseException(param_3,0,1,(ULONG_PTR *)&param_1);
  if ((param_1[2] & 0x10) != 0) {
    *puVar1 = *puVar1 & 0xfffffffe;
  }
  if ((param_1[2] & 8) != 0) {
    *puVar1 = *puVar1 & 0xfffffffb;
  }
  if ((param_1[2] & 4) != 0) {
    *puVar1 = *puVar1 & 0xfffffff7;
  }
  if ((param_1[2] & 2) != 0) {
    *puVar1 = *puVar1 & 0xffffffef;
  }
  if ((param_1[2] & 1) != 0) {
    *puVar1 = *puVar1 & 0xffffffdf;
  }
  uVar3 = *param_1 & 3;
  if (uVar3 == 0) {
    *puVar1 = *puVar1 & 0xfffff3ff;
  }
  else {
    if (uVar3 == 1) {
      uVar3 = *puVar1 & 0xfffff7ff | 0x400;
    }
    else {
      if (uVar3 != 2) {
        if (uVar3 == 3) {
          *(byte *)((int)puVar1 + 1) = *(byte *)((int)puVar1 + 1) | 0xc;
        }
        goto LAB_0040f9d4;
      }
      uVar3 = *puVar1 & 0xfffffbff | 0x800;
    }
    *puVar1 = uVar3;
  }
LAB_0040f9d4:
  uVar3 = *param_1 >> 2 & 7;
  if (uVar3 == 0) {
    uVar3 = *puVar1 & 0xfffff3ff | 0x300;
  }
  else {
    if (uVar3 != 1) {
      if (uVar3 == 2) {
        *puVar1 = *puVar1 & 0xfffff3ff;
      }
      goto LAB_0040f9fd;
    }
    uVar3 = *puVar1 & 0xfffff3ff | 0x200;
  }
  *puVar1 = uVar3;
LAB_0040f9fd:
  *puVar2 = *(undefined8 *)(param_1 + 0x10);
  return;
}


// ==== FUN_0040fa07 @ 0040fa07 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

bool __cdecl FUN_0040fa07(uint param_1,double *param_2,uint param_3)

{
  double dVar1;
  bool bVar2;
  uint uVar3;
  bool bVar4;
  float10 fVar5;
  undefined8 local_10;
  int local_8;
  
  uVar3 = param_1 & 0x1f;
  bVar2 = true;
  if (((param_1 & 8) != 0) && ((param_3 & 1) != 0)) {
    FUN_0040feb4();
    uVar3 = param_1 & 0x17;
    goto LAB_0040fbfc;
  }
  if (((param_1 & 4) != 0) && ((param_3 & 4) != 0)) {
    FUN_0040feb4();
    uVar3 = param_1 & 0x1b;
    goto LAB_0040fbfc;
  }
  if (((param_1 & 1) == 0) || ((param_3 & 8) == 0)) {
    if (((param_1 & 2) != 0) && ((param_3 & 0x10) != 0)) {
      bVar4 = (param_1 & 0x10) != 0;
      dVar1 = *param_2;
      if (dVar1 != _DAT_00414478) {
        fVar5 = FUN_0040fdb3(SUB84(dVar1,0),(uint)((ulonglong)dVar1 >> 0x20),&local_8);
        local_8 = local_8 + -0x600;
        if (local_8 < -0x432) {
          local_10 = 0.0;
          bVar4 = bVar2;
        }
        else {
          local_10 = (double)(ulonglong)
                             (SUB87((double)fVar5,0) & 0xfffffffffffff | 0x10000000000000);
          if (local_8 < -0x3fd) {
            local_8 = -0x3fd - local_8;
            do {
              if ((((ulonglong)local_10 & 1) != 0) && (!bVar4)) {
                bVar4 = bVar2;
              }
              uVar3 = (uint)local_10 >> 1;
              if (((ulonglong)local_10 & 0x100000000) != 0) {
                local_10._3_1_ = (byte)((ulonglong)local_10 >> 0x18) >> 1;
                local_10._0_3_ = (undefined3)uVar3;
                local_10._0_4_ = CONCAT13(local_10._3_1_,(undefined3)local_10) | 0x80000000;
                uVar3 = (uint)local_10;
              }
              local_10._0_4_ = uVar3;
              local_10 = (double)CONCAT44(local_10._4_4_ >> 1,(uint)local_10);
              local_8 = local_8 + -1;
            } while (local_8 != 0);
          }
          if ((double)fVar5 < _DAT_00414478) {
            local_10 = -local_10;
          }
        }
        *param_2 = local_10;
        bVar2 = bVar4;
      }
      if (bVar2) {
        FUN_0040feb4();
      }
      uVar3 = param_1 & 0x1d;
    }
    goto LAB_0040fbfc;
  }
  FUN_0040feb4();
  uVar3 = param_3 & 0xc00;
  dVar1 = _DAT_004173d0;
  if (uVar3 == 0) {
    if (*param_2 <= _DAT_00414478) {
      dVar1 = -_DAT_004173d0;
    }
LAB_0040fb1c:
    *param_2 = dVar1;
  }
  else {
    if (uVar3 == 0x400) {
      dVar1 = _DAT_004173e0;
      if (*param_2 <= _DAT_00414478) {
        dVar1 = -_DAT_004173d0;
      }
      goto LAB_0040fb1c;
    }
    if (uVar3 == 0x800) {
      if (*param_2 <= _DAT_00414478) {
        dVar1 = -_DAT_004173e0;
      }
      goto LAB_0040fb1c;
    }
    if (uVar3 == 0xc00) {
      dVar1 = _DAT_004173e0;
      if (*param_2 <= _DAT_00414478) {
        dVar1 = -_DAT_004173e0;
      }
      goto LAB_0040fb1c;
    }
  }
  uVar3 = param_1 & 0x1e;
LAB_0040fbfc:
  if (((param_1 & 0x10) != 0) && ((param_3 & 0x20) != 0)) {
    FUN_0040feb4();
    uVar3 = uVar3 & 0xffffffef;
  }
  return uVar3 == 0;
}


// ==== FUN_0040fc1e @ 0040fc1e ====

float10 __cdecl FUN_0040fc1e(int param_1,int param_2)

{
  int iVar1;
  undefined4 in_stack_0000001c;
  undefined4 in_stack_00000020;
  
  iVar1 = FUN_0040fccc(param_2);
  if (iVar1 != 0) {
    FUN_0040fe91();
    iVar1 = FUN_00411981();
    if (iVar1 == 0) {
      FUN_0040fca6(param_1);
    }
    return (float10)(double)CONCAT44(in_stack_00000020,in_stack_0000001c);
  }
  FUN_0040fe91();
  FUN_0040fca6(param_1);
  return (float10)(double)CONCAT44(in_stack_00000020,in_stack_0000001c);
}


// ==== FUN_0040fca6 @ 0040fca6 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040fca6(int param_1)

{
  if (param_1 == 1) {
    _DAT_00418184 = 0x21;
  }
  else if ((1 < param_1) && (param_1 < 4)) {
    _DAT_00418184 = 0x22;
    return;
  }
  return;
}


// ==== FUN_0040fccc @ 0040fccc ====

undefined4 __cdecl FUN_0040fccc(int param_1)

{
  int *piVar1;
  int iVar2;
  
  iVar2 = 0;
  piVar1 = &DAT_004172f8;
  do {
    if (*piVar1 == param_1) {
      return *(undefined4 *)(iVar2 * 8 + 0x4172fc);
    }
    piVar1 = piVar1 + 2;
    iVar2 = iVar2 + 1;
  } while ((int)piVar1 < 0x4173d0);
  return 0;
}


// ==== FUN_0040fcf1 @ 0040fcf1 ====

int __cdecl FUN_0040fcf1(byte param_1)

{
  undefined4 uStack_4;
  
  if ((param_1 & 0x20) == 0) {
    if ((param_1 & 8) == 0) {
      if ((param_1 & 4) == 0) {
        if ((param_1 & 1) == 0) {
          return (param_1 & 2) << 1;
        }
        uStack_4 = 3;
      }
      else {
        uStack_4 = 2;
      }
    }
    else {
      uStack_4 = 1;
    }
  }
  else {
    uStack_4 = 5;
  }
  return uStack_4;
}


// ==== __frnd @ 0040fd1e ====

/* Library Function - Single Match
    __frnd
   
   Libraries: Visual Studio 2008 Release, Visual Studio 2010 Release, Visual Studio 2012 Release,
   Visual Studio 2019 Release */

float10 __cdecl __frnd(double param_1)

{
  return (float10)ROUND(param_1);
}


// ==== FUN_0040fd30 @ 0040fd30 ====

float10 __cdecl FUN_0040fd30(undefined8 param_1,short param_2)

{
  undefined8 local_c;
  
  local_c = (double)CONCAT26((param_2 + 0x3fe) * 0x10 | param_1._6_2_ & 0x800f,(int6)param_1);
  return (float10)local_c;
}


// ==== FUN_0040fd59 @ 0040fd59 ====

undefined4 __cdecl FUN_0040fd59(int param_1,uint param_2)

{
  undefined4 uStack_8;
  
  if (param_2 == 0x7ff00000) {
    if (param_1 == 0) {
      return 1;
    }
  }
  else if ((param_2 == 0xfff00000) && (param_1 == 0)) {
    return 2;
  }
  if ((param_2._2_2_ & 0x7ff8) == 0x7ff8) {
    uStack_8 = 3;
  }
  else {
    if (((param_2._2_2_ & 0x7ff8) != 0x7ff0) || (((param_2 & 0x7ffff) == 0 && (param_1 == 0)))) {
      return 0;
    }
    uStack_8 = 4;
  }
  return uStack_8;
}


// ==== FUN_0040fdb3 @ 0040fdb3 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 __cdecl FUN_0040fdb3(uint param_1,uint param_2,int *param_3)

{
  ushort uVar1;
  int iVar2;
  bool bVar3;
  int iVar4;
  float10 fVar5;
  undefined8 local_c;
  
  if ((double)CONCAT17(param_2._3_1_,CONCAT16(param_2._2_1_,CONCAT24((ushort)param_2,param_1))) ==
      _DAT_00414478) {
    iVar4 = 0;
    local_c = 0.0;
  }
  else if (((param_2 & 0x7ff00000) == 0) && (((param_2 & 0xfffff) != 0 || (param_1 != 0)))) {
    iVar4 = -0x3fd;
    if (_DAT_00414478 <=
        (double)CONCAT17(param_2._3_1_,CONCAT16(param_2._2_1_,CONCAT24((ushort)param_2,param_1)))) {
      bVar3 = false;
    }
    else {
      bVar3 = true;
    }
    while ((param_2._2_1_ & 0x10) == 0) {
      iVar2 = CONCAT13(param_2._3_1_,CONCAT12(param_2._2_1_,(ushort)param_2)) << 1;
      param_2._0_2_ = (ushort)iVar2;
      param_2._2_1_ = (byte)((uint)iVar2 >> 0x10);
      param_2._3_1_ = (byte)((uint)iVar2 >> 0x18);
      if ((param_1 & 0x80000000) != 0) {
        param_2._0_2_ = (ushort)param_2 | 1;
      }
      param_1 = param_1 << 1;
      iVar4 = iVar4 + -1;
    }
    uVar1 = CONCAT11(param_2._3_1_,param_2._2_1_) & 0xffef;
    param_2._2_1_ = (byte)uVar1;
    param_2._3_1_ = (byte)(uVar1 >> 8);
    if (bVar3) {
      param_2._3_1_ = param_2._3_1_ | 0x80;
    }
    fVar5 = FUN_0040fd30(CONCAT17(param_2._3_1_,
                                  CONCAT16(param_2._2_1_,CONCAT24((ushort)param_2,param_1))),0);
    local_c = (double)fVar5;
  }
  else {
    fVar5 = FUN_0040fd30(CONCAT17(param_2._3_1_,
                                  CONCAT16(param_2._2_1_,CONCAT24((ushort)param_2,param_1))),0);
    local_c = (double)fVar5;
    iVar4 = (short)((ushort)(param_2 >> 0x14) & 0x7ff) + -0x3fe;
  }
  *param_3 = iVar4;
  return (float10)local_c;
}


// ==== FUN_0040fe74 @ 0040fe74 ====

int FUN_0040fe74(void)

{
  short in_FPUStatusWord;
  
  return (int)in_FPUStatusWord;
}


// ==== FUN_0040fe82 @ 0040fe82 ====

int FUN_0040fe82(void)

{
  short in_FPUStatusWord;
  
  return (int)in_FPUStatusWord;
}


// ==== FUN_0040fe91 @ 0040fe91 ====

int FUN_0040fe91(void)

{
  short in_FPUControlWord;
  
  return (int)in_FPUControlWord;
}


// ==== FUN_0040feb4 @ 0040feb4 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_0040feb4(void)

{
  return;
}


// ==== FUN_0040ff0a @ 0040ff0a ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_0040ff0a(uint param_1)

{
  int iVar1;
  int iVar2;
  HANDLE hObject;
  BOOL BVar3;
  DWORD DVar4;
  int iVar5;
  
  if (DAT_00419700 <= param_1) {
    _DAT_00418188 = 0;
    _DAT_00418184 = 9;
    return 0xffffffff;
  }
  iVar5 = (param_1 & 0x1f) * 8;
  if ((*(byte *)((&DAT_00419600)[(int)param_1 >> 5] + 4 + iVar5) & 1) == 0) {
    _DAT_00418184 = 9;
    _DAT_00418188 = 0;
    return 0xffffffff;
  }
  iVar1 = FUN_00411a65(param_1);
  if (iVar1 != -1) {
    if ((param_1 == 1) || (param_1 == 2)) {
      iVar1 = FUN_00411a65(2);
      iVar2 = FUN_00411a65(1);
      if (iVar2 == iVar1) goto LAB_0040ff83;
    }
    hObject = (HANDLE)FUN_00411a65(param_1);
    BVar3 = CloseHandle(hObject);
    if (BVar3 == 0) {
      DVar4 = GetLastError();
      goto LAB_0040ff85;
    }
  }
LAB_0040ff83:
  DVar4 = 0;
LAB_0040ff85:
  FUN_004119eb(param_1);
  *(undefined1 *)((&DAT_00419600)[(int)param_1 >> 5] + 4 + iVar5) = 0;
  if (DVar4 == 0) {
    return 0;
  }
  FUN_00411984(DVar4);
  return 0xffffffff;
}


// ==== FUN_0040ffbd @ 0040ffbd ====

void __cdecl FUN_0040ffbd(undefined4 *param_1)

{
  if (((param_1[3] & 0x83) != 0) && ((param_1[3] & 8) != 0)) {
    FUN_0040bc7e((LPVOID)param_1[2]);
    *(ushort *)(param_1 + 3) = *(ushort *)(param_1 + 3) & 0xfbf7;
    *param_1 = 0;
    param_1[2] = 0;
    param_1[1] = 0;
  }
  return;
}


// ==== FUN_0040ffe8 @ 0040ffe8 ====

int __cdecl FUN_0040ffe8(int *param_1)

{
  int iVar1;
  
  if (param_1 == (int *)0x0) {
    iVar1 = flsall(0);
    return iVar1;
  }
  iVar1 = FUN_00410023(param_1);
  if (iVar1 != 0) {
    return -1;
  }
  if ((*(byte *)((int)param_1 + 0xd) & 0x40) != 0) {
    iVar1 = FUN_00411aa2(param_1[4]);
    return -(uint)(iVar1 != 0);
  }
  return 0;
}


// ==== FUN_00410023 @ 00410023 ====

undefined4 __cdecl FUN_00410023(int *param_1)

{
  uint uVar1;
  undefined4 uVar2;
  uint uVar3;
  
  uVar2 = 0;
  if ((((byte)param_1[3] & 3) == 2) && ((param_1[3] & 0x108U) != 0)) {
    uVar3 = *param_1 - param_1[2];
    if (0 < (int)uVar3) {
      uVar1 = FUN_00410cd5(param_1[4],(char *)param_1[2],uVar3);
      if (uVar1 == uVar3) {
        if ((param_1[3] & 0x80U) != 0) {
          param_1[3] = param_1[3] & 0xfffffffd;
        }
      }
      else {
        param_1[3] = param_1[3] | 0x20;
        uVar2 = 0xffffffff;
      }
    }
  }
  param_1[1] = 0;
  *param_1 = param_1[2];
  return uVar2;
}


// ==== flsall @ 00410088 ====

/* Library Function - Single Match
    _flsall
   
   Library: Visual Studio 2003 Release */

int __cdecl flsall(int param_1)

{
  int *piVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  
  iVar4 = 0;
  iVar3 = 0;
  iVar5 = 0;
  if (0 < DAT_004193a0) {
    do {
      piVar1 = *(int **)(DAT_00418394 + iVar4 * 4);
      if ((piVar1 != (int *)0x0) && ((piVar1[3] & 0x83U) != 0)) {
        if (param_1 == 1) {
          iVar2 = FUN_0040ffe8(piVar1);
          if (iVar2 != -1) {
            iVar3 = iVar3 + 1;
          }
        }
        else if ((param_1 == 0) && ((piVar1[3] & 2U) != 0)) {
          iVar2 = FUN_0040ffe8(piVar1);
          if (iVar2 == -1) {
            iVar5 = -1;
          }
        }
      }
      iVar4 = iVar4 + 1;
    } while (iVar4 < DAT_004193a0);
  }
  if (param_1 != 1) {
    iVar3 = iVar5;
  }
  return iVar3;
}


// ==== FUN_004100f5 @ 004100f5 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

DWORD __cdecl FUN_004100f5(uint param_1,LONG param_2,DWORD param_3)

{
  byte *pbVar1;
  HANDLE hFile;
  DWORD DVar2;
  uint uVar3;
  int iVar4;
  
  if (param_1 < DAT_00419700) {
    iVar4 = (param_1 & 0x1f) * 8;
    if ((*(byte *)((&DAT_00419600)[(int)param_1 >> 5] + 4 + iVar4) & 1) != 0) {
      hFile = (HANDLE)FUN_00411a65(param_1);
      if (hFile == (HANDLE)0xffffffff) {
        _DAT_00418184 = 9;
        return 0xffffffff;
      }
      DVar2 = SetFilePointer(hFile,param_2,(PLONG)0x0,param_3);
      if (DVar2 == 0xffffffff) {
        uVar3 = GetLastError();
      }
      else {
        uVar3 = 0;
      }
      if (uVar3 != 0) {
        FUN_00411984(uVar3);
        return 0xffffffff;
      }
      pbVar1 = (byte *)((&DAT_00419600)[(int)param_1 >> 5] + 4 + iVar4);
      *pbVar1 = *pbVar1 & 0xfd;
      return DVar2;
    }
  }
  _DAT_00418188 = 0;
  _DAT_00418184 = 9;
  return 0xffffffff;
}


// ==== FUN_00410360 @ 00410360 ====

float10 __fastcall
FUN_00410360(undefined4 param_1,uint param_2,undefined2 param_3,undefined4 param_4,
            undefined4 param_5,undefined4 param_6,undefined4 param_7,undefined4 param_8)

{
  float10 in_ST0;
  int local_24;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 local_14;
  undefined4 local_10;
  double dStack_c;
  
  local_14 = param_7;
  local_10 = param_8;
  dStack_c = (double)in_ST0;
  uStack_1c = param_5;
  uStack_18 = param_6;
  uStack_20 = param_1;
  FUN_00411af9(param_2,&local_24,&param_3);
  return (float10)dStack_c;
}


// ==== __startOneArgErrorHandling @ 00410377 ====

/* Library Function - Single Match
    __startOneArgErrorHandling
   
   Library: Visual Studio */

float10 __fastcall
__startOneArgErrorHandling
          (undefined4 param_1,uint param_2,ushort param_3,undefined4 param_4,undefined4 param_5,
          undefined4 param_6)

{
  float10 in_ST0;
  int local_24;
  undefined4 local_20;
  undefined4 local_1c;
  undefined4 local_18;
  double local_c;
  
  local_c = (double)in_ST0;
  local_1c = param_5;
  local_18 = param_6;
  local_20 = param_1;
  FUN_00411af9(param_2,&local_24,&param_3);
  return (float10)local_c;
}


// ==== FUN_004103d5 @ 004103d5 ====

void FUN_004103d5(void)

{
  return;
}


// ==== FUN_004103ec @ 004103ec ====

undefined4 FUN_004103ec(void)

{
  uint in_EAX;
  
  if ((in_EAX & 0x80000) != 0) {
    return 7;
  }
  return 1;
}


// ==== FUN_00410448 @ 00410448 ====

uint __cdecl FUN_00410448(undefined4 param_1,uint param_2)

{
  if ((param_2 & 0x7ff00000) != 0x7ff00000) {
    return param_2 & 0x7ff00000;
  }
  return param_2;
}


// ==== __math_exit @ 0041046b ====

/* Library Function - Single Match
    __math_exit
   
   Library: Visual Studio */

void __fastcall
__math_exit(undefined4 param_1,uint param_2,undefined4 param_3,undefined4 param_4,undefined4 param_5
           )

{
  ushort in_FPUStatusWord;
  ushort unaff_retaddr;
  
  if (((unaff_retaddr != 0x27f) && ((unaff_retaddr & 0x20) != 0)) &&
     ((in_FPUStatusWord & 0x20) != 0)) {
    __startOneArgErrorHandling(param_1,param_2,unaff_retaddr,param_3,param_4,param_5);
    return;
  }
  return;
}


// ==== FUN_0041054c @ 0041054c ====

void __cdecl FUN_0041054c(byte param_1)

{
  FUN_0041055d(param_1,0,4);
  return;
}


// ==== FUN_0041055d @ 0041055d ====

undefined4 __cdecl FUN_0041055d(byte param_1,uint param_2,byte param_3)

{
  uint uVar1;
  
  if ((*(byte *)((int)&DAT_004194c0 + param_1 + 1) & param_3) == 0) {
    if (param_2 == 0) {
      uVar1 = 0;
    }
    else {
      uVar1 = *(ushort *)(&DAT_004177ca + (uint)param_1 * 2) & param_2;
    }
    if (uVar1 == 0) {
      return 0;
    }
  }
  return 1;
}


// ==== FUN_0041058e @ 0041058e ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_0041058e(int param_1)

{
  BYTE *pBVar1;
  byte *pbVar2;
  byte bVar3;
  byte bVar4;
  UINT CodePage;
  UINT *pUVar5;
  BOOL BVar6;
  uint uVar7;
  BYTE *pBVar8;
  int iVar9;
  byte *pbVar10;
  int iVar11;
  byte *pbVar12;
  undefined4 *puVar13;
  _cpinfo local_1c;
  uint local_8;
  
  CodePage = FUN_00410727(param_1);
  if (CodePage == DAT_004193a4) {
    return 0;
  }
  if (CodePage != 0) {
    iVar11 = 0;
    pUVar5 = &DAT_00417448;
    do {
      if (*pUVar5 == CodePage) {
        puVar13 = &DAT_004194c0;
        for (iVar9 = 0x40; iVar9 != 0; iVar9 = iVar9 + -1) {
          *puVar13 = 0;
          puVar13 = puVar13 + 1;
        }
        local_8 = 0;
        iVar11 = iVar11 * 0x30;
        *(undefined1 *)puVar13 = 0;
        pbVar12 = (byte *)(iVar11 + 0x417458);
        do {
          bVar3 = *pbVar12;
          pbVar10 = pbVar12;
          while ((bVar3 != 0 && (bVar3 = pbVar10[1], bVar3 != 0))) {
            uVar7 = (uint)*pbVar10;
            if (uVar7 <= bVar3) {
              bVar4 = (&DAT_00417440)[local_8];
              do {
                pbVar2 = (byte *)((int)&DAT_004194c0 + uVar7 + 1);
                *pbVar2 = *pbVar2 | bVar4;
                uVar7 = uVar7 + 1;
              } while (uVar7 <= bVar3);
            }
            pbVar10 = pbVar10 + 2;
            bVar3 = *pbVar10;
          }
          local_8 = local_8 + 1;
          pbVar12 = pbVar12 + 8;
        } while (local_8 < 4);
        _DAT_004193bc = 1;
        DAT_004193a4 = CodePage;
        DAT_004195c4 = FUN_00410771(CodePage);
        DAT_004193b0 = *(undefined4 *)(iVar11 + 0x41744c);
        DAT_004193b4 = *(undefined4 *)(iVar11 + 0x417450);
        DAT_004193b8 = *(undefined4 *)(iVar11 + 0x417454);
        goto LAB_00410716;
      }
      pUVar5 = pUVar5 + 0xc;
      iVar11 = iVar11 + 1;
    } while ((int)pUVar5 < 0x417538);
    BVar6 = GetCPInfo(CodePage,&local_1c);
    if (BVar6 == 1) {
      puVar13 = &DAT_004194c0;
      DAT_004193a4 = CodePage;
      for (iVar11 = 0x40; iVar11 != 0; iVar11 = iVar11 + -1) {
        *puVar13 = 0;
        puVar13 = puVar13 + 1;
      }
      *(undefined1 *)puVar13 = 0;
      DAT_004195c4 = 0;
      if (local_1c.MaxCharSize < 2) {
        _DAT_004193bc = 0;
      }
      else {
        if (local_1c.LeadByte[0] != '\0') {
          pBVar8 = local_1c.LeadByte + 1;
          do {
            bVar3 = *pBVar8;
            if (bVar3 == 0) break;
            for (uVar7 = (uint)pBVar8[-1]; uVar7 <= bVar3; uVar7 = uVar7 + 1) {
              pbVar12 = (byte *)((int)&DAT_004194c0 + uVar7 + 1);
              *pbVar12 = *pbVar12 | 4;
            }
            pBVar1 = pBVar8 + 1;
            pBVar8 = pBVar8 + 2;
          } while (*pBVar1 != 0);
        }
        uVar7 = 1;
        do {
          pbVar12 = (byte *)((int)&DAT_004194c0 + uVar7 + 1);
          *pbVar12 = *pbVar12 | 8;
          uVar7 = uVar7 + 1;
        } while (uVar7 < 0xff);
        DAT_004195c4 = FUN_00410771(CodePage);
        _DAT_004193bc = 1;
      }
      DAT_004193b0 = 0;
      DAT_004193b4 = 0;
      DAT_004193b8 = 0;
      goto LAB_00410716;
    }
    if (DAT_0041830c == 0) {
      return 0xffffffff;
    }
  }
  FUN_004107a4();
LAB_00410716:
  FUN_004107cd();
  return 0;
}


// ==== FUN_00410727 @ 00410727 ====

int __cdecl FUN_00410727(int param_1)

{
  int iVar1;
  bool bVar2;
  
  if (param_1 == -2) {
    DAT_0041830c = 1;
                    /* WARNING: Could not recover jumptable at 0x00410741. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetOEMCP();
    return iVar1;
  }
  if (param_1 == -3) {
    DAT_0041830c = 1;
                    /* WARNING: Could not recover jumptable at 0x00410756. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetACP();
    return iVar1;
  }
  bVar2 = param_1 == -4;
  if (bVar2) {
    param_1 = DAT_0041836c;
  }
  DAT_0041830c = (uint)bVar2;
  return param_1;
}


// ==== FUN_00410771 @ 00410771 ====

undefined4 __cdecl FUN_00410771(int param_1)

{
  if (param_1 == 0x3a4) {
    return 0x411;
  }
  if (param_1 == 0x3a8) {
    return 0x804;
  }
  if (param_1 == 0x3b5) {
    return 0x412;
  }
  if (param_1 != 0x3b6) {
    return 0;
  }
  return 0x404;
}


// ==== FUN_004107a4 @ 004107a4 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_004107a4(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  puVar2 = &DAT_004194c0;
  for (iVar1 = 0x40; iVar1 != 0; iVar1 = iVar1 + -1) {
    *puVar2 = 0;
    puVar2 = puVar2 + 1;
  }
  *(undefined1 *)puVar2 = 0;
  DAT_004193a4 = 0;
  _DAT_004193bc = 0;
  DAT_004195c4 = 0;
  DAT_004193b0 = 0;
  DAT_004193b4 = 0;
  DAT_004193b8 = 0;
  return;
}


// ==== FUN_004107cd @ 004107cd ====

void FUN_004107cd(void)

{
  byte *pbVar1;
  BOOL BVar2;
  uint uVar3;
  char cVar4;
  uint uVar5;
  uint uVar6;
  ushort *puVar7;
  undefined1 uVar8;
  BYTE *pBVar9;
  CHAR *pCVar10;
  WORD local_518 [256];
  WCHAR local_318 [128];
  WCHAR local_218 [128];
  CHAR local_118 [256];
  _cpinfo local_18;
  
  BVar2 = GetCPInfo(DAT_004193a4,&local_18);
  if (BVar2 == 1) {
    uVar3 = 0;
    do {
      local_118[uVar3] = (CHAR)uVar3;
      uVar3 = uVar3 + 1;
    } while (uVar3 < 0x100);
    local_118[0] = ' ';
    if (local_18.LeadByte[0] != 0) {
      pBVar9 = local_18.LeadByte + 1;
      do {
        uVar3 = (uint)local_18.LeadByte[0];
        if (uVar3 <= *pBVar9) {
          uVar5 = (*pBVar9 - uVar3) + 1;
          uVar6 = uVar5 >> 2;
          pCVar10 = local_118 + uVar3;
          while (uVar6 != 0) {
            uVar6 = uVar6 - 1;
            builtin_memcpy(pCVar10,"    ",4);
            pCVar10 = pCVar10 + 4;
          }
          for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
            *pCVar10 = ' ';
            pCVar10 = pCVar10 + 1;
          }
        }
        local_18.LeadByte[0] = pBVar9[1];
        pBVar9 = pBVar9 + 2;
      } while (local_18.LeadByte[0] != 0);
    }
    FUN_00411e18(1,local_118,0x100,local_518,DAT_004193a4,DAT_004195c4,0);
    FUN_00411bc9(DAT_004195c4,0x100,local_118,0x100,local_218,0x100,DAT_004193a4,0);
    FUN_00411bc9(DAT_004195c4,0x200,local_118,0x100,local_318,0x100,DAT_004193a4,0);
    uVar3 = 0;
    puVar7 = local_518;
    do {
      if ((*puVar7 & 1) == 0) {
        if ((*puVar7 & 2) != 0) {
          pbVar1 = (byte *)((int)&DAT_004194c0 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          uVar8 = *(undefined1 *)((int)local_318 + uVar3);
          goto LAB_004108d9;
        }
        (&DAT_004193c0)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_004194c0 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        uVar8 = *(undefined1 *)((int)local_218 + uVar3);
LAB_004108d9:
        (&DAT_004193c0)[uVar3] = uVar8;
      }
      uVar3 = uVar3 + 1;
      puVar7 = puVar7 + 1;
    } while (uVar3 < 0x100);
  }
  else {
    uVar3 = 0;
    do {
      if ((uVar3 < 0x41) || (0x5a < uVar3)) {
        if ((0x60 < uVar3) && (uVar3 < 0x7b)) {
          pbVar1 = (byte *)((int)&DAT_004194c0 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          cVar4 = (char)uVar3 + -0x20;
          goto LAB_00410923;
        }
        (&DAT_004193c0)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_004194c0 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        cVar4 = (char)uVar3 + ' ';
LAB_00410923:
        (&DAT_004193c0)[uVar3] = cVar4;
      }
      uVar3 = uVar3 + 1;
    } while (uVar3 < 0x100);
  }
  return;
}


// ==== FUN_00410952 @ 00410952 ====

void FUN_00410952(void)

{
  if (DAT_00419708 == 0) {
    FUN_0041058e(-3);
    DAT_00419708 = 1;
  }
  return;
}


// ==== FUN_00410970 @ 00410970 ====

uint * __cdecl FUN_00410970(uint *param_1,uint *param_2)

{
  byte bVar1;
  uint uVar2;
  uint uVar3;
  uint *puVar4;
  
  puVar4 = param_1;
  while (((uint)param_2 & 3) != 0) {
    bVar1 = (byte)*param_2;
    uVar3 = (uint)bVar1;
    param_2 = (uint *)((int)param_2 + 1);
    if (bVar1 == 0) goto LAB_00410a58;
    *(byte *)puVar4 = bVar1;
    puVar4 = (uint *)((int)puVar4 + 1);
  }
  do {
    uVar2 = *param_2;
    uVar3 = *param_2;
    param_2 = param_2 + 1;
    if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
      if ((char)uVar3 == '\0') {
LAB_00410a58:
        *(byte *)puVar4 = (byte)uVar3;
        return param_1;
      }
      if ((char)(uVar3 >> 8) == '\0') {
        *(short *)puVar4 = (short)uVar3;
        return param_1;
      }
      if ((uVar3 & 0xff0000) == 0) {
        *(short *)puVar4 = (short)uVar3;
        *(byte *)((int)puVar4 + 2) = 0;
        return param_1;
      }
      if ((uVar3 & 0xff000000) == 0) {
        *puVar4 = uVar3;
        return param_1;
      }
    }
    *puVar4 = uVar3;
    puVar4 = puVar4 + 1;
  } while( true );
}


// ==== FUN_00410980 @ 00410980 ====

uint * __cdecl FUN_00410980(uint *param_1,uint *param_2)

{
  byte bVar1;
  uint uVar2;
  uint *puVar3;
  uint uVar4;
  uint *puVar5;
  
  puVar3 = param_1;
  do {
    if (((uint)puVar3 & 3) == 0) goto LAB_0041099c;
    uVar4 = *puVar3;
    puVar3 = (uint *)((int)puVar3 + 1);
  } while ((byte)uVar4 != 0);
  goto LAB_004109cf;
  while( true ) {
    if ((uVar4 & 0xff0000) == 0) {
      puVar5 = (uint *)((int)puVar5 + 2);
      goto joined_r0x004109eb;
    }
    if ((uVar4 & 0xff000000) == 0) break;
LAB_0041099c:
    do {
      puVar5 = puVar3;
      puVar3 = puVar5 + 1;
    } while (((*puVar5 ^ 0xffffffff ^ *puVar5 + 0x7efefeff) & 0x81010100) == 0);
    uVar4 = *puVar5;
    if ((char)uVar4 == '\0') goto joined_r0x004109eb;
    if ((char)(uVar4 >> 8) == '\0') {
      puVar5 = (uint *)((int)puVar5 + 1);
      goto joined_r0x004109eb;
    }
  }
LAB_004109cf:
  puVar5 = (uint *)((int)puVar3 + -1);
joined_r0x004109eb:
  do {
    if (((uint)param_2 & 3) == 0) {
      do {
        uVar2 = *param_2;
        uVar4 = *param_2;
        param_2 = param_2 + 1;
        if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
          if ((char)uVar4 == '\0') {
LAB_00410a58:
            *(byte *)puVar5 = (byte)uVar4;
            return param_1;
          }
          if ((char)(uVar4 >> 8) == '\0') {
            *(short *)puVar5 = (short)uVar4;
            return param_1;
          }
          if ((uVar4 & 0xff0000) == 0) {
            *(short *)puVar5 = (short)uVar4;
            *(byte *)((int)puVar5 + 2) = 0;
            return param_1;
          }
          if ((uVar4 & 0xff000000) == 0) {
            *puVar5 = uVar4;
            return param_1;
          }
        }
        *puVar5 = uVar4;
        puVar5 = puVar5 + 1;
      } while( true );
    }
    bVar1 = (byte)*param_2;
    uVar4 = (uint)bVar1;
    param_2 = (uint *)((int)param_2 + 1);
    if (bVar1 == 0) goto LAB_00410a58;
    *(byte *)puVar5 = bVar1;
    puVar5 = (uint *)((int)puVar5 + 1);
  } while( true );
}


// ==== _strlen @ 00410a60 ====

/* Library Function - Single Match
    _strlen
   
   Libraries: Visual Studio 1998 Debug, Visual Studio 1998 Release */

size_t __cdecl _strlen(char *_Str)

{
  uint uVar1;
  uint *puVar2;
  uint *puVar3;
  
  puVar2 = (uint *)_Str;
  do {
    if (((uint)puVar2 & 3) == 0) goto LAB_00410a80;
    uVar1 = *puVar2;
    puVar2 = (uint *)((int)puVar2 + 1);
  } while ((char)uVar1 != '\0');
LAB_00410ab3:
  return (size_t)((int)puVar2 + (-1 - (int)_Str));
LAB_00410a80:
  do {
    do {
      puVar3 = puVar2;
      puVar2 = puVar3 + 1;
    } while (((*puVar3 ^ 0xffffffff ^ *puVar3 + 0x7efefeff) & 0x81010100) == 0);
    uVar1 = *puVar3;
    if ((char)uVar1 == '\0') {
      return (int)puVar3 - (int)_Str;
    }
    if ((char)(uVar1 >> 8) == '\0') {
      return (size_t)((int)puVar3 + (1 - (int)_Str));
    }
    if ((uVar1 & 0xff0000) == 0) {
      return (size_t)((int)puVar3 + (2 - (int)_Str));
    }
  } while ((uVar1 & 0xff000000) != 0);
  goto LAB_00410ab3;
}


// ==== FUN_00410adb @ 00410adb ====

int __cdecl FUN_00410adb(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  HMODULE hModule;
  int iVar1;
  
  iVar1 = 0;
  if (DAT_00418310 == (FARPROC)0x0) {
    hModule = LoadLibraryA("user32.dll");
    if (hModule != (HMODULE)0x0) {
      DAT_00418310 = GetProcAddress(hModule,"MessageBoxA");
      if (DAT_00418310 != (FARPROC)0x0) {
        DAT_00418314 = GetProcAddress(hModule,"GetActiveWindow");
        DAT_00418318 = GetProcAddress(hModule,"GetLastActivePopup");
        goto LAB_00410b2a;
      }
    }
    iVar1 = 0;
  }
  else {
LAB_00410b2a:
    if (DAT_00418314 != (FARPROC)0x0) {
      iVar1 = (*DAT_00418314)();
      if ((iVar1 != 0) && (DAT_00418318 != (FARPROC)0x0)) {
        iVar1 = (*DAT_00418318)(iVar1);
      }
    }
    iVar1 = (*DAT_00418310)(iVar1,param_1,param_2,param_3);
  }
  return iVar1;
}


// ==== _strncpy @ 00410b70 ====

/* Library Function - Single Match
    _strncpy
   
   Libraries: Visual Studio 1998 Debug, Visual Studio 1998 Release */

char * __cdecl _strncpy(char *_Dest,char *_Source,size_t _Count)

{
  uint uVar1;
  uint uVar2;
  char cVar3;
  uint uVar4;
  uint *puVar5;
  
  if (_Count == 0) {
    return _Dest;
  }
  puVar5 = (uint *)_Dest;
  if (((uint)_Source & 3) != 0) {
    while( true ) {
      uVar4 = *(uint *)_Source;
      _Source = (char *)((int)_Source + 1);
      *(char *)puVar5 = (char)uVar4;
      puVar5 = (uint *)((int)puVar5 + 1);
      _Count = _Count - 1;
      if (_Count == 0) {
        return _Dest;
      }
      if ((char)uVar4 == '\0') break;
      if (((uint)_Source & 3) == 0) {
        uVar4 = _Count >> 2;
        goto joined_r0x00410bae;
      }
    }
    do {
      if (((uint)puVar5 & 3) == 0) {
        uVar4 = _Count >> 2;
        cVar3 = '\0';
        if (uVar4 == 0) goto LAB_00410beb;
        goto LAB_00410c59;
      }
      *(char *)puVar5 = '\0';
      puVar5 = (uint *)((int)puVar5 + 1);
      _Count = _Count - 1;
    } while (_Count != 0);
    return _Dest;
  }
  uVar4 = _Count >> 2;
  if (uVar4 != 0) {
    do {
      uVar1 = *(uint *)_Source;
      uVar2 = *(uint *)_Source;
      _Source = (char *)((int)_Source + 4);
      if (((uVar1 ^ 0xffffffff ^ uVar1 + 0x7efefeff) & 0x81010100) != 0) {
        if ((char)uVar2 == '\0') {
          *puVar5 = 0;
joined_r0x00410c55:
          while( true ) {
            uVar4 = uVar4 - 1;
            puVar5 = puVar5 + 1;
            if (uVar4 == 0) break;
LAB_00410c59:
            *puVar5 = 0;
          }
          cVar3 = '\0';
          _Count = _Count & 3;
          if (_Count != 0) goto LAB_00410beb;
          return _Dest;
        }
        if ((char)(uVar2 >> 8) == '\0') {
          *puVar5 = uVar2 & 0xff;
          goto joined_r0x00410c55;
        }
        if ((uVar2 & 0xff0000) == 0) {
          *puVar5 = uVar2 & 0xffff;
          goto joined_r0x00410c55;
        }
        if ((uVar2 & 0xff000000) == 0) {
          *puVar5 = uVar2;
          goto joined_r0x00410c55;
        }
      }
      *puVar5 = uVar2;
      puVar5 = puVar5 + 1;
      uVar4 = uVar4 - 1;
joined_r0x00410bae:
    } while (uVar4 != 0);
    _Count = _Count & 3;
    if (_Count == 0) {
      return _Dest;
    }
  }
  do {
    cVar3 = (char)*(uint *)_Source;
    _Source = (char *)((int)_Source + 1);
    *(char *)puVar5 = cVar3;
    puVar5 = (uint *)((int)puVar5 + 1);
    if (cVar3 == '\0') {
      while (_Count = _Count - 1, _Count != 0) {
LAB_00410beb:
        *(char *)puVar5 = cVar3;
        puVar5 = (uint *)((int)puVar5 + 1);
      }
      return _Dest;
    }
    _Count = _Count - 1;
  } while (_Count != 0);
  return _Dest;
}


// ==== FUN_00410c6e @ 00410c6e ====

bool __cdecl FUN_00410c6e(void *param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadReadPtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_00410c8a @ 00410c8a ====

bool __cdecl FUN_00410c8a(LPVOID param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadWritePtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_00410ca6 @ 00410ca6 ====

bool __cdecl FUN_00410ca6(FARPROC param_1)

{
  BOOL BVar1;
  
  BVar1 = IsBadCodePtr(param_1);
  return BVar1 == 0;
}


// ==== FUN_00410cbe @ 00410cbe ====

void FUN_00410cbe(void)

{
  FUN_0040ceb9(10);
  FUN_00411f61(0x16);
                    /* WARNING: Subroutine does not return */
  __exit(3);
}


// ==== FUN_00410cd5 @ 00410cd5 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

int __cdecl FUN_00410cd5(DWORD param_1,char *param_2,uint param_3)

{
  int *piVar1;
  char *pcVar2;
  byte bVar3;
  char cVar4;
  char *pcVar5;
  BOOL BVar6;
  int iVar7;
  char local_418 [1028];
  int local_14;
  DWORD local_10;
  DWORD local_c;
  char *local_8;
  
  if (param_1 < DAT_00419700) {
    piVar1 = &DAT_00419600 + ((int)param_1 >> 5);
    iVar7 = (param_1 & 0x1f) * 8;
    bVar3 = *(byte *)(*piVar1 + 4 + iVar7);
    if ((bVar3 & 1) != 0) {
      local_c = 0;
      local_14 = 0;
      if (param_3 == 0) {
        return 0;
      }
      if ((bVar3 & 0x20) != 0) {
        FUN_004100f5(param_1,0,2);
      }
      if ((*(byte *)((undefined4 *)(*piVar1 + iVar7) + 1) & 0x80) == 0) {
        BVar6 = WriteFile(*(HANDLE *)(*piVar1 + iVar7),param_2,param_3,&local_10,(LPOVERLAPPED)0x0);
        if (BVar6 == 0) {
          param_1 = GetLastError();
        }
        else {
          local_c = local_10;
          param_1 = 0;
        }
LAB_00410dce:
        if (local_c != 0) {
          return local_c - local_14;
        }
        if (param_1 != 0) {
          if (param_1 == 5) {
            _DAT_00418184 = 9;
            _DAT_00418188 = 5;
            return -1;
          }
          FUN_00411984(param_1);
          return -1;
        }
      }
      else {
        local_8 = param_2;
        param_1 = 0;
        if (param_3 != 0) {
          do {
            pcVar5 = local_418;
            do {
              if (param_3 <= (uint)((int)local_8 - (int)param_2)) break;
              pcVar2 = local_8 + 1;
              cVar4 = *local_8;
              local_8 = pcVar2;
              if (cVar4 == '\n') {
                local_14 = local_14 + 1;
                *pcVar5 = '\r';
                pcVar5 = pcVar5 + 1;
              }
              *pcVar5 = cVar4;
              pcVar5 = pcVar5 + 1;
            } while ((int)pcVar5 - (int)local_418 < 0x400);
            BVar6 = WriteFile(*(HANDLE *)(*piVar1 + iVar7),local_418,(int)pcVar5 - (int)local_418,
                              &local_10,(LPOVERLAPPED)0x0);
            if (BVar6 == 0) {
              param_1 = GetLastError();
              goto LAB_00410dce;
            }
            local_c = local_c + local_10;
            if (((int)local_10 < (int)pcVar5 - (int)local_418) ||
               (param_3 <= (uint)((int)local_8 - (int)param_2))) goto LAB_00410dce;
          } while( true );
        }
      }
      if (((*(byte *)(*piVar1 + 4 + iVar7) & 0x40) != 0) && (*param_2 == '\x1a')) {
        return 0;
      }
      _DAT_00418184 = 0x1c;
      _DAT_00418188 = 0;
      return -1;
    }
  }
  _DAT_00418188 = 0;
  _DAT_00418184 = 9;
  return -1;
}


// ==== FUN_00410e82 @ 00410e82 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00410e82(undefined4 *param_1)

{
  void *pvVar1;
  
  _DAT_0041831c = _DAT_0041831c + 1;
  pvVar1 = _malloc(0x1000);
  param_1[2] = pvVar1;
  if (pvVar1 == (void *)0x0) {
    param_1[3] = param_1[3] | 4;
    param_1[2] = param_1 + 5;
    param_1[6] = 2;
  }
  else {
    param_1[3] = param_1[3] | 8;
    param_1[6] = 0x1000;
  }
  param_1[1] = 0;
  *param_1 = param_1[2];
  return;
}


// ==== FUN_00410ec6 @ 00410ec6 ====

byte __cdecl FUN_00410ec6(uint param_1)

{
  if (DAT_00419700 <= param_1) {
    return 0;
  }
  return *(byte *)((&DAT_00419600)[(int)param_1 >> 5] + 4 + (param_1 & 0x1f) * 8) & 0x40;
}


// ==== FUN_00410fa5 @ 00410fa5 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

int __cdecl FUN_00410fa5(LPSTR param_1,WCHAR param_2)

{
  LPSTR lpMultiByteStr;
  int iVar1;
  
  lpMultiByteStr = param_1;
  if (param_1 == (LPSTR)0x0) {
    return 0;
  }
  if (DAT_0041835c == 0) {
    if ((ushort)param_2 < 0x100) {
      *param_1 = (CHAR)param_2;
      return 1;
    }
  }
  else {
    param_1 = (LPSTR)0x0;
    iVar1 = WideCharToMultiByte(DAT_0041836c,0x220,&param_2,1,lpMultiByteStr,DAT_004179d0,
                                (LPCSTR)0x0,(LPBOOL)&param_1);
    if ((iVar1 != 0) && (param_1 == (LPSTR)0x0)) {
      return iVar1;
    }
  }
  _DAT_00418184 = 0x2a;
  return -1;
}


// ==== __aulldiv @ 00411010 ====

/* Library Function - Single Match
    __aulldiv
   
   Library: Visual Studio */

undefined8 __aulldiv(uint param_1,uint param_2,uint param_3,uint param_4)

{
  ulonglong uVar1;
  longlong lVar2;
  uint uVar3;
  int iVar4;
  uint uVar5;
  uint uVar6;
  uint uVar7;
  uint uVar8;
  uint uVar9;
  
  uVar3 = param_1;
  uVar8 = param_4;
  uVar6 = param_2;
  uVar9 = param_3;
  if (param_4 == 0) {
    uVar3 = param_2 / param_3;
    iVar4 = (int)(((ulonglong)param_2 % (ulonglong)param_3 << 0x20 | (ulonglong)param_1) /
                 (ulonglong)param_3);
  }
  else {
    do {
      uVar5 = uVar8 >> 1;
      uVar9 = uVar9 >> 1 | (uint)((uVar8 & 1) != 0) << 0x1f;
      uVar7 = uVar6 >> 1;
      uVar3 = uVar3 >> 1 | (uint)((uVar6 & 1) != 0) << 0x1f;
      uVar8 = uVar5;
      uVar6 = uVar7;
    } while (uVar5 != 0);
    uVar1 = CONCAT44(uVar7,uVar3) / (ulonglong)uVar9;
    iVar4 = (int)uVar1;
    lVar2 = (ulonglong)param_3 * (uVar1 & 0xffffffff);
    uVar3 = (uint)((ulonglong)lVar2 >> 0x20);
    uVar8 = uVar3 + iVar4 * param_4;
    if (((CARRY4(uVar3,iVar4 * param_4)) || (param_2 < uVar8)) ||
       ((param_2 <= uVar8 && (param_1 < (uint)lVar2)))) {
      iVar4 = iVar4 + -1;
    }
    uVar3 = 0;
  }
  return CONCAT44(uVar3,iVar4);
}


// ==== __aullrem @ 00411080 ====

/* Library Function - Single Match
    __aullrem
   
   Library: Visual Studio */

undefined8 __aullrem(uint param_1,uint param_2,uint param_3,uint param_4)

{
  ulonglong uVar1;
  longlong lVar2;
  uint uVar3;
  uint uVar4;
  uint uVar5;
  int iVar6;
  int iVar7;
  uint uVar8;
  uint uVar9;
  uint uVar10;
  bool bVar11;
  
  uVar3 = param_1;
  uVar4 = param_4;
  uVar9 = param_2;
  uVar10 = param_3;
  if (param_4 == 0) {
    iVar6 = (int)(((ulonglong)param_2 % (ulonglong)param_3 << 0x20 | (ulonglong)param_1) %
                 (ulonglong)param_3);
    iVar7 = 0;
  }
  else {
    do {
      uVar5 = uVar4 >> 1;
      uVar10 = uVar10 >> 1 | (uint)((uVar4 & 1) != 0) << 0x1f;
      uVar8 = uVar9 >> 1;
      uVar3 = uVar3 >> 1 | (uint)((uVar9 & 1) != 0) << 0x1f;
      uVar4 = uVar5;
      uVar9 = uVar8;
    } while (uVar5 != 0);
    uVar1 = CONCAT44(uVar8,uVar3) / (ulonglong)uVar10;
    uVar3 = (int)uVar1 * param_4;
    lVar2 = (uVar1 & 0xffffffff) * (ulonglong)param_3;
    uVar9 = (uint)((ulonglong)lVar2 >> 0x20);
    uVar4 = (uint)lVar2;
    uVar10 = uVar9 + uVar3;
    if (((CARRY4(uVar9,uVar3)) || (param_2 < uVar10)) || ((param_2 <= uVar10 && (param_1 < uVar4))))
    {
      bVar11 = uVar4 < param_3;
      uVar4 = uVar4 - param_3;
      uVar10 = (uVar10 - param_4) - (uint)bVar11;
    }
    iVar6 = -(uVar4 - param_1);
    iVar7 = -(uint)(uVar4 - param_1 != 0) - ((uVar10 - param_2) - (uint)(uVar4 < param_1));
  }
  return CONCAT44(iVar7,iVar6);
}


// ==== FUN_004110f5 @ 004110f5 ====

uint __thiscall FUN_004110f5(void *this,uint param_1,uint param_2)

{
  uint uVar1;
  undefined2 in_FPUControlWord;
  undefined4 local_8;
  
  local_8 = CONCAT22((short)((uint)this >> 0x10),in_FPUControlWord);
  uVar1 = FUN_00411140(local_8);
  uVar1 = uVar1 & ~param_2 | param_1 & param_2;
  FUN_004111d2(uVar1);
  return uVar1;
}


// ==== FUN_0041112a @ 0041112a ====

void __thiscall FUN_0041112a(void *this,uint param_1,uint param_2)

{
  FUN_004110f5(this,param_1,param_2 & 0xfff7ffff);
  return;
}


// ==== FUN_00411140 @ 00411140 ====

uint __cdecl FUN_00411140(uint param_1)

{
  uint uVar1;
  uint uVar2;
  
  uVar1 = 0;
  if ((param_1 & 1) != 0) {
    uVar1 = 0x10;
  }
  if ((param_1 & 4) != 0) {
    uVar1 = uVar1 | 8;
  }
  if ((param_1 & 8) != 0) {
    uVar1 = uVar1 | 4;
  }
  if ((param_1 & 0x10) != 0) {
    uVar1 = uVar1 | 2;
  }
  if ((param_1 & 0x20) != 0) {
    uVar1 = uVar1 | 1;
  }
  if ((param_1 & 2) != 0) {
    uVar1 = uVar1 | 0x80000;
  }
  uVar2 = param_1 & 0xc00;
  if (uVar2 != 0) {
    if (uVar2 == 0x400) {
      uVar1 = uVar1 | 0x100;
    }
    else if (uVar2 == 0x800) {
      uVar1 = uVar1 | 0x200;
    }
    else if (uVar2 == 0xc00) {
      uVar1 = uVar1 | 0x300;
    }
  }
  if ((param_1 & 0x300) == 0) {
    uVar1 = uVar1 | 0x20000;
  }
  else if ((param_1 & 0x300) == 0x200) {
    uVar1 = uVar1 | 0x10000;
  }
  if ((param_1 & 0x1000) != 0) {
    uVar1 = uVar1 | 0x40000;
  }
  return uVar1;
}


// ==== FUN_004111d2 @ 004111d2 ====

uint __cdecl FUN_004111d2(uint param_1)

{
  uint uVar1;
  uint uVar2;
  
  uVar1 = (uint)((param_1 & 0x10) != 0);
  if ((param_1 & 8) != 0) {
    uVar1 = uVar1 | 4;
  }
  if ((param_1 & 4) != 0) {
    uVar1 = uVar1 | 8;
  }
  if ((param_1 & 2) != 0) {
    uVar1 = uVar1 | 0x10;
  }
  if ((param_1 & 1) != 0) {
    uVar1 = uVar1 | 0x20;
  }
  if ((param_1 & 0x80000) != 0) {
    uVar1 = uVar1 | 2;
  }
  uVar2 = param_1 & 0x300;
  if (uVar2 != 0) {
    if (uVar2 == 0x100) {
      uVar1 = uVar1 | 0x400;
    }
    else if (uVar2 == 0x200) {
      uVar1 = uVar1 | 0x800;
    }
    else if (uVar2 == 0x300) {
      uVar1 = uVar1 | 0xc00;
    }
  }
  if ((param_1 & 0x30000) == 0) {
    uVar1 = uVar1 | 0x300;
  }
  else if ((param_1 & 0x30000) == 0x10000) {
    uVar1 = uVar1 | 0x200;
  }
  if ((param_1 & 0x40000) != 0) {
    uVar1 = uVar1 | 0x1000;
  }
  return uVar1;
}


// ==== FUN_0041125b @ 0041125b ====

uint __thiscall FUN_0041125b(void *this,int param_1,uint param_2)

{
  BOOL BVar1;
  int iVar2;
  undefined4 local_8;
  
  if (param_1 + 1U < 0x101) {
    param_1._2_2_ = *(ushort *)(PTR_DAT_004177c0 + param_1 * 2);
  }
  else {
    if ((PTR_DAT_004177c0[(param_1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      local_8 = CONCAT31((int3)((uint)this >> 8),(char)param_1) & 0xffff00ff;
      iVar2 = 1;
    }
    else {
      local_8._0_2_ = CONCAT11((char)param_1,(char)((uint)param_1 >> 8));
      local_8 = CONCAT22((short)((uint)this >> 0x10),(undefined2)local_8) & 0xff00ffff;
      iVar2 = 2;
    }
    BVar1 = FUN_00411e18(1,(LPCSTR)&local_8,iVar2,(LPWORD)((int)&param_1 + 2),0,0,1);
    if (BVar1 == 0) {
      return 0;
    }
  }
  return param_1._2_2_ & param_2;
}


// ==== FUN_004112d0 @ 004112d0 ====

uint __thiscall FUN_004112d0(void *this,uint param_1)

{
  uint uVar1;
  uint uVar2;
  int iVar3;
  void *local_8;
  
  uVar1 = param_1;
  if (DAT_0041835c == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      uVar1 = param_1 + 0x20;
    }
  }
  else {
    iVar3 = 1;
    local_8 = this;
    if ((int)param_1 < 0x100) {
      if (DAT_004179d0 < 2) {
        uVar2 = (byte)PTR_DAT_004177c0[param_1 * 2] & 1;
      }
      else {
        uVar2 = FUN_0041125b(this,param_1,1);
      }
      if (uVar2 == 0) {
        return uVar1;
      }
    }
    if ((PTR_DAT_004177c0[((int)uVar1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      param_1 = CONCAT31((int3)(param_1 >> 8),(char)uVar1) & 0xffff00ff;
    }
    else {
      uVar2 = param_1 >> 0x10;
      param_1._0_2_ = CONCAT11((char)uVar1,(char)(uVar1 >> 8));
      param_1 = CONCAT22((short)uVar2,(undefined2)param_1) & 0xff00ffff;
      iVar3 = 2;
    }
    iVar3 = FUN_00411bc9(DAT_0041835c,0x100,(char *)&param_1,iVar3,(LPWSTR)&local_8,3,0,1);
    if (iVar3 != 0) {
      if (iVar3 == 1) {
        uVar1 = (uint)local_8 & 0xff;
      }
      else {
        uVar1 = (uint)local_8 & 0xffff;
      }
    }
  }
  return uVar1;
}


// ==== FUN_0041139b @ 0041139b ====

undefined4 __cdecl FUN_0041139b(int param_1,int param_2)

{
  int *piVar1;
  int iVar2;
  
  if ((*(uint *)(param_1 + (param_2 / 0x20) * 4) & ~(-1 << (0x1fU - (char)(param_2 % 0x20) & 0x1f)))
      != 0) {
    return 0;
  }
  iVar2 = param_2 / 0x20 + 1;
  if (iVar2 < 3) {
    piVar1 = (int *)(param_1 + iVar2 * 4);
    do {
      if (*piVar1 != 0) {
        return 0;
      }
      iVar2 = iVar2 + 1;
      piVar1 = piVar1 + 1;
    } while (iVar2 < 3);
  }
  return 1;
}


// ==== FUN_004113e4 @ 004113e4 ====

void __cdecl FUN_004113e4(int param_1,int param_2)

{
  int iVar1;
  int iVar2;
  uint *puVar3;
  
  puVar3 = (uint *)(param_1 + (param_2 / 0x20) * 4);
  iVar1 = FUN_004121a8(*puVar3,1 << (0x1fU - (char)(param_2 % 0x20) & 0x1f),puVar3);
  iVar2 = param_2 / 0x20 + -1;
  if (-1 < iVar2) {
    puVar3 = (uint *)(param_1 + iVar2 * 4);
    do {
      if (iVar1 == 0) {
        return;
      }
      iVar1 = FUN_004121a8(*puVar3,1,puVar3);
      iVar2 = iVar2 + -1;
      puVar3 = puVar3 + -1;
    } while (-1 < iVar2);
  }
  return;
}


// ==== FUN_0041143a @ 0041143a ====

undefined4 __cdecl FUN_0041143a(int param_1,int param_2)

{
  uint *puVar1;
  int iVar2;
  byte bVar3;
  int iVar4;
  undefined4 *puVar5;
  undefined4 local_8;
  
  local_8 = 0;
  puVar1 = (uint *)(param_1 + (param_2 / 0x20) * 4);
  bVar3 = 0x1f - (char)(param_2 % 0x20);
  if (((*puVar1 & 1 << (bVar3 & 0x1f)) != 0) &&
     (iVar2 = FUN_0041139b(param_1,param_2 + 1), iVar2 == 0)) {
    local_8 = FUN_004113e4(param_1,param_2 + -1);
  }
  *puVar1 = *puVar1 & -1 << (bVar3 & 0x1f);
  iVar2 = param_2 / 0x20 + 1;
  if (iVar2 < 3) {
    puVar5 = (undefined4 *)(param_1 + iVar2 * 4);
    for (iVar4 = 3 - iVar2; iVar4 != 0; iVar4 = iVar4 + -1) {
      *puVar5 = 0;
      puVar5 = puVar5 + 1;
    }
  }
  return local_8;
}


// ==== FUN_004114c6 @ 004114c6 ====

void __cdecl FUN_004114c6(int param_1,undefined4 *param_2)

{
  int iVar1;
  int iVar2;
  
  iVar1 = param_1 - (int)param_2;
  iVar2 = 3;
  do {
    *(undefined4 *)(iVar1 + (int)param_2) = *param_2;
    param_2 = param_2 + 1;
    iVar2 = iVar2 + -1;
  } while (iVar2 != 0);
  return;
}


// ==== FUN_004114e1 @ 004114e1 ====

void __cdecl FUN_004114e1(undefined4 *param_1)

{
  *param_1 = 0;
  param_1[1] = 0;
  param_1[2] = 0;
  return;
}


// ==== FUN_004114ed @ 004114ed ====

undefined4 __cdecl FUN_004114ed(int *param_1)

{
  int iVar1;
  
  iVar1 = 0;
  do {
    if (*param_1 != 0) {
      return 0;
    }
    iVar1 = iVar1 + 1;
    param_1 = param_1 + 1;
  } while (iVar1 < 3);
  return 1;
}


// ==== FUN_00411508 @ 00411508 ====

void __cdecl FUN_00411508(uint *param_1,uint param_2)

{
  uint uVar1;
  int iVar2;
  byte bVar3;
  int iVar4;
  int iVar5;
  uint *puVar6;
  int local_8;
  
  local_8 = 3;
  iVar2 = (int)param_2 / 0x20;
  iVar5 = (int)param_2 % 0x20;
  param_2 = 0;
  bVar3 = (byte)iVar5;
  puVar6 = param_1;
  do {
    uVar1 = *puVar6;
    *puVar6 = uVar1 >> (bVar3 & 0x1f) | param_2;
    puVar6 = puVar6 + 1;
    param_2 = (uVar1 & ~(-1 << (bVar3 & 0x1f))) << (0x20 - bVar3 & 0x1f);
    local_8 = local_8 + -1;
  } while (local_8 != 0);
  iVar5 = 2;
  iVar4 = 8;
  do {
    if (iVar5 < iVar2) {
      *(undefined4 *)(iVar4 + (int)param_1) = 0;
    }
    else {
      *(undefined4 *)(iVar4 + (int)param_1) = *(undefined4 *)(iVar4 + iVar2 * -4 + (int)param_1);
    }
    iVar5 = iVar5 + -1;
    iVar4 = iVar4 + -4;
  } while (-1 < iVar4);
  return;
}


// ==== FUN_00411595 @ 00411595 ====

undefined4 __cdecl FUN_00411595(ushort *param_1,uint *param_2,int *param_3)

{
  ushort uVar1;
  int iVar2;
  uint uVar3;
  int iVar4;
  undefined4 uVar5;
  undefined4 local_1c [3];
  uint local_10;
  uint local_c;
  int local_8;
  
  uVar1 = param_1[5];
  local_10 = *(uint *)(param_1 + 3);
  local_c = *(uint *)(param_1 + 1);
  uVar3 = uVar1 & 0x7fff;
  iVar4 = uVar3 - 0x3fff;
  local_8 = (uint)*param_1 << 0x10;
  if (iVar4 == -0x3fff) {
    iVar4 = 0;
    iVar2 = FUN_004114ed((int *)&local_10);
    if (iVar2 != 0) {
LAB_004116c1:
      uVar5 = 0;
      goto LAB_004116c3;
    }
    FUN_004114e1(&local_10);
  }
  else {
    FUN_004114c6((int)local_1c,&local_10);
    iVar2 = FUN_0041143a((int)&local_10,param_3[2]);
    if (iVar2 != 0) {
      iVar4 = uVar3 - 0x3ffe;
    }
    iVar2 = param_3[1];
    if (iVar4 < iVar2 - param_3[2]) {
      FUN_004114e1(&local_10);
    }
    else {
      if (iVar2 < iVar4) {
        if (*param_3 <= iVar4) {
          FUN_004114e1(&local_10);
          local_10 = local_10 | 0x80000000;
          FUN_00411508(&local_10,param_3[3]);
          iVar4 = param_3[5] + *param_3;
          uVar5 = 1;
          goto LAB_004116c3;
        }
        local_10 = local_10 & 0x7fffffff;
        iVar4 = param_3[5] + iVar4;
        FUN_00411508(&local_10,param_3[3]);
        goto LAB_004116c1;
      }
      FUN_004114c6((int)&local_10,local_1c);
      FUN_00411508(&local_10,iVar2 - iVar4);
      FUN_0041143a((int)&local_10,param_3[2]);
      FUN_00411508(&local_10,param_3[3] + 1);
    }
  }
  iVar4 = 0;
  uVar5 = 2;
LAB_004116c3:
  local_10 = iVar4 << (0x1fU - (char)param_3[3] & 0x1f) |
             -(uint)((uVar1 & 0x8000) != 0) & 0x80000000 | local_10;
  if (param_3[4] == 0x40) {
    param_2[1] = local_10;
    *param_2 = local_c;
  }
  else if (param_3[4] == 0x20) {
    *param_2 = local_10;
  }
  return uVar5;
}


// ==== FUN_00411701 @ 00411701 ====

void __cdecl FUN_00411701(ushort *param_1,uint *param_2)

{
  FUN_00411595(param_1,param_2,(int *)&DAT_004179e0);
  return;
}


// ==== FUN_00411717 @ 00411717 ====

void __cdecl FUN_00411717(ushort *param_1,uint *param_2)

{
  FUN_00411595(param_1,param_2,(int *)&DAT_004179f8);
  return;
}


// ==== FUN_0041172d @ 0041172d ====

void __thiscall FUN_0041172d(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_00412349(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_00411701(local_10,param_1);
  return;
}


// ==== FUN_0041175a @ 0041175a ====

void __thiscall FUN_0041175a(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_00412349(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_00411717(local_10,param_1);
  return;
}


// ==== FUN_00411787 @ 00411787 ====

void __cdecl FUN_00411787(char *param_1,int param_2,int param_3)

{
  char *_Str;
  char *pcVar1;
  char *pcVar2;
  size_t sVar3;
  char *pcVar4;
  char cVar5;
  
  pcVar1 = param_1;
  pcVar4 = *(char **)(param_3 + 0xc);
  _Str = param_1 + 1;
  *param_1 = '0';
  pcVar2 = _Str;
  if (0 < param_2) {
    param_1 = (char *)param_2;
    param_2 = 0;
    do {
      cVar5 = *pcVar4;
      if (cVar5 == '\0') {
        cVar5 = '0';
      }
      else {
        pcVar4 = pcVar4 + 1;
      }
      *pcVar2 = cVar5;
      pcVar2 = pcVar2 + 1;
      param_1 = param_1 + -1;
    } while (param_1 != (char *)0x0);
  }
  *pcVar2 = '\0';
  if ((-1 < param_2) && ('4' < *pcVar4)) {
    while (pcVar2 = pcVar2 + -1, *pcVar2 == '9') {
      *pcVar2 = '0';
    }
    *pcVar2 = *pcVar2 + '\x01';
  }
  if (*pcVar1 == '1') {
    *(int *)(param_3 + 4) = *(int *)(param_3 + 4) + 1;
  }
  else {
    sVar3 = _strlen(_Str);
    FUN_0040bf70((undefined4 *)pcVar1,(undefined4 *)_Str,sVar3 + 1);
  }
  return;
}


// ==== FUN_004117fe @ 004117fe ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined * FUN_004117fe(void)

{
  undefined4 in_stack_ffffffd8;
  undefined2 uVar1;
  uint local_10;
  uint uStack_c;
  undefined2 uStack_8;
  
  uVar1 = (undefined2)((uint)in_stack_ffffffd8 >> 0x10);
  FUN_00411862(&local_10,(uint *)&stack0x00000004);
  _DAT_00418348 = FUN_0041281a(local_10,uStack_c,CONCAT22(uVar1,uStack_8),0x11,0,&DAT_00418320);
  _DAT_00418340 = (int)DAT_00418322;
  _DAT_00418344 = (int)DAT_00418320;
  _DAT_0041834c = &DAT_00418324;
  return &DAT_00418340;
}


// ==== FUN_00411862 @ 00411862 ====

void __cdecl FUN_00411862(uint *param_1,uint *param_2)

{
  ushort uVar1;
  uint uVar2;
  uint uVar3;
  int iVar4;
  uint local_8;
  
  uVar1 = *(ushort *)((int)param_2 + 6);
  uVar3 = (uVar1 & 0x7ff0) >> 4;
  uVar2 = *param_2;
  local_8 = 0x80000000;
  if (uVar3 == 0) {
    if (((param_2[1] & 0xfffff) == 0) && (uVar2 == 0)) {
      param_1[1] = 0;
      *param_1 = 0;
      *(undefined2 *)(param_1 + 2) = 0;
      return;
    }
    iVar4 = 0x3c01;
    local_8 = 0;
  }
  else if (uVar3 == 0x7ff) {
    iVar4 = 0x7fff;
  }
  else {
    iVar4 = uVar3 + 0x3c00;
  }
  local_8 = uVar2 >> 0x15 | (param_2[1] & 0xfffff) << 0xb | local_8;
  param_1[1] = local_8;
  *param_1 = uVar2 << 0xb;
  while ((local_8 & 0x80000000) == 0) {
    local_8 = *param_1 >> 0x1f | local_8 * 2;
    *param_1 = *param_1 * 2;
    param_1[1] = local_8;
    iVar4 = iVar4 + 0xffff;
  }
  *(ushort *)(param_1 + 2) = uVar1 & 0x8000 | (ushort)iVar4;
  return;
}


// ==== _memset @ 00411920 ====

/* Library Function - Single Match
    _memset
   
   Libraries: Visual Studio 1998 Debug, Visual Studio 1998 Release */

void * __cdecl _memset(void *_Dst,int _Val,size_t _Size)

{
  uint uVar1;
  uint uVar2;
  size_t sVar3;
  uint *puVar4;
  
  if (_Size == 0) {
    return _Dst;
  }
  uVar1 = _Val & 0xff;
  puVar4 = _Dst;
  if (3 < _Size) {
    uVar2 = -(int)_Dst & 3;
    sVar3 = _Size;
    if (uVar2 != 0) {
      sVar3 = _Size - uVar2;
      do {
        *(undefined1 *)puVar4 = (undefined1)_Val;
        puVar4 = (uint *)((int)puVar4 + 1);
        uVar2 = uVar2 - 1;
      } while (uVar2 != 0);
    }
    uVar1 = uVar1 * 0x1010101;
    _Size = sVar3 & 3;
    uVar2 = sVar3 >> 2;
    if (uVar2 != 0) {
      for (; uVar2 != 0; uVar2 = uVar2 - 1) {
        *puVar4 = uVar1;
        puVar4 = puVar4 + 1;
      }
      if (_Size == 0) {
        return _Dst;
      }
    }
  }
  do {
    *(char *)puVar4 = (char)uVar1;
    puVar4 = (uint *)((int)puVar4 + 1);
    _Size = _Size - 1;
  } while (_Size != 0);
  return _Dst;
}


// ==== FUN_00411978 @ 00411978 ====

void FUN_00411978(void)

{
  __amsg_exit(2);
  return;
}


// ==== FUN_00411981 @ 00411981 ====

undefined4 FUN_00411981(void)

{
  return 0;
}


// ==== FUN_00411984 @ 00411984 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00411984(uint param_1)

{
  uint *puVar1;
  int iVar2;
  
  iVar2 = 0;
  _DAT_00418188 = param_1;
  puVar1 = &DAT_00417a18;
  do {
    if (param_1 == *puVar1) {
      _DAT_00418184 = *(undefined4 *)(iVar2 * 8 + 0x417a1c);
      return;
    }
    puVar1 = puVar1 + 2;
    iVar2 = iVar2 + 1;
  } while ((int)puVar1 < 0x417b80);
  if ((0x12 < param_1) && (param_1 < 0x25)) {
    _DAT_00418184 = 0xd;
    return;
  }
  if ((param_1 < 0xbc) || (_DAT_00418184 = 8, 0xca < param_1)) {
    _DAT_00418184 = 0x16;
  }
  return;
}


// ==== FUN_004119eb @ 004119eb ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_004119eb(uint param_1)

{
  int *piVar1;
  int iVar2;
  DWORD nStdHandle;
  
  if (param_1 < DAT_00419700) {
    iVar2 = (param_1 & 0x1f) * 8;
    piVar1 = (int *)((&DAT_00419600)[(int)param_1 >> 5] + iVar2);
    if (((*(byte *)(piVar1 + 1) & 1) != 0) && (*piVar1 != -1)) {
      if (DAT_00417120 == 1) {
        if (param_1 == 0) {
          nStdHandle = 0xfffffff6;
        }
        else if (param_1 == 1) {
          nStdHandle = 0xfffffff5;
        }
        else {
          if (param_1 != 2) goto LAB_00411a44;
          nStdHandle = 0xfffffff4;
        }
        SetStdHandle(nStdHandle,(HANDLE)0x0);
      }
LAB_00411a44:
      *(undefined4 *)((&DAT_00419600)[(int)param_1 >> 5] + iVar2) = 0xffffffff;
      return 0;
    }
  }
  _DAT_00418188 = 0;
  _DAT_00418184 = 9;
  return 0xffffffff;
}


// ==== FUN_00411a65 @ 00411a65 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_00411a65(uint param_1)

{
  if ((param_1 < DAT_00419700) &&
     ((*(byte *)((&DAT_00419600)[(int)param_1 >> 5] + 4 + (param_1 & 0x1f) * 8) & 1) != 0)) {
    return *(undefined4 *)((&DAT_00419600)[(int)param_1 >> 5] + (param_1 & 0x1f) * 8);
  }
  _DAT_00418188 = 0;
  _DAT_00418184 = 9;
  return 0xffffffff;
}


// ==== FUN_00411aa2 @ 00411aa2 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_00411aa2(uint param_1)

{
  HANDLE hFile;
  BOOL BVar1;
  DWORD DVar2;
  
  DVar2 = _DAT_00418188;
  if ((param_1 < DAT_00419700) &&
     ((*(byte *)((&DAT_00419600)[(int)param_1 >> 5] + 4 + (param_1 & 0x1f) * 8) & 1) != 0)) {
    hFile = (HANDLE)FUN_00411a65(param_1);
    BVar1 = FlushFileBuffers(hFile);
    if (BVar1 == 0) {
      DVar2 = GetLastError();
    }
    else {
      DVar2 = 0;
    }
    if (DVar2 == 0) {
      return 0;
    }
  }
  _DAT_00418188 = DVar2;
  _DAT_00418184 = 9;
  return 0xffffffff;
}


// ==== FUN_00411af9 @ 00411af9 ====

void __cdecl FUN_00411af9(uint param_1,int *param_2,ushort *param_3)

{
  bool bVar1;
  undefined3 extraout_var;
  int iVar2;
  uint uVar3;
  uint local_5c [10];
  undefined8 local_34;
  uint local_24;
  
  param_3 = (ushort *)(uint)*param_3;
  iVar2 = *param_2;
  if (iVar2 == 1) {
LAB_00411b3e:
    uVar3 = 8;
  }
  else if (iVar2 == 2) {
    uVar3 = 4;
  }
  else if (iVar2 == 3) {
    uVar3 = 0x11;
  }
  else if (iVar2 == 4) {
    uVar3 = 0x12;
  }
  else {
    if (iVar2 == 5) goto LAB_00411b3e;
    if (iVar2 == 7) {
      *param_2 = 1;
      goto LAB_00411b94;
    }
    if (iVar2 != 8) goto LAB_00411b94;
    uVar3 = 0x10;
  }
  bVar1 = FUN_0040fa07(uVar3,(double *)(param_2 + 6),(uint)param_3);
  if (CONCAT31(extraout_var,bVar1) == 0) {
    if (((param_1 == 0x10) || (param_1 == 0x16)) || (param_1 == 0x1d)) {
      local_34 = *(undefined8 *)(param_2 + 4);
      local_24 = local_24 & 0xffffffe3 | 3;
    }
    else {
      local_24 = local_24 & 0xfffffffe;
    }
    FUN_0040f754(local_5c,(uint *)&param_3,uVar3,param_1,(undefined8 *)(param_2 + 2),
                 (undefined8 *)(param_2 + 6));
  }
LAB_00411b94:
  FUN_0040fe91();
  if (((*param_2 != 8) && (DAT_00417a10 == 0)) && (iVar2 = FUN_00411981(), iVar2 != 0)) {
    return;
  }
  FUN_0040fca6(*param_2);
  return;
}


// ==== FUN_00411bc9 @ 00411bc9 ====

int __cdecl
FUN_00411bc9(LCID param_1,uint param_2,char *param_3,int param_4,LPWSTR param_5,int param_6,
            UINT param_7,int param_8)

{
  int iVar1;
  int iVar2;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_004149e0;
  puStack_10 = &LAB_0040cda8;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  if (DAT_00418374 == 0) {
    ExceptionList = &local_14;
    iVar1 = LCMapStringW(0,0x100,L"",1,(LPWSTR)0x0,0);
    if (iVar1 == 0) {
      iVar1 = LCMapStringA(0,0x100,"",1,(LPSTR)0x0,0);
      if (iVar1 == 0) {
        ExceptionList = local_14;
        return 0;
      }
      DAT_00418374 = 2;
    }
    else {
      DAT_00418374 = 1;
    }
  }
  if (0 < param_4) {
    param_4 = FUN_00411ded(param_3,param_4);
  }
  if (DAT_00418374 == 2) {
    iVar1 = LCMapStringA(param_1,param_2,param_3,param_4,(LPSTR)param_5,param_6);
    ExceptionList = local_14;
    return iVar1;
  }
  if (DAT_00418374 == 1) {
    if (param_7 == 0) {
      param_7 = DAT_0041836c;
    }
    iVar1 = MultiByteToWideChar(param_7,(-(uint)(param_8 != 0) & 8) + 1,param_3,param_4,(LPWSTR)0x0,
                                0);
    if (iVar1 != 0) {
      local_8 = 0;
      FUN_0040c400();
      local_8 = 0xffffffff;
      if ((&stack0x00000000 != (undefined1 *)0x3c) &&
         (iVar2 = MultiByteToWideChar(param_7,1,param_3,param_4,(LPWSTR)&stack0xffffffc4,iVar1),
         iVar2 != 0)) {
        iVar2 = LCMapStringW(param_1,param_2,(LPCWSTR)&stack0xffffffc4,iVar1,(LPWSTR)0x0,0);
        if (iVar2 != 0) {
          if ((param_2 & 0x400) == 0) {
            local_8 = 1;
            FUN_0040c400();
            local_8 = 0xffffffff;
            if (&stack0x00000000 == (undefined1 *)0x3c) {
              ExceptionList = local_14;
              return 0;
            }
            iVar1 = LCMapStringW(param_1,param_2,(LPCWSTR)&stack0xffffffc4,iVar1,
                                 (LPWSTR)&stack0xffffffc4,iVar2);
            if (iVar1 == 0) {
              ExceptionList = local_14;
              return 0;
            }
            if (param_6 == 0) {
              param_6 = 0;
              param_5 = (LPWSTR)0x0;
            }
            iVar2 = WideCharToMultiByte(param_7,0x220,(LPCWSTR)&stack0xffffffc4,iVar2,(LPSTR)param_5
                                        ,param_6,(LPCSTR)0x0,(LPBOOL)0x0);
            iVar1 = iVar2;
          }
          else {
            if (param_6 == 0) {
              ExceptionList = local_14;
              return iVar2;
            }
            if (param_6 < iVar2) {
              ExceptionList = local_14;
              return 0;
            }
            iVar1 = LCMapStringW(param_1,param_2,(LPCWSTR)&stack0xffffffc4,iVar1,param_5,param_6);
          }
          if (iVar1 != 0) {
            ExceptionList = local_14;
            return iVar2;
          }
        }
      }
    }
  }
  ExceptionList = local_14;
  return 0;
}


// ==== FUN_00411ded @ 00411ded ====

int __cdecl FUN_00411ded(char *param_1,int param_2)

{
  char *pcVar1;
  int iVar2;
  
  iVar2 = param_2;
  for (pcVar1 = param_1; (iVar2 != 0 && (iVar2 = iVar2 + -1, *pcVar1 != '\0')); pcVar1 = pcVar1 + 1)
  {
  }
  if (*pcVar1 != '\0') {
    return param_2;
  }
  return (int)pcVar1 - (int)param_1;
}


// ==== FUN_00411e18 @ 00411e18 ====

BOOL __cdecl
FUN_00411e18(DWORD param_1,LPCSTR param_2,int param_3,LPWORD param_4,UINT param_5,LCID param_6,
            int param_7)

{
  undefined1 *puVar1;
  BOOL BVar2;
  int iVar3;
  WORD local_20 [2];
  undefined1 *local_1c;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_004149f8;
  puStack_10 = &LAB_0040cda8;
  local_14 = ExceptionList;
  local_1c = &stack0xffffffc8;
  iVar3 = DAT_00418378;
  ExceptionList = &local_14;
  puVar1 = &stack0xffffffc8;
  if (DAT_00418378 == 0) {
    ExceptionList = &local_14;
    BVar2 = GetStringTypeW(1,L"",1,local_20);
    iVar3 = 1;
    puVar1 = local_1c;
    if (BVar2 == 0) {
      BVar2 = GetStringTypeA(0,1,"",1,local_20);
      if (BVar2 == 0) {
        ExceptionList = local_14;
        return 0;
      }
      iVar3 = 2;
      puVar1 = local_1c;
    }
  }
  local_1c = puVar1;
  DAT_00418378 = iVar3;
  if (DAT_00418378 != 2) {
    if (DAT_00418378 == 1) {
      if (param_5 == 0) {
        param_5 = DAT_0041836c;
      }
      iVar3 = MultiByteToWideChar(param_5,(-(uint)(param_7 != 0) & 8) + 1,param_2,param_3,
                                  (LPWSTR)0x0,0);
      if (iVar3 != 0) {
        local_8 = 0;
        FUN_0040c400();
        local_1c = &stack0xffffffc8;
        _memset(&stack0xffffffc8,0,iVar3 * 2);
        local_8 = 0xffffffff;
        if ((&stack0x00000000 != (undefined1 *)0x38) &&
           (iVar3 = MultiByteToWideChar(param_5,1,param_2,param_3,(LPWSTR)&stack0xffffffc8,iVar3),
           iVar3 != 0)) {
          BVar2 = GetStringTypeW(param_1,(LPCWSTR)&stack0xffffffc8,iVar3,param_4);
          ExceptionList = local_14;
          return BVar2;
        }
      }
    }
    ExceptionList = local_14;
    return 0;
  }
  if (param_6 == 0) {
    param_6 = DAT_0041835c;
  }
  BVar2 = GetStringTypeA(param_6,param_1,param_2,param_3,param_4);
  ExceptionList = local_14;
  return BVar2;
}


// ==== FUN_00411f61 @ 00411f61 ====

undefined4 __cdecl FUN_00411f61(int param_1)

{
  int iVar1;
  int iVar2;
  undefined4 *puVar3;
  int iVar4;
  int iVar5;
  code *pcVar6;
  
  iVar2 = param_1;
  if (param_1 == 2) {
    puVar3 = &DAT_0041837c;
    pcVar6 = DAT_0041837c;
  }
  else if (((param_1 == 4) || (param_1 == 8)) || (param_1 == 0xb)) {
    puVar3 = FUN_0041208e(param_1);
    pcVar6 = (code *)puVar3[2];
    puVar3 = puVar3 + 2;
  }
  else if (param_1 == 0xf) {
    puVar3 = &DAT_00418388;
    pcVar6 = DAT_00418388;
  }
  else if (param_1 == 0x15) {
    puVar3 = &DAT_00418380;
    pcVar6 = DAT_00418380;
  }
  else {
    if (param_1 != 0x16) {
      return 0xffffffff;
    }
    puVar3 = &DAT_00418384;
    pcVar6 = DAT_00418384;
  }
  iVar1 = DAT_004181d0;
  iVar4 = DAT_00417204;
  if (pcVar6 == (code *)0x1) {
    return 0;
  }
  if (pcVar6 == (code *)0x0) {
                    /* WARNING: Subroutine does not return */
    __exit(3);
  }
  if (((param_1 == 8) || (param_1 == 0xb)) || (iVar5 = param_1, param_1 == 4)) {
    DAT_004181d0 = 0;
    iVar5 = iVar1;
    if (param_1 == 8) {
      DAT_00417204 = 0x8c;
      param_1 = iVar4;
      goto LAB_00412025;
    }
LAB_00412051:
    *puVar3 = 0;
    if (iVar2 != 8) {
      (*pcVar6)(iVar2);
      if ((iVar2 != 0xb) && (iVar2 != 4)) {
        return 0;
      }
      goto LAB_00412074;
    }
  }
  else {
LAB_00412025:
    if (iVar2 != 8) goto LAB_00412051;
    if (DAT_004171f8 < DAT_004171fc + DAT_004171f8) {
      iVar4 = (DAT_004171fc + DAT_004171f8) - DAT_004171f8;
      puVar3 = (undefined4 *)(DAT_004171f8 * 0xc + 0x417188);
      do {
        *puVar3 = 0;
        puVar3 = puVar3 + 3;
        iVar4 = iVar4 + -1;
      } while (iVar4 != 0);
    }
  }
  (*pcVar6)(8,DAT_00417204);
LAB_00412074:
  if (iVar2 == 8) {
    DAT_00417204 = param_1;
  }
  DAT_004181d0 = iVar5;
  return 0;
}


// ==== FUN_0041208e @ 0041208e ====

undefined4 * __cdecl FUN_0041208e(int param_1)

{
  int *piVar1;
  undefined4 *puVar2;
  undefined4 *puVar3;
  
  puVar2 = &DAT_00417180;
  if (DAT_00417184 != param_1) {
    puVar3 = puVar2;
    do {
      puVar2 = puVar3 + 3;
      if (&DAT_00417180 + DAT_00417200 * 3 <= puVar2) break;
      piVar1 = puVar3 + 4;
      puVar3 = puVar2;
    } while (*piVar1 != param_1);
  }
  if ((&DAT_00417180 + DAT_00417200 * 3 <= puVar2) || (puVar2[1] != param_1)) {
    puVar2 = (undefined4 *)0x0;
  }
  return puVar2;
}


// ==== FUN_004120d3 @ 004120d3 ====

int * __cdecl FUN_004120d3(int param_1,int param_2)

{
  int *piVar1;
  int iVar2;
  uint *_Size;
  uint *puVar3;
  
  _Size = (uint *)(param_1 * param_2);
  puVar3 = _Size;
  if (_Size < (uint *)0xffffffe1) {
    if (_Size == (uint *)0x0) {
      puVar3 = (uint *)0x1;
    }
    puVar3 = (uint *)((int)puVar3 + 0xfU & 0xfffffff0);
  }
  do {
    if (puVar3 < (uint *)0xffffffe1) {
      if ((_Size < DAT_004172d0 || (int)_Size - (int)DAT_004172d0 == 0) &&
         (piVar1 = FUN_0040e6ab(_Size), piVar1 != (int *)0x0)) {
        _memset(piVar1,0,(size_t)_Size);
        return piVar1;
      }
      piVar1 = HeapAlloc(DAT_004195e0,8,(SIZE_T)puVar3);
      if (piVar1 != (int *)0x0) {
        return piVar1;
      }
    }
    if (DAT_004182f8 == 0) {
      return (int *)0x0;
    }
    iVar2 = FUN_0040ee56(puVar3);
  } while (iVar2 != 0);
  return (int *)0x0;
}


// ==== FUN_004121a8 @ 004121a8 ====

undefined4 __cdecl FUN_004121a8(uint param_1,uint param_2,uint *param_3)

{
  uint uVar1;
  undefined4 uVar2;
  
  uVar2 = 0;
  uVar1 = param_1 + param_2;
  if ((uVar1 < param_1) || (uVar1 < param_2)) {
    uVar2 = 1;
  }
  *param_3 = uVar1;
  return uVar2;
}


// ==== ___add_12 @ 004121c9 ====

/* Library Function - Single Match
    ___add_12
   
   Library: Visual Studio 2003 Release */

void __cdecl ___add_12(uint *param_1,uint *param_2)

{
  int iVar1;
  
  iVar1 = FUN_004121a8(*param_1,*param_2,param_1);
  if (iVar1 != 0) {
    iVar1 = FUN_004121a8(param_1[1],1,param_1 + 1);
    if (iVar1 != 0) {
      param_1[2] = param_1[2] + 1;
    }
  }
  iVar1 = FUN_004121a8(param_1[1],param_2[1],param_1 + 1);
  if (iVar1 != 0) {
    param_1[2] = param_1[2] + 1;
  }
  FUN_004121a8(param_1[2],param_2[2],param_1 + 2);
  return;
}


// ==== FUN_00412227 @ 00412227 ====

void __cdecl FUN_00412227(uint *param_1)

{
  uint uVar1;
  uint uVar2;
  
  uVar1 = *param_1;
  uVar2 = param_1[1];
  *param_1 = uVar1 * 2;
  param_1[1] = uVar2 * 2 | uVar1 >> 0x1f;
  param_1[2] = param_1[2] << 1 | uVar2 >> 0x1f;
  return;
}


// ==== FUN_00412255 @ 00412255 ====

void __cdecl FUN_00412255(uint *param_1)

{
  uint uVar1;
  
  uVar1 = param_1[1];
  param_1[1] = uVar1 >> 1 | param_1[2] << 0x1f;
  param_1[2] = param_1[2] >> 1;
  *param_1 = *param_1 >> 1 | uVar1 << 0x1f;
  return;
}


// ==== FUN_00412282 @ 00412282 ====

void __cdecl FUN_00412282(char *param_1,int param_2,uint *param_3)

{
  uint *puVar1;
  uint local_14;
  uint local_10;
  uint local_c;
  int local_8;
  
  puVar1 = param_3;
  local_8 = 0x404e;
  *param_3 = 0;
  param_3[1] = 0;
  param_3[2] = 0;
  if (param_2 != 0) {
    param_3 = (uint *)param_2;
    do {
      local_14 = *puVar1;
      local_10 = puVar1[1];
      local_c = puVar1[2];
      FUN_00412227(puVar1);
      FUN_00412227(puVar1);
      ___add_12(puVar1,&local_14);
      FUN_00412227(puVar1);
      local_10 = 0;
      local_c = 0;
      local_14 = (uint)*param_1;
      ___add_12(puVar1,&local_14);
      param_1 = param_1 + 1;
      param_3 = (uint *)((int)param_3 + -1);
    } while (param_3 != (uint *)0x0);
  }
  while (puVar1[2] == 0) {
    puVar1[2] = puVar1[1] >> 0x10;
    local_8 = local_8 + 0xfff0;
    puVar1[1] = *puVar1 >> 0x10 | puVar1[1] << 0x10;
    *puVar1 = *puVar1 << 0x10;
  }
  while ((puVar1[2] & 0x8000) == 0) {
    FUN_00412227(puVar1);
    local_8 = local_8 + 0xffff;
  }
  *(undefined2 *)((int)puVar1 + 10) = (undefined2)local_8;
  return;
}


// ==== FUN_00412349 @ 00412349 ====

undefined4 __thiscall
FUN_00412349(void *this,ushort *param_1,int *param_2,byte *param_3,int param_4,int param_5,
            int param_6,int param_7)

{
  int iVar1;
  int iVar2;
  uint uVar3;
  char *pcVar4;
  int iVar5;
  byte bVar6;
  byte *pbVar7;
  byte *pbVar8;
  int iVar9;
  byte *pbVar10;
  char local_60 [23];
  char local_49;
  ushort local_44;
  undefined2 uStack_42;
  undefined2 uStack_40;
  byte *local_3e;
  ushort local_3a;
  int local_34;
  int local_30;
  undefined4 local_2c;
  int local_28;
  int local_24;
  byte *local_20;
  int local_1c;
  undefined4 local_18;
  int local_14;
  char *local_10;
  int local_c;
  uint local_8;
  
  local_10 = local_60;
  local_2c = 0;
  local_1c = 1;
  local_8 = 0;
  local_14 = 0;
  local_28 = 0;
  local_24 = 0;
  local_30 = 0;
  local_34 = 0;
  local_20 = (byte *)0x0;
  local_c = 0;
  local_18 = 0;
  pbVar8 = param_3;
  while( true ) {
    bVar6 = *pbVar8;
    this = (void *)CONCAT31((int3)((uint)this >> 8),bVar6);
    if ((((bVar6 != 0x20) && (bVar6 != 9)) && (bVar6 != 10)) && (bVar6 != 0xd)) break;
    pbVar8 = pbVar8 + 1;
  }
  iVar1 = 4;
  iVar9 = 0;
  iVar5 = local_14;
LAB_004123a0:
  local_14 = iVar5;
  pbVar7 = pbVar8;
  iVar5 = 1;
  bVar6 = *pbVar7;
  pbVar8 = pbVar7 + 1;
  iVar2 = local_14;
  switch(iVar9) {
  case 0:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) {
LAB_004123bd:
      local_14 = iVar2;
      iVar9 = 3;
      goto LAB_004125e2;
    }
    if (bVar6 == DAT_004179d4) goto LAB_004123cc;
    if (bVar6 == 0x2b) {
      local_2c = 0;
      iVar9 = 2;
      iVar5 = local_14;
    }
    else if (bVar6 == 0x2d) {
      local_2c = 0x8000;
      iVar9 = 2;
      iVar5 = local_14;
    }
    else {
      iVar9 = iVar5;
      iVar5 = local_14;
      if (bVar6 != 0x30) goto LAB_004126bc;
    }
    goto LAB_004123a0;
  case 1:
    local_14 = 1;
    if (('0' < (char)bVar6) && (iVar2 = iVar5, (char)bVar6 < ':')) goto LAB_004123bd;
    iVar9 = iVar1;
    if (bVar6 != DAT_004179d4) {
      iVar9 = iVar5;
      if ((bVar6 == 0x2b) || (iVar9 = local_14, bVar6 == 0x2d)) goto LAB_00412451;
      iVar9 = iVar5;
      local_14 = iVar5;
      if (bVar6 != 0x30) goto LAB_0041242a;
    }
    goto LAB_004123a0;
  case 2:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) goto LAB_004123bd;
    if (bVar6 == DAT_004179d4) {
LAB_004123cc:
      iVar9 = 5;
      iVar5 = local_14;
    }
    else {
      iVar9 = iVar5;
      pbVar7 = param_3;
      iVar5 = local_14;
      if (bVar6 != 0x30) goto LAB_004126c1;
    }
    goto LAB_004123a0;
  case 3:
    local_14 = iVar5;
    while( true ) {
      if (DAT_004179d0 < 2) {
        uVar3 = (byte)PTR_DAT_004177c0[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_004177c0;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_0041125b(this,(uint)bVar6,4);
        this = pbVar7;
      }
      if (uVar3 == 0) break;
      if (local_8 < 0x19) {
        local_8 = local_8 + 1;
        pcVar4 = local_10 + 1;
        *local_10 = bVar6 - 0x30;
        local_10 = pcVar4;
      }
      else {
        local_c = local_c + 1;
      }
      bVar6 = *pbVar8;
      pbVar8 = pbVar8 + 1;
    }
    iVar9 = iVar1;
    iVar5 = local_14;
    if (bVar6 != DAT_004179d4) goto LAB_0041253e;
    goto LAB_004123a0;
  case 4:
    local_14 = 1;
    local_28 = 1;
    iVar9 = iVar5;
    if (local_8 == 0) {
      while (iVar5 = local_28, iVar9 = local_14, bVar6 == 0x30) {
        local_c = local_c + -1;
        bVar6 = *pbVar8;
        pbVar8 = pbVar8 + 1;
      }
    }
    while( true ) {
      local_14 = iVar9;
      local_28 = iVar5;
      if (DAT_004179d0 < 2) {
        uVar3 = (byte)PTR_DAT_004177c0[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_004177c0;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_0041125b(this,(uint)bVar6,4);
        this = pbVar7;
      }
      if (uVar3 == 0) break;
      if (local_8 < 0x19) {
        local_8 = local_8 + 1;
        local_c = local_c + -1;
        pcVar4 = local_10 + 1;
        *local_10 = bVar6 - 0x30;
        local_10 = pcVar4;
      }
      bVar6 = *pbVar8;
      pbVar8 = pbVar8 + 1;
      iVar5 = local_28;
      iVar9 = local_14;
    }
LAB_0041253e:
    iVar9 = local_14;
    if ((bVar6 == 0x2b) || (bVar6 == 0x2d)) {
LAB_00412451:
      local_14 = iVar9;
      iVar9 = 0xb;
      pbVar8 = pbVar8 + -1;
      iVar5 = local_14;
    }
    else {
LAB_0041242a:
      if (((char)bVar6 < 'D') ||
         (('E' < (char)bVar6 && (((char)bVar6 < 'd' || ('e' < (char)bVar6)))))) goto LAB_004126bc;
      iVar9 = 6;
      iVar5 = local_14;
    }
    goto LAB_004123a0;
  case 5:
    local_28 = iVar5;
    if (DAT_004179d0 < 2) {
      uVar3 = (byte)PTR_DAT_004177c0[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_004177c0;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_0041125b(this,(uint)bVar6,4);
      this = pbVar7;
    }
    iVar9 = iVar1;
    pbVar7 = param_3;
    if (uVar3 != 0) goto LAB_004125e2;
    goto LAB_004126c1;
  case 6:
    pbVar7 = pbVar7 + -1;
    this = pbVar7;
    param_3 = pbVar7;
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      if (bVar6 == 0x2b) goto LAB_00412617;
      if (bVar6 == 0x2d) goto LAB_0041260b;
      if (bVar6 != 0x30) goto LAB_004126c1;
LAB_004125b0:
      iVar9 = 8;
      iVar5 = local_14;
      goto LAB_004123a0;
    }
    break;
  case 7:
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      pbVar7 = param_3;
      if (bVar6 == 0x30) goto LAB_004125b0;
      goto LAB_004126c1;
    }
    break;
  case 8:
    local_24 = 1;
    while (bVar6 == 0x30) {
      bVar6 = *pbVar8;
      pbVar8 = pbVar8 + 1;
    }
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) goto LAB_004126bc;
    break;
  case 9:
    local_24 = 1;
    pbVar7 = (byte *)0x0;
    goto LAB_00412642;
  default:
    goto switchD_004123ac_caseD_a;
  case 0xb:
    if (param_7 != 0) {
      if (bVar6 == 0x2b) {
LAB_00412617:
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      else {
        param_3 = pbVar7;
        if (bVar6 != 0x2d) goto LAB_004126c1;
LAB_0041260b:
        local_1c = -1;
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      goto LAB_004123a0;
    }
    iVar9 = 10;
    pbVar8 = pbVar7;
switchD_004123ac_caseD_a:
    pbVar7 = pbVar8;
    iVar5 = local_14;
    if (iVar9 != 10) goto LAB_004123a0;
    goto LAB_004126c1;
  }
  iVar9 = 9;
LAB_004125e2:
  pbVar8 = pbVar8 + -1;
  iVar5 = local_14;
  goto LAB_004123a0;
LAB_00412642:
  if (DAT_004179d0 < 2) {
    uVar3 = (byte)PTR_DAT_004177c0[(uint)bVar6 * 2] & 4;
    this = PTR_DAT_004177c0;
  }
  else {
    pbVar10 = (byte *)0x4;
    uVar3 = FUN_0041125b(this,(uint)bVar6,4);
    this = pbVar10;
  }
  if (uVar3 == 0) goto LAB_0041268c;
  this = (void *)(int)(char)bVar6;
  pbVar7 = (byte *)((int)this + (int)pbVar7 * 10 + -0x30);
  if (0x1450 < (int)pbVar7) goto LAB_00412684;
  bVar6 = *pbVar8;
  pbVar8 = pbVar8 + 1;
  goto LAB_00412642;
LAB_00412684:
  pbVar7 = (byte *)0x1451;
LAB_0041268c:
  while( true ) {
    local_20 = pbVar7;
    if (DAT_004179d0 < 2) {
      uVar3 = (byte)PTR_DAT_004177c0[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_004177c0;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_0041125b(this,(uint)bVar6,4);
      this = pbVar7;
    }
    if (uVar3 == 0) break;
    bVar6 = *pbVar8;
    pbVar8 = pbVar8 + 1;
    pbVar7 = local_20;
  }
LAB_004126bc:
  pbVar7 = pbVar8 + -1;
LAB_004126c1:
  *param_2 = (int)pbVar7;
  if (local_14 == 0) {
    local_44 = 0;
    local_3a = 0;
    local_3e = (byte *)0x0;
    param_3 = (byte *)0x0;
    local_18 = 4;
    goto LAB_004127cf;
  }
  pcVar4 = local_10;
  if (0x18 < local_8) {
    if ('\x04' < local_49) {
      local_49 = local_49 + '\x01';
    }
    local_8 = 0x18;
    local_c = local_c + 1;
    pcVar4 = local_10 + -1;
  }
  if (local_8 == 0) {
    local_44 = 0;
    local_3a = 0;
    local_3e = (byte *)0x0;
    param_3 = (byte *)0x0;
  }
  else {
    while (pcVar4 = pcVar4 + -1, *pcVar4 == '\0') {
      local_8 = local_8 - 1;
      local_c = local_c + 1;
    }
    FUN_00412282(local_60,local_8,(uint *)&local_44);
    pbVar8 = local_20;
    if (local_1c < 0) {
      pbVar8 = (byte *)-(int)local_20;
    }
    pbVar8 = pbVar8 + local_c;
    if (local_24 == 0) {
      pbVar8 = pbVar8 + param_5;
    }
    if (local_28 == 0) {
      pbVar8 = pbVar8 + -param_6;
    }
    if ((int)pbVar8 < 0x1451) {
      if (-0x1451 < (int)pbVar8) {
        FUN_00412ccd((int *)&local_44,(uint)pbVar8,param_4);
        param_3 = (byte *)CONCAT22(uStack_40,uStack_42);
        goto LAB_00412754;
      }
      local_34 = 1;
    }
    else {
      local_30 = 1;
    }
    local_3a = (ushort)param_3;
    local_3e = param_3;
    local_44 = local_3a;
  }
LAB_00412754:
  if (local_30 == 0) {
    if (local_34 != 0) {
      local_44 = 0;
      local_3a = 0;
      local_3e = (byte *)0x0;
      param_3 = (byte *)0x0;
      local_18 = 1;
    }
  }
  else {
    param_3 = (byte *)0x0;
    local_3a = 0x7fff;
    local_3e = (byte *)0x80000000;
    local_44 = 0;
    local_18 = 2;
  }
LAB_004127cf:
  *(byte **)(param_1 + 3) = local_3e;
  *(byte **)(param_1 + 1) = param_3;
  param_1[5] = local_3a | (ushort)local_2c;
  *param_1 = local_44;
  return local_18;
}


// ==== FUN_0041281a @ 0041281a ====

undefined4 __cdecl
FUN_0041281a(uint param_1,uint param_2,uint param_3,int param_4,byte param_5,short *param_6)

{
  short *psVar1;
  uint uVar2;
  short *psVar3;
  char cVar4;
  uint uVar5;
  short *psVar6;
  short *psVar7;
  short sVar8;
  int iVar9;
  int iVar10;
  char *pcVar11;
  undefined1 local_20;
  undefined1 local_1f;
  undefined1 local_1e;
  undefined1 local_1d;
  undefined1 local_1c;
  undefined1 local_1b;
  undefined1 local_1a;
  undefined1 local_19;
  undefined1 local_18;
  undefined1 local_17;
  undefined1 local_16;
  undefined1 local_15;
  undefined2 local_14;
  undefined4 local_12;
  undefined4 local_e;
  undefined1 local_a;
  char cStack_9;
  undefined4 local_8;
  
  psVar3 = param_6;
  uVar5 = param_3 & 0x7fff;
  local_20 = 0xcc;
  local_1f = 0xcc;
  local_1e = 0xcc;
  local_1d = 0xcc;
  local_1c = 0xcc;
  local_1b = 0xcc;
  local_1a = 0xcc;
  local_19 = 0xcc;
  local_18 = 0xcc;
  local_17 = 0xcc;
  local_16 = 0xfb;
  local_15 = 0x3f;
  local_8 = 1;
  if ((param_3 & 0x8000) == 0) {
    *(undefined1 *)(param_6 + 1) = 0x20;
  }
  else {
    *(undefined1 *)(param_6 + 1) = 0x2d;
  }
  if ((((short)uVar5 != 0) || (param_2 != 0)) || (param_1 != 0)) {
    if ((short)uVar5 == 0x7fff) {
      *param_6 = 1;
      if (((param_2 == 0x80000000) && (param_1 == 0)) || ((param_2 & 0x40000000) != 0)) {
        if (((param_3 & 0x8000) == 0) || (param_2 != 0xc0000000)) {
          if ((param_2 != 0x80000000) || (param_1 != 0)) goto LAB_0041290f;
          pcVar11 = "1#INF";
        }
        else {
          if (param_1 != 0) {
LAB_0041290f:
            pcVar11 = "1#QNAN";
            goto LAB_00412914;
          }
          pcVar11 = "1#IND";
        }
        FUN_00410970((uint *)(param_6 + 2),(uint *)pcVar11);
        *(undefined1 *)((int)psVar3 + 3) = 5;
      }
      else {
        pcVar11 = "1#SNAN";
LAB_00412914:
        FUN_00410970((uint *)(param_6 + 2),(uint *)pcVar11);
        *(undefined1 *)((int)psVar3 + 3) = 6;
      }
      return 0;
    }
    local_14 = 0;
    local_a = (undefined1)uVar5;
    cStack_9 = (char)(uVar5 >> 8);
    sVar8 = (short)(((uVar5 >> 8) + (param_2 >> 0x18) * 2) * 0x4d + -0x134312f4 + uVar5 * 0x4d10 >>
                   0x10);
    local_e = param_2;
    local_12 = param_1;
    FUN_00412ccd((int *)&local_14,-(int)sVar8,1);
    if (0x3ffe < CONCAT11(cStack_9,local_a)) {
      sVar8 = sVar8 + 1;
      FUN_00412aad((int *)&local_14,(int *)&local_20);
    }
    *psVar3 = sVar8;
    iVar10 = param_4;
    if (((param_5 & 1) == 0) || (iVar10 = param_4 + sVar8, 0 < param_4 + sVar8)) {
      if (0x15 < iVar10) {
        iVar10 = 0x15;
      }
      iVar9 = CONCAT11(cStack_9,local_a) - 0x3ffe;
      local_a = 0;
      cStack_9 = '\0';
      param_6 = (short *)0x8;
      do {
        FUN_00412227((uint *)&local_14);
        param_6 = (short *)((int)param_6 + -1);
      } while (param_6 != (short *)0x0);
      if (iVar9 < 0) {
        param_6 = (short *)0x0;
        for (uVar5 = -iVar9 & 0xff; uVar5 != 0; uVar5 = uVar5 - 1) {
          FUN_00412255((uint *)&local_14);
        }
      }
      param_4 = iVar10 + 1;
      psVar6 = psVar3 + 2;
      param_6 = psVar6;
      uVar5 = local_12;
      uVar2 = local_e;
      if (0 < param_4) {
        do {
          local_e._2_2_ = (undefined2)(uVar2 >> 0x10);
          local_e._0_2_ = (undefined2)uVar2;
          local_12._2_2_ = (undefined2)(uVar5 >> 0x10);
          local_12._0_2_ = (undefined2)uVar5;
          param_1 = CONCAT22((undefined2)local_12,local_14);
          param_2 = CONCAT22((undefined2)local_e,local_12._2_2_);
          param_3 = CONCAT13(cStack_9,CONCAT12(local_a,local_e._2_2_));
          local_12 = uVar5;
          local_e = uVar2;
          FUN_00412227((uint *)&local_14);
          FUN_00412227((uint *)&local_14);
          ___add_12((uint *)&local_14,&param_1);
          FUN_00412227((uint *)&local_14);
          cVar4 = cStack_9;
          cStack_9 = '\0';
          psVar6 = (short *)((int)param_6 + 1);
          param_4 = param_4 + -1;
          *(char *)param_6 = cVar4 + '0';
          param_6 = psVar6;
          uVar5 = local_12;
          uVar2 = local_e;
        } while (param_4 != 0);
      }
      psVar7 = psVar6 + -1;
      psVar1 = psVar3 + 2;
      if ('4' < *(char *)((int)psVar6 + -1)) {
        for (; psVar1 <= psVar7; psVar7 = (short *)((int)psVar7 + -1)) {
          if ((char)*psVar7 != '9') {
            if (psVar1 <= psVar7) goto LAB_00412a6c;
            break;
          }
          *(char *)psVar7 = '0';
        }
        psVar7 = (short *)((int)psVar7 + 1);
        *psVar3 = *psVar3 + 1;
LAB_00412a6c:
        *(char *)psVar7 = (char)*psVar7 + '\x01';
LAB_00412a6e:
        cVar4 = ((char)psVar7 - (char)psVar3) + -3;
        *(char *)((int)psVar3 + 3) = cVar4;
        *(undefined1 *)(cVar4 + 4 + (int)psVar3) = 0;
        return local_8;
      }
      for (; psVar1 <= psVar7; psVar7 = (short *)((int)psVar7 + -1)) {
        if ((char)*psVar7 != '0') {
          if (psVar1 <= psVar7) goto LAB_00412a6e;
          break;
        }
      }
      *psVar3 = 0;
      *(undefined1 *)(psVar3 + 1) = 0x20;
      *(undefined1 *)((int)psVar3 + 3) = 1;
      *(char *)psVar1 = '0';
      goto LAB_00412aa4;
    }
  }
  *psVar3 = 0;
  *(undefined1 *)(psVar3 + 1) = 0x20;
  *(undefined1 *)((int)psVar3 + 3) = 1;
  *(undefined1 *)(psVar3 + 2) = 0x30;
LAB_00412aa4:
  *(undefined1 *)((int)psVar3 + 5) = 0;
  return 1;
}


// ==== FUN_00412aad @ 00412aad ====

void __cdecl FUN_00412aad(int *param_1,int *param_2)

{
  int *piVar1;
  short sVar2;
  int iVar3;
  int *piVar4;
  int *piVar5;
  ushort uVar6;
  uint uVar7;
  int iVar8;
  ushort uVar9;
  uint uVar10;
  ushort uVar11;
  byte local_28;
  undefined1 uStack_27;
  undefined2 uStack_26;
  short local_24;
  undefined2 uStack_22;
  undefined2 local_20;
  undefined1 uStack_1e;
  byte bStack_1d;
  int *local_1c;
  int local_18;
  int local_14;
  ushort *local_10;
  ushort *local_c;
  short *local_8;
  
  piVar5 = param_2;
  piVar4 = param_1;
  local_18 = 0;
  local_28 = 0;
  uStack_27 = 0;
  uStack_26 = 0;
  local_24 = 0;
  uStack_22 = 0;
  local_20 = 0;
  uStack_1e = 0;
  bStack_1d = 0;
  uVar7 = *(ushort *)((int)param_1 + 10) & 0x7fff;
  uVar10 = *(ushort *)((int)param_2 + 10) & 0x7fff;
  uVar11 = (*(ushort *)((int)param_2 + 10) ^ *(ushort *)((int)param_1 + 10)) & 0x8000;
  uVar6 = (ushort)uVar7;
  piVar1 = (int *)(uVar10 + uVar7);
  if (((uVar6 < 0x7fff) && (uVar9 = (ushort)uVar10, uVar9 < 0x7fff)) && ((ushort)piVar1 < 0xbffe)) {
    if ((ushort)piVar1 < 0x3fc0) {
LAB_00412b50:
      piVar4[2] = 0;
      piVar4[1] = 0;
      *piVar4 = 0;
      return;
    }
    if (((uVar6 != 0) || (piVar1 = (int *)((int)piVar1 + 1), (param_1[2] & 0x7fffffffU) != 0)) ||
       ((uVar6 = 0, param_1[1] != 0 || (*param_1 != 0)))) {
      param_1 = piVar1;
      if (((uVar9 == 0) && (param_1 = (int *)((int)param_1 + 1), (param_2[2] & 0x7fffffffU) == 0))
         && ((param_2[1] == 0 && (*param_2 == 0)))) goto LAB_00412b50;
      local_14 = 0;
      local_8 = &local_24;
      param_2 = (int *)0x5;
      do {
        if (0 < (int)param_2) {
          local_c = (ushort *)(local_14 * 2 + (int)piVar4);
          local_10 = (ushort *)(piVar5 + 2);
          local_1c = param_2;
          do {
            iVar8 = FUN_004121a8(*(uint *)(local_8 + -2),(uint)*local_c * (uint)*local_10,
                                 (uint *)(local_8 + -2));
            if (iVar8 != 0) {
              *local_8 = *local_8 + 1;
            }
            local_c = local_c + 1;
            local_10 = local_10 + -1;
            local_1c = (int *)((int)local_1c + -1);
          } while (local_1c != (int *)0x0);
        }
        local_8 = local_8 + 1;
        local_14 = local_14 + 1;
        param_2 = (int *)((int)param_2 + -1);
      } while (0 < (int)param_2);
      param_1 = (int *)((int)param_1 + 0xc002);
      if ((short)(ushort)param_1 < 1) {
LAB_00412c04:
        param_1._0_2_ = (ushort)param_1 - 1;
        if ((short)(ushort)param_1 < 0) {
          iVar8 = -(int)(short)(ushort)param_1;
          param_1._0_2_ = (ushort)param_1 + (short)iVar8;
          do {
            if ((local_28 & 1) != 0) {
              local_18 = local_18 + 1;
            }
            FUN_00412255((uint *)&local_28);
            iVar8 = iVar8 + -1;
          } while (iVar8 != 0);
          if (local_18 != 0) {
            local_28 = local_28 | 1;
          }
        }
      }
      else {
        do {
          if ((bStack_1d & 0x80) != 0) break;
          FUN_00412227((uint *)&local_28);
          param_1 = (int *)((int)param_1 + 0xffff);
        } while (0 < (short)(ushort)param_1);
        if ((short)(ushort)param_1 < 1) goto LAB_00412c04;
      }
      if ((0x8000 < CONCAT11(uStack_27,local_28)) ||
         (sVar2 = CONCAT11(bStack_1d,uStack_1e), iVar3 = CONCAT22(local_20,uStack_22),
         iVar8 = CONCAT22(local_24,uStack_26),
         (CONCAT22(uStack_26,CONCAT11(uStack_27,local_28)) & 0x1ffff) == 0x18000)) {
        if (CONCAT22(local_24,uStack_26) == -1) {
          iVar8 = 0;
          if (CONCAT22(local_20,uStack_22) == -1) {
            if (CONCAT11(bStack_1d,uStack_1e) == -1) {
              param_1._0_2_ = (ushort)param_1 + 1;
              sVar2 = -0x8000;
              iVar3 = 0;
              iVar8 = 0;
            }
            else {
              sVar2 = CONCAT11(bStack_1d,uStack_1e) + 1;
              iVar3 = 0;
              iVar8 = 0;
            }
          }
          else {
            sVar2 = CONCAT11(bStack_1d,uStack_1e);
            iVar3 = CONCAT22(local_20,uStack_22) + 1;
          }
        }
        else {
          iVar8 = CONCAT22(local_24,uStack_26) + 1;
          sVar2 = CONCAT11(bStack_1d,uStack_1e);
          iVar3 = CONCAT22(local_20,uStack_22);
        }
      }
      local_24 = (short)((uint)iVar8 >> 0x10);
      uStack_26 = (undefined2)iVar8;
      local_20 = (undefined2)((uint)iVar3 >> 0x10);
      uStack_22 = (undefined2)iVar3;
      bStack_1d = (byte)((ushort)sVar2 >> 8);
      uStack_1e = (undefined1)sVar2;
      if (0x7ffe < (ushort)param_1) goto LAB_00412cad;
      uVar6 = (ushort)param_1 | uVar11;
      *(undefined2 *)piVar4 = uStack_26;
      *(uint *)((int)piVar4 + 2) = CONCAT22(uStack_22,local_24);
      *(uint *)((int)piVar4 + 6) = CONCAT13(bStack_1d,CONCAT12(uStack_1e,local_20));
    }
    *(ushort *)((int)piVar4 + 10) = uVar6;
  }
  else {
LAB_00412cad:
    piVar4[1] = 0;
    *piVar4 = 0;
    piVar4[2] = (-(uint)(uVar11 != 0) & 0x80000000) + 0x7fff8000;
  }
  return;
}


// ==== FUN_00412ccd @ 00412ccd ====

void __cdecl FUN_00412ccd(int *param_1,uint param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  int iVar3;
  int *piVar4;
  undefined2 local_10;
  undefined4 local_e;
  undefined2 uStack_a;
  int iStack_8;
  
  iVar3 = 0x417b20;
  if (param_2 != 0) {
    if ((int)param_2 < 0) {
      param_2 = -param_2;
      iVar3 = 0x417c80;
    }
    if (param_3 == 0) {
      *(undefined2 *)param_1 = 0;
    }
    while (param_2 != 0) {
      iVar3 = iVar3 + 0x54;
      uVar1 = (int)param_2 >> 3;
      uVar2 = param_2 & 7;
      param_2 = uVar1;
      if (uVar2 != 0) {
        piVar4 = (int *)(iVar3 + uVar2 * 0xc);
        if (0x7fff < *(ushort *)(iVar3 + uVar2 * 0xc)) {
          local_10 = (undefined2)*piVar4;
          local_e._0_2_ = (undefined2)((uint)*piVar4 >> 0x10);
          local_e._2_2_ = (undefined2)piVar4[1];
          uStack_a = (undefined2)((uint)piVar4[1] >> 0x10);
          iStack_8 = piVar4[2];
          local_e = CONCAT22(local_e._2_2_,(undefined2)local_e) + -1;
          piVar4 = (int *)&local_10;
        }
        FUN_00412aad(param_1,piVar4);
      }
    }
  }
  return;
}


// ==== Unwind@00412d80 @ 00412d80 ====

void Unwind_00412d80(void)

{
  int unaff_EBP;
  
  FUN_00401ee4(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@00412d8a @ 00412d8a ====

void Unwind_00412d8a(void)

{
  int unaff_EBP;
  
  FUN_00401ee4(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@00412d94 @ 00412d94 ====

void Unwind_00412d94(void)

{
  int unaff_EBP;
  
  FUN_00401ee4(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@00412d9e @ 00412d9e ====

void Unwind_00412d9e(void)

{
  int unaff_EBP;
  
  FUN_00401ee4(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@00412dc0 @ 00412dc0 ====

void Unwind_00412dc0(void)

{
  int unaff_EBP;
  
  FUN_00401ee4(*(LPVOID *)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@00412dd4 @ 00412dd4 ====

void Unwind_00412dd4(void)

{
  int unaff_EBP;
  
  FUN_0040306d((undefined4 *)(*(int *)(unaff_EBP + -0x10) + 0x3f4));
  return;
}


// ==== Unwind@00412dec @ 00412dec ====

void Unwind_00412dec(void)

{
  int unaff_EBP;
  
  FUN_00401ee4(*(LPVOID *)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@00412e00 @ 00412e00 ====

void Unwind_00412e00(void)

{
  int unaff_EBP;
  
  FUN_00403062(*(undefined4 **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@00412e5c @ 00412e5c ====

void Unwind_00412e5c(void)

{
  int unaff_EBP;
  
  FUN_00401ee4(*(LPVOID *)(unaff_EBP + -0x24));
  return;
}


// ==== Unwind@00412e66 @ 00412e66 ====

void Unwind_00412e66(void)

{
  int unaff_EBP;
  
  FUN_00401ee4(*(LPVOID *)(unaff_EBP + -0x24));
  return;
}


// ==== Unwind@00412e70 @ 00412e70 ====

void Unwind_00412e70(void)

{
  int unaff_EBP;
  
  FUN_00401ee4(*(LPVOID *)(unaff_EBP + -0x24));
  return;
}


// ==== Unwind@00412e84 @ 00412e84 ====

void Unwind_00412e84(void)

{
  int unaff_EBP;
  
  FUN_0040306d((undefined4 *)(*(int *)(unaff_EBP + -0x10) + 0xf4));
  return;
}


// ==== Unwind@00412e9c @ 00412e9c ====

void Unwind_00412e9c(void)

{
  int unaff_EBP;
  
  FUN_00405f7b((undefined4 *)(*(int *)(unaff_EBP + -0x10) + 0x5c));
  return;
}


// ==== Unwind@00412eb4 @ 00412eb4 ====

void Unwind_00412eb4(void)

{
  int unaff_EBP;
  
  FUN_00406f11(*(undefined4 **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@00412ec8 @ 00412ec8 ====

void Unwind_00412ec8(void)

{
  int unaff_EBP;
  
  FUN_00401ee4(*(LPVOID *)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@00412ee8 @ 00412ee8 ====

void Unwind_00412ee8(void)

{
  int unaff_EBP;
  
  FUN_00406f91((undefined4 *)(*(int *)(unaff_EBP + -0x10) + 0x28));
  return;
}


// ==== Unwind@00412ef3 @ 00412ef3 ====

void Unwind_00412ef3(void)

{
  int unaff_EBP;
  
  FUN_0040306d((undefined4 *)(*(int *)(unaff_EBP + -0x10) + 0x40));
  return;
}


// ==== Unwind@00412efe @ 00412efe ====

void Unwind_00412efe(void)

{
  int unaff_EBP;
  
  FUN_0040306d((undefined4 *)(*(int *)(unaff_EBP + -0x10) + 0x54));
  return;
}


// ==== Unwind@00412f20 @ 00412f20 ====

void Unwind_00412f20(void)

{
  int unaff_EBP;
  
  FUN_00401ee4(*(LPVOID *)(unaff_EBP + -0x18));
  return;
}


