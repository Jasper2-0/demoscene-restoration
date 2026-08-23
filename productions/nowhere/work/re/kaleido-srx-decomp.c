// ==== FUN_10001000 @ 10001000 ====

undefined4 * __fastcall FUN_10001000(undefined4 *param_1)

{
  undefined4 extraout_ECX;
  undefined4 extraout_ECX_00;
  undefined4 extraout_ECX_01;
  undefined4 extraout_ECX_02;
  undefined4 extraout_ECX_03;
  undefined4 extraout_ECX_04;
  undefined4 extraout_ECX_05;
  undefined4 extraout_ECX_06;
  undefined4 extraout_ECX_07;
  undefined4 extraout_ECX_08;
  undefined4 uVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  cAxStr *this;
  undefined4 *puVar4;
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_100080d6;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  FUN_10001f70(param_1);
  this = (cAxStr *)(param_1 + 0x32d);
  local_4 = 0;
  cAxStr::cAxStr(this);
  local_4._0_1_ = 1;
  *param_1 = &PTR_FUN_10009140;
  cAxStr::operator=((cAxStr *)(param_1 + 3),s_Here_you_type_your_description_o_1000b13c);
  cAxStr::operator=((cAxStr *)(param_1 + 1),s_kaleido_1000b134);
  param_1[5] = 0x41f00000;
  cAxStr::operator=(this,&DAT_1000b12c);
  uVar3 = 2;
  puVar4 = param_1 + 0x32e;
  *puVar4 = 0;
  param_1[0x32f] = 0;
  param_1[0x330] = 0x44200000;
  param_1[0x331] = 0x43f00000;
  uVar2 = extraout_ECX;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Material_to_use_1000b11c);
  local_4._0_1_ = 2;
  uVar1 = extraout_ECX_00;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_material_1000b110);
  local_4._0_1_ = 1;
  FUN_100022e0(param_1,uVar1,uVar2,uVar3,this);
  uVar3 = 0;
  uVar2 = extraout_ECX_01;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Viewport_top_left_x__default_0__1000b0f0);
  local_4._0_1_ = 3;
  uVar1 = extraout_ECX_02;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,&DAT_1000b0e8);
  local_4._0_1_ = 1;
  FUN_100022e0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x32f;
  uVar3 = 0;
  uVar2 = extraout_ECX_03;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Viewport_top_left_y__default_0__1000b0c8);
  local_4._0_1_ = 4;
  uVar1 = extraout_ECX_04;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,&DAT_1000b0c0);
  local_4._0_1_ = 1;
  FUN_100022e0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x330;
  uVar3 = 0;
  uVar2 = extraout_ECX_05;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Viewport_top_left_x__default_640_1000b09c);
  local_4._0_1_ = 5;
  uVar1 = extraout_ECX_06;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,&DAT_1000b094);
  local_4._0_1_ = 1;
  FUN_100022e0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x331;
  uVar3 = 0;
  uVar2 = extraout_ECX_07;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Viewport_top_left_y__default_480_1000b070);
  local_4._0_1_ = 6;
  uVar1 = extraout_ECX_08;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,&DAT_1000b068);
  local_4._0_1_ = 1;
  FUN_100022e0(param_1,uVar1,uVar2,uVar3,puVar4);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd4,s_Resets_the_effect_1000b054);
  local_4._0_1_ = 7;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd0,s_reset_1000b04c);
  local_4._0_1_ = 1;
  FUN_10002390((int)param_1);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd4,s_Load_the_zeusfile_1000b038);
  local_4._0_1_ = 8;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd0,&DAT_1000b030);
  local_4 = CONCAT31(local_4._1_3_,1);
  FUN_10002390((int)param_1);
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10001210 @ 10001210 ====

undefined4 * __thiscall FUN_10001210(void *this,byte param_1)

{
  FUN_10001230(this);
  if ((param_1 & 1) != 0) {
    FUN_10002af6(this);
  }
  return this;
}


// ==== FUN_10001230 @ 10001230 ====

void __fastcall FUN_10001230(undefined4 *param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_100080e8;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *param_1 = &PTR_FUN_10009140;
  local_4 = 0;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 0x32d));
  local_4 = 0xffffffff;
  FUN_10002540(param_1);
  ExceptionList = local_c;
  return;
}


// ==== FUN_10001290 @ 10001290 ====

undefined4 __fastcall FUN_10001290(int param_1)

{
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_10008109;
  pvStack_c = ExceptionList;
  uStack_4 = 0;
  ExceptionList = &pvStack_c;
  cAxStr::operator=((cAxStr *)(param_1 + 8),(cAxStr *)&stack0x00000004);
  uStack_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  ExceptionList = pvStack_c;
  return 1;
}


// ==== FUN_100012e0 @ 100012e0 ====

undefined1 FUN_100012e0(void)

{
  return 1;
}


// ==== FUN_100012f0 @ 100012f0 ====

void __fastcall FUN_100012f0(int param_1)

{
  uint uVar1;
  
  *(undefined1 *)(param_1 + 0x10) = 1;
  uVar1 = AxGetTimer();
  *(uint *)(param_1 + 0x28) = uVar1;
  *(undefined4 *)(param_1 + 0x2c) = 0;
  return;
}


// ==== FUN_10001310 @ 10001310 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_10001310(int *param_1)

{
  int iVar1;
  uint uVar2;
  int iVar3;
  float *pfVar4;
  undefined4 *puVar5;
  float *pfVar6;
  undefined4 *puVar7;
  float10 fVar8;
  float10 fVar9;
  longlong lVar10;
  float fVar11;
  float fStack_1bc;
  int *piStack_1b8;
  float fVar12;
  float afStack_124 [2];
  undefined1 *puStack_11c;
  undefined4 uStack_118;
  undefined4 uStack_114;
  float fStack_110;
  undefined4 uStack_10c;
  undefined4 uStack_108;
  undefined4 uStack_104;
  undefined4 uStack_100;
  undefined4 uStack_fc;
  undefined4 uStack_f8;
  undefined4 uStack_f4;
  undefined4 uStack_f0;
  float afStack_ec [3];
  cMatrix acStack_e0 [8];
  float fStack_d8;
  undefined4 uStack_d4;
  undefined4 uStack_d0;
  float fStack_cc;
  float fStack_c8;
  float fStack_c4;
  undefined4 uStack_c0;
  float fStack_bc;
  float fStack_b8;
  undefined4 uStack_b4;
  undefined4 uStack_b0;
  float afStack_ac [43];
  
  if ((char)param_1[6] != '\0') {
    if ((char)param_1[4] == '\0') {
      (**(code **)(*param_1 + 0x10))();
    }
    uVar2 = AxGetTimer();
    puStack_11c = (undefined1 *)(uVar2 - param_1[10]);
    uStack_118 = 0;
    param_1[0xb] = (int)((float)puStack_11c * _DAT_1000918c * (float)param_1[5] +
                        (float)param_1[0xb]);
    uVar2 = AxGetTimer();
    param_1[10] = uVar2;
    iVar3 = cAxStr::operator==((cAxStr *)(param_1 + 0x32d),&DAT_1000b12c);
    if (iVar3 == 0) {
      puStack_11c = &stack0xfffffe8c;
      cAxStr::cAxStr((cAxStr *)&stack0xfffffe8c,(cAxStr *)(param_1 + 0x32d));
      iVar3 = cAxMaterialManager::GetMaterial(*(cAxMaterialManager **)(*(int *)demo_exref + 0x10));
      cAxMaterialManager::SetMaterial(*(cAxMaterialManager **)(*(int *)demo_exref + 0x10),iVar3);
    }
    (**(code **)(**(int **)d3ddev_exref + 0x50))();
    (**(code **)(**(int **)d3ddev_exref + 0x50))();
    cMatrix::Identity((cMatrix *)&stack0xfffffe8c);
    cMatrix::Identity((cMatrix *)&fStack_d8);
    afStack_ac[2] = 0.0;
    afStack_ac[1] = 0.0;
    afStack_ac[0] = 0.0;
    uStack_b4 = 0;
    fStack_b8 = 0.0;
    fStack_bc = 0.0;
    uStack_c0 = 0;
    fStack_c8 = 0.0;
    fStack_cc = 0.0;
    uStack_d0 = 0;
    uStack_d4 = 0;
    afStack_ac[4] = 1.0;
    uStack_b0 = 0x3f800000;
    fStack_c4 = 1.0;
    fStack_d8 = 1.0;
    afStack_ac[3] = 100.0;
    (**(code **)(**(int **)d3ddev_exref + 0x2c))();
    cMatrix::Identity((cMatrix *)afStack_124);
    fVar8 = (float10)fcos((float10)_DAT_10009180);
    afStack_ec[0] = 0.0;
    uStack_f0 = 0;
    uStack_f4 = 0;
    uStack_f8 = 0;
    uStack_100 = 0;
    uStack_104 = 0;
    uStack_108 = 0;
    uStack_10c = 0;
    uStack_114 = 0;
    uStack_118 = 0;
    puStack_11c = (undefined1 *)0x0;
    afStack_124[1] = 0.0;
    afStack_ec[1] = 1.0;
    uStack_fc = 0x3f800000;
    fStack_110 = 1.0;
    afStack_124[0] = 1.0;
    fVar9 = (float10)fsin((float10)_DAT_10009180);
    iVar3 = **(int **)demo_exref;
    iVar1 = (*(int **)demo_exref)[1];
    cMatrix::Clear((cMatrix *)afStack_124);
    afStack_124[0] = (float)(fVar8 / fVar9);
    uStack_fc = 0x3f800000;
    afStack_ec[0] = 0.0;
    uStack_f8 = 0x3f800000;
    fStack_110 = (float)(fVar8 / fVar9) / ((float)iVar3 / (float)iVar1);
    (**(code **)(**(int **)d3ddev_exref + 0x2c))();
    lVar10 = __ftol();
    **(undefined4 **)vp_exref = (int)lVar10;
    lVar10 = __ftol();
    *(int *)(*(int *)vp_exref + 4) = (int)lVar10;
    lVar10 = __ftol();
    *(int *)(*(int *)vp_exref + 8) = (int)lVar10;
    lVar10 = __ftol();
    *(int *)(*(int *)vp_exref + 0xc) = (int)lVar10;
    *(undefined4 *)(*(int *)vp_exref + 0x10) = 0;
    *(undefined4 *)(*(int *)vp_exref + 0x14) = 0x3f800000;
    (**(code **)(**(int **)d3ddev_exref + 0x2c))();
    FUN_10001b50((int)param_1);
    piStack_1b8 = (int *)0x100016fe;
    Set('\x05','\x01');
    piStack_1b8 = *(int **)d3ddev_exref;
    fVar12 = 2.66247e-44;
    fStack_1bc = 2.5261325e-29;
    (**(code **)(*piStack_1b8 + 0x50))();
    fStack_1bc = 2.8026e-45;
    (**(code **)(**(int **)d3ddev_exref + 0x50))();
    cMatrix::RotateX((cMatrix *)&stack0xfffffe50,0.0);
    cMatrix::RotateY((cMatrix *)&stack0xfffffe50,0.0);
    cMatrix::RotateZ((cMatrix *)&stack0xfffffe50,fVar12);
    (**(code **)(**(int **)d3ddev_exref + 0x2c))();
    FUN_10001b50((int)param_1);
    cMatrix::Identity((cMatrix *)&fStack_1bc);
    cMatrix::cMatrix(acStack_e0);
    fVar8 = (float10)fcos((float10)_DAT_10009178);
    fStack_cc = (float)fVar8;
    fVar9 = (float10)fsin((float10)_DAT_10009178);
    fStack_c8 = (float)fVar9;
    fStack_bc = (float)-fVar9;
    fStack_b8 = (float)fVar8;
    pfVar4 = (float *)FUN_10001e40(afStack_ac + 3,&fStack_1bc,(float *)acStack_e0);
    pfVar6 = &fStack_1bc;
    for (iVar3 = 0x10; iVar3 != 0; iVar3 = iVar3 + -1) {
      *pfVar6 = *pfVar4;
      pfVar4 = pfVar4 + 1;
      pfVar6 = pfVar6 + 1;
    }
    cMatrix::RotateY((cMatrix *)&fStack_1bc,0.0);
    cMatrix::RotateZ((cMatrix *)&fStack_1bc,-2.8026e-44);
    fVar12 = 1.4013e-45;
    (**(code **)(**(int **)d3ddev_exref + 0x2c))();
    FUN_10001b50((int)param_1);
    cMatrix::Identity((cMatrix *)&stack0xfffffe38);
    cMatrix::cMatrix((cMatrix *)afStack_ec);
    fStack_d8 = (float)(double)((longlong)(double)fVar9 << 0x20);
    uStack_d4 = 0;
    fStack_c8 = -0.0;
    fStack_c4 = fStack_d8;
    puVar5 = (undefined4 *)FUN_10001e40(afStack_ac,(float *)&stack0xfffffe38,afStack_ec);
    puVar7 = (undefined4 *)&stack0xfffffe38;
    for (iVar3 = 0x10; iVar3 != 0; iVar3 = iVar3 + -1) {
      *puVar7 = *puVar5;
      puVar5 = puVar5 + 1;
      puVar7 = puVar7 + 1;
    }
    cMatrix::RotateY((cMatrix *)&stack0xfffffe38,0.0);
    cMatrix::RotateZ((cMatrix *)&stack0xfffffe38,0.0);
    fVar11 = 1.4013e-45;
    (**(code **)(**(int **)d3ddev_exref + 0x2c))(*(int **)d3ddev_exref);
    FUN_10001b50((int)param_1);
    cMatrix::Identity((cMatrix *)&stack0xfffffe2c);
    cMatrix::RotateX((cMatrix *)&stack0xfffffe2c,0.0);
    cMatrix::RotateY((cMatrix *)&stack0xfffffe2c,0.0);
    cMatrix::RotateZ((cMatrix *)&stack0xfffffe2c,fVar12 + fVar12);
    (**(code **)(**(int **)d3ddev_exref + 0x2c))(*(int **)d3ddev_exref,1,&stack0xfffffe2c);
    FUN_10001b50((int)param_1);
    fVar11 = fVar11 * _DAT_10009174;
    fStack_1bc = 0.0;
    piStack_1b8 = (int *)0x3f800000;
    cMatrix::RotateX((cMatrix *)&stack0xfffffe20,0.0);
    cMatrix::RotateY((cMatrix *)&stack0xfffffe20,0.0);
    cMatrix::RotateZ((cMatrix *)&stack0xfffffe20,fVar11);
    (**(code **)(**(int **)d3ddev_exref + 0x2c))(*(int **)d3ddev_exref,1,&stack0xfffffe20);
    FUN_10001b50((int)param_1);
    Set('\x05','\0');
    (**(code **)(**(int **)d3ddev_exref + 0x50))(*(int **)d3ddev_exref,0x16,3);
    (**(code **)(**(int **)d3ddev_exref + 0x50))(*(int **)d3ddev_exref,0xe,1);
    lVar10 = __ftol();
    **(undefined4 **)vp_exref = (int)lVar10;
    lVar10 = __ftol();
    *(int *)(*(int *)vp_exref + 4) = (int)lVar10;
    *(undefined4 *)(*(int *)vp_exref + 8) = 0x27f;
    *(undefined4 *)(*(int *)vp_exref + 0xc) = 0x1df;
    *(undefined4 *)(*(int *)vp_exref + 0x10) = 0;
    *(undefined4 *)(*(int *)vp_exref + 0x14) = 0x3f800000;
  }
  return;
}


// ==== FUN_10001b00 @ 10001b00 ====

void __thiscall FUN_10001b00(int *param_1,int param_2)

{
  int *piStack_8;
  
  piStack_8 = param_1;
  cAxStr::cAxStr((cAxStr *)&piStack_8,(cAxStr *)(param_1 + param_2 * 3 + 0x201));
  (**(code **)(*param_1 + 0x24))();
  return;
}


// ==== FUN_10001b30 @ 10001b30 ====

void FUN_10001b30(void)

{
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  return;
}


// ==== FUN_10001b40 @ 10001b40 ====

void FUN_10001b40(void)

{
  return;
}


// ==== FUN_10001b50 @ 10001b50 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_10001b50(int param_1)

{
  double dVar1;
  float *pfVar2;
  float *pfVar3;
  undefined2 *puVar4;
  float *pfVar5;
  int iVar6;
  float *pfVar7;
  int iVar8;
  float10 fVar9;
  float10 fVar10;
  float10 fVar11;
  float10 fVar12;
  float10 fVar13;
  float10 fVar14;
  float10 fVar15;
  float10 fVar16;
  float local_594;
  undefined2 local_564 [30];
  float local_528;
  float local_524 [6];
  float local_50c;
  float local_508 [322];
  
  pfVar2 = local_524;
  iVar8 = 0;
  iVar6 = 0x1e;
  do {
    pfVar2[1] = 0.0;
    *pfVar2 = 0.0;
    pfVar2[-1] = 0.0;
    pfVar2[3] = 0.0;
    pfVar2[2] = 0.0;
    pfVar2[4] = -1.0;
    pfVar2[5] = -NAN;
    pfVar2[9] = 0.5;
    pfVar2[8] = 0.5;
    pfVar2[7] = 0.5;
    pfVar2[6] = 0.5;
    pfVar2 = pfVar2 + 0xb;
    iVar6 = iVar6 + -1;
  } while (iVar6 != 0);
  fVar9 = (float10)*(float *)(param_1 + 0x2c) * (float10)_DAT_10009208;
  fVar10 = (float10)fcos(fVar9 * (float10)_DAT_100091f8);
  fVar11 = (float10)fsin(fVar9 * (float10)_DAT_100091e8);
  fVar12 = (float10)fcos(fVar9 * (float10)_DAT_10009200);
  fVar13 = (float10)fsin(fVar9 * (float10)_DAT_10009200);
  fVar9 = (float10)fcos(fVar9 * (float10)_DAT_100091d0);
  fVar10 = (float10)(float)(fVar12 * (float10)_DAT_100091d8 +
                           fVar11 * (float10)_DAT_100091e0 + fVar10 * (float10)_DAT_100091f0) *
           (float10)_DAT_100091c0;
  fVar14 = (float10)fsin(fVar10);
  fVar11 = fVar14 * (float10)_DAT_100091b8;
  fVar10 = (float10)fcos((float10)(double)fVar10);
  fVar12 = fVar10 * (float10)_DAT_100091b8;
  dVar1 = (double)(fVar10 * (float10)_DAT_100091a8);
  fVar14 = fVar14 * (float10)_DAT_100091a8;
  fVar10 = (float10)fsin((float10)_DAT_10009178);
  iVar6 = 0;
  fVar15 = (float10)fcos((float10)_DAT_10009178);
  fVar9 = (fVar13 * (float10)_DAT_100091f0 +
          fVar13 * (float10)_DAT_100091d8 + fVar9 * (float10)_DAT_100091e0) * (float10)_DAT_100091c8
          * (float10)_DAT_10009198;
  fVar13 = (float10)fsin(fVar9);
  fVar9 = (float10)fcos((float10)(double)fVar9);
  fVar16 = (float10)(float)(fVar10 * (float10)_DAT_100091a0) * fVar13 -
           (float10)(float)(fVar15 * (float10)_DAT_100091a0) * fVar9;
  fVar10 = (float10)(float)(fVar15 * (float10)_DAT_100091a0) * fVar13 +
           fVar9 * (float10)(float)(fVar10 * (float10)_DAT_100091a0);
  pfVar2 = &local_528;
  pfVar3 = local_524;
  pfVar5 = &local_50c;
  pfVar7 = local_508;
  do {
    local_594 = (float)fVar10;
    iVar6 = iVar6 + 1;
    *pfVar2 = (float)fVar16;
    *pfVar3 = local_594;
    *pfVar5 = (float)((fVar11 - fVar12) + (float10)_DAT_100091b0);
    *pfVar7 = (float)(fVar12 + fVar11 + (float10)_DAT_100091b0);
    fVar10 = (float10)fsin((float10)iVar6 * (float10)_DAT_10009190);
    iVar8 = iVar8 + 3;
    fVar15 = (float10)fcos((float10)iVar6 * (float10)_DAT_10009190);
    fVar16 = (float10)(float)(fVar10 * (float10)_DAT_100091a0) * fVar13 -
             (float10)(float)(fVar15 * (float10)_DAT_100091a0) * fVar9;
    pfVar2[0xb] = (float)fVar16;
    fVar10 = (float10)(float)(fVar15 * (float10)_DAT_100091a0) * fVar13 +
             (float10)(float)(fVar10 * (float10)_DAT_100091a0) * fVar9;
    pfVar3[0xb] = (float)fVar10;
    pfVar5[0xb] = (float)((fVar11 - (float10)dVar1) + (float10)_DAT_100091b0);
    pfVar7[0xb] = (float)(fVar14 + (float10)(double)fVar12 + (float10)_DAT_100091b0);
    pfVar2[0x16] = 0.0;
    pfVar3[0x16] = 0.0;
    pfVar5[0x16] = (float)((fVar14 - (float10)dVar1) + (float10)_DAT_100091b0);
    pfVar7[0x16] = (float)(fVar14 + (float10)dVar1 + (float10)_DAT_100091b0);
    pfVar2 = pfVar2 + 0x21;
    pfVar3 = pfVar3 + 0x21;
    pfVar5 = pfVar5 + 0x21;
    pfVar7 = pfVar7 + 0x21;
  } while (iVar6 < 10);
  if (iVar8 != 0x1e) {
    AxError(true,s_t___d_1000b16c,iVar8);
  }
  iVar6 = 0;
  puVar4 = local_564;
  do {
    *puVar4 = (short)iVar6;
    iVar6 = iVar6 + 1;
    puVar4 = puVar4 + 1;
  } while (iVar6 < 0x1e);
  (**(code **)(**(int **)d3ddev_exref + 0x68))
            (*(int **)d3ddev_exref,4,0x252,&local_528,0x1e,local_564,0x1e,0);
  return;
}


// ==== FUN_10001e40 @ 10001e40 ====

void __cdecl FUN_10001e40(float *param_1,float *param_2,float *param_3)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float *pfVar4;
  int iVar5;
  float *pfVar6;
  int iVar7;
  int iVar8;
  float *pfVar9;
  float *pfVar10;
  float local_c0 [4];
  undefined4 local_b0;
  undefined4 local_ac;
  undefined4 local_a8;
  undefined4 local_a4;
  undefined4 local_a0;
  undefined4 local_9c;
  undefined4 local_98;
  undefined4 local_94;
  undefined4 local_90;
  undefined4 local_8c;
  undefined4 local_88;
  undefined4 local_84;
  float local_80 [4];
  undefined4 local_70;
  undefined4 local_6c;
  undefined4 local_68;
  undefined4 local_64;
  undefined4 local_60;
  undefined4 local_5c;
  undefined4 local_58;
  undefined4 local_54;
  undefined4 local_50;
  undefined4 local_4c;
  undefined4 local_48;
  undefined4 local_44;
  float local_40 [16];
  
  pfVar9 = local_c0;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *pfVar9 = *param_3;
    param_3 = param_3 + 1;
    pfVar9 = pfVar9 + 1;
  }
  iVar8 = 0;
  pfVar9 = local_40;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *pfVar9 = *param_2;
    param_2 = param_2 + 1;
    pfVar9 = pfVar9 + 1;
  }
  do {
    pfVar10 = local_c0;
    pfVar9 = (float *)((int)local_80 + iVar8);
    iVar5 = 4;
    do {
      *pfVar9 = 0.0;
      pfVar6 = (float *)((int)local_40 + iVar8);
      fVar1 = *pfVar9;
      iVar7 = 4;
      pfVar4 = pfVar10;
      do {
        fVar2 = *pfVar6;
        fVar3 = *pfVar4;
        pfVar4 = pfVar4 + 4;
        pfVar6 = pfVar6 + 1;
        iVar7 = iVar7 + -1;
        fVar1 = fVar2 * fVar3 + fVar1;
      } while (iVar7 != 0);
      *pfVar9 = fVar1;
      pfVar9 = pfVar9 + 1;
      pfVar10 = pfVar10 + 1;
      iVar5 = iVar5 + -1;
    } while (iVar5 != 0);
    iVar8 = iVar8 + 0x10;
  } while (iVar8 < 0x40);
  local_c0[0] = local_80[0];
  local_b0 = local_70;
  local_90 = local_50;
  local_a0 = local_60;
  local_9c = local_5c;
  local_c0[1] = local_80[1];
  local_a8 = local_68;
  local_ac = local_6c;
  local_8c = local_4c;
  local_c0[3] = local_80[3];
  local_c0[2] = local_80[2];
  local_98 = local_58;
  local_84 = local_44;
  local_88 = local_48;
  local_a4 = local_64;
  local_94 = local_54;
  pfVar9 = local_c0;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *param_1 = *pfVar9;
    pfVar9 = pfVar9 + 1;
    param_1 = param_1 + 1;
  }
  return;
}


// ==== FUN_10001f70 @ 10001f70 ====

undefined4 * __fastcall FUN_10001f70(undefined4 *param_1)

{
  undefined4 extraout_ECX;
  undefined4 extraout_ECX_00;
  undefined4 extraout_ECX_01;
  undefined4 extraout_ECX_02;
  undefined4 extraout_ECX_03;
  undefined4 uVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 *puVar4;
  undefined4 *puVar5;
  undefined4 *puVar6;
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_1000817d;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 1));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 2));
  local_4._0_1_ = 1;
  cAxStr::cAxStr((cAxStr *)(param_1 + 3));
  local_4._0_1_ = 2;
  FUN_10002c09(param_1 + 0xc,0x14,100,FUN_100021a0);
  local_4 = CONCAT31(local_4._1_3_,3);
  FUN_10002c09(param_1 + 0x200,0xc,100,FUN_10002240);
  local_4 = 4;
  *param_1 = &PTR_FUN_1000920c;
  cAxStr::operator=((cAxStr *)(param_1 + 1),s_NONE_DEFINED_1000b26c);
  cAxStr::operator=((cAxStr *)(param_1 + 2),s_NONE_DEFINED_1000b26c);
  cAxStr::operator=((cAxStr *)(param_1 + 3),s_No_help_available_1000b258);
  puVar4 = param_1 + 5;
  puVar6 = param_1 + 7;
  uVar3 = 0;
  uVar2 = 0;
  puVar5 = param_1 + 6;
  *puVar6 = 0;
  param_1[8] = 0;
  param_1[9] = 0;
  *(undefined1 *)(param_1 + 4) = 0;
  *puVar4 = 0x3f800000;
  *(undefined1 *)puVar5 = 0;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Speed_of_the_effect__normal_spee_1000b204);
  local_4._0_1_ = 5;
  uVar1 = extraout_ECX;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_SPEED_1000b1fc);
  local_4._0_1_ = 4;
  FUN_100022e0(param_1,uVar1,uVar2,uVar3,puVar4);
  uVar3 = 3;
  uVar2 = extraout_ECX_00;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Show_the_effect_on_the_screen__t_1000b1cc);
  local_4._0_1_ = 6;
  uVar1 = extraout_ECX_01;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,&DAT_1000b1c8);
  local_4._0_1_ = 4;
  FUN_100022e0(param_1,uVar1,uVar2,uVar3,puVar5);
  uVar3 = 1;
  uVar2 = extraout_ECX_02;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Which_layer_does_the_effect_run__1000b17c);
  local_4._0_1_ = 7;
  uVar1 = extraout_ECX_03;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_LAYER_1000b174);
  local_4 = CONCAT31(local_4._1_3_,4);
  FUN_100022e0(param_1,uVar1,uVar2,uVar3,puVar6);
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_100020f0 @ 100020f0 ====

undefined4 * __thiscall FUN_100020f0(void *this,byte param_1)

{
  FUN_10002540(this);
  if ((param_1 & 1) != 0) {
    FUN_10002af6(this);
  }
  return this;
}


// ==== FUN_10002110 @ 10002110 ====

void __fastcall FUN_10002110(int param_1)

{
  void *local_c;
  code *pcStack_8;
  int local_4;
  
  pcStack_8 = FUN_100081ca;
  local_c = ExceptionList;
  local_4 = 3;
  ExceptionList = &local_c;
  FUN_10002b2b(param_1 + 0x800,0xc,100,FUN_10002290);
  local_4._0_1_ = 2;
  FUN_10002b2b(param_1 + 0x30,0x14,100,FUN_100021f0);
  local_4._0_1_ = 1;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 0xc));
  local_4 = (uint)local_4._1_3_ << 8;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_100021a0 @ 100021a0 ====

int __fastcall FUN_100021a0(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_100081ec;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 4));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 8));
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_100021f0 @ 100021f0 ====

void __fastcall FUN_100021f0(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_1000820c;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002240 @ 10002240 ====

int __fastcall FUN_10002240(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_1000822c;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 4));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 8));
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10002290 @ 10002290 ====

void __fastcall FUN_10002290(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_1000824c;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_100022e0 @ 100022e0 ====

void __thiscall
FUN_100022e0(void *this,undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4)

{
  void *local_c;
  code *pcStack_8;
  uint local_4;
  
  pcStack_8 = FUN_10008272;
  local_c = ExceptionList;
  local_4 = 1;
  ExceptionList = &local_c;
  *(int *)((int)this + *(int *)((int)this + 0x20) * 0x14 + 0x30) = *(int *)((int)this + 0x20);
  cAxStr::operator=((cAxStr *)((int)this + *(int *)((int)this + 0x20) * 0x14 + 0x34),
                    (cAxStr *)&param_1);
  cAxStr::operator=((cAxStr *)((int)this + *(int *)((int)this + 0x20) * 0x14 + 0x38),
                    (cAxStr *)&param_2);
  local_4 = local_4 & 0xffffff00;
  *(undefined4 *)((int)this + (*(int *)((int)this + 0x20) + 3) * 0x14) = param_3;
  *(undefined4 *)((int)this + *(int *)((int)this + 0x20) * 0x14 + 0x40) = param_4;
  *(int *)((int)this + 0x20) = *(int *)((int)this + 0x20) + 1;
  cAxStr::~cAxStr((cAxStr *)&param_1);
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&param_2);
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002390 @ 10002390 ====

void __fastcall FUN_10002390(int param_1)

{
  void *local_c;
  code *pcStack_8;
  uint local_4;
  
  pcStack_8 = FUN_10008292;
  local_c = ExceptionList;
  local_4 = 1;
  ExceptionList = &local_c;
  *(int *)(param_1 + 0x800 + *(int *)(param_1 + 0x24) * 0xc) = *(int *)(param_1 + 0x24);
  cAxStr::operator=((cAxStr *)(param_1 + (*(int *)(param_1 + 0x24) + 0xab) * 0xc),
                    (cAxStr *)&stack0x00000004);
  cAxStr::operator=((cAxStr *)(param_1 + 0x808 + *(int *)(param_1 + 0x24) * 0xc),
                    (cAxStr *)&stack0x00000008);
  local_4 = local_4 & 0xffffff00;
  *(int *)(param_1 + 0x24) = *(int *)(param_1 + 0x24) + 1;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000008);
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002430 @ 10002430 ====

void __thiscall FUN_10002430(int *param_1,undefined4 param_2,undefined4 param_3)

{
  int iVar1;
  cAxStr *this;
  int iVar2;
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_100082a9;
  pvStack_c = ExceptionList;
  iVar2 = 0;
  uStack_4 = 0;
  ExceptionList = &pvStack_c;
  if (0 < param_1[8]) {
    this = (cAxStr *)(param_1 + 0xd);
    ExceptionList = &pvStack_c;
    do {
      iVar1 = cAxStr::operator==(this,(cAxStr *)&param_2);
      if (iVar1 != 0) {
        (**(code **)(*param_1 + 0x18))(iVar2,param_3);
        break;
      }
      iVar2 = iVar2 + 1;
      this = this + 0x14;
    } while (iVar2 < param_1[8]);
  }
  uStack_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&param_2);
  ExceptionList = pvStack_c;
  return;
}


// ==== FUN_100024b0 @ 100024b0 ====

void __thiscall FUN_100024b0(int param_1,int param_2,cAxStr *param_3)

{
  switch(*(undefined4 *)(param_1 + (param_2 * 5 + 0xf) * 4)) {
  case 0:
    **(undefined4 **)(param_1 + 0x40 + param_2 * 0x14) = *(undefined4 *)param_3;
    return;
  case 1:
    **(undefined4 **)(param_1 + 0x40 + param_2 * 0x14) = *(undefined4 *)param_3;
    return;
  case 2:
    cAxStr::operator=(*(cAxStr **)(param_1 + 0x40 + param_2 * 0x14),param_3);
    return;
  case 3:
    **(cAxStr **)(param_1 + 0x40 + param_2 * 0x14) = *param_3;
  }
  return;
}


// ==== FUN_10002540 @ 10002540 ====

void __fastcall FUN_10002540(undefined4 *param_1)

{
  void *local_c;
  code *pcStack_8;
  int local_4;
  
  pcStack_8 = FUN_100082fa;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *param_1 = &PTR_FUN_1000920c;
  local_4 = 3;
  FUN_10002b2b(param_1 + 0x200,0xc,100,FUN_10002290);
  local_4._0_1_ = 2;
  FUN_10002b2b(param_1 + 0xc,0x14,100,FUN_100021f0);
  local_4._0_1_ = 1;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 3));
  local_4 = (uint)local_4._1_3_ << 8;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 2));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 1));
  ExceptionList = local_c;
  return;
}


// ==== FUN_100025d0 @ 100025d0 ====

undefined1 FUN_100025d0(void)

{
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  return 1;
}


// ==== FUN_100025e0 @ 100025e0 ====

void FUN_100025e0(void)

{
  return;
}


// ==== FUN_100025f0 @ 100025f0 ====

void FUN_100025f0(void)

{
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_10008319;
  pvStack_c = ExceptionList;
  uStack_4 = 0xffffffff;
  ExceptionList = &pvStack_c;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  ExceptionList = pvStack_c;
  return;
}


// ==== FUN_10002630 @ 10002630 ====

void FUN_10002630(void)

{
  return;
}


// ==== GetEffectInterface @ 10002640 ====

undefined4 __cdecl GetEffectInterface(int *param_1)

{
  uint in_EAX;
  undefined4 *puVar1;
  
                    /* 0x2640  2  GetEffectInterface */
  if (*param_1 != 0) {
    return in_EAX & 0xffffff00;
  }
  puVar1 = operator_new(0xcc8);
  if (puVar1 != (undefined4 *)0x0) {
    puVar1 = FUN_10001000(puVar1);
    *param_1 = (int)puVar1;
    return CONCAT31((int3)((uint)puVar1 >> 8),1);
  }
  *param_1 = 0;
  return 1;
}


// ==== FreeEffectInterface @ 10002680 ====

uint __cdecl FreeEffectInterface(int *param_1)

{
  uint in_EAX;
  undefined4 uVar1;
  
                    /* 0x2680  1  FreeEffectInterface */
  if ((int *)*param_1 == (int *)0x0) {
    return in_EAX & 0xffffff00;
  }
  uVar1 = (**(code **)(*(int *)*param_1 + 0x30))(1);
  *param_1 = 0;
  return CONCAT31((int3)((uint)uVar1 >> 8),1);
}


// ==== GetName @ 100026a0 ====

void __cdecl GetName(undefined4 *param_1)

{
  char cVar1;
  uint uVar2;
  uint uVar3;
  char *pcVar4;
  
                    /* 0x26a0  3  GetName */
  uVar2 = 0xffffffff;
  pcVar4 = s_kaleido_1000b134;
  do {
    if (uVar2 == 0) break;
    uVar2 = uVar2 - 1;
    cVar1 = *pcVar4;
    pcVar4 = pcVar4 + 1;
  } while (cVar1 != '\0');
  pcVar4 = s_kaleido_1000b134;
  for (uVar3 = ~uVar2 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
    *param_1 = *(undefined4 *)pcVar4;
    pcVar4 = pcVar4 + 4;
    param_1 = (undefined4 *)((int)param_1 + 4);
  }
  for (uVar2 = ~uVar2 & 3; uVar2 != 0; uVar2 = uVar2 - 1) {
    *(char *)param_1 = *pcVar4;
    pcVar4 = pcVar4 + 1;
    param_1 = (undefined4 *)((int)param_1 + 1);
  }
  return;
}


// ==== FUN_100026d0 @ 100026d0 ====

void FUN_100026d0(undefined *UNRECOVERED_JUMPTABLE)

{
  ExceptionList = *(void **)ExceptionList;
                    /* WARNING: Could not recover jumptable at 0x100026fb. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10002704 @ 10002704 ====

void FUN_10002704(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x10002709. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_1000270b @ 1000270b ====

void FUN_1000270b(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x10002710. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10002712 @ 10002712 ====

void FUN_10002712(PVOID param_1,PEXCEPTION_RECORD param_2)

{
  void *pvVar1;
  
  pvVar1 = ExceptionList;
  RtlUnwind(param_1,(PVOID)0x1000273a,param_2,(PVOID)0x0);
  param_2->ExceptionFlags = param_2->ExceptionFlags & 0xfffffffd;
  *(void **)pvVar1 = ExceptionList;
  ExceptionList = pvVar1;
  return;
}


// ==== FUN_10002761 @ 10002761 ====

undefined4 __cdecl
FUN_10002761(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  int *in_EAX;
  undefined4 uVar1;
  
  uVar1 = FUN_10002e42(param_1,param_2,param_3,param_4,in_EAX,0,(PVOID)0x0,'\0');
  return uVar1;
}


// ==== FUN_10002797 @ 10002797 ====

undefined4 __cdecl
FUN_10002797(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4,int param_5)

{
  undefined4 uVar1;
  void *local_18;
  code *local_14;
  undefined4 local_10;
  undefined4 local_c;
  int local_8;
  
  local_10 = param_2;
  local_14 = FUN_100027eb;
  local_8 = param_4 + 1;
  local_c = param_1;
  local_18 = ExceptionList;
  ExceptionList = &local_18;
  uVar1 = __CallSettingFrame_12(param_3,param_1,param_5);
  ExceptionList = local_18;
  return uVar1;
}


// ==== FUN_100027eb @ 100027eb ====

void __cdecl FUN_100027eb(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3)

{
  FUN_10002e42(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),param_2,'\0');
  return;
}


// ==== FUN_10002810 @ 10002810 ====

undefined4 __cdecl
FUN_10002810(undefined4 *param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
            undefined4 param_5,undefined4 param_6,undefined4 param_7)

{
  DWORD *pDVar1;
  undefined4 uVar2;
  undefined4 **ppuVar3;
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
  local_28 = FUN_100028c6;
  local_24 = param_5;
  local_20 = param_2;
  local_1c = param_6;
  local_18 = param_7;
  local_8 = 0;
  local_14 = 0x10002898;
  local_2c = ExceptionList;
  ExceptionList = &local_2c;
  local_34 = param_1;
  local_30 = param_3;
  ppuVar3 = &local_34;
  uVar2 = *param_1;
  pDVar1 = FUN_10003731();
  (*(code *)pDVar1[0x1a])(uVar2,ppuVar3);
  if (local_8 != 0) {
    *local_2c = *(undefined4 *)ExceptionList;
  }
  ExceptionList = local_2c;
  return 0;
}


// ==== FUN_100028c6 @ 100028c6 ====

undefined4 __cdecl FUN_100028c6(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3)

{
  undefined4 uVar1;
  
  if ((param_1->ExceptionFlags & 0x66) != 0) {
    *(undefined4 *)((int)param_2 + 0x24) = 1;
    return 1;
  }
  FUN_10002e42(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),*(PVOID *)((int)param_2 + 0x14),'\x01');
  if (*(int *)((int)param_2 + 0x24) == 0) {
    FUN_10002712(param_2,param_1);
  }
                    /* WARNING: Could not recover jumptable at 0x10002930. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  uVar1 = (**(code **)((int)param_2 + 0x18))();
  return uVar1;
}


// ==== FUN_1000293b @ 1000293b ====

int __cdecl FUN_1000293b(int param_1,int param_2,int param_3,uint *param_4,uint *param_5)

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
      FUN_10003899();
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
    FUN_10003899();
  }
  return iVar1 + uVar5 * 0x14;
}


// ==== FUN_100029b6 @ 100029b6 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_100029b6(void)

{
  void *extraout_ECX;
  
  FUN_100029ce();
  _DAT_1000bf84 = FUN_1000393f();
  FUN_100038ef(extraout_ECX);
  return;
}


// ==== FUN_100029cd @ 100029cd ====

void FUN_100029cd(void)

{
  return;
}


// ==== FUN_100029ce @ 100029ce ====

void FUN_100029ce(void)

{
  PTR_FUN_1000b2bc = FUN_100039c2;
  PTR_FUN_1000b2b8 = __cfltcvt;
  PTR_FUN_1000b2c0 = __fassign;
  PTR_FUN_1000b2c4 = FUN_10003968;
  PTR_FUN_1000b2c8 = FUN_10003a10;
  PTR_FUN_1000b2cc = __cfltcvt;
  return;
}


// ==== __global_unwind2 @ 10002a08 ====

/* Library Function - Single Match
    __global_unwind2
   
   Library: Visual Studio */

void __cdecl __global_unwind2(PVOID param_1)

{
  RtlUnwind(param_1,(PVOID)0x10002a20,(PEXCEPTION_RECORD)0x0,(PVOID)0x0);
  return;
}


// ==== FUN_10002a28 @ 10002a28 ====

undefined4 FUN_10002a28(int param_1,undefined4 param_2,undefined4 param_3,undefined4 *param_4)

{
  undefined4 uVar1;
  
  uVar1 = 1;
  if ((*(uint *)(param_1 + 4) & 6) != 0) {
    *param_4 = param_2;
    uVar1 = 3;
  }
  return uVar1;
}


// ==== __local_unwind2 @ 10002a4a ====

/* Library Function - Single Match
    __local_unwind2
   
   Libraries: Visual Studio 1998 Debug, Visual Studio 1998 Release, Visual Studio 2003 Debug, Visual
   Studio 2003 Release */

void __cdecl __local_unwind2(int param_1,int param_2)

{
  int iVar1;
  int iVar2;
  void *pvStack_1c;
  code *pcStack_18;
  undefined4 local_14;
  int iStack_10;
  
  iStack_10 = param_1;
  pcStack_18 = FUN_10002a28;
  pvStack_1c = ExceptionList;
  ExceptionList = &pvStack_1c;
  while( true ) {
    iVar1 = *(int *)(param_1 + 8);
    iVar2 = *(int *)(param_1 + 0xc);
    if ((iVar2 == -1) || (iVar2 == param_2)) break;
    local_14 = *(undefined4 *)(iVar1 + iVar2 * 0xc);
    *(undefined4 *)(param_1 + 0xc) = local_14;
    if (*(int *)(iVar1 + 4 + iVar2 * 0xc) == 0) {
      FUN_10002ade();
      (**(code **)(iVar1 + 8 + iVar2 * 0xc))();
    }
  }
  ExceptionList = pvStack_1c;
  return;
}


// ==== __abnormal_termination @ 10002ab2 ====

/* Library Function - Single Match
    __abnormal_termination
   
   Library: Visual Studio */

int __cdecl __abnormal_termination(void)

{
  int iVar1;
  
  iVar1 = 0;
  if ((*(code **)((int)ExceptionList + 4) == FUN_10002a28) &&
     (*(int *)((int)ExceptionList + 8) == *(int *)(*(int *)((int)ExceptionList + 0xc) + 0xc))) {
    iVar1 = 1;
  }
  return iVar1;
}


// ==== __NLG_Notify1 @ 10002ad5 ====

/* Library Function - Single Match
    __NLG_Notify1
   
   Libraries: Visual Studio 2017 Debug, Visual Studio 2017 Release, Visual Studio 2019 Debug, Visual
   Studio 2019 Release */

void __fastcall __NLG_Notify1(undefined4 param_1)

{
  undefined4 in_EAX;
  undefined4 unaff_EBP;
  
  DAT_1000b298 = param_1;
  DAT_1000b294 = in_EAX;
  DAT_1000b29c = unaff_EBP;
  return;
}


// ==== FUN_10002ade @ 10002ade ====

void FUN_10002ade(void)

{
  undefined4 in_EAX;
  int unaff_EBP;
  
  DAT_1000b298 = *(undefined4 *)(unaff_EBP + 8);
  DAT_1000b294 = in_EAX;
  DAT_1000b29c = unaff_EBP;
  return;
}


// ==== FUN_10002af6 @ 10002af6 ====

void __cdecl FUN_10002af6(LPVOID param_1)

{
  FUN_10003d8e(param_1);
  return;
}


// ==== __ftol @ 10002b04 ====

/* Library Function - Single Match
    __ftol
   
   Library: Visual Studio */

longlong __ftol(void)

{
  float10 in_ST0;
  
  return (longlong)ROUND(in_ST0);
}


// ==== FUN_10002b2b @ 10002b2b ====

void FUN_10002b2b(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009240;
  pcStack_10 = FUN_10003de0;
  local_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &local_14;
  while( true ) {
    param_3 = param_3 + -1;
    if (param_3 < 0) break;
    (*(code *)param_4)();
  }
  local_8 = 0xffffffff;
  FUN_10002b93();
  ExceptionList = local_14;
  return;
}


// ==== FUN_10002b93 @ 10002b93 ====

void FUN_10002b93(void)

{
  int unaff_EBP;
  
  if (*(int *)(unaff_EBP + -0x1c) == 0) {
    FUN_10002bab(*(undefined4 *)(unaff_EBP + 8),*(undefined4 *)(unaff_EBP + 0xc),
                 *(int *)(unaff_EBP + 0x10),*(undefined **)(unaff_EBP + 0x14));
  }
  return;
}


// ==== FUN_10002bab @ 10002bab ====

void FUN_10002bab(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009250;
  pcStack_10 = FUN_10003de0;
  local_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &local_14;
  while( true ) {
    param_3 = param_3 + -1;
    if (param_3 < 0) break;
    (*(code *)param_4)();
  }
  ExceptionList = local_14;
  return;
}


// ==== FUN_10002be7 @ 10002be7 ====

void FUN_10002be7(void)

{
  int unaff_EBP;
  
  FUN_10003235(*(undefined4 **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_10002bf1 @ 10002bf1 ====

void FUN_10002bf1(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return;
}


// ==== FUN_10002c09 @ 10002c09 ====

void FUN_10002c09(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  int local_20;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009260;
  pcStack_10 = FUN_10003de0;
  local_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &local_14;
  for (local_20 = 0; local_20 < param_3; local_20 = local_20 + 1) {
    (*(code *)param_4)();
  }
  local_8 = 0xffffffff;
  FUN_10002c73();
  ExceptionList = local_14;
  return;
}


// ==== FUN_10002c73 @ 10002c73 ====

void FUN_10002c73(void)

{
  int unaff_EBP;
  
  if (*(int *)(unaff_EBP + -0x20) == 0) {
    FUN_10002bab(*(undefined4 *)(unaff_EBP + 8),*(undefined4 *)(unaff_EBP + 0xc),
                 *(int *)(unaff_EBP + -0x1c),*(undefined **)(unaff_EBP + 0x18));
  }
  return;
}


// ==== operator_new @ 10002c8b ====

/* Library Function - Single Match
    void * __cdecl operator new(unsigned int)
   
   Library: Visual Studio 2003 Release */

void * __cdecl operator_new(uint param_1)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(param_1,1);
  return pvVar1;
}


// ==== FUN_10002c99 @ 10002c99 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_10002c99(undefined4 param_1,int param_2)

{
  int iVar1;
  undefined4 uVar2;
  
  if (param_2 == 1) {
    DAT_1000bfa0 = GetVersion();
    iVar1 = FUN_100046aa(1);
    if (iVar1 != 0) {
      _DAT_1000bfac = DAT_1000bfa0 >> 8 & 0xff;
      _DAT_1000bfa8 = DAT_1000bfa0 & 0xff;
      DAT_1000bfa0 = DAT_1000bfa0 >> 0x10;
      _DAT_1000bfa4 = _DAT_1000bfa8 * 0x100 + _DAT_1000bfac;
      iVar1 = FUN_100036ac();
      if (iVar1 != 0) {
        DAT_1000c674 = GetCommandLineA();
        DAT_1000bf8c = FUN_10004578();
        FUN_10004062();
        FUN_1000432b();
        FUN_10004272();
        FUN_10003f44();
        DAT_1000bf88 = DAT_1000bf88 + 1;
        goto LAB_10002d6c;
      }
      FUN_100046e6();
    }
LAB_10002cf9:
    uVar2 = 0;
  }
  else {
    if (param_2 == 0) {
      if (DAT_1000bf88 < 1) goto LAB_10002cf9;
      DAT_1000bf88 = DAT_1000bf88 + -1;
      if (DAT_1000bfd8 == 0) {
        FUN_10003f82();
      }
      FUN_1000421e();
      FUN_10003700();
      FUN_100046e6();
    }
    else if (param_2 == 3) {
      FUN_10003798((LPVOID)0x0);
    }
LAB_10002d6c:
    uVar2 = 1;
  }
  return uVar2;
}


// ==== entry @ 10002d72 ====

int entry(undefined4 param_1,int param_2,undefined4 param_3)

{
  int iVar1;
  int iVar2;
  int iVar3;
  
  iVar1 = param_2;
  iVar2 = DAT_1000bf88;
  if (param_2 != 0) {
    if ((param_2 != 1) && (param_2 != 2)) goto LAB_10002dba;
    if ((DAT_1000c678 != (code *)0x0) &&
       (iVar2 = (*DAT_1000c678)(param_1,param_2,param_3), iVar2 == 0)) {
      return 0;
    }
    iVar2 = FUN_10002c99(param_1,param_2);
  }
  if (iVar2 == 0) {
    return 0;
  }
LAB_10002dba:
  iVar2 = FUN_1000475b();
  if (param_2 == 1) {
    if (iVar2 != 0) {
      return iVar2;
    }
    FUN_10002c99(param_1,0);
  }
  if ((param_2 != 0) && (param_2 != 3)) {
    return iVar2;
  }
  iVar3 = FUN_10002c99(param_1,param_2);
  param_2 = iVar2;
  if (iVar3 == 0) {
    param_2 = 0;
  }
  if (param_2 != 0) {
    if (DAT_1000c678 != (code *)0x0) {
      iVar2 = (*DAT_1000c678)(param_1,iVar1,param_3);
      return iVar2;
    }
    return param_2;
  }
  return 0;
}


// ==== __amsg_exit @ 10002e0f ====

/* Library Function - Single Match
    __amsg_exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __amsg_exit(int param_1)

{
  if ((DAT_1000bf94 == 1) || ((DAT_1000bf94 == 0 && (DAT_1000bf98 == 1)))) {
    FUN_10004761();
  }
  FUN_1000479a(param_1);
  (*(code *)PTR___exit_1000b2a0)(0xff);
  return;
}


// ==== FUN_10002e42 @ 10002e42 ====

undefined4 __cdecl
FUN_10002e42(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int *param_5,
            int param_6,PVOID param_7,char param_8)

{
  code *pcVar1;
  undefined4 uVar2;
  
  if (*param_5 != 0x19930520) {
    FUN_10003899();
  }
  if ((param_1->ExceptionFlags & 0x66) == 0) {
    if (param_5[3] != 0) {
      if (((param_1->ExceptionCode == 0xe06d7363) && (0x19930520 < param_1->ExceptionInformation[0])
          ) && (pcVar1 = *(code **)(param_1->ExceptionInformation[2] + 8), pcVar1 != (code *)0x0)) {
        uVar2 = (*pcVar1)(param_1,param_2,param_3,param_4,param_5,param_6,param_7,param_8);
        return uVar2;
      }
      FUN_10002edd(param_1,param_2,param_3,param_4,(int)param_5,param_8,param_6,param_7);
    }
  }
  else if ((param_5[1] != 0) && (param_6 == 0)) {
    FUN_10003197((int)param_2,param_4,(int)param_5,-1);
  }
  return 1;
}


// ==== FUN_10002edd @ 10002edd ====

void __cdecl
FUN_10002edd(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
            char param_6,int param_7,PVOID param_8)

{
  byte *pbVar1;
  bool bVar2;
  DWORD *pDVar3;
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
    FUN_10003899();
  }
  if (param_1->ExceptionCode == 0xe06d7363) {
    if (((param_1->NumberParameters == 3) && (param_1->ExceptionInformation[0] == 0x19930520)) &&
       (param_1->ExceptionInformation[2] == 0)) {
      pDVar3 = FUN_10003731();
      if (pDVar3[0x1b] == 0) {
        return;
      }
      pDVar3 = FUN_10003731();
      param_1 = (PEXCEPTION_RECORD)pDVar3[0x1b];
      pDVar3 = FUN_10003731();
      param_3 = pDVar3[0x1c];
      local_18 = CONCAT31(local_18._1_3_,1);
      bVar2 = FUN_10004951(param_1,1);
      if (CONCAT31(extraout_var,bVar2) == 0) {
        FUN_10003899();
      }
      if (param_1->ExceptionCode != 0xe06d7363) goto LAB_10003065;
      if (((param_1->NumberParameters == 3) && (param_1->ExceptionInformation[0] == 0x19930520)) &&
         (param_1->ExceptionInformation[2] == 0)) {
        FUN_10003899();
      }
    }
    iVar5 = local_14;
    if (((param_1->ExceptionCode == 0xe06d7363) && (param_1->NumberParameters == 3)) &&
       (param_1->ExceptionInformation[0] == 0x19930520)) {
      piVar4 = (int *)FUN_1000293b(param_5,param_7,local_14,&local_8,&local_1c);
      do {
        if (local_1c <= local_8) {
          if (param_6 == '\0') {
            return;
          }
          FUN_100035cf((int)param_1);
          return;
        }
        if ((*piVar4 <= iVar5) && (iVar5 <= piVar4[1])) {
          pbVar1 = (byte *)piVar4[4];
          for (local_10 = piVar4[3]; iVar5 = local_14, 0 < local_10; local_10 = local_10 + -1) {
            piVar6 = *(int **)(param_1->ExceptionInformation[2] + 0xc);
            for (local_c = *piVar6; 0 < local_c; local_c = local_c + -1) {
              piVar6 = piVar6 + 1;
              iVar5 = FUN_1000313a(pbVar1,(byte *)*piVar6,(uint *)param_1->ExceptionInformation[2]);
              if (iVar5 != 0) {
                FUN_1000324b(param_1,param_2,param_3,param_4,param_5,pbVar1,(byte *)*piVar6,piVar4,
                             param_7,param_8);
                iVar5 = local_14;
                goto LAB_10003045;
              }
            }
            pbVar1 = pbVar1 + 0x10;
          }
        }
LAB_10003045:
        local_8 = local_8 + 1;
        piVar4 = piVar4 + 5;
      } while( true );
    }
  }
LAB_10003065:
  if (param_6 == '\0') {
    FUN_10003090(param_1,param_2,param_3,param_4,param_5,local_14,param_7,param_8);
    return;
  }
  FUN_10003838();
  return;
}


// ==== FUN_10003090 @ 10003090 ====

void __cdecl
FUN_10003090(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
            int param_6,int param_7,PVOID param_8)

{
  DWORD *pDVar1;
  int iVar2;
  int *piVar3;
  int iVar4;
  uint local_c;
  uint local_8;
  
  pDVar1 = FUN_10003731();
  if ((pDVar1[0x1a] != 0) &&
     (iVar2 = FUN_10002810(&param_1->ExceptionCode,param_2,param_3,param_4,param_5,param_7,param_8),
     iVar2 != 0)) {
    return;
  }
  piVar3 = (int *)FUN_1000293b(param_5,param_7,param_6,&local_8,&local_c);
  for (; local_8 < local_c; local_8 = local_8 + 1) {
    if ((*piVar3 <= param_6) && (param_6 <= piVar3[1])) {
      iVar4 = piVar3[3] * 0x10 + piVar3[4];
      iVar2 = *(int *)(iVar4 + -0xc);
      if ((iVar2 == 0) || (*(char *)(iVar2 + 8) == '\0')) {
        FUN_1000324b(param_1,param_2,param_3,param_4,param_5,(byte *)(iVar4 + -0x10),(byte *)0x0,
                     piVar3,param_7,param_8);
      }
    }
    piVar3 = piVar3 + 5;
  }
  return;
}


// ==== FUN_1000313a @ 1000313a ====

undefined4 __cdecl FUN_1000313a(byte *param_1,byte *param_2,uint *param_3)

{
  int iVar1;
  undefined4 uVar2;
  
  iVar1 = *(int *)(param_1 + 4);
  if ((iVar1 == 0) || (*(char *)(iVar1 + 8) == '\0')) {
LAB_10003191:
    uVar2 = 1;
  }
  else {
    if (iVar1 == *(int *)(param_2 + 4)) {
LAB_1000316b:
      if (((((*param_2 & 2) == 0) || ((*param_1 & 8) != 0)) &&
          (((*param_3 & 1) == 0 || ((*param_1 & 1) != 0)))) &&
         (((*param_3 & 2) == 0 || ((*param_1 & 2) != 0)))) goto LAB_10003191;
    }
    else {
      iVar1 = _strcmp((char *)(iVar1 + 8),(char *)(*(int *)(param_2 + 4) + 8));
      if (iVar1 == 0) goto LAB_1000316b;
    }
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_10003197 @ 10003197 ====

void __cdecl FUN_10003197(int param_1,undefined4 param_2,int param_3,int param_4)

{
  int iVar1;
  int iVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009270;
  pcStack_10 = FUN_10003de0;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  for (iVar2 = *(int *)(param_1 + 8); local_8 = 0xffffffff, iVar2 != param_4;
      iVar2 = *(int *)(*(int *)(param_3 + 8) + iVar2 * 8)) {
    if ((iVar2 < 0) || (*(int *)(param_3 + 4) <= iVar2)) {
      FUN_10003899();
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


// ==== FUN_100031fe @ 100031fe ====

void FUN_100031fe(void)

{
  int unaff_EBP;
  
  FUN_10003235(*(undefined4 **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_10003208 @ 10003208 ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_10003208(void)

{
  int iVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  int unaff_EBP;
  int iVar5;
  
  iVar2 = *(int *)(unaff_EBP + -0x18);
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  iVar3 = *(int *)(unaff_EBP + 0x10);
  iVar4 = *(int *)(unaff_EBP + 8);
  iVar5 = *(int *)(unaff_EBP + -0x1c);
  while( true ) {
    iVar5 = *(int *)(*(int *)(iVar3 + 8) + iVar5 * 8);
    *(int *)(unaff_EBP + -0x1c) = iVar5;
    if (iVar5 == *(int *)(unaff_EBP + 0x14)) break;
    if ((iVar5 < 0) || (*(int *)(iVar3 + 4) <= iVar5)) {
      *(undefined4 *)(iVar2 + -4) = 0x100031dd;
      FUN_10003899();
    }
    *(undefined4 *)(unaff_EBP + -4) = 0;
    iVar1 = *(int *)(*(int *)(iVar3 + 8) + 4 + iVar5 * 8);
    if (iVar1 != 0) {
      *(undefined4 *)(iVar2 + -4) = 0x103;
      *(int *)(iVar2 + -8) = iVar4;
      *(int *)(iVar2 + -0xc) = iVar1;
      *(undefined4 *)(iVar2 + -0x10) = 0x100031f8;
      __CallSettingFrame_12
                (*(undefined4 *)(iVar2 + -0xc),*(undefined4 *)(iVar2 + -8),*(int *)(iVar2 + -4));
    }
    *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  }
  *(int *)(iVar4 + 8) = iVar5;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return;
}


// ==== FUN_10003235 @ 10003235 ====

undefined4 __cdecl FUN_10003235(undefined4 *param_1)

{
  undefined4 uVar1;
  
  if (*(int *)*param_1 != -0x1f928c9d) {
    return 0;
  }
  uVar1 = FUN_10003838();
  return uVar1;
}


// ==== FUN_1000324b @ 1000324b ====

void __cdecl
FUN_1000324b(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
            byte *param_6,byte *param_7,int *param_8,int param_9,PVOID param_10)

{
  undefined *UNRECOVERED_JUMPTABLE;
  
  if (param_7 != (byte *)0x0) {
    FUN_1000340b((int)param_1,(int)param_2,param_6,param_7);
  }
  if (param_10 == (PVOID)0x0) {
    param_10 = param_2;
  }
  FUN_10002712(param_10,param_1);
  FUN_10003197((int)param_2,param_4,param_5,*param_8);
  *(int *)((int)param_2 + 8) = param_8[1] + 1;
  UNRECOVERED_JUMPTABLE =
       (undefined *)
       FUN_100032c6((DWORD)param_1,param_2,param_3,param_5,*(undefined4 *)(param_6 + 0xc),param_9,
                    0x100);
  if (UNRECOVERED_JUMPTABLE != (undefined *)0x0) {
    FUN_100026d0(UNRECOVERED_JUMPTABLE);
  }
  return;
}


// ==== FUN_100032c6 @ 100032c6 ====

undefined4 __cdecl
FUN_100032c6(DWORD param_1,undefined4 param_2,DWORD param_3,undefined4 param_4,undefined4 param_5,
            int param_6,int param_7)

{
  DWORD *pDVar1;
  undefined4 uVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_10009280;
  pcStack_10 = FUN_10003de0;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  FUN_10003731();
  FUN_10003731();
  pDVar1 = FUN_10003731();
  pDVar1[0x1b] = param_1;
  pDVar1 = FUN_10003731();
  pDVar1[0x1c] = param_3;
  local_8 = 1;
  uVar2 = FUN_10002797(param_2,param_4,param_5,param_6,param_7);
  local_8 = 0xffffffff;
  FUN_10003393();
  ExceptionList = local_14;
  return uVar2;
}


// ==== FUN_1000336b @ 1000336b ====

void FUN_1000336b(void)

{
  int unaff_EBP;
  
  FUN_100033e1(*(int **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_10003375 @ 10003375 ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

undefined4 FUN_10003375(void)

{
  int iVar1;
  int unaff_EBP;
  
  iVar1 = *(int *)(unaff_EBP + -0x18);
  *(undefined4 *)(unaff_EBP + -0x2c) = 0;
  *(undefined4 *)(iVar1 + -4) = 0xffffffff;
  *(int *)(iVar1 + -8) = unaff_EBP + -0x10;
  *(undefined4 *)(iVar1 + -0xc) = 0x10003387;
  __local_unwind2(*(int *)(iVar1 + -8),*(int *)(iVar1 + -4));
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_10003393 @ 10003393 ====

void FUN_10003393(void)

{
  DWORD *pDVar1;
  int unaff_EBP;
  int unaff_ESI;
  int *unaff_EDI;
  
  *(undefined4 *)(unaff_ESI + -4) = *(undefined4 *)(unaff_EBP + -0x28);
  pDVar1 = FUN_10003731();
  pDVar1[0x1b] = *(DWORD *)(unaff_EBP + -0x1c);
  pDVar1 = FUN_10003731();
  pDVar1[0x1c] = *(DWORD *)(unaff_EBP + -0x20);
  if ((((*unaff_EDI == -0x1f928c9d) && (unaff_EDI[4] == 3)) && (unaff_EDI[5] == 0x19930520)) &&
     ((*(int *)(unaff_EBP + -0x24) == 0 && (*(int *)(unaff_EBP + -0x2c) != 0)))) {
    __abnormal_termination();
    FUN_100035cf((int)unaff_EDI);
  }
  return;
}


// ==== FUN_100033e1 @ 100033e1 ====

undefined4 __cdecl FUN_100033e1(int *param_1)

{
  int *piVar1;
  
  piVar1 = (int *)*param_1;
  if ((((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) &&
     (piVar1[7] == 0)) {
    return 1;
  }
  return 0;
}


// ==== FUN_1000340b @ 1000340b ====

void __cdecl FUN_1000340b(int param_1,int param_2,byte *param_3,byte *param_4)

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
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009298;
  pcStack_10 = FUN_10003de0;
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
        bVar2 = FUN_10004951(*(void **)(param_1 + 0x18),1);
        if ((CONCAT31(extraout_var_03,bVar2) != 0) &&
           (bVar2 = FUN_1000496d(piVar1,1), CONCAT31(extraout_var_04,bVar2) != 0)) {
          uVar5 = *(uint *)(param_4 + 0x14);
          puVar4 = (undefined4 *)FUN_10003636(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_10004a40(piVar1,puVar4,uVar5);
          ExceptionList = local_14;
          return;
        }
      }
      else {
        ExceptionList = &local_14;
        bVar2 = FUN_10004951(*(void **)(param_1 + 0x18),1);
        if (((CONCAT31(extraout_var_05,bVar2) != 0) &&
            (bVar2 = FUN_1000496d(piVar1,1), CONCAT31(extraout_var_06,bVar2) != 0)) &&
           (bVar2 = FUN_10004989(*(FARPROC *)(param_4 + 0x18)), CONCAT31(extraout_var_07,bVar2) != 0
           )) {
          if ((*param_4 & 4) != 0) {
            FUN_10003636(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
            FUN_1000270b(piVar1,*(undefined **)(param_4 + 0x18));
            ExceptionList = local_14;
            return;
          }
          FUN_10003636(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_10002704(piVar1,*(undefined **)(param_4 + 0x18));
          ExceptionList = local_14;
          return;
        }
      }
    }
    else {
      ExceptionList = &local_14;
      bVar2 = FUN_10004951(*(void **)(param_1 + 0x18),1);
      if ((CONCAT31(extraout_var_01,bVar2) != 0) &&
         (bVar2 = FUN_1000496d(piVar1,1), CONCAT31(extraout_var_02,bVar2) != 0)) {
        FUN_10004a40(piVar1,*(undefined4 **)(param_1 + 0x18),*(uint *)(param_4 + 0x14));
        if (*(int *)(param_4 + 0x14) != 4) {
          ExceptionList = local_14;
          return;
        }
        iVar3 = *piVar1;
        if (iVar3 == 0) {
          ExceptionList = local_14;
          return;
        }
        goto LAB_10003499;
      }
    }
  }
  else {
    ExceptionList = &local_14;
    bVar2 = FUN_10004951(*(void **)(param_1 + 0x18),1);
    if ((CONCAT31(extraout_var,bVar2) != 0) &&
       (bVar2 = FUN_1000496d(piVar1,1), CONCAT31(extraout_var_00,bVar2) != 0)) {
      iVar3 = *(int *)(param_1 + 0x18);
      *piVar1 = iVar3;
LAB_10003499:
      iVar3 = FUN_10003636(iVar3,(int *)(param_4 + 8));
      *piVar1 = iVar3;
      ExceptionList = local_14;
      return;
    }
  }
  FUN_10003899();
  ExceptionList = local_14;
  return;
}


// ==== FUN_100035c3 @ 100035c3 ====

undefined4 FUN_100035c3(void)

{
  return 1;
}


// ==== FUN_100035c7 @ 100035c7 ====

void FUN_100035c7(void)

{
  FUN_10003838();
  return;
}


// ==== FUN_100035cf @ 100035cf ====

void __cdecl FUN_100035cf(int param_1)

{
  undefined *UNRECOVERED_JUMPTABLE;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100092a8;
  pcStack_10 = FUN_10003de0;
  local_14 = ExceptionList;
  if ((param_1 != 0) &&
     (UNRECOVERED_JUMPTABLE = *(undefined **)(*(int *)(param_1 + 0x1c) + 4),
     UNRECOVERED_JUMPTABLE != (undefined *)0x0)) {
    local_8 = 0;
    ExceptionList = &local_14;
    FUN_10002704(*(undefined4 *)(param_1 + 0x18),UNRECOVERED_JUMPTABLE);
  }
  ExceptionList = local_14;
  return;
}


// ==== FUN_10003625 @ 10003625 ====

bool FUN_10003625(void)

{
  int unaff_EBP;
  
  return *(char *)(unaff_EBP + 0xc) != '\0';
}


// ==== FUN_1000362e @ 1000362e ====

void FUN_1000362e(void)

{
  FUN_10003838();
  return;
}


// ==== FUN_10003636 @ 10003636 ====

int __cdecl FUN_10003636(int param_1,int *param_2)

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


// ==== __CallSettingFrame@12 @ 10003660 ====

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


// ==== FUN_100036ac @ 100036ac ====

undefined4 FUN_100036ac(void)

{
  DWORD *lpTlsValue;
  BOOL BVar1;
  DWORD DVar2;
  
  FUN_10004e02();
  DAT_1000b2b0 = TlsAlloc();
  if (DAT_1000b2b0 != 0xffffffff) {
    lpTlsValue = (DWORD *)FUN_10004d75(1,0x74);
    if (lpTlsValue != (DWORD *)0x0) {
      BVar1 = TlsSetValue(DAT_1000b2b0,lpTlsValue);
      if (BVar1 != 0) {
        FUN_1000371e((int)lpTlsValue);
        DVar2 = GetCurrentThreadId();
        lpTlsValue[1] = 0xffffffff;
        *lpTlsValue = DVar2;
        return 1;
      }
    }
  }
  return 0;
}


// ==== FUN_10003700 @ 10003700 ====

void FUN_10003700(void)

{
  FUN_10004e2b();
  if (DAT_1000b2b0 != 0xffffffff) {
    TlsFree(DAT_1000b2b0);
    DAT_1000b2b0 = 0xffffffff;
  }
  return;
}


// ==== FUN_1000371e @ 1000371e ====

void __cdecl FUN_1000371e(int param_1)

{
  *(undefined **)(param_1 + 0x50) = &DAT_1000b450;
  *(undefined4 *)(param_1 + 0x14) = 1;
  return;
}


// ==== FUN_10003731 @ 10003731 ====

DWORD * FUN_10003731(void)

{
  DWORD dwErrCode;
  DWORD *lpTlsValue;
  BOOL BVar1;
  DWORD DVar2;
  
  dwErrCode = GetLastError();
  lpTlsValue = TlsGetValue(DAT_1000b2b0);
  if (lpTlsValue == (DWORD *)0x0) {
    lpTlsValue = (DWORD *)FUN_10004d75(1,0x74);
    if (lpTlsValue != (DWORD *)0x0) {
      BVar1 = TlsSetValue(DAT_1000b2b0,lpTlsValue);
      if (BVar1 != 0) {
        FUN_1000371e((int)lpTlsValue);
        DVar2 = GetCurrentThreadId();
        lpTlsValue[1] = 0xffffffff;
        *lpTlsValue = DVar2;
        goto LAB_1000378c;
      }
    }
    __amsg_exit(0x10);
  }
LAB_1000378c:
  SetLastError(dwErrCode);
  return lpTlsValue;
}


// ==== FUN_10003798 @ 10003798 ====

void __cdecl FUN_10003798(LPVOID param_1)

{
  if (DAT_1000b2b0 != 0xffffffff) {
    if ((param_1 != (LPVOID)0x0) || (param_1 = TlsGetValue(DAT_1000b2b0), param_1 != (LPVOID)0x0)) {
      if (*(LPVOID *)((int)param_1 + 0x24) != (LPVOID)0x0) {
        FUN_10003d8e(*(LPVOID *)((int)param_1 + 0x24));
      }
      if (*(LPVOID *)((int)param_1 + 0x28) != (LPVOID)0x0) {
        FUN_10003d8e(*(LPVOID *)((int)param_1 + 0x28));
      }
      if (*(LPVOID *)((int)param_1 + 0x30) != (LPVOID)0x0) {
        FUN_10003d8e(*(LPVOID *)((int)param_1 + 0x30));
      }
      if (*(LPVOID *)((int)param_1 + 0x38) != (LPVOID)0x0) {
        FUN_10003d8e(*(LPVOID *)((int)param_1 + 0x38));
      }
      if (*(LPVOID *)((int)param_1 + 0x40) != (LPVOID)0x0) {
        FUN_10003d8e(*(LPVOID *)((int)param_1 + 0x40));
      }
      if (*(LPVOID *)((int)param_1 + 0x44) != (LPVOID)0x0) {
        FUN_10003d8e(*(LPVOID *)((int)param_1 + 0x44));
      }
      if (*(undefined **)((int)param_1 + 0x50) != &DAT_1000b450) {
        FUN_10003d8e(*(undefined **)((int)param_1 + 0x50));
      }
      FUN_10003d8e(param_1);
    }
    TlsSetValue(DAT_1000b2b0,(LPVOID)0x0);
    return;
  }
  return;
}


// ==== FUN_10003838 @ 10003838 ====

void FUN_10003838(void)

{
  DWORD *pDVar1;
  void *pvStack_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100092b8;
  pcStack_10 = FUN_10003de0;
  pvStack_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &pvStack_14;
  pDVar1 = FUN_10003731();
  if (pDVar1[0x18] != 0) {
    local_8 = 1;
    pDVar1 = FUN_10003731();
    (*(code *)pDVar1[0x18])();
  }
  local_8 = 0xffffffff;
  FUN_10004f0d();
  return;
}


// ==== FUN_10003880 @ 10003880 ====

undefined4 FUN_10003880(void)

{
  return 1;
}


// ==== FUN_10003884 @ 10003884 ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_10003884(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  *(undefined4 *)(*(int *)(unaff_EBP + -0x18) + -4) = 0x10003894;
  FUN_10004f0d();
  return;
}


// ==== FUN_10003899 @ 10003899 ====

void FUN_10003899(void)

{
  void *pvStack_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100092d0;
  pcStack_10 = FUN_10003de0;
  pvStack_14 = ExceptionList;
  ExceptionList = &pvStack_14;
  if (PTR_FUN_1000b2b4 != (undefined *)0x0) {
    local_8 = 1;
    ExceptionList = &pvStack_14;
    (*(code *)PTR_FUN_1000b2b4)();
  }
  local_8 = 0xffffffff;
  FUN_10003838();
  return;
}


// ==== FUN_100038d6 @ 100038d6 ====

undefined4 FUN_100038d6(void)

{
  return 1;
}


// ==== FUN_100038da @ 100038da ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_100038da(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  *(undefined4 *)(*(int *)(unaff_EBP + -0x18) + -4) = 0x100038ea;
  FUN_10003838();
  return;
}


// ==== FUN_100038ef @ 100038ef ====

void __fastcall FUN_100038ef(void *param_1)

{
  FUN_10004f59(param_1,0x10000,0x30000);
  return;
}


// ==== FUN_10003901 @ 10003901 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_10003901(void)

{
  if (_DAT_100092e8 < _DAT_100092f0 - (_DAT_100092f0 / _DAT_100092f8) * _DAT_100092f8) {
    return 1;
  }
  return 0;
}


// ==== FUN_1000393f @ 1000393f ====

void FUN_1000393f(void)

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
  FUN_10003901();
  return;
}


// ==== FUN_10003968 @ 10003968 ====

void __cdecl FUN_10003968(char *param_1)

{
  char cVar1;
  char cVar2;
  undefined *this;
  uint uVar3;
  undefined *puVar4;
  
  this = (undefined *)(int)*param_1;
  uVar3 = FUN_100050ff((uint)this);
  if (uVar3 != 0x65) {
    do {
      param_1 = param_1 + 1;
      if (DAT_1000b4d8 < 2) {
        uVar3 = (byte)PTR_DAT_1000b4e4[*param_1 * 2] & 4;
        this = PTR_DAT_1000b4e4;
      }
      else {
        puVar4 = (undefined *)0x4;
        uVar3 = FUN_1000508a(this,(int)*param_1,4);
        this = puVar4;
      }
    } while (uVar3 != 0);
  }
  cVar2 = *param_1;
  *param_1 = DAT_1000b4dc;
  do {
    param_1 = param_1 + 1;
    cVar1 = *param_1;
    *param_1 = cVar2;
    cVar2 = cVar1;
  } while (*param_1 != '\0');
  return;
}


// ==== FUN_100039c2 @ 100039c2 ====

void FUN_100039c2(char *param_1)

{
  char cVar1;
  char *pcVar2;
  char *pcVar3;
  
  cVar1 = *param_1;
  while ((cVar1 != '\0' && (cVar1 != DAT_1000b4dc))) {
    pcVar2 = param_1 + 1;
    param_1 = param_1 + 1;
    cVar1 = *pcVar2;
  }
  if (*param_1 != '\0') {
    do {
      param_1 = param_1 + 1;
      cVar1 = *param_1;
      pcVar2 = param_1;
      if ((cVar1 == '\0') || (cVar1 == 'e')) break;
    } while (cVar1 != 'E');
    do {
      pcVar3 = pcVar2;
      pcVar2 = pcVar3 + -1;
    } while (*pcVar2 == '0');
    if (*pcVar2 == DAT_1000b4dc) {
      pcVar2 = pcVar3 + -2;
    }
    do {
      cVar1 = *param_1;
      pcVar2 = pcVar2 + 1;
      param_1 = param_1 + 1;
      *pcVar2 = cVar1;
    } while (cVar1 != '\0');
  }
  return;
}


// ==== FUN_10003a10 @ 10003a10 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_10003a10(double *param_1)

{
  if (_DAT_10009178 <= *param_1) {
    return 1;
  }
  return 0;
}


// ==== __fassign @ 10003a28 ====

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
    FUN_100055cb(in_ECX,(uint *)&local_c,(byte *)number);
    *(void **)argument = local_c;
    *(void **)(argument + 4) = local_8;
    return;
  }
  FUN_100055f8(in_ECX,(uint *)&number,(byte *)number);
  *(char **)argument = number;
  return;
}


// ==== FUN_10003a66 @ 10003a66 ====

undefined1 * __cdecl FUN_10003a66(undefined8 *param_1,undefined1 *param_2,int param_3,int param_4)

{
  uint local_2c [6];
  int local_14 [4];
  
  FUN_1000569c((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),local_14,local_2c);
  FUN_10005625(param_2 + (uint)(0 < param_3) + (uint)(local_14[0] == 0x2d),param_3 + 1,(int)local_14
              );
  FUN_10003ac7(param_2,param_3,param_4,local_14,'\0');
  return param_2;
}


// ==== FUN_10003ac7 @ 10003ac7 ====

undefined1 * __cdecl
FUN_10003ac7(undefined1 *param_1,int param_2,int param_3,int *param_4,char param_5)

{
  undefined1 *puVar1;
  undefined1 *puVar2;
  uint *puVar3;
  int iVar4;
  
  if (param_5 != '\0') {
    FUN_10003d69(param_1 + (*param_4 == 0x2d),(uint)(0 < param_2));
  }
  puVar1 = param_1;
  if (*param_4 == 0x2d) {
    *param_1 = 0x2d;
    puVar1 = param_1 + 1;
  }
  puVar2 = puVar1;
  if (0 < param_2) {
    puVar2 = puVar1 + 1;
    *puVar1 = puVar1[1];
    *puVar2 = DAT_1000b4dc;
  }
  puVar3 = FUN_100057b0((uint *)(puVar2 + param_2 + (uint)(param_5 == '\0')),(uint *)"e+000");
  if (param_3 != 0) {
    *(undefined1 *)puVar3 = 0x45;
  }
  if (*(char *)param_4[3] != '0') {
    iVar4 = param_4[1] + -1;
    if (iVar4 < 0) {
      iVar4 = -iVar4;
      *(undefined1 *)((int)puVar3 + 1) = 0x2d;
    }
    if (99 < iVar4) {
      *(char *)((int)puVar3 + 2) = *(char *)((int)puVar3 + 2) + (char)(iVar4 / 100);
      iVar4 = iVar4 % 100;
    }
    if (9 < iVar4) {
      *(char *)((int)puVar3 + 3) = *(char *)((int)puVar3 + 3) + (char)(iVar4 / 10);
      iVar4 = iVar4 % 10;
    }
    *(char *)(puVar3 + 1) = (char)puVar3[1] + (char)iVar4;
  }
  return param_1;
}


// ==== FUN_10003b89 @ 10003b89 ====

char * __cdecl FUN_10003b89(undefined8 *param_1,char *param_2,size_t param_3)

{
  uint local_2c [6];
  int local_14;
  int local_10;
  
  FUN_1000569c((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),&local_14,local_2c);
  FUN_10005625(param_2 + (local_14 == 0x2d),local_10 + param_3,(int)&local_14);
  FUN_10003bde(param_2,param_3,&local_14,'\0');
  return param_2;
}


// ==== FUN_10003bde @ 10003bde ====

char * __cdecl FUN_10003bde(char *param_1,size_t param_2,int *param_3,char param_4)

{
  int iVar1;
  int iVar2;
  char *pcVar3;
  
  iVar1 = param_3[1];
  if ((param_4 != '\0') && (iVar1 - 1U == param_2)) {
    iVar2 = *param_3;
    param_1[(uint)(iVar2 == 0x2d) + (iVar1 - 1U)] = '0';
    (param_1 + (uint)(iVar2 == 0x2d) + (iVar1 - 1U))[1] = '\0';
  }
  pcVar3 = param_1;
  if (*param_3 == 0x2d) {
    *param_1 = '-';
    pcVar3 = param_1 + 1;
  }
  if (param_3[1] < 1) {
    FUN_10003d69(pcVar3,1);
    *pcVar3 = '0';
    pcVar3 = pcVar3 + 1;
  }
  else {
    pcVar3 = pcVar3 + param_3[1];
  }
  if (0 < (int)param_2) {
    FUN_10003d69(pcVar3,1);
    *pcVar3 = DAT_1000b4dc;
    iVar1 = param_3[1];
    if (iVar1 < 0) {
      if ((param_4 != '\0') || (-iVar1 <= (int)param_2)) {
        param_2 = -iVar1;
      }
      FUN_10003d69(pcVar3 + 1,param_2);
      _memset(pcVar3 + 1,0x30,param_2);
    }
  }
  return param_1;
}


// ==== FUN_10003c85 @ 10003c85 ====

void __cdecl FUN_10003c85(undefined8 *param_1,char *param_2,size_t param_3,int param_4)

{
  int iVar1;
  char *pcVar2;
  char *pcVar3;
  uint local_2c [6];
  int local_14;
  int local_10;
  
  FUN_1000569c((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),&local_14,local_2c);
  iVar1 = local_10 + -1;
  FUN_10005625(param_2 + (local_14 == 0x2d),param_3,(int)&local_14);
  local_10 = local_10 + -1;
  if ((local_10 < -4) || ((int)param_3 <= local_10)) {
    FUN_10003ac7(param_2,param_3,param_4,&local_14,'\x01');
  }
  else {
    pcVar2 = param_2 + (local_14 == 0x2d);
    if (iVar1 < local_10) {
      do {
        pcVar3 = pcVar2;
        pcVar2 = pcVar3 + 1;
      } while (*pcVar3 != '\0');
      pcVar3[-1] = '\0';
    }
    FUN_10003bde(param_2,param_3,&local_14,'\x01');
  }
  return;
}


// ==== __cfltcvt @ 10003d18 ====

/* Library Function - Single Match
    __cfltcvt
   
   Library: Visual Studio 2003 Release */

errno_t __cdecl
__cfltcvt(double *arg,char *buffer,size_t sizeInBytes,int format,int precision,int caps)

{
  char *pcVar1;
  undefined1 *puVar2;
  
  if ((sizeInBytes == 0x65) || (sizeInBytes == 0x45)) {
    puVar2 = FUN_10003a66(arg,buffer,format,precision);
  }
  else {
    if (sizeInBytes == 0x66) {
      pcVar1 = FUN_10003b89(arg,buffer,format);
      return (errno_t)pcVar1;
    }
    puVar2 = (undefined1 *)FUN_10003c85(arg,buffer,format,precision);
  }
  return (errno_t)puVar2;
}


// ==== FUN_10003d69 @ 10003d69 ====

void __cdecl FUN_10003d69(char *param_1,int param_2)

{
  size_t sVar1;
  
  if (param_2 != 0) {
    sVar1 = _strlen(param_1);
    FUN_10004a40((undefined4 *)(param_1 + param_2),(undefined4 *)param_1,sVar1 + 1);
  }
  return;
}


// ==== FUN_10003d8e @ 10003d8e ====

void __cdecl FUN_10003d8e(LPVOID param_1)

{
  uint *puVar1;
  
  if (param_1 != (LPVOID)0x0) {
    FUN_10004e97(9);
    puVar1 = (uint *)FUN_100059c2((int)param_1);
    if (puVar1 != (uint *)0x0) {
      FUN_100059ed(puVar1,(uint)param_1);
      FUN_10004ef8(9);
      return;
    }
    FUN_10004ef8(9);
    HeapFree(DAT_1000c540,0,param_1);
  }
  return;
}


// ==== FUN_10003de0 @ 10003de0 ====

undefined4 FUN_10003de0(int param_1,PVOID param_2,undefined4 param_3)

{
  int iVar1;
  int extraout_ECX;
  undefined1 *puVar2;
  int iVar3;
  undefined1 *puVar4;
  int iStack_c;
  undefined4 uStack_8;
  
  puVar4 = &stack0xfffffffc;
  puVar2 = &stack0xfffffffc;
  if ((*(uint *)(param_1 + 4) & 6) == 0) {
    iStack_c = param_1;
    uStack_8 = param_3;
    *(int **)((int)param_2 + -4) = &iStack_c;
    iVar1 = *(int *)((int)param_2 + 8);
    for (iVar3 = *(int *)((int)param_2 + 0xc); iVar3 != -1; iVar3 = *(int *)(iVar1 + iVar3 * 0xc)) {
      if (*(int *)(iVar1 + 4 + iVar3 * 0xc) != 0) {
        iVar1 = (**(code **)(iVar1 + 4 + iVar3 * 0xc))(puVar2,iVar3,puVar4);
        param_2 = *(PVOID *)(puVar2 + 0xc);
        if (iVar1 != 0) {
          if (iVar1 < 0) {
            return 0;
          }
          iVar1 = *(int *)((int)param_2 + 8);
          __global_unwind2(param_2);
          puVar2 = (undefined1 *)((int)param_2 + 0x10);
          __local_unwind2((int)param_2,iVar3);
          FUN_10002ade();
          *(undefined4 *)((int)param_2 + 0xc) = *(undefined4 *)(iVar1 + extraout_ECX * 4);
          (**(code **)(iVar1 + 8 + extraout_ECX * 4))();
        }
      }
      iVar1 = *(int *)((int)param_2 + 8);
    }
  }
  else {
    __local_unwind2((int)param_2,-1);
  }
  return 1;
}


// ==== FUN_10003e9d @ 10003e9d ====

void FUN_10003e9d(int param_1)

{
  __local_unwind2(*(int *)(param_1 + 0x18),*(int *)(param_1 + 0x1c));
  return;
}


// ==== _malloc @ 10003eb8 ====

/* Library Function - Single Match
    _malloc
   
   Library: Visual Studio 2003 Release */

void * __cdecl _malloc(size_t _Size)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(_Size,DAT_1000c150);
  return pvVar1;
}


// ==== __nh_malloc @ 10003eca ====

/* Library Function - Single Match
    __nh_malloc
   
   Library: Visual Studio 2003 Release */

void * __cdecl __nh_malloc(size_t _Size,int _NhFlag)

{
  int *piVar1;
  int iVar2;
  
  if (_Size < 0xffffffe1) {
    do {
      piVar1 = FUN_10003ef6((uint *)_Size);
      if (piVar1 != (int *)0x0) {
        return piVar1;
      }
      if (_NhFlag == 0) {
        return (void *)0x0;
      }
      iVar2 = FUN_100061cd(_Size);
    } while (iVar2 != 0);
  }
  return (void *)0x0;
}


// ==== FUN_10003ef6 @ 10003ef6 ====

int * __cdecl FUN_10003ef6(uint *param_1)

{
  int *piVar1;
  
  if (param_1 <= DAT_1000b720) {
    FUN_10004e97(9);
    piVar1 = FUN_10005d18(param_1);
    FUN_10004ef8(9);
    if (piVar1 != (int *)0x0) {
      return piVar1;
    }
  }
  if (param_1 == (uint *)0x0) {
    param_1 = (uint *)0x1;
  }
  piVar1 = HeapAlloc(DAT_1000c540,0,(int)param_1 + 0xfU & 0xfffffff0);
  return piVar1;
}


// ==== FUN_10003f44 @ 10003f44 ====

void FUN_10003f44(void)

{
  if (PTR_FUN_1000b284 != (undefined *)0x0) {
    (*(code *)PTR_FUN_1000b284)();
  }
  FUN_10004048((undefined4 *)&DAT_1000b008,(undefined4 *)&DAT_1000b014);
  FUN_10004048((undefined4 *)&DAT_1000b000,(undefined4 *)&DAT_1000b004);
  return;
}


// ==== __exit @ 10003f71 ====

/* Library Function - Single Match
    __exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __exit(int _Code)

{
  FUN_10003f91(_Code,1,0);
  return;
}


// ==== FUN_10003f82 @ 10003f82 ====

void FUN_10003f82(void)

{
  FUN_10003f91(0,0,1);
  return;
}


// ==== FUN_10003f91 @ 10003f91 ====

void __cdecl FUN_10003f91(UINT param_1,int param_2,int param_3)

{
  HANDLE hProcess;
  undefined4 *puVar1;
  UINT uExitCode;
  
  FUN_10004036();
  if (DAT_1000bfdc == 1) {
    uExitCode = param_1;
    hProcess = GetCurrentProcess();
    TerminateProcess(hProcess,uExitCode);
  }
  DAT_1000bfd8 = 1;
  DAT_1000bfd4 = (undefined1)param_3;
  if (param_2 == 0) {
    if ((DAT_1000c670 != (undefined4 *)0x0) &&
       (puVar1 = (undefined4 *)(DAT_1000c66c - 4), DAT_1000c670 <= puVar1)) {
      do {
        if ((code *)*puVar1 != (code *)0x0) {
          (*(code *)*puVar1)();
        }
        puVar1 = puVar1 + -1;
      } while (DAT_1000c670 <= puVar1);
    }
    FUN_10004048((undefined4 *)&DAT_1000b018,(undefined4 *)&DAT_1000b01c);
  }
  FUN_10004048((undefined4 *)&DAT_1000b020,(undefined4 *)&DAT_1000b028);
  if (param_3 == 0) {
    DAT_1000bfdc = 1;
                    /* WARNING: Subroutine does not return */
    ExitProcess(param_1);
  }
  FUN_1000403f();
  return;
}


// ==== FUN_10004036 @ 10004036 ====

void FUN_10004036(void)

{
  FUN_10004e97(0xd);
  return;
}


// ==== FUN_1000403f @ 1000403f ====

void FUN_1000403f(void)

{
  FUN_10004ef8(0xd);
  return;
}


// ==== FUN_10004048 @ 10004048 ====

void __cdecl FUN_10004048(undefined4 *param_1,undefined4 *param_2)

{
  for (; param_1 < param_2; param_1 = param_1 + 1) {
    if ((code *)*param_1 != (code *)0x0) {
      (*(code *)*param_1)();
    }
  }
  return;
}


// ==== FUN_10004062 @ 10004062 ====

void FUN_10004062(void)

{
  undefined4 *puVar1;
  undefined4 *puVar2;
  undefined4 *puVar3;
  DWORD DVar4;
  HANDLE hFile;
  UINT *pUVar5;
  int iVar6;
  uint uVar7;
  UINT UVar8;
  UINT UVar9;
  _STARTUPINFOA local_4c;
  byte *local_8;
  
  puVar2 = _malloc(0x480);
  if (puVar2 == (undefined4 *)0x0) {
    __amsg_exit(0x1b);
  }
  DAT_1000c660 = 0x20;
  DAT_1000c560 = puVar2;
  for (; puVar2 < DAT_1000c560 + 0x120; puVar2 = puVar2 + 9) {
    *(undefined1 *)(puVar2 + 1) = 0;
    *puVar2 = 0xffffffff;
    puVar2[2] = 0;
    *(undefined1 *)((int)puVar2 + 5) = 10;
  }
  GetStartupInfoA(&local_4c);
  if ((local_4c.cbReserved2 != 0) && ((UINT *)local_4c.lpReserved2 != (UINT *)0x0)) {
    UVar8 = *(UINT *)local_4c.lpReserved2;
    pUVar5 = (UINT *)((int)local_4c.lpReserved2 + 4);
    local_8 = (byte *)((int)pUVar5 + UVar8);
    if (0x7ff < (int)UVar8) {
      UVar8 = 0x800;
    }
    UVar9 = UVar8;
    if ((int)DAT_1000c660 < (int)UVar8) {
      puVar2 = &DAT_1000c564;
      do {
        puVar3 = _malloc(0x480);
        UVar9 = DAT_1000c660;
        if (puVar3 == (undefined4 *)0x0) break;
        DAT_1000c660 = DAT_1000c660 + 0x20;
        *puVar2 = puVar3;
        puVar1 = puVar3;
        for (; puVar3 < puVar1 + 0x120; puVar3 = puVar3 + 9) {
          *(undefined1 *)(puVar3 + 1) = 0;
          *puVar3 = 0xffffffff;
          puVar3[2] = 0;
          *(undefined1 *)((int)puVar3 + 5) = 10;
          puVar1 = (undefined4 *)*puVar2;
        }
        puVar2 = puVar2 + 1;
        UVar9 = UVar8;
      } while ((int)DAT_1000c660 < (int)UVar8);
    }
    uVar7 = 0;
    if (0 < (int)UVar9) {
      do {
        if (((*(HANDLE *)local_8 != (HANDLE)0xffffffff) && ((*pUVar5 & 1) != 0)) &&
           (((*pUVar5 & 8) != 0 || (DVar4 = GetFileType(*(HANDLE *)local_8), DVar4 != 0)))) {
          puVar2 = (undefined4 *)((int)(&DAT_1000c560)[(int)uVar7 >> 5] + (uVar7 & 0x1f) * 0x24);
          *puVar2 = *(undefined4 *)local_8;
          *(byte *)(puVar2 + 1) = (byte)*pUVar5;
        }
        local_8 = local_8 + 4;
        uVar7 = uVar7 + 1;
        pUVar5 = (UINT *)((int)pUVar5 + 1);
      } while ((int)uVar7 < (int)UVar9);
    }
  }
  iVar6 = 0;
  do {
    puVar2 = DAT_1000c560 + iVar6 * 9;
    if (DAT_1000c560[iVar6 * 9] == -1) {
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
          goto LAB_10004207;
        }
      }
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x40;
    }
    else {
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x80;
    }
LAB_10004207:
    iVar6 = iVar6 + 1;
    if (2 < iVar6) {
      SetHandleCount(DAT_1000c660);
      return;
    }
  } while( true );
}


// ==== FUN_1000421e @ 1000421e ====

void FUN_1000421e(void)

{
  LPCRITICAL_SECTION lpCriticalSection;
  uint *puVar1;
  uint uVar2;
  
  puVar1 = &DAT_1000c560;
  do {
    uVar2 = *puVar1;
    if (uVar2 != 0) {
      if (uVar2 < uVar2 + 0x480) {
        lpCriticalSection = (LPCRITICAL_SECTION)(uVar2 + 0xc);
        do {
          if (lpCriticalSection[-1].SpinCount != 0) {
            DeleteCriticalSection(lpCriticalSection);
          }
          uVar2 = uVar2 + 0x24;
          lpCriticalSection = (LPCRITICAL_SECTION)&lpCriticalSection[1].OwningThread;
        } while (uVar2 < *puVar1 + 0x480);
      }
      FUN_10003d8e((LPVOID)*puVar1);
      *puVar1 = 0;
    }
    puVar1 = puVar1 + 1;
  } while ((int)puVar1 < 0x1000c660);
  return;
}


// ==== FUN_10004272 @ 10004272 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10004272(void)

{
  char cVar1;
  size_t sVar2;
  undefined4 *puVar3;
  void *pvVar4;
  int iVar5;
  uint *puVar6;
  
  if (DAT_1000c668 == 0) {
    FUN_100065c0();
  }
  iVar5 = 0;
  for (puVar6 = DAT_1000bf8c; (char)*puVar6 != '\0'; puVar6 = (uint *)((int)puVar6 + sVar2 + 1)) {
    if ((char)*puVar6 != '=') {
      iVar5 = iVar5 + 1;
    }
    sVar2 = _strlen((char *)puVar6);
  }
  puVar3 = _malloc(iVar5 * 4 + 4);
  _DAT_1000bfbc = puVar3;
  if (puVar3 == (undefined4 *)0x0) {
    __amsg_exit(9);
  }
  cVar1 = (char)*DAT_1000bf8c;
  puVar6 = DAT_1000bf8c;
  while (cVar1 != '\0') {
    sVar2 = _strlen((char *)puVar6);
    if ((char)*puVar6 != '=') {
      pvVar4 = _malloc(sVar2 + 1);
      *puVar3 = pvVar4;
      if (pvVar4 == (void *)0x0) {
        __amsg_exit(9);
      }
      FUN_100057b0((uint *)*puVar3,puVar6);
      puVar3 = puVar3 + 1;
    }
    puVar6 = (uint *)((int)puVar6 + sVar2 + 1);
    cVar1 = (char)*puVar6;
  }
  FUN_10003d8e(DAT_1000bf8c);
  DAT_1000bf8c = (uint *)0x0;
  *puVar3 = 0;
  _DAT_1000c664 = 1;
  return;
}


// ==== FUN_1000432b @ 1000432b ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_1000432b(void)

{
  undefined4 *puVar1;
  byte *pbVar2;
  int local_c;
  int local_8;
  
  if (DAT_1000c668 == 0) {
    FUN_100065c0();
  }
  GetModuleFileNameA((HMODULE)0x0,&DAT_1000bfe0,0x104);
  _DAT_1000bfcc = &DAT_1000bfe0;
  pbVar2 = &DAT_1000bfe0;
  if (*DAT_1000c674 != 0) {
    pbVar2 = DAT_1000c674;
  }
  FUN_100043c4(pbVar2,(undefined4 *)0x0,(byte *)0x0,&local_8,&local_c);
  puVar1 = _malloc(local_c + local_8 * 4);
  if (puVar1 == (undefined4 *)0x0) {
    __amsg_exit(8);
  }
  FUN_100043c4(pbVar2,puVar1,(byte *)(puVar1 + local_8),&local_8,&local_c);
  _DAT_1000bfb4 = puVar1;
  _DAT_1000bfb0 = local_8 + -1;
  return;
}


// ==== FUN_100043c4 @ 100043c4 ====

void __cdecl FUN_100043c4(byte *param_1,undefined4 *param_2,byte *param_3,int *param_4,int *param_5)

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
      if (((*(byte *)((int)&DAT_1000c420 + bVar1 + 1) & 4) != 0) &&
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
      if ((*(byte *)((int)&DAT_1000c420 + bVar1 + 1) & 4) != 0) {
        *param_5 = *param_5 + 1;
        if (param_3 != (byte *)0x0) {
          *param_3 = *pbVar4;
          param_3 = param_3 + 1;
        }
        pbVar4 = param_1 + 2;
      }
      if (bVar1 == 0x20) break;
      if (bVar1 == 0) goto LAB_1000446f;
      param_1 = pbVar4;
    } while (bVar1 != 9);
    if (bVar1 == 0) {
LAB_1000446f:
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
          if ((*(byte *)((int)&DAT_1000c420 + bVar1 + 1) & 4) != 0) {
            pbVar4 = pbVar4 + 1;
            *param_5 = *param_5 + 1;
          }
        }
        else {
          if ((*(byte *)((int)&DAT_1000c420 + bVar1 + 1) & 4) != 0) {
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


// ==== FUN_10004578 @ 10004578 ====

LPSTR FUN_10004578(void)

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
  if (DAT_1000c0e4 == 0) {
    lpWideCharStr = GetEnvironmentStringsW();
    if (lpWideCharStr != (LPWCH)0x0) {
      DAT_1000c0e4 = 1;
LAB_100045cf:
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
        FUN_10003d8e(pCVar6);
        local_8 = (LPSTR)0x0;
      }
      FreeEnvironmentStringsW(lpWideCharStr);
      return local_8;
    }
    pCVar9 = GetEnvironmentStrings();
    if (pCVar9 == (LPCH)0x0) {
      return (LPSTR)0x0;
    }
    DAT_1000c0e4 = 2;
  }
  else {
    if (DAT_1000c0e4 == 1) goto LAB_100045cf;
    if (DAT_1000c0e4 != 2) {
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
    FUN_100065e0((undefined4 *)pCVar6,(undefined4 *)pCVar9,(uint)(pcVar7 + (1 - (int)pCVar9)));
  }
  FreeEnvironmentStringsA(pCVar9);
  return pCVar6;
}


// ==== FUN_100046aa @ 100046aa ====

undefined4 __cdecl FUN_100046aa(int param_1)

{
  int iVar1;
  
  DAT_1000c540 = HeapCreate((uint)(param_1 == 0),0x1000,0);
  if (DAT_1000c540 != (HANDLE)0x0) {
    iVar1 = FUN_10005984();
    if (iVar1 != 0) {
      return 1;
    }
    HeapDestroy(DAT_1000c540);
  }
  return 0;
}


// ==== FUN_100046e6 @ 100046e6 ====

void FUN_100046e6(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  iVar1 = 0;
  if (0 < DAT_1000c538) {
    puVar2 = (undefined4 *)((int)DAT_1000c53c + 0xc);
    do {
      VirtualFree((LPVOID)*puVar2,0x100000,0x4000);
      VirtualFree((LPVOID)*puVar2,0,0x8000);
      HeapFree(DAT_1000c540,0,(LPVOID)puVar2[1]);
      puVar2 = puVar2 + 5;
      iVar1 = iVar1 + 1;
    } while (iVar1 < DAT_1000c538);
  }
  HeapFree(DAT_1000c540,0,DAT_1000c53c);
  HeapDestroy(DAT_1000c540);
  return;
}


// ==== FUN_1000475b @ 1000475b ====

undefined4 FUN_1000475b(void)

{
  return 1;
}


// ==== FUN_10004761 @ 10004761 ====

void FUN_10004761(void)

{
  if ((DAT_1000bf94 == 1) || ((DAT_1000bf94 == 0 && (DAT_1000bf98 == 1)))) {
    FUN_1000479a(0xfc);
    if (DAT_1000c0e8 != (code *)0x0) {
      (*DAT_1000c0e8)();
    }
    FUN_1000479a(0xff);
  }
  return;
}


// ==== FUN_1000479a @ 1000479a ====

void __cdecl FUN_1000479a(DWORD param_1)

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
  pDVar2 = &DAT_1000b2f8;
  do {
    if (param_1 == *pDVar2) break;
    pDVar2 = pDVar2 + 2;
    iVar5 = iVar5 + 1;
  } while ((int)pDVar2 < 0x1000b388);
  if (param_1 == (&DAT_1000b2f8)[iVar5 * 2]) {
    if ((DAT_1000bf94 == 1) || ((DAT_1000bf94 == 0 && (DAT_1000bf98 == 1)))) {
      pDVar2 = &param_1;
      puVar1 = (undefined4 *)(iVar5 * 8 + 0x1000b2fc);
      lpOverlapped = (LPOVERLAPPED)0x0;
      sVar4 = _strlen((char *)*puVar1);
      lpBuffer = (LPCVOID)*puVar1;
      hFile = GetStdHandle(0xfffffff4);
      WriteFile(hFile,lpBuffer,sVar4,pDVar2,lpOverlapped);
    }
    else if (param_1 != 0xfc) {
      DVar3 = GetModuleFileNameA((HMODULE)0x0,(LPSTR)local_1a8,0x104);
      if (DVar3 == 0) {
        FUN_100057b0(local_1a8,(uint *)"<program name unknown>");
      }
      _Dest = local_1a8;
      sVar4 = _strlen((char *)local_1a8);
      if (0x3c < sVar4 + 1) {
        sVar4 = _strlen((char *)local_1a8);
        _Dest = (uint *)(auStackY_1e3 + sVar4);
        _strncpy((char *)_Dest,"...",3);
      }
      FUN_100057b0(local_a4,(uint *)"Runtime Error!\n\nProgram: ");
      FUN_100057c0(local_a4,_Dest);
      FUN_100057c0(local_a4,(uint *)&DAT_100095e4);
      FUN_100057c0(local_a4,*(uint **)(iVar5 * 8 + 0x1000b2fc));
      auStackY_1e3._3_4_ = 0x100048be;
      FUN_10006915(local_a4,"Microsoft Visual C++ Runtime Library",0x12010);
    }
  }
  return;
}


// ==== FUN_100048ed @ 100048ed ====

int FUN_100048ed(int *param_1)

{
  int *piVar1;
  bool bVar2;
  int iVar3;
  undefined3 extraout_var;
  
  piVar1 = (int *)*param_1;
  if (((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) {
    iVar3 = FUN_10003838();
    return iVar3;
  }
  if ((DAT_1000c0ec != (FARPROC)0x0) &&
     (bVar2 = FUN_10004989(DAT_1000c0ec), CONCAT31(extraout_var,bVar2) != 0)) {
    iVar3 = (*DAT_1000c0ec)(param_1);
    return iVar3;
  }
  return 0;
}


// ==== FUN_10004933 @ 10004933 ====

void FUN_10004933(void)

{
  DAT_1000c0ec = SetUnhandledExceptionFilter(FUN_100048ed);
  return;
}


// ==== FUN_10004951 @ 10004951 ====

bool __cdecl FUN_10004951(void *param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadReadPtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_1000496d @ 1000496d ====

bool __cdecl FUN_1000496d(LPVOID param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadWritePtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_10004989 @ 10004989 ====

bool __cdecl FUN_10004989(FARPROC param_1)

{
  BOOL BVar1;
  
  BVar1 = IsBadCodePtr(param_1);
  return BVar1 == 0;
}


// ==== _strcmp @ 100049b0 ====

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
      if (bVar4 != *_Str2) goto LAB_100049f4;
      _Str2 = _Str2 + 1;
      if (bVar4 == 0) {
        return 0;
      }
      if (((uint)_Str1 & 2) == 0) goto LAB_100049c0;
    }
    uVar1 = *(undefined2 *)_Str1;
    _Str1 = _Str1 + 2;
    bVar4 = (byte)uVar1;
    bVar5 = bVar4 < (byte)*_Str2;
    if (bVar4 != *_Str2) goto LAB_100049f4;
    if (bVar4 == 0) {
      return 0;
    }
    bVar4 = (byte)((ushort)uVar1 >> 8);
    bVar5 = bVar4 < (byte)_Str2[1];
    if (bVar4 != _Str2[1]) goto LAB_100049f4;
    if (bVar4 == 0) {
      return 0;
    }
    _Str2 = _Str2 + 2;
  }
LAB_100049c0:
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
LAB_100049f4:
  return (uint)bVar5 * -2 + 1;
}


// ==== FUN_10004a40 @ 10004a40 ====

undefined4 * __cdecl FUN_10004a40(undefined4 *param_1,undefined4 *param_2,uint param_3)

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
          goto switchD_10004bf7_caseD_2;
        case 3:
          goto switchD_10004bf7_caseD_3;
        }
        goto switchD_10004bf7_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_10004bf7_caseD_0;
      case 1:
        goto switchD_10004bf7_caseD_1;
      case 2:
        goto switchD_10004bf7_caseD_2;
      case 3:
        goto switchD_10004bf7_caseD_3;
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
              goto switchD_10004bf7_caseD_2;
            case 3:
              goto switchD_10004bf7_caseD_3;
            }
            goto switchD_10004bf7_caseD_1;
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
              goto switchD_10004bf7_caseD_2;
            case 3:
              goto switchD_10004bf7_caseD_3;
            }
            goto switchD_10004bf7_caseD_1;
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
              goto switchD_10004bf7_caseD_2;
            case 3:
              goto switchD_10004bf7_caseD_3;
            }
            goto switchD_10004bf7_caseD_1;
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
switchD_10004bf7_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_10004bf7_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_10004bf7_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_10004bf7_caseD_0:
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
        goto switchD_10004a75_caseD_2;
      case 3:
        goto switchD_10004a75_caseD_3;
      }
      goto switchD_10004a75_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_10004a75_caseD_0;
    case 1:
      goto switchD_10004a75_caseD_1;
    case 2:
      goto switchD_10004a75_caseD_2;
    case 3:
      goto switchD_10004a75_caseD_3;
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
            goto switchD_10004a75_caseD_2;
          case 3:
            goto switchD_10004a75_caseD_3;
          }
          goto switchD_10004a75_caseD_1;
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
            goto switchD_10004a75_caseD_2;
          case 3:
            goto switchD_10004a75_caseD_3;
          }
          goto switchD_10004a75_caseD_1;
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
            goto switchD_10004a75_caseD_2;
          case 3:
            goto switchD_10004a75_caseD_3;
          }
          goto switchD_10004a75_caseD_1;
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
switchD_10004a75_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_10004a75_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_10004a75_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_10004a75_caseD_0:
  return param_1;
}


// ==== FUN_10004d75 @ 10004d75 ====

int * __cdecl FUN_10004d75(int param_1,int param_2)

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
      if (_Size < DAT_1000b720 || (int)_Size - (int)DAT_1000b720 == 0) {
        FUN_10004e97(9);
        piVar1 = FUN_10005d18(_Size);
        FUN_10004ef8(9);
        if (piVar1 != (int *)0x0) {
          _memset(piVar1,0,(size_t)_Size);
          return piVar1;
        }
      }
      piVar1 = HeapAlloc(DAT_1000c540,8,(SIZE_T)puVar3);
      if (piVar1 != (int *)0x0) {
        return piVar1;
      }
    }
    if (DAT_1000c150 == 0) {
      return (int *)0x0;
    }
    iVar2 = FUN_100061cd(puVar3);
  } while (iVar2 != 0);
  return (int *)0x0;
}


// ==== FUN_10004e02 @ 10004e02 ====

void FUN_10004e02(void)

{
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b3d4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b3c4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b3b4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b394);
  return;
}


// ==== FUN_10004e2b @ 10004e2b ====

void FUN_10004e2b(void)

{
  undefined **ppuVar1;
  
  ppuVar1 = (undefined **)&DAT_1000b390;
  do {
    if (((((LPCRITICAL_SECTION)*ppuVar1 != (LPCRITICAL_SECTION)0x0) &&
         (ppuVar1 != &PTR_DAT_1000b3d4)) && (ppuVar1 != &PTR_DAT_1000b3c4)) &&
       ((ppuVar1 != &PTR_DAT_1000b3b4 && (ppuVar1 != &PTR_DAT_1000b394)))) {
      DeleteCriticalSection((LPCRITICAL_SECTION)*ppuVar1);
      FUN_10003d8e(*ppuVar1);
    }
    ppuVar1 = ppuVar1 + 1;
  } while ((int)ppuVar1 < 0x1000b450);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b3b4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b3c4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b3d4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b394);
  return;
}


// ==== FUN_10004e97 @ 10004e97 ====

void __cdecl FUN_10004e97(int param_1)

{
  int *piVar1;
  LPCRITICAL_SECTION lpCriticalSection;
  
  piVar1 = &DAT_1000b390 + param_1;
  if ((&DAT_1000b390)[param_1] == 0) {
    lpCriticalSection = _malloc(0x18);
    if (lpCriticalSection == (LPCRITICAL_SECTION)0x0) {
      __amsg_exit(0x11);
    }
    FUN_10004e97(0x11);
    if (*piVar1 == 0) {
      InitializeCriticalSection(lpCriticalSection);
      *piVar1 = (int)lpCriticalSection;
    }
    else {
      FUN_10003d8e(lpCriticalSection);
    }
    FUN_10004ef8(0x11);
  }
  EnterCriticalSection((LPCRITICAL_SECTION)*piVar1);
  return;
}


// ==== FUN_10004ef8 @ 10004ef8 ====

void __cdecl FUN_10004ef8(int param_1)

{
  LeaveCriticalSection((LPCRITICAL_SECTION)(&DAT_1000b390)[param_1]);
  return;
}


// ==== FUN_10004f0d @ 10004f0d ====

void FUN_10004f0d(void)

{
  FUN_1000479a(10);
  FUN_10006a9e((DWORD *)0x16);
                    /* WARNING: Subroutine does not return */
  __exit(3);
}


// ==== FUN_10004f24 @ 10004f24 ====

uint __thiscall FUN_10004f24(void *this,uint param_1,uint param_2)

{
  uint uVar1;
  undefined2 in_FPUControlWord;
  undefined4 local_8;
  
  local_8 = CONCAT22((short)((uint)this >> 0x10),in_FPUControlWord);
  uVar1 = FUN_10004f6f(local_8);
  uVar1 = uVar1 & ~param_2 | param_1 & param_2;
  FUN_10005001(uVar1);
  return uVar1;
}


// ==== FUN_10004f59 @ 10004f59 ====

void __thiscall FUN_10004f59(void *this,uint param_1,uint param_2)

{
  FUN_10004f24(this,param_1,param_2 & 0xfff7ffff);
  return;
}


// ==== FUN_10004f6f @ 10004f6f ====

uint __cdecl FUN_10004f6f(uint param_1)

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


// ==== FUN_10005001 @ 10005001 ====

uint __cdecl FUN_10005001(uint param_1)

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


// ==== FUN_1000508a @ 1000508a ====

uint __thiscall FUN_1000508a(void *this,int param_1,uint param_2)

{
  BOOL BVar1;
  int iVar2;
  undefined4 local_8;
  
  if (param_1 + 1U < 0x101) {
    param_1._2_2_ = *(ushort *)(PTR_DAT_1000b4e4 + param_1 * 2);
  }
  else {
    if ((PTR_DAT_1000b4e4[(param_1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      local_8 = CONCAT31((int3)((uint)this >> 8),(char)param_1) & 0xffff00ff;
      iVar2 = 1;
    }
    else {
      local_8._0_2_ = CONCAT11((char)param_1,(char)((uint)param_1 >> 8));
      local_8 = CONCAT22((short)((uint)this >> 0x10),(undefined2)local_8) & 0xff00ffff;
      iVar2 = 2;
    }
    BVar1 = FUN_10006c5d(1,(LPCSTR)&local_8,iVar2,(LPWORD)((int)&param_1 + 2),0,0,1);
    if (BVar1 == 0) {
      return 0;
    }
  }
  return param_1._2_2_ & param_2;
}


// ==== FUN_100050ff @ 100050ff ====

uint __cdecl FUN_100050ff(uint param_1)

{
  void *extraout_ECX;
  bool bVar1;
  void *this;
  
  if (DAT_1000c194 == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      return param_1 + 0x20;
    }
  }
  else {
    InterlockedIncrement((LONG *)&DAT_1000c2f4);
    bVar1 = DAT_1000c2f0 != 0;
    this = extraout_ECX;
    if (bVar1) {
      InterlockedDecrement((LONG *)&DAT_1000c2f4);
      this = (void *)0x13;
      FUN_10004e97(0x13);
    }
    param_1 = FUN_1000516e(this,param_1);
    if (bVar1) {
      FUN_10004ef8(0x13);
    }
    else {
      InterlockedDecrement((LONG *)&DAT_1000c2f4);
    }
  }
  return param_1;
}


// ==== FUN_1000516e @ 1000516e ====

uint __thiscall FUN_1000516e(void *this,uint param_1)

{
  uint uVar1;
  uint uVar2;
  int iVar3;
  void *local_8;
  
  uVar1 = param_1;
  if (DAT_1000c194 == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      uVar1 = param_1 + 0x20;
    }
  }
  else {
    iVar3 = 1;
    local_8 = this;
    if ((int)param_1 < 0x100) {
      if (DAT_1000b4d8 < 2) {
        uVar2 = (byte)PTR_DAT_1000b4e4[param_1 * 2] & 1;
      }
      else {
        uVar2 = FUN_1000508a(this,param_1,1);
      }
      if (uVar2 == 0) {
        return uVar1;
      }
    }
    if ((PTR_DAT_1000b4e4[((int)uVar1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      param_1 = CONCAT31((int3)(param_1 >> 8),(char)uVar1) & 0xffff00ff;
    }
    else {
      uVar2 = param_1 >> 0x10;
      param_1._0_2_ = CONCAT11((char)uVar1,(char)(uVar1 >> 8));
      param_1 = CONCAT22((short)uVar2,(undefined2)param_1) & 0xff00ffff;
      iVar3 = 2;
    }
    iVar3 = FUN_10006da6(DAT_1000c194,0x100,(char *)&param_1,iVar3,(LPWSTR)&local_8,3,0,1);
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


// ==== FUN_10005239 @ 10005239 ====

undefined4 __cdecl FUN_10005239(int param_1,int param_2)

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


// ==== FUN_10005282 @ 10005282 ====

void __cdecl FUN_10005282(int param_1,int param_2)

{
  int iVar1;
  int iVar2;
  uint *puVar3;
  
  puVar3 = (uint *)(param_1 + (param_2 / 0x20) * 4);
  iVar1 = FUN_10006ff5(*puVar3,1 << (0x1fU - (char)(param_2 % 0x20) & 0x1f),puVar3);
  iVar2 = param_2 / 0x20 + -1;
  if (-1 < iVar2) {
    puVar3 = (uint *)(param_1 + iVar2 * 4);
    do {
      if (iVar1 == 0) {
        return;
      }
      iVar1 = FUN_10006ff5(*puVar3,1,puVar3);
      iVar2 = iVar2 + -1;
      puVar3 = puVar3 + -1;
    } while (-1 < iVar2);
  }
  return;
}


// ==== FUN_100052d8 @ 100052d8 ====

undefined4 __cdecl FUN_100052d8(int param_1,int param_2)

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
     (iVar2 = FUN_10005239(param_1,param_2 + 1), iVar2 == 0)) {
    local_8 = FUN_10005282(param_1,param_2 + -1);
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


// ==== FUN_10005364 @ 10005364 ====

void __cdecl FUN_10005364(int param_1,undefined4 *param_2)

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


// ==== FUN_1000537f @ 1000537f ====

void __cdecl FUN_1000537f(undefined4 *param_1)

{
  *param_1 = 0;
  param_1[1] = 0;
  param_1[2] = 0;
  return;
}


// ==== FUN_1000538b @ 1000538b ====

undefined4 __cdecl FUN_1000538b(int *param_1)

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


// ==== FUN_100053a6 @ 100053a6 ====

void __cdecl FUN_100053a6(uint *param_1,uint param_2)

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


// ==== FUN_10005433 @ 10005433 ====

undefined4 __cdecl FUN_10005433(ushort *param_1,uint *param_2,int *param_3)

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
    iVar2 = FUN_1000538b((int *)&local_10);
    if (iVar2 != 0) {
LAB_1000555f:
      uVar5 = 0;
      goto LAB_10005561;
    }
    FUN_1000537f(&local_10);
  }
  else {
    FUN_10005364((int)local_1c,&local_10);
    iVar2 = FUN_100052d8((int)&local_10,param_3[2]);
    if (iVar2 != 0) {
      iVar4 = uVar3 - 0x3ffe;
    }
    iVar2 = param_3[1];
    if (iVar4 < iVar2 - param_3[2]) {
      FUN_1000537f(&local_10);
    }
    else {
      if (iVar2 < iVar4) {
        if (*param_3 <= iVar4) {
          FUN_1000537f(&local_10);
          local_10 = local_10 | 0x80000000;
          FUN_100053a6(&local_10,param_3[3]);
          iVar4 = param_3[5] + *param_3;
          uVar5 = 1;
          goto LAB_10005561;
        }
        local_10 = local_10 & 0x7fffffff;
        iVar4 = param_3[5] + iVar4;
        FUN_100053a6(&local_10,param_3[3]);
        goto LAB_1000555f;
      }
      FUN_10005364((int)&local_10,local_1c);
      FUN_100053a6(&local_10,iVar2 - iVar4);
      FUN_100052d8((int)&local_10,param_3[2]);
      FUN_100053a6(&local_10,param_3[3] + 1);
    }
  }
  iVar4 = 0;
  uVar5 = 2;
LAB_10005561:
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


// ==== FUN_1000559f @ 1000559f ====

void __cdecl FUN_1000559f(ushort *param_1,uint *param_2)

{
  FUN_10005433(param_1,param_2,(int *)&DAT_1000b6f0);
  return;
}


// ==== FUN_100055b5 @ 100055b5 ====

void __cdecl FUN_100055b5(ushort *param_1,uint *param_2)

{
  FUN_10005433(param_1,param_2,(int *)&DAT_1000b708);
  return;
}


// ==== FUN_100055cb @ 100055cb ====

void __thiscall FUN_100055cb(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_10007196(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_1000559f(local_10,param_1);
  return;
}


// ==== FUN_100055f8 @ 100055f8 ====

void __thiscall FUN_100055f8(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_10007196(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_100055b5(local_10,param_1);
  return;
}


// ==== FUN_10005625 @ 10005625 ====

void __cdecl FUN_10005625(char *param_1,int param_2,int param_3)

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
    FUN_10004a40((undefined4 *)pcVar1,(undefined4 *)_Str,sVar3 + 1);
  }
  return;
}


// ==== FUN_1000569c @ 1000569c ====

int * __cdecl FUN_1000569c(undefined4 param_1,undefined4 param_2,int *param_3,uint *param_4)

{
  int *piVar1;
  uint *puVar2;
  int iVar3;
  undefined4 in_stack_ffffffbc;
  undefined2 uVar4;
  short local_2c;
  char local_2a;
  uint local_28 [6];
  uint local_10;
  uint uStack_c;
  undefined2 uStack_8;
  
  uVar4 = (undefined2)((uint)in_stack_ffffffbc >> 0x10);
  FUN_100056f8(&local_10,&param_1);
  iVar3 = FUN_10007667(local_10,uStack_c,CONCAT22(uVar4,uStack_8),0x11,0,&local_2c);
  puVar2 = param_4;
  piVar1 = param_3;
  param_3[2] = iVar3;
  *param_3 = (int)local_2a;
  param_3[1] = (int)local_2c;
  FUN_100057b0(param_4,local_28);
  piVar1[3] = (int)puVar2;
  return piVar1;
}


// ==== FUN_100056f8 @ 100056f8 ====

void __cdecl FUN_100056f8(uint *param_1,uint *param_2)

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


// ==== FUN_100057b0 @ 100057b0 ====

uint * __cdecl FUN_100057b0(uint *param_1,uint *param_2)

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
    if (bVar1 == 0) goto LAB_10005898;
    *(byte *)puVar4 = bVar1;
    puVar4 = (uint *)((int)puVar4 + 1);
  }
  do {
    uVar2 = *param_2;
    uVar3 = *param_2;
    param_2 = param_2 + 1;
    if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
      if ((char)uVar3 == '\0') {
LAB_10005898:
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


// ==== FUN_100057c0 @ 100057c0 ====

uint * __cdecl FUN_100057c0(uint *param_1,uint *param_2)

{
  byte bVar1;
  uint uVar2;
  uint *puVar3;
  uint uVar4;
  uint *puVar5;
  
  puVar3 = param_1;
  do {
    if (((uint)puVar3 & 3) == 0) goto LAB_100057dc;
    uVar4 = *puVar3;
    puVar3 = (uint *)((int)puVar3 + 1);
  } while ((byte)uVar4 != 0);
  goto LAB_1000580f;
  while( true ) {
    if ((uVar4 & 0xff0000) == 0) {
      puVar5 = (uint *)((int)puVar5 + 2);
      goto joined_r0x1000582b;
    }
    if ((uVar4 & 0xff000000) == 0) break;
LAB_100057dc:
    do {
      puVar5 = puVar3;
      puVar3 = puVar5 + 1;
    } while (((*puVar5 ^ 0xffffffff ^ *puVar5 + 0x7efefeff) & 0x81010100) == 0);
    uVar4 = *puVar5;
    if ((char)uVar4 == '\0') goto joined_r0x1000582b;
    if ((char)(uVar4 >> 8) == '\0') {
      puVar5 = (uint *)((int)puVar5 + 1);
      goto joined_r0x1000582b;
    }
  }
LAB_1000580f:
  puVar5 = (uint *)((int)puVar3 + -1);
joined_r0x1000582b:
  do {
    if (((uint)param_2 & 3) == 0) {
      do {
        uVar2 = *param_2;
        uVar4 = *param_2;
        param_2 = param_2 + 1;
        if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
          if ((char)uVar4 == '\0') {
LAB_10005898:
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
    if (bVar1 == 0) goto LAB_10005898;
    *(byte *)puVar5 = bVar1;
    puVar5 = (uint *)((int)puVar5 + 1);
  } while( true );
}


// ==== _memset @ 100058a0 ====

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


// ==== _strlen @ 10005900 ====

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
    if (((uint)puVar2 & 3) == 0) goto LAB_10005920;
    uVar1 = *puVar2;
    puVar2 = (uint *)((int)puVar2 + 1);
  } while ((char)uVar1 != '\0');
LAB_10005953:
  return (size_t)((int)puVar2 + (-1 - (int)_Str));
LAB_10005920:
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
  goto LAB_10005953;
}


// ==== FUN_1000597b @ 1000597b ====

void FUN_1000597b(void)

{
  __amsg_exit(2);
  return;
}


// ==== FUN_10005984 @ 10005984 ====

undefined4 FUN_10005984(void)

{
  DAT_1000c53c = HeapAlloc(DAT_1000c540,0,0x140);
  if (DAT_1000c53c == (LPVOID)0x0) {
    return 0;
  }
  DAT_1000c534 = 0;
  DAT_1000c538 = 0;
  DAT_1000c530 = DAT_1000c53c;
  DAT_1000c528 = 0x10;
  return 1;
}


// ==== FUN_100059c2 @ 100059c2 ====

uint __cdecl FUN_100059c2(int param_1)

{
  uint uVar1;
  
  uVar1 = DAT_1000c53c;
  while( true ) {
    if (DAT_1000c53c + DAT_1000c538 * 0x14 <= uVar1) {
      return 0;
    }
    if ((uint)(param_1 - *(int *)(uVar1 + 0xc)) < 0x100000) break;
    uVar1 = uVar1 + 0x14;
  }
  return uVar1;
}


// ==== FUN_100059ed @ 100059ed ====

void __cdecl FUN_100059ed(uint *param_1,uint param_2)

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
  uVar5 = DAT_1000c52c;
  puVar2 = DAT_1000c534;
  if ((*piVar3 == 0) && (uVar5 = uVar10, puVar2 = param_1, DAT_1000c534 != (uint *)0x0)) {
    VirtualFree((LPVOID)(DAT_1000c52c * 0x8000 + DAT_1000c534[3]),0x8000,0x4000);
    DAT_1000c534[2] = DAT_1000c534[2] | 0x80000000U >> ((byte)DAT_1000c52c & 0x1f);
    *(undefined4 *)(DAT_1000c534[4] + 0xc4 + DAT_1000c52c * 4) = 0;
    *(char *)(DAT_1000c534[4] + 0x43) = *(char *)(DAT_1000c534[4] + 0x43) + -1;
    if (*(char *)(DAT_1000c534[4] + 0x43) == '\0') {
      DAT_1000c534[1] = DAT_1000c534[1] & 0xfffffffe;
    }
    puVar2 = param_1;
    if (DAT_1000c534[2] == 0xffffffff) {
      VirtualFree((LPVOID)DAT_1000c534[3],0,0x8000);
      HeapFree(DAT_1000c540,0,(LPVOID)DAT_1000c534[4]);
      FUN_10004a40(DAT_1000c534,DAT_1000c534 + 5,
                   (DAT_1000c538 * 0x14 - (int)DAT_1000c534) + -0x14 + DAT_1000c53c);
      DAT_1000c538 = DAT_1000c538 + -1;
      if (DAT_1000c534 < param_1) {
        param_1 = param_1 + -5;
      }
      DAT_1000c530 = DAT_1000c53c;
      puVar2 = param_1;
    }
  }
  DAT_1000c534 = puVar2;
  DAT_1000c52c = uVar5;
  return;
}


// ==== FUN_10005d18 @ 10005d18 ====

int * __cdecl FUN_10005d18(uint *param_1)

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
  
  puVar8 = DAT_1000c53c + DAT_1000c538 * 5;
  uVar6 = (int)param_1 + 0x17U & 0xfffffff0;
  iVar7 = ((int)((int)param_1 + 0x17U) >> 4) + -1;
  bVar5 = (byte)iVar7;
  param_1 = DAT_1000c530;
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
  puVar11 = DAT_1000c53c;
  if (param_1 == puVar8) {
    for (; (puVar11 < DAT_1000c530 && ((puVar11[1] & local_c) == 0 && (*puVar11 & local_10) == 0));
        puVar11 = puVar11 + 5) {
    }
    param_1 = puVar11;
    if (puVar11 == DAT_1000c530) {
      for (; (puVar11 < puVar8 && (puVar11[2] == 0)); puVar11 = puVar11 + 5) {
      }
      puVar12 = DAT_1000c53c;
      param_1 = puVar11;
      if (puVar11 == puVar8) {
        for (; (puVar12 < DAT_1000c530 && (puVar12[2] == 0)); puVar12 = puVar12 + 5) {
        }
        param_1 = puVar12;
        if ((puVar12 == DAT_1000c530) && (param_1 = FUN_10006021(), param_1 == (uint *)0x0)) {
          return (int *)0x0;
        }
      }
      iVar7 = FUN_100060d2((int)param_1);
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
  DAT_1000c530 = param_1;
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
    if (iVar9 == 0) goto LAB_10005fde;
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
LAB_10005fde:
  piVar10 = (int *)((int)piVar10 + iVar9);
  *piVar10 = uVar6 + 1;
  *(uint *)((int)piVar10 + (uVar6 - 4)) = uVar6 + 1;
  iVar7 = *piVar2;
  *piVar2 = iVar7 + 1;
  if (((iVar7 == 0) && (param_1 == DAT_1000c534)) && (local_8 == DAT_1000c52c)) {
    DAT_1000c534 = (uint *)0x0;
  }
  *piVar4 = local_8;
  return piVar10 + 1;
}


// ==== FUN_10006021 @ 10006021 ====

undefined4 * FUN_10006021(void)

{
  undefined4 *puVar1;
  LPVOID pvVar2;
  
  if (DAT_1000c538 == DAT_1000c528) {
    pvVar2 = HeapReAlloc(DAT_1000c540,0,DAT_1000c53c,(DAT_1000c528 * 5 + 0x50) * 4);
    if (pvVar2 == (LPVOID)0x0) {
      return (undefined4 *)0x0;
    }
    DAT_1000c528 = DAT_1000c528 + 0x10;
    DAT_1000c53c = pvVar2;
  }
  puVar1 = (undefined4 *)((int)DAT_1000c53c + DAT_1000c538 * 0x14);
  pvVar2 = HeapAlloc(DAT_1000c540,8,0x41c4);
  puVar1[4] = pvVar2;
  if (pvVar2 != (LPVOID)0x0) {
    pvVar2 = VirtualAlloc((LPVOID)0x0,0x100000,0x2000,4);
    puVar1[3] = pvVar2;
    if (pvVar2 != (LPVOID)0x0) {
      puVar1[2] = 0xffffffff;
      *puVar1 = 0;
      puVar1[1] = 0;
      DAT_1000c538 = DAT_1000c538 + 1;
      *(undefined4 *)puVar1[4] = 0xffffffff;
      return puVar1;
    }
    HeapFree(DAT_1000c540,0,(LPVOID)puVar1[4]);
  }
  return (undefined4 *)0x0;
}


// ==== FUN_100060d2 @ 100060d2 ====

int __cdecl FUN_100060d2(int param_1)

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


// ==== FUN_100061cd @ 100061cd ====

undefined4 __cdecl FUN_100061cd(undefined4 param_1)

{
  int iVar1;
  
  if (DAT_1000c154 != (code *)0x0) {
    iVar1 = (*DAT_1000c154)(param_1);
    if (iVar1 != 0) {
      return 1;
    }
  }
  return 0;
}


// ==== FUN_100061e8 @ 100061e8 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_100061e8(int param_1)

{
  BYTE *pBVar1;
  byte *pbVar2;
  byte bVar3;
  byte bVar4;
  UINT CodePage;
  UINT *pUVar5;
  BOOL BVar6;
  uint uVar7;
  uint uVar8;
  BYTE *pBVar9;
  int iVar10;
  byte *pbVar11;
  int iVar12;
  byte *pbVar13;
  undefined4 uVar14;
  undefined4 *puVar15;
  _cpinfo local_1c;
  uint local_8;
  
  FUN_10004e97(0x19);
  CodePage = FUN_10006395(param_1);
  if (CodePage != DAT_1000c2f8) {
    if (CodePage != 0) {
      iVar12 = 0;
      pUVar5 = &DAT_1000b730;
LAB_10006225:
      if (*pUVar5 != CodePage) goto code_r0x10006229;
      local_8 = 0;
      puVar15 = &DAT_1000c420;
      for (iVar10 = 0x40; iVar10 != 0; iVar10 = iVar10 + -1) {
        *puVar15 = 0;
        puVar15 = puVar15 + 1;
      }
      iVar12 = iVar12 * 0x30;
      *(undefined1 *)puVar15 = 0;
      pbVar13 = (byte *)(iVar12 + 0x1000b740);
      do {
        bVar3 = *pbVar13;
        pbVar11 = pbVar13;
        while ((bVar3 != 0 && (bVar3 = pbVar11[1], bVar3 != 0))) {
          uVar8 = (uint)*pbVar11;
          if (uVar8 <= bVar3) {
            bVar4 = (&DAT_1000b728)[local_8];
            do {
              pbVar2 = (byte *)((int)&DAT_1000c420 + uVar8 + 1);
              *pbVar2 = *pbVar2 | bVar4;
              uVar8 = uVar8 + 1;
            } while (uVar8 <= bVar3);
          }
          pbVar11 = pbVar11 + 2;
          bVar3 = *pbVar11;
        }
        local_8 = local_8 + 1;
        pbVar13 = pbVar13 + 8;
      } while (local_8 < 4);
      _DAT_1000c30c = 1;
      DAT_1000c2f8 = CodePage;
      DAT_1000c524 = FUN_100063df(CodePage);
      DAT_1000c300 = *(undefined4 *)(iVar12 + 0x1000b734);
      DAT_1000c304 = *(undefined4 *)(iVar12 + 0x1000b738);
      DAT_1000c308 = *(undefined4 *)(iVar12 + 0x1000b73c);
      goto LAB_10006379;
    }
    goto LAB_10006374;
  }
  goto LAB_1000620f;
code_r0x10006229:
  pUVar5 = pUVar5 + 0xc;
  iVar12 = iVar12 + 1;
  if (0x1000b81f < (int)pUVar5) goto code_r0x10006234;
  goto LAB_10006225;
code_r0x10006234:
  BVar6 = GetCPInfo(CodePage,&local_1c);
  uVar8 = 1;
  if (BVar6 == 1) {
    DAT_1000c524 = 0;
    puVar15 = &DAT_1000c420;
    for (iVar12 = 0x40; iVar12 != 0; iVar12 = iVar12 + -1) {
      *puVar15 = 0;
      puVar15 = puVar15 + 1;
    }
    *(undefined1 *)puVar15 = 0;
    if (local_1c.MaxCharSize < 2) {
      _DAT_1000c30c = 0;
      DAT_1000c2f8 = CodePage;
    }
    else {
      DAT_1000c2f8 = CodePage;
      if (local_1c.LeadByte[0] != '\0') {
        pBVar9 = local_1c.LeadByte + 1;
        do {
          bVar3 = *pBVar9;
          if (bVar3 == 0) break;
          for (uVar7 = (uint)pBVar9[-1]; uVar7 <= bVar3; uVar7 = uVar7 + 1) {
            pbVar13 = (byte *)((int)&DAT_1000c420 + uVar7 + 1);
            *pbVar13 = *pbVar13 | 4;
          }
          pBVar1 = pBVar9 + 1;
          pBVar9 = pBVar9 + 2;
        } while (*pBVar1 != 0);
      }
      do {
        pbVar13 = (byte *)((int)&DAT_1000c420 + uVar8 + 1);
        *pbVar13 = *pbVar13 | 8;
        uVar8 = uVar8 + 1;
      } while (uVar8 < 0xff);
      DAT_1000c524 = FUN_100063df(CodePage);
      _DAT_1000c30c = 1;
    }
    DAT_1000c300 = 0;
    DAT_1000c304 = 0;
    DAT_1000c308 = 0;
  }
  else {
    if (DAT_1000c158 == 0) {
      uVar14 = 0xffffffff;
      goto LAB_10006386;
    }
LAB_10006374:
    FUN_10006412();
  }
LAB_10006379:
  FUN_1000643b();
LAB_1000620f:
  uVar14 = 0;
LAB_10006386:
  FUN_10004ef8(0x19);
  return uVar14;
}


// ==== FUN_10006395 @ 10006395 ====

int __cdecl FUN_10006395(int param_1)

{
  int iVar1;
  bool bVar2;
  
  if (param_1 == -2) {
    DAT_1000c158 = 1;
                    /* WARNING: Could not recover jumptable at 0x100063af. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetOEMCP();
    return iVar1;
  }
  if (param_1 == -3) {
    DAT_1000c158 = 1;
                    /* WARNING: Could not recover jumptable at 0x100063c4. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetACP();
    return iVar1;
  }
  bVar2 = param_1 == -4;
  if (bVar2) {
    param_1 = DAT_1000c1a4;
  }
  DAT_1000c158 = (uint)bVar2;
  return param_1;
}


// ==== FUN_100063df @ 100063df ====

undefined4 __cdecl FUN_100063df(int param_1)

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


// ==== FUN_10006412 @ 10006412 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10006412(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  puVar2 = &DAT_1000c420;
  for (iVar1 = 0x40; iVar1 != 0; iVar1 = iVar1 + -1) {
    *puVar2 = 0;
    puVar2 = puVar2 + 1;
  }
  *(undefined1 *)puVar2 = 0;
  DAT_1000c2f8 = 0;
  _DAT_1000c30c = 0;
  DAT_1000c524 = 0;
  DAT_1000c300 = 0;
  DAT_1000c304 = 0;
  DAT_1000c308 = 0;
  return;
}


// ==== FUN_1000643b @ 1000643b ====

void FUN_1000643b(void)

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
  
  BVar2 = GetCPInfo(DAT_1000c2f8,&local_18);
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
    FUN_10006c5d(1,local_118,0x100,local_518,DAT_1000c2f8,DAT_1000c524,0);
    FUN_10006da6(DAT_1000c524,0x100,local_118,0x100,local_218,0x100,DAT_1000c2f8,0);
    FUN_10006da6(DAT_1000c524,0x200,local_118,0x100,local_318,0x100,DAT_1000c2f8,0);
    uVar3 = 0;
    puVar7 = local_518;
    do {
      if ((*puVar7 & 1) == 0) {
        if ((*puVar7 & 2) != 0) {
          pbVar1 = (byte *)((int)&DAT_1000c420 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          uVar8 = *(undefined1 *)((int)local_318 + uVar3);
          goto LAB_10006547;
        }
        (&DAT_1000c320)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_1000c420 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        uVar8 = *(undefined1 *)((int)local_218 + uVar3);
LAB_10006547:
        (&DAT_1000c320)[uVar3] = uVar8;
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
          pbVar1 = (byte *)((int)&DAT_1000c420 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          cVar4 = (char)uVar3 + -0x20;
          goto LAB_10006591;
        }
        (&DAT_1000c320)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_1000c420 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        cVar4 = (char)uVar3 + ' ';
LAB_10006591:
        (&DAT_1000c320)[uVar3] = cVar4;
      }
      uVar3 = uVar3 + 1;
    } while (uVar3 < 0x100);
  }
  return;
}


// ==== FUN_100065c0 @ 100065c0 ====

void FUN_100065c0(void)

{
  if (DAT_1000c668 == 0) {
    FUN_100061e8(-3);
    DAT_1000c668 = 1;
  }
  return;
}


// ==== FUN_100065e0 @ 100065e0 ====

undefined4 * __cdecl FUN_100065e0(undefined4 *param_1,undefined4 *param_2,uint param_3)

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
          goto switchD_10006797_caseD_2;
        case 3:
          goto switchD_10006797_caseD_3;
        }
        goto switchD_10006797_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_10006797_caseD_0;
      case 1:
        goto switchD_10006797_caseD_1;
      case 2:
        goto switchD_10006797_caseD_2;
      case 3:
        goto switchD_10006797_caseD_3;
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
              goto switchD_10006797_caseD_2;
            case 3:
              goto switchD_10006797_caseD_3;
            }
            goto switchD_10006797_caseD_1;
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
              goto switchD_10006797_caseD_2;
            case 3:
              goto switchD_10006797_caseD_3;
            }
            goto switchD_10006797_caseD_1;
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
              goto switchD_10006797_caseD_2;
            case 3:
              goto switchD_10006797_caseD_3;
            }
            goto switchD_10006797_caseD_1;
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
switchD_10006797_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_10006797_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_10006797_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_10006797_caseD_0:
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
        goto switchD_10006615_caseD_2;
      case 3:
        goto switchD_10006615_caseD_3;
      }
      goto switchD_10006615_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_10006615_caseD_0;
    case 1:
      goto switchD_10006615_caseD_1;
    case 2:
      goto switchD_10006615_caseD_2;
    case 3:
      goto switchD_10006615_caseD_3;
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
            goto switchD_10006615_caseD_2;
          case 3:
            goto switchD_10006615_caseD_3;
          }
          goto switchD_10006615_caseD_1;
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
            goto switchD_10006615_caseD_2;
          case 3:
            goto switchD_10006615_caseD_3;
          }
          goto switchD_10006615_caseD_1;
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
            goto switchD_10006615_caseD_2;
          case 3:
            goto switchD_10006615_caseD_3;
          }
          goto switchD_10006615_caseD_1;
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
switchD_10006615_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_10006615_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_10006615_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_10006615_caseD_0:
  return param_1;
}


// ==== FUN_10006915 @ 10006915 ====

int __cdecl FUN_10006915(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  HMODULE hModule;
  int iVar1;
  
  iVar1 = 0;
  if (DAT_1000c15c == (FARPROC)0x0) {
    hModule = LoadLibraryA("user32.dll");
    if (hModule != (HMODULE)0x0) {
      DAT_1000c15c = GetProcAddress(hModule,"MessageBoxA");
      if (DAT_1000c15c != (FARPROC)0x0) {
        DAT_1000c160 = GetProcAddress(hModule,"GetActiveWindow");
        DAT_1000c164 = GetProcAddress(hModule,"GetLastActivePopup");
        goto LAB_10006964;
      }
    }
    iVar1 = 0;
  }
  else {
LAB_10006964:
    if (DAT_1000c160 != (FARPROC)0x0) {
      iVar1 = (*DAT_1000c160)();
      if ((iVar1 != 0) && (DAT_1000c164 != (FARPROC)0x0)) {
        iVar1 = (*DAT_1000c164)(iVar1);
      }
    }
    iVar1 = (*DAT_1000c15c)(iVar1,param_1,param_2,param_3);
  }
  return iVar1;
}


// ==== _strncpy @ 100069a0 ====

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
        goto joined_r0x100069de;
      }
    }
    do {
      if (((uint)puVar5 & 3) == 0) {
        uVar4 = _Count >> 2;
        cVar3 = '\0';
        if (uVar4 == 0) goto LAB_10006a1b;
        goto LAB_10006a89;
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
joined_r0x10006a85:
          while( true ) {
            uVar4 = uVar4 - 1;
            puVar5 = puVar5 + 1;
            if (uVar4 == 0) break;
LAB_10006a89:
            *puVar5 = 0;
          }
          cVar3 = '\0';
          _Count = _Count & 3;
          if (_Count != 0) goto LAB_10006a1b;
          return _Dest;
        }
        if ((char)(uVar2 >> 8) == '\0') {
          *puVar5 = uVar2 & 0xff;
          goto joined_r0x10006a85;
        }
        if ((uVar2 & 0xff0000) == 0) {
          *puVar5 = uVar2 & 0xffff;
          goto joined_r0x10006a85;
        }
        if ((uVar2 & 0xff000000) == 0) {
          *puVar5 = uVar2;
          goto joined_r0x10006a85;
        }
      }
      *puVar5 = uVar2;
      puVar5 = puVar5 + 1;
      uVar4 = uVar4 - 1;
joined_r0x100069de:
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
LAB_10006a1b:
        *(char *)puVar5 = cVar3;
        puVar5 = (uint *)((int)puVar5 + 1);
      }
      return _Dest;
    }
    _Count = _Count - 1;
  } while (_Count != 0);
  return _Dest;
}


// ==== FUN_10006a9e @ 10006a9e ====

undefined4 __cdecl FUN_10006a9e(DWORD *param_1)

{
  bool bVar1;
  DWORD *pDVar2;
  uint uVar3;
  int iVar4;
  int iVar5;
  code *pcVar6;
  undefined4 *puVar7;
  DWORD local_10;
  DWORD local_c;
  
  bVar1 = false;
  if (param_1 == (DWORD *)0x2) {
    puVar7 = &DAT_1000c168;
    pcVar6 = DAT_1000c168;
LAB_10006b24:
    bVar1 = true;
    FUN_10004e97(1);
    pDVar2 = param_1;
  }
  else {
    if (((param_1 != (DWORD *)0x4) && (param_1 != (DWORD *)0x8)) && (param_1 != (DWORD *)0xb)) {
      if (param_1 == (DWORD *)0xf) {
        puVar7 = &DAT_1000c174;
        pcVar6 = DAT_1000c174;
      }
      else if (param_1 == (DWORD *)0x15) {
        puVar7 = &DAT_1000c16c;
        pcVar6 = DAT_1000c16c;
      }
      else {
        if (param_1 != (DWORD *)0x16) {
          return 0xffffffff;
        }
        puVar7 = &DAT_1000c170;
        pcVar6 = DAT_1000c170;
      }
      goto LAB_10006b24;
    }
    pDVar2 = FUN_10003731();
    uVar3 = FUN_10006c20((int)param_1,pDVar2[0x14]);
    puVar7 = (undefined4 *)(uVar3 + 8);
    pcVar6 = (code *)*puVar7;
  }
  if (pcVar6 == (code *)0x1) {
    if (!bVar1) {
      return 0;
    }
    FUN_10004ef8(1);
    return 0;
  }
  if (pcVar6 == (code *)0x0) {
    if (bVar1) {
      FUN_10004ef8(1);
    }
                    /* WARNING: Subroutine does not return */
    __exit(3);
  }
  if (((param_1 == (DWORD *)0x8) || (param_1 == (DWORD *)0xb)) || (param_1 == (DWORD *)0x4)) {
    local_c = pDVar2[0x15];
    pDVar2[0x15] = 0;
    if (param_1 == (DWORD *)0x8) {
      local_10 = pDVar2[0x16];
      pDVar2[0x16] = 0x8c;
      goto LAB_10006b98;
    }
  }
  else {
LAB_10006b98:
    if (param_1 == (DWORD *)0x8) {
      if (DAT_1000b4c8 < DAT_1000b4cc + DAT_1000b4c8) {
        iVar4 = DAT_1000b4c8 * 0xc;
        iVar5 = DAT_1000b4c8;
        do {
          iVar4 = iVar4 + 0xc;
          *(undefined4 *)((pDVar2[0x14] - 4) + iVar4) = 0;
          iVar5 = iVar5 + 1;
        } while (iVar5 < DAT_1000b4cc + DAT_1000b4c8);
      }
      goto LAB_10006bd6;
    }
  }
  *puVar7 = 0;
LAB_10006bd6:
  if (bVar1) {
    FUN_10004ef8(1);
  }
  if (param_1 == (DWORD *)0x8) {
    (*pcVar6)(8,pDVar2[0x16]);
  }
  else {
    (*pcVar6)(param_1);
    if ((param_1 != (DWORD *)0xb) && (param_1 != (DWORD *)0x4)) {
      return 0;
    }
  }
  pDVar2[0x15] = local_c;
  if (param_1 == (DWORD *)0x8) {
    pDVar2[0x16] = local_10;
  }
  return 0;
}


// ==== FUN_10006c20 @ 10006c20 ====

uint __cdecl FUN_10006c20(int param_1,uint param_2)

{
  int *piVar1;
  uint uVar2;
  uint uVar3;
  
  uVar2 = param_2;
  if (*(int *)(param_2 + 4) != param_1) {
    uVar3 = param_2;
    do {
      uVar2 = uVar3 + 0xc;
      if (param_2 + DAT_1000b4d4 * 0xc <= uVar2) break;
      piVar1 = (int *)(uVar3 + 0x10);
      uVar3 = uVar2;
    } while (*piVar1 != param_1);
  }
  if ((param_2 + DAT_1000b4d4 * 0xc <= uVar2) || (*(int *)(uVar2 + 4) != param_1)) {
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_10006c5d @ 10006c5d ====

BOOL __cdecl
FUN_10006c5d(DWORD param_1,LPCSTR param_2,int param_3,LPWORD param_4,UINT param_5,LCID param_6,
            int param_7)

{
  undefined1 *puVar1;
  BOOL BVar2;
  int iVar3;
  WORD local_20 [2];
  undefined1 *local_1c;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_10009668;
  pcStack_10 = FUN_10003de0;
  local_14 = ExceptionList;
  local_1c = &stack0xffffffc8;
  iVar3 = DAT_1000c17c;
  ExceptionList = &local_14;
  puVar1 = &stack0xffffffc8;
  if (DAT_1000c17c == 0) {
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
  DAT_1000c17c = iVar3;
  if (DAT_1000c17c != 2) {
    if (DAT_1000c17c == 1) {
      if (param_5 == 0) {
        param_5 = DAT_1000c1a4;
      }
      iVar3 = MultiByteToWideChar(param_5,(-(uint)(param_7 != 0) & 8) + 1,param_2,param_3,
                                  (LPWSTR)0x0,0);
      if (iVar3 != 0) {
        local_8 = 0;
        FUN_10007900();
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
    param_6 = DAT_1000c194;
  }
  BVar2 = GetStringTypeA(param_6,param_1,param_2,param_3,param_4);
  ExceptionList = local_14;
  return BVar2;
}


// ==== FUN_10006d56 @ 10006d56 ====

undefined4 FUN_10006d56(void)

{
  return 1;
}


// ==== FUN_10006d5a @ 10006d5a ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */
/* WARNING: Removing unreachable block (ram,0x10006d69) */
/* WARNING: Removing unreachable block (ram,0x10006d82) */

undefined4 FUN_10006d5a(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_10006da6 @ 10006da6 ====

int __cdecl
FUN_10006da6(LCID param_1,uint param_2,char *param_3,int param_4,LPWSTR param_5,int param_6,
            UINT param_7,int param_8)

{
  int iVar1;
  int iVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_10009678;
  pcStack_10 = FUN_10003de0;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  if (DAT_1000c1ac == 0) {
    ExceptionList = &local_14;
    iVar1 = LCMapStringW(0,0x100,L"",1,(LPWSTR)0x0,0);
    if (iVar1 == 0) {
      iVar1 = LCMapStringA(0,0x100,"",1,(LPSTR)0x0,0);
      if (iVar1 == 0) {
        ExceptionList = local_14;
        return 0;
      }
      DAT_1000c1ac = 2;
    }
    else {
      DAT_1000c1ac = 1;
    }
  }
  if (0 < param_4) {
    param_4 = FUN_10006fca(param_3,param_4);
  }
  if (DAT_1000c1ac == 2) {
    iVar1 = LCMapStringA(param_1,param_2,param_3,param_4,(LPSTR)param_5,param_6);
    ExceptionList = local_14;
    return iVar1;
  }
  if (DAT_1000c1ac == 1) {
    if (param_7 == 0) {
      param_7 = DAT_1000c1a4;
    }
    iVar1 = MultiByteToWideChar(param_7,(-(uint)(param_8 != 0) & 8) + 1,param_3,param_4,(LPWSTR)0x0,
                                0);
    if (iVar1 != 0) {
      local_8 = 0;
      FUN_10007900();
      local_8 = 0xffffffff;
      if ((&stack0x00000000 != (undefined1 *)0x3c) &&
         (iVar2 = MultiByteToWideChar(param_7,1,param_3,param_4,(LPWSTR)&stack0xffffffc4,iVar1),
         iVar2 != 0)) {
        iVar2 = LCMapStringW(param_1,param_2,(LPCWSTR)&stack0xffffffc4,iVar1,(LPWSTR)0x0,0);
        if (iVar2 != 0) {
          if ((param_2 & 0x400) == 0) {
            local_8 = 1;
            FUN_10007900();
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


// ==== FUN_10006eb6 @ 10006eb6 ====

undefined4 FUN_10006eb6(void)

{
  return 1;
}


// ==== FUN_10006eba @ 10006eba ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

int FUN_10006eba(void)

{
  undefined4 uVar1;
  int iVar2;
  int iVar3;
  undefined1 *puVar4;
  undefined1 *puVar5;
  undefined1 *puVar6;
  int unaff_EBP;
  
  iVar2 = *(int *)(unaff_EBP + -0x18);
  *(undefined4 *)(unaff_EBP + -0x24) = 0;
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  uVar1 = *(undefined4 *)(unaff_EBP + -0x1c);
  if (*(int *)(unaff_EBP + -0x24) != 0) {
    *(undefined4 *)(iVar2 + -4) = uVar1;
    *(undefined4 *)(iVar2 + -8) = *(undefined4 *)(unaff_EBP + -0x24);
    *(undefined4 *)(iVar2 + -0xc) = *(undefined4 *)(unaff_EBP + 0x14);
    *(undefined4 *)(iVar2 + -0x10) = *(undefined4 *)(unaff_EBP + 0x10);
    *(undefined4 *)(iVar2 + -0x14) = 1;
    *(undefined4 *)(iVar2 + -0x18) = *(undefined4 *)(unaff_EBP + 0x20);
    puVar4 = (undefined1 *)(iVar2 + -0x1c);
    *(undefined4 *)(iVar2 + -0x1c) = 0x10006ee3;
    iVar2 = MultiByteToWideChar(*(UINT *)(iVar2 + -0x18),*(DWORD *)(iVar2 + -0x14),
                                *(LPCSTR *)(iVar2 + -0x10),*(int *)(iVar2 + -0xc),
                                *(LPWSTR *)(iVar2 + -8),*(int *)(iVar2 + -4));
    if (iVar2 != 0) {
      *(undefined4 *)(puVar4 + -4) = 0;
      *(undefined4 *)(puVar4 + -8) = 0;
      *(undefined4 *)(puVar4 + -0xc) = uVar1;
      *(undefined4 *)(puVar4 + -0x10) = *(undefined4 *)(unaff_EBP + -0x24);
      *(undefined4 *)(puVar4 + -0x14) = *(undefined4 *)(unaff_EBP + 0xc);
      *(undefined4 *)(puVar4 + -0x18) = *(undefined4 *)(unaff_EBP + 8);
      puVar5 = puVar4 + -0x1c;
      *(undefined4 *)(puVar4 + -0x1c) = 0x10006ef9;
      iVar2 = LCMapStringW(*(LCID *)(puVar4 + -0x18),*(DWORD *)(puVar4 + -0x14),
                           *(LPCWSTR *)(puVar4 + -0x10),*(int *)(puVar4 + -0xc),
                           *(LPWSTR *)(puVar4 + -8),*(int *)(puVar4 + -4));
      *(int *)(unaff_EBP + -0x28) = iVar2;
      if (iVar2 != 0) {
        if ((*(byte *)(unaff_EBP + 0xd) & 4) == 0) {
          *(undefined4 *)(unaff_EBP + -4) = 1;
          *(undefined4 *)(puVar5 + -4) = 0x10006f5c;
          FUN_10007900();
          *(undefined1 **)(unaff_EBP + -0x18) = puVar5;
          *(undefined1 **)(unaff_EBP + -0x20) = puVar5;
          *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
          if (puVar5 != (undefined1 *)0x0) {
            *(int *)(puVar5 + -4) = iVar2;
            *(undefined1 **)(puVar5 + -8) = puVar5;
            *(undefined4 *)(puVar5 + -0xc) = *(undefined4 *)(unaff_EBP + -0x1c);
            *(undefined4 *)(puVar5 + -0x10) = *(undefined4 *)(unaff_EBP + -0x24);
            *(undefined4 *)(puVar5 + -0x14) = *(undefined4 *)(unaff_EBP + 0xc);
            *(undefined4 *)(puVar5 + -0x18) = *(undefined4 *)(unaff_EBP + 8);
            puVar6 = puVar5 + -0x1c;
            *(undefined4 *)(puVar5 + -0x1c) = 0x10006f94;
            iVar3 = LCMapStringW(*(LCID *)(puVar5 + -0x18),*(DWORD *)(puVar5 + -0x14),
                                 *(LPCWSTR *)(puVar5 + -0x10),*(int *)(puVar5 + -0xc),
                                 *(LPWSTR *)(puVar5 + -8),*(int *)(puVar5 + -4));
            if (iVar3 != 0) {
              iVar3 = *(int *)(unaff_EBP + 0x1c);
              *(undefined4 *)(puVar6 + -4) = 0;
              *(undefined4 *)(puVar6 + -8) = 0;
              if (iVar3 == 0) {
                *(undefined4 *)(puVar6 + -0xc) = 0;
                *(undefined4 *)(puVar6 + -0x10) = 0;
              }
              else {
                *(undefined4 *)(puVar6 + -0xc) = *(undefined4 *)(unaff_EBP + 0x1c);
                *(undefined4 *)(puVar6 + -0x10) = *(undefined4 *)(unaff_EBP + 0x18);
              }
              *(int *)(puVar6 + -0x14) = iVar2;
              *(undefined1 **)(puVar6 + -0x18) = puVar5;
              *(undefined4 *)(puVar6 + -0x1c) = 0x220;
              *(undefined4 *)(puVar6 + -0x20) = *(undefined4 *)(unaff_EBP + 0x20);
              *(undefined4 *)(puVar6 + -0x24) = 0x10006fb9;
              iVar2 = WideCharToMultiByte(*(UINT *)(puVar6 + -0x20),*(DWORD *)(puVar6 + -0x1c),
                                          *(LPCWSTR *)(puVar6 + -0x18),*(int *)(puVar6 + -0x14),
                                          *(LPSTR *)(puVar6 + -0x10),*(int *)(puVar6 + -0xc),
                                          *(LPCSTR *)(puVar6 + -8),*(LPBOOL *)(puVar6 + -4));
              iVar3 = iVar2;
              goto joined_r0x10006fbd;
            }
          }
        }
        else {
          if (*(int *)(unaff_EBP + 0x1c) == 0) goto LAB_10006f36;
          if (iVar2 <= *(int *)(unaff_EBP + 0x1c)) {
            *(undefined4 *)(puVar5 + -4) = *(undefined4 *)(unaff_EBP + 0x1c);
            *(undefined4 *)(puVar5 + -8) = *(undefined4 *)(unaff_EBP + 0x18);
            *(undefined4 *)(puVar5 + -0xc) = uVar1;
            *(undefined4 *)(puVar5 + -0x10) = *(undefined4 *)(unaff_EBP + -0x24);
            *(undefined4 *)(puVar5 + -0x14) = *(undefined4 *)(unaff_EBP + 0xc);
            *(undefined4 *)(puVar5 + -0x18) = *(undefined4 *)(unaff_EBP + 8);
            *(undefined4 *)(puVar5 + -0x1c) = 0x10006f2c;
            iVar3 = LCMapStringW(*(LCID *)(puVar5 + -0x18),*(DWORD *)(puVar5 + -0x14),
                                 *(LPCWSTR *)(puVar5 + -0x10),*(int *)(puVar5 + -0xc),
                                 *(LPWSTR *)(puVar5 + -8),*(int *)(puVar5 + -4));
joined_r0x10006fbd:
            if (iVar3 != 0) goto LAB_10006f36;
          }
        }
      }
    }
  }
  iVar2 = 0;
LAB_10006f36:
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return iVar2;
}


// ==== FUN_10006f6a @ 10006f6a ====

undefined4 FUN_10006f6a(void)

{
  return 1;
}


// ==== FUN_10006f6e @ 10006f6e ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */
/* WARNING: Removing unreachable block (ram,0x10006f80) */
/* WARNING: Removing unreachable block (ram,0x10006f98) */
/* WARNING: Removing unreachable block (ram,0x10006fa3) */
/* WARNING: Removing unreachable block (ram,0x10006f9f) */
/* WARNING: Removing unreachable block (ram,0x10006fa9) */
/* WARNING: Removing unreachable block (ram,0x10006fc3) */

undefined4 FUN_10006f6e(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_10006fca @ 10006fca ====

int __cdecl FUN_10006fca(char *param_1,int param_2)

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


// ==== FUN_10006ff5 @ 10006ff5 ====

undefined4 __cdecl FUN_10006ff5(uint param_1,uint param_2,uint *param_3)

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


// ==== ___add_12 @ 10007016 ====

/* Library Function - Single Match
    ___add_12
   
   Library: Visual Studio 2003 Release */

void __cdecl ___add_12(uint *param_1,uint *param_2)

{
  int iVar1;
  
  iVar1 = FUN_10006ff5(*param_1,*param_2,param_1);
  if (iVar1 != 0) {
    iVar1 = FUN_10006ff5(param_1[1],1,param_1 + 1);
    if (iVar1 != 0) {
      param_1[2] = param_1[2] + 1;
    }
  }
  iVar1 = FUN_10006ff5(param_1[1],param_2[1],param_1 + 1);
  if (iVar1 != 0) {
    param_1[2] = param_1[2] + 1;
  }
  FUN_10006ff5(param_1[2],param_2[2],param_1 + 2);
  return;
}


// ==== FUN_10007074 @ 10007074 ====

void __cdecl FUN_10007074(uint *param_1)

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


// ==== FUN_100070a2 @ 100070a2 ====

void __cdecl FUN_100070a2(uint *param_1)

{
  uint uVar1;
  
  uVar1 = param_1[1];
  param_1[1] = uVar1 >> 1 | param_1[2] << 0x1f;
  param_1[2] = param_1[2] >> 1;
  *param_1 = *param_1 >> 1 | uVar1 << 0x1f;
  return;
}


// ==== FUN_100070cf @ 100070cf ====

void __cdecl FUN_100070cf(char *param_1,int param_2,uint *param_3)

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
      FUN_10007074(puVar1);
      FUN_10007074(puVar1);
      ___add_12(puVar1,&local_14);
      FUN_10007074(puVar1);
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
    FUN_10007074(puVar1);
    local_8 = local_8 + 0xffff;
  }
  *(undefined2 *)((int)puVar1 + 10) = (undefined2)local_8;
  return;
}


// ==== FUN_10007196 @ 10007196 ====

undefined4 __thiscall
FUN_10007196(void *this,ushort *param_1,int *param_2,byte *param_3,int param_4,int param_5,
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
LAB_100071ed:
  local_14 = iVar5;
  pbVar7 = pbVar8;
  iVar5 = 1;
  bVar6 = *pbVar7;
  pbVar8 = pbVar7 + 1;
  iVar2 = local_14;
  switch(iVar9) {
  case 0:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) {
LAB_1000720a:
      local_14 = iVar2;
      iVar9 = 3;
      goto LAB_1000742f;
    }
    if (bVar6 == DAT_1000b4dc) goto LAB_10007219;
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
      if (bVar6 != 0x30) goto LAB_10007509;
    }
    goto LAB_100071ed;
  case 1:
    local_14 = 1;
    if (('0' < (char)bVar6) && (iVar2 = iVar5, (char)bVar6 < ':')) goto LAB_1000720a;
    iVar9 = iVar1;
    if (bVar6 != DAT_1000b4dc) {
      iVar9 = iVar5;
      if ((bVar6 == 0x2b) || (iVar9 = local_14, bVar6 == 0x2d)) goto LAB_1000729e;
      iVar9 = iVar5;
      local_14 = iVar5;
      if (bVar6 != 0x30) goto LAB_10007277;
    }
    goto LAB_100071ed;
  case 2:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) goto LAB_1000720a;
    if (bVar6 == DAT_1000b4dc) {
LAB_10007219:
      iVar9 = 5;
      iVar5 = local_14;
    }
    else {
      iVar9 = iVar5;
      pbVar7 = param_3;
      iVar5 = local_14;
      if (bVar6 != 0x30) goto LAB_1000750e;
    }
    goto LAB_100071ed;
  case 3:
    local_14 = iVar5;
    while( true ) {
      if (DAT_1000b4d8 < 2) {
        uVar3 = (byte)PTR_DAT_1000b4e4[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_1000b4e4;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_1000508a(this,(uint)bVar6,4);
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
    if (bVar6 != DAT_1000b4dc) goto LAB_1000738b;
    goto LAB_100071ed;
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
      if (DAT_1000b4d8 < 2) {
        uVar3 = (byte)PTR_DAT_1000b4e4[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_1000b4e4;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_1000508a(this,(uint)bVar6,4);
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
LAB_1000738b:
    iVar9 = local_14;
    if ((bVar6 == 0x2b) || (bVar6 == 0x2d)) {
LAB_1000729e:
      local_14 = iVar9;
      iVar9 = 0xb;
      pbVar8 = pbVar8 + -1;
      iVar5 = local_14;
    }
    else {
LAB_10007277:
      if (((char)bVar6 < 'D') ||
         (('E' < (char)bVar6 && (((char)bVar6 < 'd' || ('e' < (char)bVar6)))))) goto LAB_10007509;
      iVar9 = 6;
      iVar5 = local_14;
    }
    goto LAB_100071ed;
  case 5:
    local_28 = iVar5;
    if (DAT_1000b4d8 < 2) {
      uVar3 = (byte)PTR_DAT_1000b4e4[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_1000b4e4;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_1000508a(this,(uint)bVar6,4);
      this = pbVar7;
    }
    iVar9 = iVar1;
    pbVar7 = param_3;
    if (uVar3 != 0) goto LAB_1000742f;
    goto LAB_1000750e;
  case 6:
    pbVar7 = pbVar7 + -1;
    this = pbVar7;
    param_3 = pbVar7;
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      if (bVar6 == 0x2b) goto LAB_10007464;
      if (bVar6 == 0x2d) goto LAB_10007458;
      if (bVar6 != 0x30) goto LAB_1000750e;
LAB_100073fd:
      iVar9 = 8;
      iVar5 = local_14;
      goto LAB_100071ed;
    }
    break;
  case 7:
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      pbVar7 = param_3;
      if (bVar6 == 0x30) goto LAB_100073fd;
      goto LAB_1000750e;
    }
    break;
  case 8:
    local_24 = 1;
    while (bVar6 == 0x30) {
      bVar6 = *pbVar8;
      pbVar8 = pbVar8 + 1;
    }
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) goto LAB_10007509;
    break;
  case 9:
    local_24 = 1;
    pbVar7 = (byte *)0x0;
    goto LAB_1000748f;
  default:
    goto switchD_100071f9_caseD_a;
  case 0xb:
    if (param_7 != 0) {
      if (bVar6 == 0x2b) {
LAB_10007464:
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      else {
        param_3 = pbVar7;
        if (bVar6 != 0x2d) goto LAB_1000750e;
LAB_10007458:
        local_1c = -1;
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      goto LAB_100071ed;
    }
    iVar9 = 10;
    pbVar8 = pbVar7;
switchD_100071f9_caseD_a:
    pbVar7 = pbVar8;
    iVar5 = local_14;
    if (iVar9 != 10) goto LAB_100071ed;
    goto LAB_1000750e;
  }
  iVar9 = 9;
LAB_1000742f:
  pbVar8 = pbVar8 + -1;
  iVar5 = local_14;
  goto LAB_100071ed;
LAB_1000748f:
  if (DAT_1000b4d8 < 2) {
    uVar3 = (byte)PTR_DAT_1000b4e4[(uint)bVar6 * 2] & 4;
    this = PTR_DAT_1000b4e4;
  }
  else {
    pbVar10 = (byte *)0x4;
    uVar3 = FUN_1000508a(this,(uint)bVar6,4);
    this = pbVar10;
  }
  if (uVar3 == 0) goto LAB_100074d9;
  this = (void *)(int)(char)bVar6;
  pbVar7 = (byte *)((int)this + (int)pbVar7 * 10 + -0x30);
  if (0x1450 < (int)pbVar7) goto LAB_100074d1;
  bVar6 = *pbVar8;
  pbVar8 = pbVar8 + 1;
  goto LAB_1000748f;
LAB_100074d1:
  pbVar7 = (byte *)0x1451;
LAB_100074d9:
  while( true ) {
    local_20 = pbVar7;
    if (DAT_1000b4d8 < 2) {
      uVar3 = (byte)PTR_DAT_1000b4e4[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_1000b4e4;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_1000508a(this,(uint)bVar6,4);
      this = pbVar7;
    }
    if (uVar3 == 0) break;
    bVar6 = *pbVar8;
    pbVar8 = pbVar8 + 1;
    pbVar7 = local_20;
  }
LAB_10007509:
  pbVar7 = pbVar8 + -1;
LAB_1000750e:
  *param_2 = (int)pbVar7;
  if (local_14 == 0) {
    local_44 = 0;
    local_3a = 0;
    local_3e = (byte *)0x0;
    param_3 = (byte *)0x0;
    local_18 = 4;
    goto LAB_1000761c;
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
    FUN_100070cf(local_60,local_8,(uint *)&local_44);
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
        FUN_10007c0a((int *)&local_44,(uint)pbVar8,param_4);
        param_3 = (byte *)CONCAT22(uStack_40,uStack_42);
        goto LAB_100075a1;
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
LAB_100075a1:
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
LAB_1000761c:
  *(byte **)(param_1 + 3) = local_3e;
  *(byte **)(param_1 + 1) = param_3;
  param_1[5] = local_3a | (ushort)local_2c;
  *param_1 = local_44;
  return local_18;
}


// ==== FUN_10007667 @ 10007667 ====

undefined4 __cdecl
FUN_10007667(uint param_1,uint param_2,uint param_3,int param_4,byte param_5,short *param_6)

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
          if ((param_2 != 0x80000000) || (param_1 != 0)) goto LAB_1000775c;
          pcVar11 = "1#INF";
        }
        else {
          if (param_1 != 0) {
LAB_1000775c:
            pcVar11 = "1#QNAN";
            goto LAB_10007761;
          }
          pcVar11 = "1#IND";
        }
        FUN_100057b0((uint *)(param_6 + 2),(uint *)pcVar11);
        *(undefined1 *)((int)psVar3 + 3) = 5;
      }
      else {
        pcVar11 = "1#SNAN";
LAB_10007761:
        FUN_100057b0((uint *)(param_6 + 2),(uint *)pcVar11);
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
    FUN_10007c0a((int *)&local_14,-(int)sVar8,1);
    if (0x3ffe < CONCAT11(cStack_9,local_a)) {
      sVar8 = sVar8 + 1;
      FUN_100079ea((int *)&local_14,(int *)&local_20);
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
        FUN_10007074((uint *)&local_14);
        param_6 = (short *)((int)param_6 + -1);
      } while (param_6 != (short *)0x0);
      if (iVar9 < 0) {
        param_6 = (short *)0x0;
        for (uVar5 = -iVar9 & 0xff; uVar5 != 0; uVar5 = uVar5 - 1) {
          FUN_100070a2((uint *)&local_14);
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
          FUN_10007074((uint *)&local_14);
          FUN_10007074((uint *)&local_14);
          ___add_12((uint *)&local_14,&param_1);
          FUN_10007074((uint *)&local_14);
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
            if (psVar1 <= psVar7) goto LAB_100078b9;
            break;
          }
          *(char *)psVar7 = '0';
        }
        psVar7 = (short *)((int)psVar7 + 1);
        *psVar3 = *psVar3 + 1;
LAB_100078b9:
        *(char *)psVar7 = (char)*psVar7 + '\x01';
LAB_100078bb:
        cVar4 = ((char)psVar7 - (char)psVar3) + -3;
        *(char *)((int)psVar3 + 3) = cVar4;
        *(undefined1 *)(cVar4 + 4 + (int)psVar3) = 0;
        return local_8;
      }
      for (; psVar1 <= psVar7; psVar7 = (short *)((int)psVar7 + -1)) {
        if ((char)*psVar7 != '0') {
          if (psVar1 <= psVar7) goto LAB_100078bb;
          break;
        }
      }
      *psVar3 = 0;
      *(undefined1 *)(psVar3 + 1) = 0x20;
      *(undefined1 *)((int)psVar3 + 3) = 1;
      *(char *)psVar1 = '0';
      goto LAB_100078f1;
    }
  }
  *psVar3 = 0;
  *(undefined1 *)(psVar3 + 1) = 0x20;
  *(undefined1 *)((int)psVar3 + 3) = 1;
  *(undefined1 *)(psVar3 + 2) = 0x30;
LAB_100078f1:
  *(undefined1 *)((int)psVar3 + 5) = 0;
  return 1;
}


// ==== FUN_10007900 @ 10007900 ====

/* WARNING: Unable to track spacebase fully for stack */

void FUN_10007900(void)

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


// ==== FUN_10007930 @ 10007930 ====

int __cdecl FUN_10007930(byte *param_1,byte *param_2)

{
  byte bVar1;
  int iVar2;
  byte abStack_28 [32];
  
  abStack_28[0x1c] = 0;
  abStack_28[0x1d] = 0;
  abStack_28[0x1e] = 0;
  abStack_28[0x1f] = 0;
  abStack_28[0x18] = 0;
  abStack_28[0x19] = 0;
  abStack_28[0x1a] = 0;
  abStack_28[0x1b] = 0;
  abStack_28[0x14] = 0;
  abStack_28[0x15] = 0;
  abStack_28[0x16] = 0;
  abStack_28[0x17] = 0;
  abStack_28[0x10] = 0;
  abStack_28[0x11] = 0;
  abStack_28[0x12] = 0;
  abStack_28[0x13] = 0;
  abStack_28[0xc] = 0;
  abStack_28[0xd] = 0;
  abStack_28[0xe] = 0;
  abStack_28[0xf] = 0;
  abStack_28[8] = 0;
  abStack_28[9] = 0;
  abStack_28[10] = 0;
  abStack_28[0xb] = 0;
  abStack_28[4] = 0;
  abStack_28[5] = 0;
  abStack_28[6] = 0;
  abStack_28[7] = 0;
  abStack_28[0] = 0;
  abStack_28[1] = 0;
  abStack_28[2] = 0;
  abStack_28[3] = 0;
  while( true ) {
    bVar1 = *param_2;
    if (bVar1 == 0) break;
    param_2 = param_2 + 1;
    abStack_28[(int)(uint)bVar1 >> 3] = abStack_28[(int)(uint)bVar1 >> 3] | '\x01' << (bVar1 & 7);
  }
  iVar2 = -1;
  do {
    iVar2 = iVar2 + 1;
    bVar1 = *param_1;
    if (bVar1 == 0) {
      return iVar2;
    }
    param_1 = param_1 + 1;
  } while ((abStack_28[(int)(uint)bVar1 >> 3] >> (bVar1 & 7) & 1) == 0);
  return iVar2;
}


// ==== _strncmp @ 10007970 ====

/* Library Function - Single Match
    _strncmp
   
   Libraries: Visual Studio 1998 Debug, Visual Studio 1998 Release */

int __cdecl _strncmp(char *_Str1,char *_Str2,size_t _MaxCount)

{
  char cVar1;
  char cVar2;
  size_t sVar3;
  int iVar4;
  uint uVar5;
  char *pcVar6;
  char *pcVar7;
  
  uVar5 = 0;
  sVar3 = _MaxCount;
  pcVar6 = _Str1;
  if (_MaxCount != 0) {
    do {
      if (sVar3 == 0) break;
      sVar3 = sVar3 - 1;
      cVar1 = *pcVar6;
      pcVar6 = pcVar6 + 1;
    } while (cVar1 != '\0');
    iVar4 = _MaxCount - sVar3;
    do {
      pcVar6 = _Str2;
      pcVar7 = _Str1;
      if (iVar4 == 0) break;
      iVar4 = iVar4 + -1;
      pcVar7 = _Str1 + 1;
      pcVar6 = _Str2 + 1;
      cVar2 = *_Str1;
      cVar1 = *_Str2;
      _Str2 = pcVar6;
      _Str1 = pcVar7;
    } while (cVar1 == cVar2);
    uVar5 = 0;
    if ((byte)pcVar6[-1] <= (byte)pcVar7[-1]) {
      if (pcVar6[-1] == pcVar7[-1]) {
        return 0;
      }
      uVar5 = 0xfffffffe;
    }
    uVar5 = ~uVar5;
  }
  return uVar5;
}


// ==== FUN_100079b0 @ 100079b0 ====

byte * __cdecl FUN_100079b0(byte *param_1,byte *param_2)

{
  byte bVar1;
  byte *pbVar2;
  byte abStack_28 [32];
  
  abStack_28[0x1c] = 0;
  abStack_28[0x1d] = 0;
  abStack_28[0x1e] = 0;
  abStack_28[0x1f] = 0;
  abStack_28[0x18] = 0;
  abStack_28[0x19] = 0;
  abStack_28[0x1a] = 0;
  abStack_28[0x1b] = 0;
  abStack_28[0x14] = 0;
  abStack_28[0x15] = 0;
  abStack_28[0x16] = 0;
  abStack_28[0x17] = 0;
  abStack_28[0x10] = 0;
  abStack_28[0x11] = 0;
  abStack_28[0x12] = 0;
  abStack_28[0x13] = 0;
  abStack_28[0xc] = 0;
  abStack_28[0xd] = 0;
  abStack_28[0xe] = 0;
  abStack_28[0xf] = 0;
  abStack_28[8] = 0;
  abStack_28[9] = 0;
  abStack_28[10] = 0;
  abStack_28[0xb] = 0;
  abStack_28[4] = 0;
  abStack_28[5] = 0;
  abStack_28[6] = 0;
  abStack_28[7] = 0;
  abStack_28[0] = 0;
  abStack_28[1] = 0;
  abStack_28[2] = 0;
  abStack_28[3] = 0;
  while( true ) {
    bVar1 = *param_2;
    if (bVar1 == 0) break;
    param_2 = param_2 + 1;
    abStack_28[(int)(uint)bVar1 >> 3] = abStack_28[(int)(uint)bVar1 >> 3] | '\x01' << (bVar1 & 7);
  }
  do {
    pbVar2 = param_1;
    bVar1 = *pbVar2;
    if (bVar1 == 0) {
      return (byte *)0x0;
    }
    param_1 = pbVar2 + 1;
  } while ((abStack_28[(int)(uint)bVar1 >> 3] >> (bVar1 & 7) & 1) == 0);
  return pbVar2;
}


// ==== FUN_100079ea @ 100079ea ====

void __cdecl FUN_100079ea(int *param_1,int *param_2)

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
LAB_10007a8d:
      piVar4[2] = 0;
      piVar4[1] = 0;
      *piVar4 = 0;
      return;
    }
    if (((uVar6 != 0) || (piVar1 = (int *)((int)piVar1 + 1), (param_1[2] & 0x7fffffffU) != 0)) ||
       ((uVar6 = 0, param_1[1] != 0 || (*param_1 != 0)))) {
      param_1 = piVar1;
      if (((uVar9 == 0) && (param_1 = (int *)((int)param_1 + 1), (param_2[2] & 0x7fffffffU) == 0))
         && ((param_2[1] == 0 && (*param_2 == 0)))) goto LAB_10007a8d;
      local_14 = 0;
      local_8 = &local_24;
      param_2 = (int *)0x5;
      do {
        if (0 < (int)param_2) {
          local_c = (ushort *)(local_14 * 2 + (int)piVar4);
          local_10 = (ushort *)(piVar5 + 2);
          local_1c = param_2;
          do {
            iVar8 = FUN_10006ff5(*(uint *)(local_8 + -2),(uint)*local_c * (uint)*local_10,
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
LAB_10007b41:
        param_1._0_2_ = (ushort)param_1 - 1;
        if ((short)(ushort)param_1 < 0) {
          iVar8 = -(int)(short)(ushort)param_1;
          param_1._0_2_ = (ushort)param_1 + (short)iVar8;
          do {
            if ((local_28 & 1) != 0) {
              local_18 = local_18 + 1;
            }
            FUN_100070a2((uint *)&local_28);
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
          FUN_10007074((uint *)&local_28);
          param_1 = (int *)((int)param_1 + 0xffff);
        } while (0 < (short)(ushort)param_1);
        if ((short)(ushort)param_1 < 1) goto LAB_10007b41;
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
      if (0x7ffe < (ushort)param_1) goto LAB_10007bea;
      uVar6 = (ushort)param_1 | uVar11;
      *(undefined2 *)piVar4 = uStack_26;
      *(uint *)((int)piVar4 + 2) = CONCAT22(uStack_22,local_24);
      *(uint *)((int)piVar4 + 6) = CONCAT13(bStack_1d,CONCAT12(uStack_1e,local_20));
    }
    *(ushort *)((int)piVar4 + 10) = uVar6;
  }
  else {
LAB_10007bea:
    piVar4[1] = 0;
    *piVar4 = 0;
    piVar4[2] = (-(uint)(uVar11 != 0) & 0x80000000) + 0x7fff8000;
  }
  return;
}


// ==== FUN_10007c0a @ 10007c0a ====

void __cdecl FUN_10007c0a(int *param_1,uint param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  undefined **ppuVar3;
  undefined **ppuVar4;
  undefined2 local_10;
  undefined4 local_e;
  undefined2 uStack_a;
  undefined *puStack_8;
  
  ppuVar3 = &PTR_DAT_1000bb40;
  if (param_2 != 0) {
    if ((int)param_2 < 0) {
      param_2 = -param_2;
      ppuVar3 = (undefined **)0x1000bca0;
    }
    if (param_3 == 0) {
      *(undefined2 *)param_1 = 0;
    }
    while (param_2 != 0) {
      ppuVar3 = ppuVar3 + 0x15;
      uVar1 = (int)param_2 >> 3;
      uVar2 = param_2 & 7;
      param_2 = uVar1;
      if (uVar2 != 0) {
        ppuVar4 = ppuVar3 + uVar2 * 3;
        if (0x7fff < *(ushort *)(ppuVar3 + uVar2 * 3)) {
          local_10 = SUB42(*ppuVar4,0);
          local_e._0_2_ = (undefined2)((uint)*ppuVar4 >> 0x10);
          local_e._2_2_ = SUB42(ppuVar4[1],0);
          uStack_a = (undefined2)((uint)ppuVar4[1] >> 0x10);
          puStack_8 = ppuVar4[2];
          local_e = CONCAT22(local_e._2_2_,(undefined2)local_e) + -1;
          ppuVar4 = (undefined **)&local_10;
        }
        FUN_100079ea(param_1,(int *)ppuVar4);
      }
    }
  }
  return;
}


// ==== FUN_10007c90 @ 10007c90 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

uint __thiscall FUN_10007c90(void *this,byte *param_1,byte *param_2)

{
  bool bVar1;
  int iVar2;
  byte bVar3;
  byte bVar4;
  byte bVar5;
  char cVar6;
  void *extraout_ECX;
  void *this_00;
  void *extraout_ECX_00;
  uint uVar8;
  uint uVar9;
  uint uVar7;
  
  iVar2 = _DAT_1000c2f4;
  if (DAT_1000c194 == 0) {
    bVar5 = 0xff;
    do {
      do {
        cVar6 = '\0';
        if (bVar5 == 0) goto LAB_10007cde;
        bVar5 = *param_2;
        param_2 = param_2 + 1;
        bVar4 = *param_1;
        param_1 = param_1 + 1;
      } while (bVar4 == bVar5);
      bVar3 = bVar5 + 0xbf + (-((byte)(bVar5 + 0xbf) < 0x1a) & 0x20U) + 0x41;
      bVar4 = bVar4 + 0xbf;
      bVar5 = bVar4 + (-(bVar4 < 0x1a) & 0x20U) + 0x41;
    } while (bVar5 == bVar3);
    cVar6 = (bVar5 < bVar3) * -2 + '\x01';
LAB_10007cde:
    uVar7 = (uint)cVar6;
  }
  else {
    LOCK();
    _DAT_1000c2f4 = _DAT_1000c2f4 + 1;
    UNLOCK();
    bVar1 = 0 < DAT_1000c2f0;
    if (bVar1) {
      LOCK();
      UNLOCK();
      _DAT_1000c2f4 = iVar2;
      FUN_10004e97(0x13);
      this = extraout_ECX;
    }
    uVar9 = (uint)bVar1;
    uVar7 = 0xff;
    uVar8 = 0;
    do {
      do {
        if ((char)uVar7 == '\0') goto LAB_10007d3f;
        bVar5 = *param_2;
        uVar7 = CONCAT31((int3)(uVar7 >> 8),bVar5);
        param_2 = param_2 + 1;
        bVar4 = *param_1;
        uVar8 = CONCAT31((int3)(uVar8 >> 8),bVar4);
        param_1 = param_1 + 1;
      } while (bVar5 == bVar4);
      uVar8 = FUN_1000516e(this,uVar8);
      uVar7 = FUN_1000516e(this_00,uVar7);
      this = extraout_ECX_00;
    } while ((byte)uVar8 == (byte)uVar7);
    uVar8 = (uint)((byte)uVar8 < (byte)uVar7);
    uVar7 = (1 - uVar8) - (uint)(uVar8 != 0);
LAB_10007d3f:
    if (uVar9 == 0) {
      LOCK();
      _DAT_1000c2f4 = _DAT_1000c2f4 + -1;
      UNLOCK();
    }
    else {
      FUN_10004ef8(0x13);
    }
  }
  return uVar7;
}


// ==== FUN_10007d60 @ 10007d60 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_10007d60(byte *param_1,char *param_2,void *param_3)

{
  char cVar1;
  int iVar2;
  byte bVar3;
  ushort uVar4;
  uint uVar5;
  undefined4 uVar6;
  void *this;
  uint uVar7;
  bool bVar8;
  uint uVar9;
  
  iVar2 = _DAT_1000c2f4;
  uVar6 = 0;
  if (param_3 != (void *)0x0) {
    if (DAT_1000c194 == 0) {
      do {
        bVar3 = *param_1;
        cVar1 = *param_2;
        uVar4 = CONCAT11(bVar3,cVar1);
        if (bVar3 == 0) break;
        uVar4 = CONCAT11(bVar3,cVar1);
        uVar7 = (uint)uVar4;
        if (cVar1 == '\0') break;
        param_1 = param_1 + 1;
        param_2 = param_2 + 1;
        if ((0x40 < bVar3) && (bVar3 < 0x5b)) {
          uVar7 = (uint)CONCAT11(bVar3 + 0x20,cVar1);
        }
        uVar4 = (ushort)uVar7;
        bVar3 = (byte)uVar7;
        if ((0x40 < bVar3) && (bVar3 < 0x5b)) {
          uVar4 = (ushort)CONCAT31((int3)(uVar7 >> 8),bVar3 + 0x20);
        }
        bVar3 = (byte)(uVar4 >> 8);
        bVar8 = bVar3 < (byte)uVar4;
        if (bVar3 != (byte)uVar4) goto LAB_10007dbf;
        param_3 = (void *)((int)param_3 + -1);
      } while (param_3 != (void *)0x0);
      uVar6 = 0;
      bVar3 = (byte)(uVar4 >> 8);
      bVar8 = bVar3 < (byte)uVar4;
      if (bVar3 != (byte)uVar4) {
LAB_10007dbf:
        uVar6 = 0xffffffff;
        if (!bVar8) {
          uVar6 = 1;
        }
      }
    }
    else {
      LOCK();
      _DAT_1000c2f4 = _DAT_1000c2f4 + 1;
      UNLOCK();
      bVar8 = 0 < DAT_1000c2f0;
      if (bVar8) {
        LOCK();
        UNLOCK();
        _DAT_1000c2f4 = iVar2;
        FUN_10004e97(0x13);
      }
      uVar9 = (uint)bVar8;
      uVar5 = 0;
      uVar7 = 0;
      do {
        uVar5 = CONCAT31((int3)(uVar5 >> 8),*param_1);
        uVar7 = CONCAT31((int3)(uVar7 >> 8),*param_2);
        if ((uVar5 == 0) || (uVar7 == 0)) break;
        param_1 = param_1 + 1;
        param_2 = param_2 + 1;
        uVar7 = FUN_1000516e(param_3,uVar7);
        uVar5 = FUN_1000516e(this,uVar5);
        bVar8 = uVar5 < uVar7;
        if (uVar5 != uVar7) goto LAB_10007e35;
        param_3 = (void *)((int)param_3 + -1);
      } while (param_3 != (void *)0x0);
      uVar6 = 0;
      bVar8 = uVar5 < uVar7;
      if (uVar5 != uVar7) {
LAB_10007e35:
        uVar6 = 0xffffffff;
        if (!bVar8) {
          uVar6 = 1;
        }
      }
      if (uVar9 == 0) {
        LOCK();
        _DAT_1000c2f4 = _DAT_1000c2f4 + -1;
        UNLOCK();
      }
      else {
        FUN_10004ef8(0x13);
      }
    }
  }
  return uVar6;
}


// ==== FUN_10007e92 @ 10007e92 ====

int FUN_10007e92(undefined4 param_1,undefined4 param_2,uint param_3,uint param_4,uint param_5,
                int param_6)

{
  ulonglong uVar1;
  longlong lVar2;
  uint uVar3;
  uint in_EAX;
  uint uVar4;
  int iVar5;
  uint uVar6;
  uint uVar7;
  
  uVar4 = param_3;
  uVar6 = param_4;
  uVar7 = param_5;
  do {
    uVar3 = in_EAX & 1;
    in_EAX = in_EAX >> 1;
    uVar7 = uVar7 >> 1 | (uint)(uVar3 != 0) << 0x1f;
    uVar3 = uVar6 & 1;
    uVar6 = uVar6 >> 1;
    uVar4 = uVar4 >> 1 | (uint)(uVar3 != 0) << 0x1f;
  } while (in_EAX != 0);
  uVar1 = CONCAT44(uVar6,uVar4) / (ulonglong)uVar7;
  iVar5 = (int)uVar1;
  lVar2 = (ulonglong)param_5 * (uVar1 & 0xffffffff);
  uVar4 = (uint)((ulonglong)lVar2 >> 0x20);
  uVar6 = uVar4 + iVar5 * param_6;
  if (((CARRY4(uVar4,iVar5 * param_6)) || (param_4 < uVar6)) ||
     ((param_4 <= uVar6 && (param_3 < (uint)lVar2)))) {
    iVar5 = iVar5 + -1;
  }
  return iVar5;
}


// ==== FUN_10007f01 @ 10007f01 ====

undefined8 FUN_10007f01(undefined4 param_1,uint param_2,uint param_3,uint param_4,int param_5)

{
  ulonglong uVar1;
  longlong lVar2;
  uint in_EAX;
  uint uVar3;
  uint uVar4;
  uint uVar5;
  uint uVar6;
  bool bVar7;
  
  uVar3 = param_2;
  uVar4 = param_3;
  uVar6 = param_4;
  do {
    uVar5 = in_EAX & 1;
    in_EAX = in_EAX >> 1;
    uVar6 = uVar6 >> 1 | (uint)(uVar5 != 0) << 0x1f;
    uVar5 = uVar4 & 1;
    uVar4 = uVar4 >> 1;
    uVar3 = uVar3 >> 1 | (uint)(uVar5 != 0) << 0x1f;
  } while (in_EAX != 0);
  uVar1 = CONCAT44(uVar4,uVar3) / (ulonglong)uVar6;
  uVar3 = (int)uVar1 * param_5;
  lVar2 = (uVar1 & 0xffffffff) * (ulonglong)param_4;
  uVar6 = (uint)((ulonglong)lVar2 >> 0x20);
  uVar4 = (uint)lVar2;
  uVar5 = uVar6 + uVar3;
  if (((CARRY4(uVar6,uVar3)) || (param_3 < uVar5)) || ((param_3 <= uVar5 && (param_2 < uVar4)))) {
    bVar7 = uVar4 < param_4;
    uVar4 = uVar4 - param_4;
    uVar5 = (uVar5 - param_5) - (uint)bVar7;
  }
  return CONCAT44(-(uint)(uVar4 - param_2 != 0) - ((uVar5 - param_3) - (uint)(uVar4 < param_2)),
                  -(uVar4 - param_2));
}


// ==== FUN_10007f79 @ 10007f79 ====

undefined8 __thiscall
FUN_10007f79(uint param_1,uint param_2,undefined4 param_3,undefined4 param_4,int param_5)

{
  int in_EAX;
  
  return CONCAT44((int)((ulonglong)param_2 * (ulonglong)param_1 >> 0x20) +
                  in_EAX * param_1 + param_2 * param_5,
                  (int)((ulonglong)param_2 * (ulonglong)param_1));
}


// ==== FUN_10007fa0 @ 10007fa0 ====

int __fastcall FUN_10007fa0(undefined4 param_1,int param_2)

{
  return param_2 + -1;
}


// ==== FUN_10007fc8 @ 10007fc8 ====

uint * __fastcall FUN_10007fc8(undefined4 param_1,uint *param_2)

{
  uint uVar1;
  char cVar2;
  uint in_EAX;
  uint uVar3;
  uint uVar4;
  uint *puVar5;
  uint *puVar6;
  char cVar7;
  uint unaff_EBX;
  uint uVar8;
  
  do {
    puVar5 = (uint *)((int)param_2 + 1);
    if ((char)*param_2 == (char)unaff_EBX) {
      return param_2;
    }
    if ((char)*param_2 == '\0') {
      return (uint *)0x0;
    }
    param_2 = puVar5;
  } while (((uint)puVar5 & 3) != 0);
  uVar8 = unaff_EBX | in_EAX;
  while( true ) {
    while( true ) {
      uVar1 = *puVar5;
      uVar4 = uVar1 ^ (uVar8 << 0x10 | uVar8);
      uVar3 = uVar1 ^ 0xffffffff ^ uVar1 + 0x7efefeff;
      puVar6 = puVar5 + 1;
      if (((uVar4 ^ 0xffffffff ^ uVar4 + 0x7efefeff) & 0x81010100) != 0) break;
      puVar5 = puVar6;
      if ((uVar3 & 0x81010100) != 0) {
        if ((uVar3 & 0x1010100) != 0) {
          return (uint *)0x0;
        }
        if ((uVar1 + 0x7efefeff & 0x80000000) == 0) {
          return (uint *)0x0;
        }
      }
    }
    uVar1 = *puVar5;
    cVar7 = (char)uVar8;
    if ((char)uVar1 == cVar7) {
      return puVar5;
    }
    if ((char)uVar1 == '\0') {
      return (uint *)0x0;
    }
    cVar2 = (char)(uVar1 >> 8);
    if (cVar2 == cVar7) {
      return (uint *)((int)puVar5 + 1);
    }
    if (cVar2 == '\0') break;
    cVar2 = (char)(uVar1 >> 0x10);
    if (cVar2 == cVar7) {
      return (uint *)((int)puVar5 + 2);
    }
    if (cVar2 == '\0') {
      return (uint *)0x0;
    }
    cVar2 = (char)(uVar1 >> 0x18);
    if (cVar2 == cVar7) {
      return (uint *)((int)puVar5 + 3);
    }
    puVar5 = puVar6;
    if (cVar2 == '\0') {
      return (uint *)0x0;
    }
  }
  return (uint *)0x0;
}


// ==== Unwind@10008080 @ 10008080 ====

void Unwind_10008080(void)

{
  int unaff_EBP;
  
  FUN_10002540(*(undefined4 **)(unaff_EBP + -0x18));
  return;
}


// ==== Unwind@10008088 @ 10008088 ====

void Unwind_10008088(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008091. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 0xcb4));
  return;
}


// ==== Unwind@10008097 @ 10008097 ====

void Unwind_10008097(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000809a. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@100080a0 @ 100080a0 ====

void Unwind_100080a0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100080a3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100080a9 @ 100080a9 ====

void Unwind_100080a9(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100080ac. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100080b2 @ 100080b2 ====

void Unwind_100080b2(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100080b5. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100080bb @ 100080bb ====

void Unwind_100080bb(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100080be. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100080c4 @ 100080c4 ====

void Unwind_100080c4(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100080c7. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100080cd @ 100080cd ====

void Unwind_100080cd(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100080d0. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== FUN_100080d6 @ 100080d6 ====

void FUN_100080d6(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002761(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@100080e0 @ 100080e0 ====

void Unwind_100080e0(void)

{
  int unaff_EBP;
  
  FUN_10002540(*(undefined4 **)(unaff_EBP + -0x10));
  return;
}


// ==== FUN_100080e8 @ 100080e8 ====

void FUN_100080e8(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002761(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008100 @ 10008100 ====

void Unwind_10008100(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008103. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10008109 @ 10008109 ====

void FUN_10008109(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002761(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008120 @ 10008120 ====

void Unwind_10008120(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008126. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 4));
  return;
}


// ==== Unwind@1000812c @ 1000812c ====

void Unwind_1000812c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008132. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 8));
  return;
}


// ==== Unwind@10008138 @ 10008138 ====

void Unwind_10008138(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000813e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 0xc));
  return;
}


// ==== Unwind@10008144 @ 10008144 ====

void Unwind_10008144(void)

{
  int unaff_EBP;
  
  FUN_10002b2b(*(int *)(unaff_EBP + -0x18) + 0x30,0x14,100,FUN_100021f0);
  return;
}


// ==== Unwind@1000815a @ 1000815a ====

void Unwind_1000815a(void)

{
  int unaff_EBP;
  
  FUN_10002110(*(int *)(unaff_EBP + -0x18));
  return;
}


// ==== Unwind@10008162 @ 10008162 ====

void Unwind_10008162(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008165. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@1000816b @ 1000816b ====

void Unwind_1000816b(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000816e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10008174 @ 10008174 ====

void Unwind_10008174(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008177. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== FUN_1000817d @ 1000817d ====

void FUN_1000817d(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002761(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008190 @ 10008190 ====

void Unwind_10008190(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008196. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@1000819c @ 1000819c ====

void Unwind_1000819c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100081a2. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@100081a8 @ 100081a8 ====

void Unwind_100081a8(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100081ae. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 0xc));
  return;
}


// ==== Unwind@100081b4 @ 100081b4 ====

void Unwind_100081b4(void)

{
  int unaff_EBP;
  
  FUN_10002b2b(*(int *)(unaff_EBP + -0x10) + 0x30,0x14,100,FUN_100021f0);
  return;
}


// ==== FUN_100081ca @ 100081ca ====

void FUN_100081ca(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002761(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@100081e0 @ 100081e0 ====

void Unwind_100081e0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100081e6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_100081ec @ 100081ec ====

void FUN_100081ec(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002761(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008200 @ 10008200 ====

void Unwind_10008200(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008206. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_1000820c @ 1000820c ====

void FUN_1000820c(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002761(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008220 @ 10008220 ====

void Unwind_10008220(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008226. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_1000822c @ 1000822c ====

void FUN_1000822c(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002761(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008240 @ 10008240 ====

void Unwind_10008240(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008246. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_1000824c @ 1000824c ====

void FUN_1000824c(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002761(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008260 @ 10008260 ====

void Unwind_10008260(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008263. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 8));
  return;
}


// ==== Unwind@10008269 @ 10008269 ====

void Unwind_10008269(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000826c. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10008272 @ 10008272 ====

void FUN_10008272(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002761(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008280 @ 10008280 ====

void Unwind_10008280(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008283. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 8));
  return;
}


// ==== Unwind@10008289 @ 10008289 ====

void Unwind_10008289(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000828c. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10008292 @ 10008292 ====

void FUN_10008292(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002761(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@100082a0 @ 100082a0 ====

void Unwind_100082a0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100082a3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_100082a9 @ 100082a9 ====

void FUN_100082a9(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002761(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@100082c0 @ 100082c0 ====

void Unwind_100082c0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100082c6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@100082cc @ 100082cc ====

void Unwind_100082cc(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100082d2. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@100082d8 @ 100082d8 ====

void Unwind_100082d8(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100082de. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 0xc));
  return;
}


// ==== Unwind@100082e4 @ 100082e4 ====

void Unwind_100082e4(void)

{
  int unaff_EBP;
  
  FUN_10002b2b(*(int *)(unaff_EBP + -0x10) + 0x30,0x14,100,FUN_100021f0);
  return;
}


// ==== FUN_100082fa @ 100082fa ====

void FUN_100082fa(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002761(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008310 @ 10008310 ====

void Unwind_10008310(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008313. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10008319 @ 10008319 ====

void FUN_10008319(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002761(param_1,param_2,param_3,param_4);
  return;
}


