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
  undefined4 uVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  cAxStr *this;
  undefined4 *puVar4;
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_1000a1fd;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  FUN_10002740(param_1);
  this = (cAxStr *)(param_1 + 0x32d);
  local_4 = 0;
  cAxStr::cAxStr(this);
  local_4._0_1_ = 1;
  *param_1 = &PTR_FUN_1000b150;
  cAxStr::operator=((cAxStr *)(param_1 + 3),s_Here_you_type_your_description_o_1000d138);
  cAxStr::operator=((cAxStr *)(param_1 + 1),(char *)&DAT_1000d130);
  uVar3 = 2;
  puVar4 = param_1 + 0x364;
  param_1[5] = 0x41f00000;
  *puVar4 = 0x41c80000;
  param_1[0x365] = 0x42c80000;
  param_1[0x366] = 0x40800000;
  uVar2 = extraout_ECX;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Filename_of_zeus_file_to_use_1000d110);
  local_4._0_1_ = 2;
  uVar1 = extraout_ECX_00;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_filename_1000d104);
  local_4._0_1_ = 1;
  FUN_10002ab0(param_1,uVar1,uVar2,uVar3,this);
  uVar3 = 0;
  uVar2 = extraout_ECX_01;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_kleinste_straal_1000d0f4);
  local_4._0_1_ = 3;
  uVar1 = extraout_ECX_02;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_straal_1000d0ec);
  local_4._0_1_ = 1;
  FUN_10002ab0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x365;
  uVar3 = 0;
  uVar2 = extraout_ECX_03;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_bigstraal1_zelfde_zetten_als_org_1000d0a4);
  local_4._0_1_ = 4;
  uVar1 = extraout_ECX_04;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_bigstraal_1000d098);
  local_4._0_1_ = 1;
  FUN_10002ab0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x366;
  uVar3 = 0;
  uVar2 = extraout_ECX_05;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_hoeveel_blobbels_erin_zitten_1000d078);
  local_4._0_1_ = 5;
  uVar1 = extraout_ECX_06;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_hoeveelBobbels_1000d068);
  local_4._0_1_ = 1;
  FUN_10002ab0(param_1,uVar1,uVar2,uVar3,puVar4);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd4,s_Resets_the_effect_1000d054);
  local_4._0_1_ = 6;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd0,s_reset_1000d04c);
  local_4._0_1_ = 1;
  FUN_10002b60((int)param_1);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd4,s_Load_the_zeusfile_1000d038);
  local_4._0_1_ = 7;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd0,&DAT_1000d030);
  local_4 = CONCAT31(local_4._1_3_,1);
  FUN_10002b60((int)param_1);
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_100011d0 @ 100011d0 ====

undefined4 * __thiscall FUN_100011d0(void *this,byte param_1)

{
  FUN_100011f0(this);
  if ((param_1 & 1) != 0) {
    FUN_100032d6(this);
  }
  return this;
}


// ==== FUN_100011f0 @ 100011f0 ====

void __fastcall FUN_100011f0(undefined4 *param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_1000a218;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *param_1 = &PTR_FUN_1000b150;
  local_4 = 0;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 0x32d));
  local_4 = 0xffffffff;
  FUN_10002d10(param_1);
  ExceptionList = local_c;
  return;
}


// ==== FUN_10001250 @ 10001250 ====

undefined4 __fastcall FUN_10001250(int param_1)

{
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_1000a239;
  pvStack_c = ExceptionList;
  uStack_4 = 0;
  ExceptionList = &pvStack_c;
  cAxStr::operator=((cAxStr *)(param_1 + 8),(cAxStr *)&stack0x00000004);
  uStack_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  ExceptionList = pvStack_c;
  return 1;
}


// ==== FUN_100012a0 @ 100012a0 ====

void __fastcall FUN_100012a0(int param_1)

{
  uint uVar1;
  
  *(undefined1 *)(param_1 + 0x10) = 1;
  uVar1 = AxGetTimer();
  *(uint *)(param_1 + 0x28) = uVar1;
  *(undefined4 *)(param_1 + 0x2c) = 0;
  return;
}


// ==== FUN_100012c0 @ 100012c0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_100012c0(int *param_1)

{
  uint uVar1;
  cCamera *this;
  undefined4 uStack_14;
  
  if ((char)param_1[6] != '\0') {
    if ((char)param_1[4] == '\0') {
      uStack_14 = 0x100012da;
      (**(code **)(*param_1 + 0x10))();
    }
    uStack_14 = 0x100012e2;
    uVar1 = AxGetTimer();
    param_1[0xb] = (int)((float)(uVar1 - param_1[10]) * _DAT_1000b184 * (float)param_1[5] +
                        (float)param_1[0xb]);
    uStack_14 = 0x10001308;
    uVar1 = AxGetTimer();
    param_1[10] = uVar1;
    cAxStr::cAxStr((cAxStr *)&uStack_14,s_camera01_1000d168);
    this = cScene::GetCamera((cScene *)param_1[0x32e]);
    cCamera::SetAsCurrent(this);
    cScene::Render((cScene *)param_1[0x32e],(float)param_1[0xb]);
    FUN_10001ff0(param_1);
  }
  return;
}


// ==== FUN_10001350 @ 10001350 ====

void __thiscall FUN_10001350(int *param_1,int param_2)

{
  int *piStack_8;
  
  piStack_8 = param_1;
  cAxStr::cAxStr((cAxStr *)&piStack_8,(cAxStr *)(param_1 + param_2 * 3 + 0x201));
  (**(code **)(*param_1 + 0x24))();
  return;
}


// ==== FUN_10001380 @ 10001380 ====

void __fastcall FUN_10001380(int param_1)

{
  int iVar1;
  cScene *pcVar2;
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_1000a259;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  iVar1 = cAxStr::operator==((cAxStr *)&stack0x00000004,&DAT_1000d030);
  if (iVar1 != 0) {
    cAxStr::cAxStr((cAxStr *)&stack0xffffffe8,(cAxStr *)(param_1 + 0xcb4));
    pcVar2 = LoadZeu();
    *(cScene **)(param_1 + 0xcb8) = pcVar2;
    FUN_10001420(param_1);
  }
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  ExceptionList = local_c;
  return;
}


// ==== FUN_10001410 @ 10001410 ====

void FUN_10001410(void)

{
  return;
}


// ==== FUN_10001420 @ 10001420 ====

void __fastcall FUN_10001420(int param_1)

{
  undefined4 uVar1;
  cSpline *pcVar2;
  undefined4 uVar3;
  c3dObject *pcVar4;
  undefined4 *puVar5;
  undefined4 extraout_ECX;
  undefined4 extraout_ECX_00;
  int iVar6;
  undefined4 unaff_EDI;
  int iVar7;
  undefined4 uStack_33c;
  undefined4 uStack_338;
  undefined4 uStack_334;
  undefined4 uStack_330;
  undefined4 uStack_32c;
  undefined1 *puStack_328;
  undefined4 uStack_324;
  undefined4 uStack_320;
  undefined4 uStack_31c;
  undefined4 uStack_318;
  undefined4 uStack_314;
  undefined4 uStack_310;
  undefined4 uStack_30c;
  undefined4 uStack_308;
  undefined4 uStack_304;
  undefined4 uStack_300;
  undefined4 uStack_2fc;
  undefined4 uStack_2f8;
  undefined4 uStack_2f4;
  undefined4 uStack_2f0;
  void *pvStack_2ec;
  undefined4 uStack_2e8;
  undefined4 uStack_2e4;
  undefined4 uStack_2d4;
  undefined4 uStack_2d0;
  undefined4 uStack_2cc;
  undefined4 uStack_2c8;
  undefined4 uStack_2c4;
  undefined1 *puStack_2c0;
  undefined4 uStack_2bc;
  undefined4 uStack_2b8;
  undefined4 uStack_2b4;
  undefined4 uStack_2b0;
  undefined4 uStack_2ac;
  undefined4 uStack_2a8;
  undefined4 uStack_2a4;
  undefined4 uStack_2a0;
  undefined4 uStack_29c;
  undefined4 uStack_298;
  undefined4 uStack_294;
  undefined4 uStack_290;
  undefined4 uStack_28c;
  undefined4 uStack_288;
  undefined4 uStack_284;
  undefined4 uStack_280;
  undefined4 uStack_27c;
  undefined4 uStack_26c;
  undefined4 uStack_268;
  undefined4 uStack_264;
  undefined4 uStack_260;
  undefined4 uStack_25c;
  undefined1 *puStack_258;
  undefined4 uStack_254;
  undefined4 uStack_250;
  undefined4 uStack_24c;
  undefined4 uStack_248;
  undefined4 uStack_244;
  undefined4 uStack_240;
  undefined4 uStack_23c;
  undefined4 uStack_238;
  undefined4 uStack_234;
  undefined4 uStack_230;
  undefined4 uStack_22c;
  undefined4 uStack_228;
  undefined4 uStack_224;
  undefined4 uStack_220;
  undefined4 uStack_21c;
  undefined4 uStack_218;
  undefined4 uStack_214;
  undefined4 uStack_204;
  undefined4 uStack_200;
  undefined4 uStack_1fc;
  undefined4 uStack_1f8;
  undefined4 uStack_1f4;
  undefined1 *puStack_1f0;
  undefined4 uStack_1ec;
  undefined4 uStack_1e8;
  undefined4 uStack_1e4;
  undefined4 uStack_1e0;
  undefined4 uStack_1dc;
  undefined4 uStack_1d8;
  undefined4 uStack_1d4;
  undefined4 uStack_1d0;
  undefined4 uStack_1cc;
  undefined4 uStack_1c8;
  undefined4 uStack_1c4;
  undefined4 uStack_1c0;
  undefined4 uStack_1bc;
  undefined4 uStack_1b8;
  undefined4 uStack_1b4;
  undefined4 uStack_1b0;
  undefined4 uStack_1ac;
  undefined4 uStack_19c;
  undefined4 uStack_198;
  undefined4 uStack_194;
  undefined4 uStack_190;
  undefined4 uStack_18c;
  undefined1 *puStack_188;
  undefined4 uStack_184;
  undefined4 uStack_180;
  undefined4 uStack_17c;
  undefined4 uStack_178;
  undefined4 uStack_174;
  undefined4 uStack_170;
  undefined4 uStack_16c;
  undefined4 uStack_168;
  undefined4 uStack_164;
  undefined4 uStack_160;
  undefined4 uStack_15c;
  undefined4 uStack_158;
  undefined4 uStack_154;
  undefined4 uStack_150;
  undefined4 uStack_14c;
  undefined4 uStack_148;
  undefined4 uStack_144;
  undefined4 uStack_134;
  undefined4 uStack_130;
  undefined4 uStack_12c;
  undefined4 uStack_128;
  undefined4 uStack_124;
  undefined1 *puStack_120;
  undefined4 uStack_11c;
  undefined4 uStack_118;
  undefined4 uStack_114;
  undefined4 uStack_110;
  undefined4 uStack_10c;
  undefined4 uStack_108;
  undefined4 uStack_104;
  undefined4 uStack_100;
  undefined4 uStack_fc;
  undefined4 uStack_f8;
  undefined4 uStack_f4;
  undefined4 uStack_f0;
  undefined4 uStack_ec;
  undefined4 uStack_e8;
  undefined4 uStack_e4;
  undefined4 uStack_e0;
  undefined4 uStack_dc;
  undefined4 uStack_cc;
  undefined4 uStack_c8;
  undefined4 uStack_c4;
  undefined4 uStack_c0;
  undefined4 uStack_bc;
  undefined1 *puStack_b8;
  undefined4 uStack_b4;
  undefined1 auStack_b0 [4];
  undefined1 auStack_ac [4];
  undefined4 uStack_a8;
  undefined4 uStack_a4;
  undefined4 uStack_a0;
  undefined4 uStack_9c;
  undefined4 uStack_98;
  undefined4 uStack_94;
  undefined4 uStack_90;
  undefined4 uStack_88;
  undefined4 uStack_84;
  undefined4 uStack_80;
  undefined4 uStack_7c;
  undefined4 uStack_78;
  undefined4 uStack_74;
  undefined1 auStack_48 [4];
  undefined1 auStack_44 [8];
  undefined4 uStack_3c;
  undefined4 uStack_38;
  undefined4 uStack_34;
  undefined4 uStack_30;
  void *pvStack_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_1000a286;
  pvStack_c = ExceptionList;
  ExceptionList = &pvStack_c;
  pcVar2 = operator_new(8);
  local_4 = 0;
  if (pcVar2 == (cSpline *)0x0) {
    uVar3 = 0;
  }
  else {
    uVar3 = cSpline::cSpline(pcVar2);
  }
  local_4 = 0xffffffff;
  *(undefined4 *)(param_1 + 0xd88) = uVar3;
  pcVar2 = operator_new(8);
  local_4 = 1;
  if (pcVar2 == (cSpline *)0x0) {
    uVar3 = 0;
    uStack_c4 = extraout_ECX;
  }
  else {
    uVar3 = cSpline::cSpline(pcVar2);
    uStack_c4 = extraout_ECX_00;
  }
  local_4 = 0xffffffff;
  *(undefined4 *)(param_1 + 0xd8c) = uVar3;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffa0,s_Box01_1000d1a4);
  pcVar4 = cScene::Get3dObject(*(cScene **)(param_1 + 0xcb8));
  *(c3dObject **)(param_1 + 0xcbc) = pcVar4;
  cAxStr::cAxStr((cAxStr *)&stack0xffffff9c,s_Box01_1000d1a4);
  pcVar4 = cScene::Get3dObject(*(cScene **)(param_1 + 0xcb8));
  *(c3dObject **)(param_1 + 0xcbc) = pcVar4;
  *(uint *)(pcVar4 + 0xc0) = *(uint *)(pcVar4 + 0xc0) | 1;
  *(uint *)(*(int *)(param_1 + 0xcbc) + 0xc0) = *(uint *)(*(int *)(param_1 + 0xcbc) + 0xc0) | 2;
  puVar5 = (undefined4 *)
           cSpline::GetVector(*(cSpline **)(*(int *)(param_1 + 0xcbc) + 0xdc),(float)auStack_44);
  uVar3 = *puVar5;
  uVar1 = puVar5[1];
  uStack_74 = 0x1000154f;
  puVar5 = (undefined4 *)
           cSpline::GetQuat(*(cSpline **)(*(int *)(param_1 + 0xcbc) + 0xe0),(float)auStack_48);
  uStack_3c = *puVar5;
  uStack_74 = 0;
  uStack_78 = 0;
  uStack_38 = puVar5[1];
  uStack_7c = 0;
  uStack_80 = 0;
  uStack_34 = puVar5[2];
  uStack_30 = puVar5[3];
  uStack_90 = 0;
  uStack_94 = 0x1000159b;
  uStack_88 = uVar3;
  uStack_84 = uVar1;
  cSpline::AddKey(*(cSpline **)(param_1 + 0xd88));
  uStack_94 = 0;
  uStack_98 = 0;
  uStack_9c = 0;
  uStack_a0 = 0;
  uStack_a4 = 0;
  uStack_c8 = 0;
  uStack_cc = 0x100015eb;
  uStack_c0 = unaff_EDI;
  puStack_b8 = (undefined1 *)uVar3;
  uStack_a8 = uVar3;
  cSpline::AddKey(*(cSpline **)(param_1 + 0xd8c));
  puStack_b8 = (undefined1 *)&uStack_cc;
  cAxStr::cAxStr((cAxStr *)&uStack_cc,s_Box02_1000d19c);
  pcVar4 = cScene::Get3dObject(*(cScene **)(param_1 + 0xcb8));
  *(c3dObject **)(param_1 + 0xcbc) = pcVar4;
  *(uint *)(pcVar4 + 0xc0) = *(uint *)(pcVar4 + 0xc0) | 1;
  *(uint *)(*(int *)(param_1 + 0xcbc) + 0xc0) = *(uint *)(*(int *)(param_1 + 0xcbc) + 0xc0) | 2;
  puVar5 = (undefined4 *)
           cSpline::GetVector(*(cSpline **)(*(int *)(param_1 + 0xcbc) + 0xdc),(float)auStack_ac);
  uStack_bc = *puVar5;
  puStack_b8 = (undefined1 *)puVar5[1];
  uStack_b4 = puVar5[2];
  uStack_dc = 0x1000166d;
  puVar5 = (undefined4 *)
           cSpline::GetQuat(*(cSpline **)(*(int *)(param_1 + 0xcbc) + 0xe0),(float)auStack_b0);
  uStack_a4 = *puVar5;
  uStack_dc = 0;
  uStack_e0 = 0;
  uStack_a0 = puVar5[1];
  uStack_e4 = 0;
  uStack_e8 = 0;
  uStack_9c = puVar5[2];
  uStack_98 = puVar5[3];
  uStack_f8 = 0x42c80000;
  uStack_f4 = uStack_c0;
  uStack_f0 = uStack_bc;
  uStack_ec = puStack_b8;
  uStack_fc = 0x100016bc;
  cSpline::AddKey(*(cSpline **)(param_1 + 0xd88));
  uStack_fc = 0;
  uStack_100 = 0;
  uStack_104 = 0;
  uStack_108 = 0;
  uStack_10c = 0;
  uStack_11c = uStack_c8;
  uStack_118 = uStack_c4;
  uStack_114 = uStack_c0;
  uStack_110 = uStack_bc;
  uStack_130 = 0x42c80000;
  uStack_12c = uStack_c8;
  uStack_128 = uStack_c4;
  uStack_124 = uStack_c0;
  puStack_120 = (undefined1 *)uStack_bc;
  uStack_134 = 0x1000170f;
  cSpline::AddKey(*(cSpline **)(param_1 + 0xd8c));
  puStack_120 = (undefined1 *)&uStack_134;
  cAxStr::cAxStr((cAxStr *)&uStack_134,s_Box03_1000d194);
  pcVar4 = cScene::Get3dObject(*(cScene **)(param_1 + 0xcb8));
  *(c3dObject **)(param_1 + 0xcbc) = pcVar4;
  *(uint *)(pcVar4 + 0xc0) = *(uint *)(pcVar4 + 0xc0) | 1;
  *(uint *)(*(int *)(param_1 + 0xcbc) + 0xc0) = *(uint *)(*(int *)(param_1 + 0xcbc) + 0xc0) | 2;
  puVar5 = (undefined4 *)
           cSpline::GetVector(*(cSpline **)(*(int *)(param_1 + 0xcbc) + 0xdc),(float)&uStack_114);
  uStack_124 = *puVar5;
  puStack_120 = (undefined1 *)puVar5[1];
  uStack_11c = puVar5[2];
  uStack_144 = 0x10001791;
  puVar5 = (undefined4 *)
           cSpline::GetQuat(*(cSpline **)(*(int *)(param_1 + 0xcbc) + 0xe0),(float)&uStack_118);
  uStack_10c = *puVar5;
  uStack_144 = 0;
  uStack_148 = 0;
  uStack_108 = puVar5[1];
  uStack_14c = 0;
  uStack_150 = 0;
  uStack_104 = puVar5[2];
  uStack_100 = puVar5[3];
  uStack_160 = 0x43480000;
  uStack_15c = uStack_128;
  uStack_158 = uStack_124;
  uStack_154 = puStack_120;
  uStack_164 = 0x100017e0;
  cSpline::AddKey(*(cSpline **)(param_1 + 0xd88));
  uStack_164 = 0;
  uStack_168 = 0;
  uStack_16c = 0;
  uStack_170 = 0;
  uStack_174 = 0;
  uStack_184 = uStack_130;
  uStack_180 = uStack_12c;
  uStack_17c = uStack_128;
  uStack_178 = uStack_124;
  uStack_198 = 0x43480000;
  uStack_194 = uStack_130;
  uStack_190 = uStack_12c;
  uStack_18c = uStack_128;
  puStack_188 = (undefined1 *)uStack_124;
  uStack_19c = 0x10001833;
  cSpline::AddKey(*(cSpline **)(param_1 + 0xd8c));
  puStack_188 = (undefined1 *)&uStack_19c;
  cAxStr::cAxStr((cAxStr *)&uStack_19c,s_Box04_1000d18c);
  pcVar4 = cScene::Get3dObject(*(cScene **)(param_1 + 0xcb8));
  *(c3dObject **)(param_1 + 0xcbc) = pcVar4;
  *(uint *)(pcVar4 + 0xc0) = *(uint *)(pcVar4 + 0xc0) | 1;
  *(uint *)(*(int *)(param_1 + 0xcbc) + 0xc0) = *(uint *)(*(int *)(param_1 + 0xcbc) + 0xc0) | 2;
  puVar5 = (undefined4 *)
           cSpline::GetVector(*(cSpline **)(*(int *)(param_1 + 0xcbc) + 0xdc),(float)&uStack_17c);
  uStack_18c = *puVar5;
  puStack_188 = (undefined1 *)puVar5[1];
  uStack_184 = puVar5[2];
  uStack_1ac = 0x100018b5;
  puVar5 = (undefined4 *)
           cSpline::GetQuat(*(cSpline **)(*(int *)(param_1 + 0xcbc) + 0xe0),(float)&uStack_180);
  uStack_174 = *puVar5;
  uStack_1ac = 0;
  uStack_1b0 = 0;
  uStack_170 = puVar5[1];
  uStack_1b4 = 0;
  uStack_1b8 = 0;
  uStack_16c = puVar5[2];
  uStack_168 = puVar5[3];
  uStack_1c8 = 0x43960000;
  uStack_1c4 = uStack_190;
  uStack_1c0 = uStack_18c;
  uStack_1bc = puStack_188;
  uStack_1cc = 0x10001904;
  cSpline::AddKey(*(cSpline **)(param_1 + 0xd88));
  uStack_1cc = 0;
  uStack_1d0 = 0;
  uStack_1d4 = 0;
  uStack_1d8 = 0;
  uStack_1dc = 0;
  uStack_1ec = uStack_198;
  uStack_1e8 = uStack_194;
  uStack_1e4 = uStack_190;
  uStack_1e0 = uStack_18c;
  uStack_200 = 0x43960000;
  uStack_1fc = uStack_198;
  uStack_1f8 = uStack_194;
  uStack_1f4 = uStack_190;
  puStack_1f0 = (undefined1 *)uStack_18c;
  uStack_204 = 0x10001957;
  cSpline::AddKey(*(cSpline **)(param_1 + 0xd8c));
  puStack_1f0 = (undefined1 *)&uStack_204;
  cAxStr::cAxStr((cAxStr *)&uStack_204,s_Box05_1000d184);
  pcVar4 = cScene::Get3dObject(*(cScene **)(param_1 + 0xcb8));
  *(c3dObject **)(param_1 + 0xcbc) = pcVar4;
  *(uint *)(pcVar4 + 0xc0) = *(uint *)(pcVar4 + 0xc0) | 1;
  *(uint *)(*(int *)(param_1 + 0xcbc) + 0xc0) = *(uint *)(*(int *)(param_1 + 0xcbc) + 0xc0) | 2;
  puVar5 = (undefined4 *)
           cSpline::GetVector(*(cSpline **)(*(int *)(param_1 + 0xcbc) + 0xdc),(float)&uStack_1e4);
  uStack_1f4 = *puVar5;
  puStack_1f0 = (undefined1 *)puVar5[1];
  uStack_1ec = puVar5[2];
  uStack_214 = 0x100019d9;
  puVar5 = (undefined4 *)
           cSpline::GetQuat(*(cSpline **)(*(int *)(param_1 + 0xcbc) + 0xe0),(float)&uStack_1e8);
  uStack_1dc = *puVar5;
  uStack_214 = 0;
  uStack_218 = 0;
  uStack_1d8 = puVar5[1];
  uStack_21c = 0;
  uStack_220 = 0;
  uStack_1d4 = puVar5[2];
  uStack_1d0 = puVar5[3];
  uStack_230 = 0x43c80000;
  uStack_22c = uStack_1f8;
  uStack_228 = uStack_1f4;
  uStack_224 = puStack_1f0;
  uStack_234 = 0x10001a28;
  cSpline::AddKey(*(cSpline **)(param_1 + 0xd88));
  uStack_234 = 0;
  uStack_238 = 0;
  uStack_23c = 0;
  uStack_240 = 0;
  uStack_244 = 0;
  uStack_254 = uStack_200;
  uStack_250 = uStack_1fc;
  uStack_24c = uStack_1f8;
  uStack_248 = uStack_1f4;
  uStack_268 = 0x43c80000;
  uStack_264 = uStack_200;
  uStack_260 = uStack_1fc;
  uStack_25c = uStack_1f8;
  puStack_258 = (undefined1 *)uStack_1f4;
  uStack_26c = 0x10001a7b;
  cSpline::AddKey(*(cSpline **)(param_1 + 0xd8c));
  puStack_258 = (undefined1 *)&uStack_26c;
  cAxStr::cAxStr((cAxStr *)&uStack_26c,s_Box06_1000d17c);
  pcVar4 = cScene::Get3dObject(*(cScene **)(param_1 + 0xcb8));
  *(c3dObject **)(param_1 + 0xcbc) = pcVar4;
  *(uint *)(pcVar4 + 0xc0) = *(uint *)(pcVar4 + 0xc0) | 1;
  *(uint *)(*(int *)(param_1 + 0xcbc) + 0xc0) = *(uint *)(*(int *)(param_1 + 0xcbc) + 0xc0) | 2;
  puVar5 = (undefined4 *)
           cSpline::GetVector(*(cSpline **)(*(int *)(param_1 + 0xcbc) + 0xdc),(float)&uStack_24c);
  uStack_25c = *puVar5;
  puStack_258 = (undefined1 *)puVar5[1];
  uStack_254 = puVar5[2];
  uStack_27c = 0x10001afd;
  puVar5 = (undefined4 *)
           cSpline::GetQuat(*(cSpline **)(*(int *)(param_1 + 0xcbc) + 0xe0),(float)&uStack_250);
  uStack_244 = *puVar5;
  uStack_27c = 0;
  uStack_280 = 0;
  uStack_240 = puVar5[1];
  uStack_284 = 0;
  uStack_288 = 0;
  uStack_23c = puVar5[2];
  uStack_238 = puVar5[3];
  uStack_298 = 0x43fa0000;
  uStack_294 = uStack_260;
  uStack_290 = uStack_25c;
  uStack_28c = puStack_258;
  uStack_29c = 0x10001b4c;
  cSpline::AddKey(*(cSpline **)(param_1 + 0xd88));
  uStack_29c = 0;
  uStack_2a0 = 0;
  uStack_2a4 = 0;
  uStack_2a8 = 0;
  uStack_2ac = 0;
  uStack_2bc = uStack_268;
  uStack_2b8 = uStack_264;
  uStack_2b4 = uStack_260;
  uStack_2b0 = uStack_25c;
  uStack_2d0 = 0x43fa0000;
  uStack_2cc = uStack_268;
  uStack_2c8 = uStack_264;
  uStack_2c4 = uStack_260;
  puStack_2c0 = (undefined1 *)uStack_25c;
  uStack_2d4 = 0x10001b9f;
  cSpline::AddKey(*(cSpline **)(param_1 + 0xd8c));
  puStack_2c0 = (undefined1 *)&uStack_2d4;
  cAxStr::cAxStr((cAxStr *)&uStack_2d4,s_Box07_1000d174);
  pcVar4 = cScene::Get3dObject(*(cScene **)(param_1 + 0xcb8));
  *(c3dObject **)(param_1 + 0xcbc) = pcVar4;
  *(uint *)(pcVar4 + 0xc0) = *(uint *)(pcVar4 + 0xc0) | 1;
  *(uint *)(*(int *)(param_1 + 0xcbc) + 0xc0) = *(uint *)(*(int *)(param_1 + 0xcbc) + 0xc0) | 2;
  puVar5 = (undefined4 *)
           cSpline::GetVector(*(cSpline **)(*(int *)(param_1 + 0xcbc) + 0xdc),(float)&uStack_2b4);
  uStack_2c4 = *puVar5;
  puStack_2c0 = (undefined1 *)puVar5[1];
  uStack_2bc = puVar5[2];
  uStack_2e4 = 0x10001c21;
  puVar5 = (undefined4 *)
           cSpline::GetQuat(*(cSpline **)(*(int *)(param_1 + 0xcbc) + 0xe0),(float)&uStack_298);
  uVar3 = *puVar5;
  uStack_2e4 = 0;
  uStack_2e8 = 0;
  uStack_2a8 = puVar5[1];
  pvStack_2ec = (void *)0x0;
  uStack_2f0 = 0;
  uStack_2a4 = puVar5[2];
  uStack_2a0 = puVar5[3];
  uStack_2fc = uStack_2c8;
  uStack_300 = 0x44160000;
  uStack_2f8 = uStack_2c4;
  uStack_2f4 = puStack_2c0;
  uStack_304 = 0x10001c6c;
  cSpline::AddKey(*(cSpline **)(param_1 + 0xd88));
  uStack_304 = 0;
  uStack_308 = 0;
  uStack_30c = 0;
  uStack_310 = 0;
  uStack_314 = 0;
  uStack_320 = uStack_2cc;
  uStack_31c = uStack_2c8;
  uStack_318 = uStack_2c4;
  uStack_338 = 0x44160000;
  uStack_330 = uStack_2cc;
  uStack_32c = uStack_2c8;
  puStack_328 = (undefined1 *)uStack_2c4;
  uStack_33c = 0x10001cb7;
  uStack_334 = uVar3;
  uStack_324 = uVar3;
  cSpline::AddKey(*(cSpline **)(param_1 + 0xd8c));
  uStack_33c = 0x10001cc3;
  cSpline::InitVector(*(cSpline **)(param_1 + 0xd88));
  uStack_33c = 0x10001ccf;
  cSpline::InitQuat(*(cSpline **)(param_1 + 0xd8c));
  puStack_328 = (undefined1 *)&uStack_33c;
  cAxStr::cAxStr((cAxStr *)&uStack_33c,s_Box01_1000d1a4);
  pcVar4 = cScene::Get3dObject(*(cScene **)(param_1 + 0xcb8));
  *(c3dObject **)(param_1 + 0xcbc) = pcVar4;
  iVar7 = param_1 + 0xcc0;
  iVar6 = 5;
  do {
    FUN_10002050(iVar7);
    iVar7 = iVar7 + 0x28;
    iVar6 = iVar6 + -1;
  } while (iVar6 != 0);
  ExceptionList = pvStack_2ec;
  return;
}


// ==== FUN_10001d20 @ 10001d20 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __thiscall FUN_10001d20(void *this,float param_1,uint param_2)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  int iVar5;
  int iVar6;
  undefined4 *puVar7;
  float *pfVar8;
  int iVar9;
  float *pfVar10;
  longlong lVar11;
  float unaff_retaddr;
  float fVar12;
  undefined1 local_54 [4];
  undefined1 local_50 [8];
  float local_48 [5];
  float local_34;
  float local_30;
  undefined4 local_2c;
  float local_28;
  float local_24;
  float local_20;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  float local_4;
  
  FUN_10002230(this,param_2,param_1 + *(float *)((int)this + 0x2c));
  lVar11 = __ftol();
  iVar5 = (int)lVar11;
  if (0xff < iVar5) {
    iVar5 = 0xff;
  }
  iVar9 = 0;
  if (0 < *(int *)(param_2 + 0x10)) {
    iVar6 = 0;
    do {
      iVar9 = iVar9 + 1;
      *(int *)(*(int *)(param_2 + 0x1c) + 0x18 + iVar6) = iVar5 * 0x1010101;
      iVar6 = iVar6 + 0x2c;
    } while (iVar9 < *(int *)(param_2 + 0x10));
  }
  fVar12 = param_1;
  puVar7 = (undefined4 *)cSpline::GetVector(*(cSpline **)((int)this + 0xd88),(float)local_50);
  iVar5 = *(int *)((int)this + 0xcbc);
  fVar1 = unaff_retaddr * _DAT_1000b194;
  *(undefined4 *)(iVar5 + 0xa4) = *puVar7;
  *(undefined4 *)(iVar5 + 0xa8) = puVar7[1];
  *(undefined4 *)(iVar5 + 0xac) = puVar7[2];
  *(float *)(*(int *)((int)this + 0xcbc) + 0xb0) = fVar1;
  *(float *)(*(int *)((int)this + 0xcbc) + 0xb4) = fVar1;
  *(undefined4 *)(*(int *)((int)this + 0xcbc) + 0xb8) = 0x3f800000;
  if (_DAT_1000b190 < *(float *)(*(int *)((int)this + 0xcbc) + 0xb0)) {
    *(undefined4 *)(*(int *)((int)this + 0xcbc) + 0xb0) = 0x3f800000;
  }
  if (_DAT_1000b190 < *(float *)(*(int *)((int)this + 0xcbc) + 0xb4)) {
    *(undefined4 *)(*(int *)((int)this + 0xcbc) + 0xb4) = 0x3f800000;
  }
  pfVar8 = (float *)cSpline::GetQuat(*(cSpline **)((int)this + 0xd8c),(float)local_54);
  fVar3 = pfVar8[1] + pfVar8[1];
  fVar1 = pfVar8[2] + pfVar8[2];
  local_10 = 0;
  local_14 = 0;
  fVar2 = pfVar8[3] + pfVar8[3];
  local_18 = 0;
  local_1c = 0;
  local_2c = 0;
  local_48[3] = 0.0;
  local_c = 0x3f800000;
  fVar4 = fVar3 * *pfVar8;
  fVar3 = fVar3 * pfVar8[1];
  local_4 = fVar2 * pfVar8[3];
  local_48[0] = (float)_DAT_1000b188 - (local_4 + fVar1 * pfVar8[2]);
  local_48[1] = fVar1 * pfVar8[1] + fVar2 * *pfVar8;
  local_48[2] = fVar2 * pfVar8[1] - fVar1 * *pfVar8;
  local_48[4] = fVar1 * pfVar8[1] - fVar2 * *pfVar8;
  local_34 = (float)_DAT_1000b188 - (local_4 + fVar3);
  local_30 = fVar2 * pfVar8[2] + fVar4;
  local_28 = fVar2 * pfVar8[1] + fVar1 * *pfVar8;
  local_24 = fVar2 * pfVar8[2] - fVar4;
  local_20 = (float)_DAT_1000b188 - (fVar1 * pfVar8[2] + fVar3);
  pfVar8 = local_48;
  pfVar10 = (float *)(*(int *)((int)this + 0xcbc) + 0x14);
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *pfVar10 = *pfVar8;
    pfVar8 = pfVar8 + 1;
    pfVar10 = pfVar10 + 1;
  }
  c3dObject::SetupMatrices(*(c3dObject **)((int)this + 0xcbc));
  (**(code **)(**(int **)d3ddev_exref + 0x2c))
            (*(int **)d3ddev_exref,1,*(int *)((int)this + 0xcbc) + 0x54,param_1,fVar12);
  FUN_100025e0(this,param_2);
  cAxMaterialManager::SetMaterial
            (*(cAxMaterialManager **)(*(int *)demo_exref + 0x10),
             *(int *)(*(int *)(*(int *)((int)this + 0xcbc) + 0xc4) + 0x18));
  (**(code **)(**(int **)d3ddev_exref + 0x68))
            (*(int **)d3ddev_exref,4,0x252,*(undefined4 *)(param_2 + 0x1c),
             *(undefined4 *)(param_2 + 0x10),*(undefined4 *)(param_2 + 0x20),
             *(int *)(param_2 + 0x14) * 3,0);
  return;
}


// ==== FUN_10001ff0 @ 10001ff0 ====

void __fastcall FUN_10001ff0(void *param_1)

{
  void *pvVar1;
  void *extraout_ECX;
  uint uVar2;
  int iVar3;
  float10 fVar4;
  uint uVar5;
  
  iVar3 = 0;
  uVar2 = (int)param_1 + 0xcc0;
  pvVar1 = param_1;
  do {
    uVar5 = uVar2;
    fVar4 = (float10)FUN_1000332a(pvVar1);
    FUN_10001d20(param_1,(float)fVar4,uVar5);
    iVar3 = iVar3 + 600;
    uVar2 = uVar2 + 0x28;
    pvVar1 = extraout_ECX;
  } while (iVar3 < 3000);
  return;
}


// ==== FUN_10002050 @ 10002050 ====

void FUN_10002050(int param_1)

{
  int iVar1;
  int iVar2;
  int iVar3;
  short sVar4;
  short sVar5;
  short sVar6;
  short sVar7;
  void *pvVar8;
  ushort *puVar9;
  int iVar10;
  int iVar11;
  int iVar12;
  undefined4 local_10;
  
  *(undefined4 *)(param_1 + 8) = 0x1e;
  *(undefined4 *)(param_1 + 0xc) = 0x14;
  *(undefined4 *)(param_1 + 0x10) = 600;
  *(undefined4 *)(param_1 + 0x14) = 0x4b0;
  pvVar8 = operator_new(0x6720);
  *(void **)(param_1 + 0x1c) = pvVar8;
  pvVar8 = operator_new(*(int *)(param_1 + 0x10) << 4);
  *(void **)(param_1 + 0x24) = pvVar8;
  pvVar8 = operator_new(*(int *)(param_1 + 0x14) * 6);
  iVar3 = *(int *)(param_1 + 0xc);
  *(void **)(param_1 + 0x20) = pvVar8;
  iVar11 = 0;
  *(undefined4 *)(param_1 + 0x18) = 1;
  local_10 = 0;
  if (0 < *(int *)(param_1 + 8)) {
    do {
      iVar12 = 0;
      if (0 < iVar3) {
        sVar4 = (short)local_10 * (short)iVar3;
        sVar6 = ((short)local_10 + 1) * (short)iVar3;
        iVar10 = iVar11 * 2 + 4;
        iVar11 = iVar11 + iVar3 * 6;
        do {
          sVar5 = (short)(iVar12 % iVar3);
          *(short *)(iVar10 + -4 + *(int *)(param_1 + 0x20)) = sVar4 + sVar5;
          iVar12 = iVar12 + 1;
          *(short *)(iVar10 + -4 + *(int *)(param_1 + 0x20)) =
               (short)((longlong)(ulonglong)*(ushort *)(iVar10 + -4 + *(int *)(param_1 + 0x20)) %
                      (longlong)*(int *)(param_1 + 0x10));
          sVar7 = (short)(iVar12 % iVar3);
          *(short *)(iVar10 + -2 + *(int *)(param_1 + 0x20)) = sVar4 + sVar7;
          *(short *)(iVar10 + -2 + *(int *)(param_1 + 0x20)) =
               (short)((longlong)(ulonglong)*(ushort *)(iVar10 + -2 + *(int *)(param_1 + 0x20)) %
                      (longlong)*(int *)(param_1 + 0x10));
          sVar7 = sVar7 + sVar6;
          *(short *)(iVar10 + *(int *)(param_1 + 0x20)) = sVar7;
          puVar9 = (ushort *)(*(int *)(param_1 + 0x20) + iVar10);
          *puVar9 = (ushort)((longlong)(ulonglong)*puVar9 % (longlong)*(int *)(param_1 + 0x10));
          *(short *)(iVar10 + 2 + *(int *)(param_1 + 0x20)) = sVar4 + sVar5;
          puVar9 = (ushort *)(iVar10 + 2 + *(int *)(param_1 + 0x20));
          *puVar9 = (ushort)((longlong)(ulonglong)*puVar9 % (longlong)*(int *)(param_1 + 0x10));
          *(short *)(iVar10 + 4 + *(int *)(param_1 + 0x20)) = sVar7;
          puVar9 = (ushort *)(iVar10 + 4 + *(int *)(param_1 + 0x20));
          *puVar9 = (ushort)((longlong)(ulonglong)*puVar9 % (longlong)*(int *)(param_1 + 0x10));
          *(short *)(iVar10 + 6 + *(int *)(param_1 + 0x20)) = sVar6 + sVar5;
          iVar1 = iVar10 + 6;
          iVar2 = iVar10 + 6;
          iVar10 = iVar10 + 0xc;
          *(short *)(iVar2 + *(int *)(param_1 + 0x20)) =
               (short)((longlong)(ulonglong)*(ushort *)(iVar1 + *(int *)(param_1 + 0x20)) %
                      (longlong)*(int *)(param_1 + 0x10));
        } while (iVar12 < iVar3);
      }
      local_10 = local_10 + 1;
    } while (local_10 < *(int *)(param_1 + 8));
  }
  return;
}


// ==== FUN_10002230 @ 10002230 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __thiscall FUN_10002230(void *this,uint param_1,float param_2)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float10 fVar4;
  uint uVar5;
  int iVar6;
  float10 fVar7;
  float10 fVar8;
  float10 fVar9;
  float10 fVar10;
  undefined4 local_14;
  
  uVar5 = param_1;
  fVar2 = *(float *)((int)this + 0xd94);
  fVar3 = *(float *)((int)this + 0xd90);
  local_14 = 0;
  param_1 = *(uint *)(param_1 + 8);
  if (0 < (int)param_1) {
    fVar4 = (float10)_DAT_1000b1d0;
    do {
      fVar7 = (float10)(int)param_1;
      param_1 = 0;
      fVar7 = ((float10)_DAT_1000b1c8 / fVar7) * (float10)local_14;
      fVar8 = (float10)fcos(fVar7);
      fVar9 = (float10)fsin(fVar7);
      fVar10 = (float10)fcos((float10)*(float *)((int)this + 0x2c) * (float10)_DAT_1000b1c0 +
                             (float10)param_2 * fVar4 + fVar7);
      *(float *)((int)this + 0xd94) =
           (float)((fVar10 * (float10)_DAT_1000b1b8 + (float10)_DAT_1000b188) * (float10)fVar2);
      fVar7 = (float10)fsin(fVar7 * (float10)*(float *)((int)this + 0xd98) +
                            ((float10)param_2 + (float10)*(float *)((int)this + 0x2c)) *
                            (float10)_DAT_1000b1b0);
      *(float *)((int)this + 0xd90) =
           (float)((fVar7 * (float10)_DAT_1000b1a8 + (float10)_DAT_1000b188) * (float10)fVar3);
      iVar6 = *(int *)(uVar5 + 0xc);
      if (0 < iVar6) {
        do {
          fVar7 = ((float10)_DAT_1000b1c8 / (float10)iVar6) * (float10)(int)param_1;
          fVar10 = (float10)fcos(fVar7);
          fVar1 = *(float *)((int)this + 0xd90);
          fVar7 = (float10)fsin(fVar7);
          fVar7 = fVar7 * (float10)*(float *)((int)this + 0xd90) +
                  (float10)*(float *)((int)this + 0xd94);
          *(float *)(*(int *)(uVar5 + 0x1c) + (iVar6 * local_14 + param_1) * 0x2c) =
               (float)(fVar7 * (float10)(float)fVar8);
          *(float *)(*(int *)(uVar5 + 0x1c) + 4 +
                    (*(int *)(uVar5 + 0xc) * local_14 + param_1) * 0x2c) =
               (float)(fVar7 * (float10)(float)fVar9);
          iVar6 = *(int *)(uVar5 + 0xc) * local_14 + param_1;
          param_1 = param_1 + 1;
          *(float *)(*(int *)(uVar5 + 0x1c) + 8 + iVar6 * 0x2c) = (float)(fVar10 * (float10)fVar1);
          iVar6 = *(int *)(uVar5 + 0xc);
        } while ((int)param_1 < iVar6);
      }
      param_1 = *(uint *)(uVar5 + 8);
      local_14 = local_14 + 1;
    } while (local_14 < (int)param_1);
  }
  FUN_100023c0(uVar5);
  *(float *)((int)this + 0xd90) = fVar3;
  *(float *)((int)this + 0xd94) = fVar2;
  return;
}


// ==== FUN_100023c0 @ 100023c0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_100023c0(uint param_1)

{
  int *piVar1;
  int iVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  float fVar6;
  float fVar7;
  float fVar8;
  float fVar9;
  uint uVar10;
  undefined4 *puVar11;
  float *pfVar12;
  float *pfVar13;
  int iVar14;
  ushort *puVar15;
  int iVar16;
  uint uVar17;
  
  uVar10 = param_1;
  iVar2 = *(int *)(param_1 + 0x1c);
  puVar11 = *(undefined4 **)(param_1 + 0x24);
  iVar14 = 0;
  if (0 < *(int *)(param_1 + 0x10)) {
    do {
      puVar11[3] = 0;
      puVar11[2] = 0;
      puVar11[1] = 0;
      *puVar11 = 0;
      puVar11 = puVar11 + 4;
      iVar14 = iVar14 + 1;
    } while (iVar14 < *(int *)(param_1 + 0x10));
  }
  piVar1 = (int *)(param_1 + 0x20);
  iVar14 = *(int *)(param_1 + 0x14) * 3;
  if (0 < iVar14) {
    param_1 = (iVar14 + 2U) / 3;
    puVar15 = (ushort *)(*piVar1 + 4);
    do {
      uVar17 = (uint)puVar15[-1];
      pfVar12 = (float *)(iVar2 + (uint)puVar15[-2] * 0x2c);
      fVar5 = *(float *)(iVar2 + uVar17 * 0x2c) - *pfVar12;
      fVar8 = *(float *)(iVar2 + 4 + uVar17 * 0x2c) - pfVar12[1];
      fVar6 = *(float *)(iVar2 + uVar17 * 0x2c + 8) - pfVar12[2];
      fVar3 = *(float *)(iVar2 + (uint)*puVar15 * 0x2c) - *pfVar12;
      iVar14 = iVar2 + (uint)*puVar15 * 0x2c;
      fVar4 = *(float *)(iVar14 + 4) - pfVar12[1];
      fVar9 = *(float *)(iVar14 + 8) - pfVar12[2];
      fVar7 = -(fVar9 * fVar8 - fVar4 * fVar6);
      fVar6 = -(fVar3 * fVar6 - fVar9 * fVar5);
      fVar3 = -(fVar4 * fVar5 - fVar3 * fVar8);
      fVar4 = (float)_DAT_1000b188 / SQRT(fVar7 * fVar7 + fVar6 * fVar6 + fVar3 * fVar3);
      fVar7 = fVar4 * fVar7;
      fVar6 = fVar4 * fVar6;
      pfVar12 = (float *)((uint)puVar15[-2] * 0x10 + *(int *)(uVar10 + 0x24));
      fVar4 = fVar4 * fVar3;
      *pfVar12 = fVar7 + *pfVar12;
      pfVar12[1] = fVar6 + pfVar12[1];
      pfVar12[2] = fVar4 + pfVar12[2];
      pfVar12[3] = pfVar12[3] + _DAT_1000b190;
      pfVar12 = (float *)((uint)puVar15[-1] * 0x10 + *(int *)(uVar10 + 0x24));
      *pfVar12 = fVar7 + *pfVar12;
      pfVar12[1] = fVar6 + pfVar12[1];
      pfVar12[2] = fVar4 + pfVar12[2];
      pfVar12[3] = pfVar12[3] + _DAT_1000b190;
      pfVar12 = (float *)((uint)*puVar15 * 0x10 + *(int *)(uVar10 + 0x24));
      *pfVar12 = fVar7 + *pfVar12;
      pfVar12[1] = fVar6 + pfVar12[1];
      pfVar12[2] = fVar4 + pfVar12[2];
      pfVar12[3] = pfVar12[3] + _DAT_1000b190;
      param_1 = param_1 - 1;
      puVar15 = puVar15 + 3;
    } while (param_1 != 0);
  }
  iVar14 = 0;
  iVar16 = 0;
  if (0 < *(int *)(uVar10 + 0x10)) {
    pfVar12 = (float *)(iVar2 + 0x10);
    do {
      pfVar13 = (float *)(iVar14 + *(int *)(uVar10 + 0x24));
      iVar16 = iVar16 + 1;
      iVar14 = iVar14 + 0x10;
      pfVar12[-1] = *pfVar13 / pfVar13[3];
      *pfVar12 = pfVar13[1] / pfVar13[3];
      pfVar12[1] = pfVar13[2] / pfVar13[3];
      pfVar12 = pfVar12 + 0xb;
    } while (iVar16 < *(int *)(uVar10 + 0x10));
  }
  return;
}


// ==== FUN_100025e0 @ 100025e0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __thiscall FUN_100025e0(void *this,int param_1)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float *pfVar4;
  float *pfVar5;
  int iVar6;
  float *pfVar7;
  float *pfVar8;
  int iVar9;
  int iVar10;
  float local_c0 [4];
  float local_b0;
  float local_ac;
  float local_a0;
  float local_9c;
  float local_80 [16];
  float local_40 [16];
  
  pfVar8 = (float *)(*(int *)(*(int *)((int)this + 0xcb8) + 4) + 0x14);
  pfVar5 = local_80;
  for (iVar6 = 0x10; iVar6 != 0; iVar6 = iVar6 + -1) {
    *pfVar5 = *pfVar8;
    pfVar8 = pfVar8 + 1;
    pfVar5 = pfVar5 + 1;
  }
  pfVar8 = (float *)(*(int *)((int)this + 0xcbc) + 0x14);
  pfVar5 = local_40;
  for (iVar6 = 0x10; iVar6 != 0; iVar6 = iVar6 + -1) {
    *pfVar5 = *pfVar8;
    pfVar8 = pfVar8 + 1;
    pfVar5 = pfVar5 + 1;
  }
  iVar6 = 0;
  do {
    pfVar5 = local_80;
    pfVar8 = (float *)((int)local_c0 + iVar6);
    iVar10 = 4;
    do {
      *pfVar8 = 0.0;
      pfVar7 = (float *)((int)local_40 + iVar6);
      fVar1 = *pfVar8;
      iVar9 = 4;
      pfVar4 = pfVar5;
      do {
        fVar2 = *pfVar7;
        fVar3 = *pfVar4;
        pfVar4 = pfVar4 + 4;
        pfVar7 = pfVar7 + 1;
        iVar9 = iVar9 + -1;
        fVar1 = fVar2 * fVar3 + fVar1;
      } while (iVar9 != 0);
      *pfVar8 = fVar1;
      pfVar8 = pfVar8 + 1;
      pfVar5 = pfVar5 + 1;
      iVar10 = iVar10 + -1;
    } while (iVar10 != 0);
    iVar6 = iVar6 + 0x10;
  } while (iVar6 < 0x40);
  iVar6 = 0;
  pfVar8 = *(float **)(param_1 + 0x24);
  if (0 < *(int *)(param_1 + 0x10)) {
    pfVar5 = (float *)(*(int *)(param_1 + 0x1c) + 0x20);
    do {
      fVar1 = (float)_DAT_1000b188 / pfVar8[3];
      fVar2 = local_c0[0] * fVar1 * *pfVar8 +
              local_b0 * fVar1 * pfVar8[1] + local_a0 * fVar1 * pfVar8[2];
      fVar1 = local_c0[1] * fVar1 * *pfVar8 +
              local_ac * fVar1 * pfVar8[1] + fVar1 * pfVar8[2] * local_9c;
      if (*(int *)(param_1 + 0x18) != 0) {
        pfVar5[-1] = fVar2 * (float)_DAT_1000b1a8 + (float)_DAT_1000b1a8;
        *pfVar5 = fVar1 * (float)_DAT_1000b1a8 + (float)_DAT_1000b1a8;
      }
      pfVar8 = pfVar8 + 4;
      iVar6 = iVar6 + 1;
      pfVar5[1] = fVar2 * (float)_DAT_1000b1a8 + (float)_DAT_1000b1a8;
      pfVar5[2] = fVar1 * (float)_DAT_1000b1a8 + (float)_DAT_1000b1a8;
      pfVar5 = pfVar5 + 0xb;
    } while (iVar6 < *(int *)(param_1 + 0x10));
  }
  *(undefined4 *)(param_1 + 0x18) = 0;
  return;
}


// ==== FUN_10002740 @ 10002740 ====

undefined4 * __fastcall FUN_10002740(undefined4 *param_1)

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
  pcStack_8 = FUN_1000a2ed;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 1));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 2));
  local_4._0_1_ = 1;
  cAxStr::cAxStr((cAxStr *)(param_1 + 3));
  local_4._0_1_ = 2;
  FUN_10003446(param_1 + 0xc,0x14,100,FUN_10002970);
  local_4 = CONCAT31(local_4._1_3_,3);
  FUN_10003446(param_1 + 0x200,0xc,100,FUN_10002a10);
  local_4 = 4;
  *param_1 = &PTR_FUN_1000b1d4;
  cAxStr::operator=((cAxStr *)(param_1 + 1),s_NONE_DEFINED_1000d2a4);
  cAxStr::operator=((cAxStr *)(param_1 + 2),s_NONE_DEFINED_1000d2a4);
  cAxStr::operator=((cAxStr *)(param_1 + 3),s_No_help_available_1000d290);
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
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Speed_of_the_effect__normal_spee_1000d23c);
  local_4._0_1_ = 5;
  uVar1 = extraout_ECX;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_SPEED_1000d234);
  local_4._0_1_ = 4;
  FUN_10002ab0(param_1,uVar1,uVar2,uVar3,puVar4);
  uVar3 = 3;
  uVar2 = extraout_ECX_00;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Show_the_effect_on_the_screen__t_1000d204);
  local_4._0_1_ = 6;
  uVar1 = extraout_ECX_01;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,&DAT_1000d200);
  local_4._0_1_ = 4;
  FUN_10002ab0(param_1,uVar1,uVar2,uVar3,puVar5);
  uVar3 = 1;
  uVar2 = extraout_ECX_02;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Which_layer_does_the_effect_run__1000d1b4);
  local_4._0_1_ = 7;
  uVar1 = extraout_ECX_03;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_LAYER_1000d1ac);
  local_4 = CONCAT31(local_4._1_3_,4);
  FUN_10002ab0(param_1,uVar1,uVar2,uVar3,puVar6);
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_100028c0 @ 100028c0 ====

undefined4 * __thiscall FUN_100028c0(void *this,byte param_1)

{
  FUN_10002d10(this);
  if ((param_1 & 1) != 0) {
    FUN_100032d6(this);
  }
  return this;
}


// ==== FUN_100028e0 @ 100028e0 ====

void __fastcall FUN_100028e0(int param_1)

{
  void *local_c;
  code *pcStack_8;
  int local_4;
  
  pcStack_8 = FUN_1000a33a;
  local_c = ExceptionList;
  local_4 = 3;
  ExceptionList = &local_c;
  FUN_10003352(param_1 + 0x800,0xc,100,FUN_10002a60);
  local_4._0_1_ = 2;
  FUN_10003352(param_1 + 0x30,0x14,100,FUN_100029c0);
  local_4._0_1_ = 1;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 0xc));
  local_4 = (uint)local_4._1_3_ << 8;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002970 @ 10002970 ====

int __fastcall FUN_10002970(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_1000a35c;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 4));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 8));
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_100029c0 @ 100029c0 ====

void __fastcall FUN_100029c0(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_1000a37c;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002a10 @ 10002a10 ====

int __fastcall FUN_10002a10(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_1000a39c;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 4));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 8));
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10002a60 @ 10002a60 ====

void __fastcall FUN_10002a60(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_1000a3bc;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002ab0 @ 10002ab0 ====

void __thiscall
FUN_10002ab0(void *this,undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4)

{
  void *local_c;
  code *pcStack_8;
  uint local_4;
  
  pcStack_8 = FUN_1000a3e2;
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


// ==== FUN_10002b60 @ 10002b60 ====

void __fastcall FUN_10002b60(int param_1)

{
  void *local_c;
  code *pcStack_8;
  uint local_4;
  
  pcStack_8 = FUN_1000a402;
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


// ==== FUN_10002c00 @ 10002c00 ====

void __thiscall FUN_10002c00(int *param_1,undefined4 param_2,undefined4 param_3)

{
  int iVar1;
  cAxStr *this;
  int iVar2;
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_1000a419;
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


// ==== FUN_10002c80 @ 10002c80 ====

void __thiscall FUN_10002c80(int param_1,int param_2,cAxStr *param_3)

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


// ==== FUN_10002d10 @ 10002d10 ====

void __fastcall FUN_10002d10(undefined4 *param_1)

{
  void *local_c;
  code *pcStack_8;
  int local_4;
  
  pcStack_8 = FUN_1000a46a;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *param_1 = &PTR_FUN_1000b1d4;
  local_4 = 3;
  FUN_10003352(param_1 + 0x200,0xc,100,FUN_10002a60);
  local_4._0_1_ = 2;
  FUN_10003352(param_1 + 0xc,0x14,100,FUN_100029c0);
  local_4._0_1_ = 1;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 3));
  local_4 = (uint)local_4._1_3_ << 8;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 2));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 1));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002da0 @ 10002da0 ====

undefined1 FUN_10002da0(void)

{
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  return 1;
}


// ==== FUN_10002db0 @ 10002db0 ====

undefined1 FUN_10002db0(void)

{
  return 1;
}


// ==== FUN_10002dc0 @ 10002dc0 ====

void FUN_10002dc0(void)

{
  return;
}


// ==== FUN_10002dd0 @ 10002dd0 ====

void FUN_10002dd0(void)

{
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_1000a489;
  pvStack_c = ExceptionList;
  uStack_4 = 0xffffffff;
  ExceptionList = &pvStack_c;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  ExceptionList = pvStack_c;
  return;
}


// ==== FUN_10002e10 @ 10002e10 ====

void FUN_10002e10(void)

{
  return;
}


// ==== GetEffectInterface @ 10002e20 ====

undefined4 __cdecl GetEffectInterface(int *param_1)

{
  uint in_EAX;
  undefined4 *puVar1;
  
                    /* 0x2e20  2  GetEffectInterface */
  if (*param_1 != 0) {
    return in_EAX & 0xffffff00;
  }
  puVar1 = operator_new(0xd9c);
  if (puVar1 != (undefined4 *)0x0) {
    puVar1 = FUN_10001000(puVar1);
    *param_1 = (int)puVar1;
    return CONCAT31((int3)((uint)puVar1 >> 8),1);
  }
  *param_1 = 0;
  return 1;
}


// ==== FreeEffectInterface @ 10002e60 ====

uint __cdecl FreeEffectInterface(int *param_1)

{
  uint in_EAX;
  undefined4 uVar1;
  
                    /* 0x2e60  1  FreeEffectInterface */
  if ((int *)*param_1 == (int *)0x0) {
    return in_EAX & 0xffffff00;
  }
  uVar1 = (**(code **)(*(int *)*param_1 + 0x30))(1);
  *param_1 = 0;
  return CONCAT31((int3)((uint)uVar1 >> 8),1);
}


// ==== GetName @ 10002e80 ====

void __cdecl GetName(undefined4 *param_1)

{
  char cVar1;
  uint uVar2;
  uint uVar3;
  undefined4 *puVar4;
  char *pcVar5;
  
                    /* 0x2e80  3  GetName */
  uVar2 = 0xffffffff;
  pcVar5 = (char *)&DAT_1000d130;
  do {
    if (uVar2 == 0) break;
    uVar2 = uVar2 - 1;
    cVar1 = *pcVar5;
    pcVar5 = pcVar5 + 1;
  } while (cVar1 != '\0');
  puVar4 = &DAT_1000d130;
  for (uVar3 = ~uVar2 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
    *param_1 = *puVar4;
    puVar4 = puVar4 + 1;
    param_1 = param_1 + 1;
  }
  for (uVar2 = ~uVar2 & 3; uVar2 != 0; uVar2 = uVar2 - 1) {
    *(undefined1 *)param_1 = *(undefined1 *)puVar4;
    puVar4 = (undefined4 *)((int)puVar4 + 1);
    param_1 = (undefined4 *)((int)param_1 + 1);
  }
  return;
}


// ==== FUN_10002eb0 @ 10002eb0 ====

void FUN_10002eb0(undefined *UNRECOVERED_JUMPTABLE)

{
  ExceptionList = *(void **)ExceptionList;
                    /* WARNING: Could not recover jumptable at 0x10002edb. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10002ee4 @ 10002ee4 ====

void FUN_10002ee4(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x10002ee9. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10002eeb @ 10002eeb ====

void FUN_10002eeb(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x10002ef0. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10002ef2 @ 10002ef2 ====

void FUN_10002ef2(PVOID param_1,PEXCEPTION_RECORD param_2)

{
  void *pvVar1;
  
  pvVar1 = ExceptionList;
  RtlUnwind(param_1,(PVOID)0x10002f1a,param_2,(PVOID)0x0);
  param_2->ExceptionFlags = param_2->ExceptionFlags & 0xfffffffd;
  *(void **)pvVar1 = ExceptionList;
  ExceptionList = pvVar1;
  return;
}


// ==== FUN_10002f41 @ 10002f41 ====

undefined4 __cdecl
FUN_10002f41(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  int *in_EAX;
  undefined4 uVar1;
  
  uVar1 = FUN_10003671(param_1,param_2,param_3,param_4,in_EAX,0,(PVOID)0x0,'\0');
  return uVar1;
}


// ==== FUN_10002f77 @ 10002f77 ====

undefined4 __cdecl
FUN_10002f77(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4,int param_5)

{
  undefined4 uVar1;
  void *local_18;
  code *local_14;
  undefined4 local_10;
  undefined4 local_c;
  int local_8;
  
  local_10 = param_2;
  local_14 = FUN_10002fcb;
  local_8 = param_4 + 1;
  local_c = param_1;
  local_18 = ExceptionList;
  ExceptionList = &local_18;
  uVar1 = __CallSettingFrame_12(param_3,param_1,param_5);
  ExceptionList = local_18;
  return uVar1;
}


// ==== FUN_10002fcb @ 10002fcb ====

void __cdecl FUN_10002fcb(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3)

{
  FUN_10003671(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),param_2,'\0');
  return;
}


// ==== FUN_10002ff0 @ 10002ff0 ====

undefined4 __cdecl
FUN_10002ff0(undefined4 *param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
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
  local_28 = FUN_100030a6;
  local_24 = param_5;
  local_20 = param_2;
  local_1c = param_6;
  local_18 = param_7;
  local_8 = 0;
  local_14 = 0x10003078;
  local_2c = ExceptionList;
  ExceptionList = &local_2c;
  local_34 = param_1;
  local_30 = param_3;
  ppuVar3 = &local_34;
  uVar2 = *param_1;
  pDVar1 = FUN_10003f51();
  (*(code *)pDVar1[0x1a])(uVar2,ppuVar3);
  if (local_8 != 0) {
    *local_2c = *(undefined4 *)ExceptionList;
  }
  ExceptionList = local_2c;
  return 0;
}


// ==== FUN_100030a6 @ 100030a6 ====

undefined4 __cdecl FUN_100030a6(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3)

{
  undefined4 uVar1;
  
  if ((param_1->ExceptionFlags & 0x66) != 0) {
    *(undefined4 *)((int)param_2 + 0x24) = 1;
    return 1;
  }
  FUN_10003671(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),*(PVOID *)((int)param_2 + 0x14),'\x01');
  if (*(int *)((int)param_2 + 0x24) == 0) {
    FUN_10002ef2(param_2,param_1);
  }
                    /* WARNING: Could not recover jumptable at 0x10003110. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  uVar1 = (**(code **)((int)param_2 + 0x18))();
  return uVar1;
}


// ==== FUN_1000311b @ 1000311b ====

int __cdecl FUN_1000311b(int param_1,int param_2,int param_3,uint *param_4,uint *param_5)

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
      FUN_100040b9();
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
    FUN_100040b9();
  }
  return iVar1 + uVar5 * 0x14;
}


// ==== FUN_10003196 @ 10003196 ====

void FUN_10003196(void)

{
  void *extraout_ECX;
  
  FUN_100031ae();
  DAT_1000e2b4 = FUN_1000415f();
  FUN_1000410f(extraout_ECX);
  return;
}


// ==== FUN_100031ad @ 100031ad ====

void FUN_100031ad(void)

{
  return;
}


// ==== FUN_100031ae @ 100031ae ====

void FUN_100031ae(void)

{
  PTR_FUN_1000d34c = FUN_100041e2;
  PTR_FUN_1000d348 = __cfltcvt;
  PTR_FUN_1000d350 = __fassign;
  PTR_FUN_1000d354 = FUN_10004188;
  PTR_FUN_1000d358 = FUN_10004230;
  PTR_FUN_1000d35c = __cfltcvt;
  return;
}


// ==== __global_unwind2 @ 100031e8 ====

/* Library Function - Single Match
    __global_unwind2
   
   Library: Visual Studio */

void __cdecl __global_unwind2(PVOID param_1)

{
  RtlUnwind(param_1,(PVOID)0x10003200,(PEXCEPTION_RECORD)0x0,(PVOID)0x0);
  return;
}


// ==== FUN_10003208 @ 10003208 ====

undefined4 FUN_10003208(int param_1,undefined4 param_2,undefined4 param_3,undefined4 *param_4)

{
  undefined4 uVar1;
  
  uVar1 = 1;
  if ((*(uint *)(param_1 + 4) & 6) != 0) {
    *param_4 = param_2;
    uVar1 = 3;
  }
  return uVar1;
}


// ==== __local_unwind2 @ 1000322a ====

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
  pcStack_18 = FUN_10003208;
  pvStack_1c = ExceptionList;
  ExceptionList = &pvStack_1c;
  while( true ) {
    iVar1 = *(int *)(param_1 + 8);
    iVar2 = *(int *)(param_1 + 0xc);
    if ((iVar2 == -1) || (iVar2 == param_2)) break;
    local_14 = *(undefined4 *)(iVar1 + iVar2 * 0xc);
    *(undefined4 *)(param_1 + 0xc) = local_14;
    if (*(int *)(iVar1 + 4 + iVar2 * 0xc) == 0) {
      FUN_100032be();
      (**(code **)(iVar1 + 8 + iVar2 * 0xc))();
    }
  }
  ExceptionList = pvStack_1c;
  return;
}


// ==== __abnormal_termination @ 10003292 ====

/* Library Function - Single Match
    __abnormal_termination
   
   Library: Visual Studio */

int __cdecl __abnormal_termination(void)

{
  int iVar1;
  
  iVar1 = 0;
  if ((*(code **)((int)ExceptionList + 4) == FUN_10003208) &&
     (*(int *)((int)ExceptionList + 8) == *(int *)(*(int *)((int)ExceptionList + 0xc) + 0xc))) {
    iVar1 = 1;
  }
  return iVar1;
}


// ==== __NLG_Notify1 @ 100032b5 ====

/* Library Function - Single Match
    __NLG_Notify1
   
   Libraries: Visual Studio 2017 Debug, Visual Studio 2017 Release, Visual Studio 2019 Debug, Visual
   Studio 2019 Release */

void __fastcall __NLG_Notify1(undefined4 param_1)

{
  undefined4 in_EAX;
  undefined4 unaff_EBP;
  
  DAT_1000d2d0 = param_1;
  DAT_1000d2cc = in_EAX;
  DAT_1000d2d4 = unaff_EBP;
  return;
}


// ==== FUN_100032be @ 100032be ====

void FUN_100032be(void)

{
  undefined4 in_EAX;
  int unaff_EBP;
  
  DAT_1000d2d0 = *(undefined4 *)(unaff_EBP + 8);
  DAT_1000d2cc = in_EAX;
  DAT_1000d2d4 = unaff_EBP;
  return;
}


// ==== FUN_100032d6 @ 100032d6 ====

void __cdecl FUN_100032d6(LPVOID param_1)

{
  FUN_100045ae(param_1);
  return;
}


// ==== operator_new @ 100032e1 ====

/* Library Function - Single Match
    void * __cdecl operator new(unsigned int)
   
   Library: Visual Studio 2003 Release */

void * __cdecl operator_new(uint param_1)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(param_1,1);
  return pvVar1;
}


// ==== __ftol @ 100032f0 ====

/* Library Function - Single Match
    __ftol
   
   Library: Visual Studio */

longlong __ftol(void)

{
  float10 in_ST0;
  
  return (longlong)ROUND(in_ST0);
}


// ==== FUN_1000332a @ 1000332a ====

void __fastcall FUN_1000332a(undefined4 param_1)

{
  __cintrindisp2(param_1,0x1000d2e0);
  return;
}


// ==== FUN_10003334 @ 10003334 ====

float10 FUN_10003334(void)

{
  ushort in_FPUStatusWord;
  float10 in_ST0;
  float10 in_ST1;
  float10 extraout_ST1;
  
  do {
    if (DAT_1000e2b4 == 1) {
      in_ST1 = FUN_100054dc();
      in_ST0 = extraout_ST1;
    }
    else {
      in_ST1 = in_ST1 - (float10)(unkint10)(in_ST1 / in_ST0) * in_ST0;
    }
  } while ((in_FPUStatusWord & 0x400) != 0);
  return in_ST1;
}


// ==== FUN_10003352 @ 10003352 ====

void FUN_10003352(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_1000b208;
  pcStack_10 = FUN_10005864;
  local_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &local_14;
  while( true ) {
    param_3 = param_3 + -1;
    if (param_3 < 0) break;
    (*(code *)param_4)();
  }
  local_8 = 0xffffffff;
  FUN_100033ba();
  ExceptionList = local_14;
  return;
}


// ==== FUN_100033ba @ 100033ba ====

void FUN_100033ba(void)

{
  int unaff_EBP;
  
  if (*(int *)(unaff_EBP + -0x1c) == 0) {
    FUN_100033d2(*(undefined4 *)(unaff_EBP + 8),*(undefined4 *)(unaff_EBP + 0xc),
                 *(int *)(unaff_EBP + 0x10),*(undefined **)(unaff_EBP + 0x14));
  }
  return;
}


// ==== FUN_100033d2 @ 100033d2 ====

void FUN_100033d2(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_1000b218;
  pcStack_10 = FUN_10005864;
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


// ==== FUN_1000340e @ 1000340e ====

void FUN_1000340e(void)

{
  int unaff_EBP;
  
  FUN_10003430(*(undefined4 **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_10003418 @ 10003418 ====

void FUN_10003418(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return;
}


// ==== FUN_10003430 @ 10003430 ====

undefined4 __cdecl FUN_10003430(undefined4 *param_1)

{
  undefined4 uVar1;
  
  if (*(int *)*param_1 != -0x1f928c9d) {
    return 0;
  }
  uVar1 = FUN_10004058();
  return uVar1;
}


// ==== FUN_10003446 @ 10003446 ====

void FUN_10003446(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  int local_20;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_1000b228;
  pcStack_10 = FUN_10005864;
  local_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &local_14;
  for (local_20 = 0; local_20 < param_3; local_20 = local_20 + 1) {
    (*(code *)param_4)();
  }
  local_8 = 0xffffffff;
  FUN_100034b0();
  ExceptionList = local_14;
  return;
}


// ==== FUN_100034b0 @ 100034b0 ====

void FUN_100034b0(void)

{
  int unaff_EBP;
  
  if (*(int *)(unaff_EBP + -0x20) == 0) {
    FUN_100033d2(*(undefined4 *)(unaff_EBP + 8),*(undefined4 *)(unaff_EBP + 0xc),
                 *(int *)(unaff_EBP + -0x1c),*(undefined **)(unaff_EBP + 0x18));
  }
  return;
}


// ==== FUN_100034c8 @ 100034c8 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_100034c8(undefined4 param_1,int param_2)

{
  int iVar1;
  undefined4 uVar2;
  
  if (param_2 == 1) {
    DAT_1000e2d0 = GetVersion();
    iVar1 = FUN_100060a2(1);
    if (iVar1 != 0) {
      _DAT_1000e2dc = DAT_1000e2d0 >> 8 & 0xff;
      _DAT_1000e2d8 = DAT_1000e2d0 & 0xff;
      DAT_1000e2d0 = DAT_1000e2d0 >> 0x10;
      _DAT_1000e2d4 = _DAT_1000e2d8 * 0x100 + _DAT_1000e2dc;
      iVar1 = FUN_10003ecc();
      if (iVar1 != 0) {
        DAT_1000e994 = GetCommandLineA();
        DAT_1000e2bc = FUN_10005f70();
        FUN_10005a5a();
        FUN_10005d23();
        FUN_10005c6a();
        FUN_1000593c();
        DAT_1000e2b8 = DAT_1000e2b8 + 1;
        goto LAB_1000359b;
      }
      FUN_100060de();
    }
LAB_10003528:
    uVar2 = 0;
  }
  else {
    if (param_2 == 0) {
      if (DAT_1000e2b8 < 1) goto LAB_10003528;
      DAT_1000e2b8 = DAT_1000e2b8 + -1;
      if (DAT_1000e308 == 0) {
        FUN_1000597a();
      }
      FUN_10005c16();
      FUN_10003f20();
      FUN_100060de();
    }
    else if (param_2 == 3) {
      FUN_10003fb8((LPVOID)0x0);
    }
LAB_1000359b:
    uVar2 = 1;
  }
  return uVar2;
}


// ==== entry @ 100035a1 ====

int entry(undefined4 param_1,int param_2,undefined4 param_3)

{
  int iVar1;
  int iVar2;
  int iVar3;
  
  iVar1 = param_2;
  iVar2 = DAT_1000e2b8;
  if (param_2 != 0) {
    if ((param_2 != 1) && (param_2 != 2)) goto LAB_100035e9;
    if ((DAT_1000e998 != (code *)0x0) &&
       (iVar2 = (*DAT_1000e998)(param_1,param_2,param_3), iVar2 == 0)) {
      return 0;
    }
    iVar2 = FUN_100034c8(param_1,param_2);
  }
  if (iVar2 == 0) {
    return 0;
  }
LAB_100035e9:
  iVar2 = FUN_10006153();
  if (param_2 == 1) {
    if (iVar2 != 0) {
      return iVar2;
    }
    FUN_100034c8(param_1,0);
  }
  if ((param_2 != 0) && (param_2 != 3)) {
    return iVar2;
  }
  iVar3 = FUN_100034c8(param_1,param_2);
  param_2 = iVar2;
  if (iVar3 == 0) {
    param_2 = 0;
  }
  if (param_2 != 0) {
    if (DAT_1000e998 != (code *)0x0) {
      iVar2 = (*DAT_1000e998)(param_1,iVar1,param_3);
      return iVar2;
    }
    return param_2;
  }
  return 0;
}


// ==== __amsg_exit @ 1000363e ====

/* Library Function - Single Match
    __amsg_exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __amsg_exit(int param_1)

{
  if ((DAT_1000e2c4 == 1) || ((DAT_1000e2c4 == 0 && (DAT_1000e2c8 == 1)))) {
    FUN_10006159();
  }
  FUN_10006192(param_1);
  (*(code *)PTR___exit_1000d330)(0xff);
  return;
}


// ==== FUN_10003671 @ 10003671 ====

undefined4 __cdecl
FUN_10003671(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int *param_5,
            int param_6,PVOID param_7,char param_8)

{
  code *pcVar1;
  undefined4 uVar2;
  
  if (*param_5 != 0x19930520) {
    FUN_100040b9();
  }
  if ((param_1->ExceptionFlags & 0x66) == 0) {
    if (param_5[3] != 0) {
      if (((param_1->ExceptionCode == 0xe06d7363) && (0x19930520 < param_1->ExceptionInformation[0])
          ) && (pcVar1 = *(code **)(param_1->ExceptionInformation[2] + 8), pcVar1 != (code *)0x0)) {
        uVar2 = (*pcVar1)(param_1,param_2,param_3,param_4,param_5,param_6,param_7,param_8);
        return uVar2;
      }
      FUN_1000370c(param_1,param_2,param_3,param_4,(int)param_5,param_8,param_6,param_7);
    }
  }
  else if ((param_5[1] != 0) && (param_6 == 0)) {
    FUN_100039c6((int)param_2,param_4,(int)param_5,-1);
  }
  return 1;
}


// ==== FUN_1000370c @ 1000370c ====

void __cdecl
FUN_1000370c(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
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
    FUN_100040b9();
  }
  if (param_1->ExceptionCode == 0xe06d7363) {
    if (((param_1->NumberParameters == 3) && (param_1->ExceptionInformation[0] == 0x19930520)) &&
       (param_1->ExceptionInformation[2] == 0)) {
      pDVar3 = FUN_10003f51();
      if (pDVar3[0x1b] == 0) {
        return;
      }
      pDVar3 = FUN_10003f51();
      param_1 = (PEXCEPTION_RECORD)pDVar3[0x1b];
      pDVar3 = FUN_10003f51();
      param_3 = pDVar3[0x1c];
      local_18 = CONCAT31(local_18._1_3_,1);
      bVar2 = FUN_10006349(param_1,1);
      if (CONCAT31(extraout_var,bVar2) == 0) {
        FUN_100040b9();
      }
      if (param_1->ExceptionCode != 0xe06d7363) goto LAB_10003894;
      if (((param_1->NumberParameters == 3) && (param_1->ExceptionInformation[0] == 0x19930520)) &&
         (param_1->ExceptionInformation[2] == 0)) {
        FUN_100040b9();
      }
    }
    iVar5 = local_14;
    if (((param_1->ExceptionCode == 0xe06d7363) && (param_1->NumberParameters == 3)) &&
       (param_1->ExceptionInformation[0] == 0x19930520)) {
      piVar4 = (int *)FUN_1000311b(param_5,param_7,local_14,&local_8,&local_1c);
      do {
        if (local_1c <= local_8) {
          if (param_6 == '\0') {
            return;
          }
          FUN_10003de8((int)param_1);
          return;
        }
        if ((*piVar4 <= iVar5) && (iVar5 <= piVar4[1])) {
          pbVar1 = (byte *)piVar4[4];
          for (local_10 = piVar4[3]; iVar5 = local_14, 0 < local_10; local_10 = local_10 + -1) {
            piVar6 = *(int **)(param_1->ExceptionInformation[2] + 0xc);
            for (local_c = *piVar6; 0 < local_c; local_c = local_c + -1) {
              piVar6 = piVar6 + 1;
              iVar5 = FUN_10003969(pbVar1,(byte *)*piVar6,(uint *)param_1->ExceptionInformation[2]);
              if (iVar5 != 0) {
                FUN_10003a64(param_1,param_2,param_3,param_4,param_5,pbVar1,(byte *)*piVar6,piVar4,
                             param_7,param_8);
                iVar5 = local_14;
                goto LAB_10003874;
              }
            }
            pbVar1 = pbVar1 + 0x10;
          }
        }
LAB_10003874:
        local_8 = local_8 + 1;
        piVar4 = piVar4 + 5;
      } while( true );
    }
  }
LAB_10003894:
  if (param_6 == '\0') {
    FUN_100038bf(param_1,param_2,param_3,param_4,param_5,local_14,param_7,param_8);
    return;
  }
  FUN_10004058();
  return;
}


// ==== FUN_100038bf @ 100038bf ====

void __cdecl
FUN_100038bf(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
            int param_6,int param_7,PVOID param_8)

{
  DWORD *pDVar1;
  int iVar2;
  int *piVar3;
  int iVar4;
  uint local_c;
  uint local_8;
  
  pDVar1 = FUN_10003f51();
  if ((pDVar1[0x1a] != 0) &&
     (iVar2 = FUN_10002ff0(&param_1->ExceptionCode,param_2,param_3,param_4,param_5,param_7,param_8),
     iVar2 != 0)) {
    return;
  }
  piVar3 = (int *)FUN_1000311b(param_5,param_7,param_6,&local_8,&local_c);
  for (; local_8 < local_c; local_8 = local_8 + 1) {
    if ((*piVar3 <= param_6) && (param_6 <= piVar3[1])) {
      iVar4 = piVar3[3] * 0x10 + piVar3[4];
      iVar2 = *(int *)(iVar4 + -0xc);
      if ((iVar2 == 0) || (*(char *)(iVar2 + 8) == '\0')) {
        FUN_10003a64(param_1,param_2,param_3,param_4,param_5,(byte *)(iVar4 + -0x10),(byte *)0x0,
                     piVar3,param_7,param_8);
      }
    }
    piVar3 = piVar3 + 5;
  }
  return;
}


// ==== FUN_10003969 @ 10003969 ====

undefined4 __cdecl FUN_10003969(byte *param_1,byte *param_2,uint *param_3)

{
  int iVar1;
  undefined4 uVar2;
  
  iVar1 = *(int *)(param_1 + 4);
  if ((iVar1 == 0) || (*(char *)(iVar1 + 8) == '\0')) {
LAB_100039c0:
    uVar2 = 1;
  }
  else {
    if (iVar1 == *(int *)(param_2 + 4)) {
LAB_1000399a:
      if (((((*param_2 & 2) == 0) || ((*param_1 & 8) != 0)) &&
          (((*param_3 & 1) == 0 || ((*param_1 & 1) != 0)))) &&
         (((*param_3 & 2) == 0 || ((*param_1 & 2) != 0)))) goto LAB_100039c0;
    }
    else {
      iVar1 = _strcmp((char *)(iVar1 + 8),(char *)(*(int *)(param_2 + 4) + 8));
      if (iVar1 == 0) goto LAB_1000399a;
    }
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_100039c6 @ 100039c6 ====

void __cdecl FUN_100039c6(int param_1,undefined4 param_2,int param_3,int param_4)

{
  int iVar1;
  int iVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_1000b238;
  pcStack_10 = FUN_10005864;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  for (iVar2 = *(int *)(param_1 + 8); local_8 = 0xffffffff, iVar2 != param_4;
      iVar2 = *(int *)(*(int *)(param_3 + 8) + iVar2 * 8)) {
    if ((iVar2 < 0) || (*(int *)(param_3 + 4) <= iVar2)) {
      FUN_100040b9();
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


// ==== FUN_10003a2d @ 10003a2d ====

void FUN_10003a2d(void)

{
  int unaff_EBP;
  
  FUN_10003430(*(undefined4 **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_10003a37 @ 10003a37 ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_10003a37(void)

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
      *(undefined4 *)(iVar2 + -4) = 0x10003a0c;
      FUN_100040b9();
    }
    *(undefined4 *)(unaff_EBP + -4) = 0;
    iVar1 = *(int *)(*(int *)(iVar3 + 8) + 4 + iVar5 * 8);
    if (iVar1 != 0) {
      *(undefined4 *)(iVar2 + -4) = 0x103;
      *(int *)(iVar2 + -8) = iVar4;
      *(int *)(iVar2 + -0xc) = iVar1;
      *(undefined4 *)(iVar2 + -0x10) = 0x10003a27;
      __CallSettingFrame_12
                (*(undefined4 *)(iVar2 + -0xc),*(undefined4 *)(iVar2 + -8),*(int *)(iVar2 + -4));
    }
    *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  }
  *(int *)(iVar4 + 8) = iVar5;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return;
}


// ==== FUN_10003a64 @ 10003a64 ====

void __cdecl
FUN_10003a64(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
            byte *param_6,byte *param_7,int *param_8,int param_9,PVOID param_10)

{
  undefined *UNRECOVERED_JUMPTABLE;
  
  if (param_7 != (byte *)0x0) {
    FUN_10003c24((int)param_1,(int)param_2,param_6,param_7);
  }
  if (param_10 == (PVOID)0x0) {
    param_10 = param_2;
  }
  FUN_10002ef2(param_10,param_1);
  FUN_100039c6((int)param_2,param_4,param_5,*param_8);
  *(int *)((int)param_2 + 8) = param_8[1] + 1;
  UNRECOVERED_JUMPTABLE =
       (undefined *)
       FUN_10003adf((DWORD)param_1,param_2,param_3,param_5,*(undefined4 *)(param_6 + 0xc),param_9,
                    0x100);
  if (UNRECOVERED_JUMPTABLE != (undefined *)0x0) {
    FUN_10002eb0(UNRECOVERED_JUMPTABLE);
  }
  return;
}


// ==== FUN_10003adf @ 10003adf ====

undefined4 __cdecl
FUN_10003adf(DWORD param_1,undefined4 param_2,DWORD param_3,undefined4 param_4,undefined4 param_5,
            int param_6,int param_7)

{
  DWORD *pDVar1;
  undefined4 uVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_1000b248;
  pcStack_10 = FUN_10005864;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  FUN_10003f51();
  FUN_10003f51();
  pDVar1 = FUN_10003f51();
  pDVar1[0x1b] = param_1;
  pDVar1 = FUN_10003f51();
  pDVar1[0x1c] = param_3;
  local_8 = 1;
  uVar2 = FUN_10002f77(param_2,param_4,param_5,param_6,param_7);
  local_8 = 0xffffffff;
  FUN_10003bac();
  ExceptionList = local_14;
  return uVar2;
}


// ==== FUN_10003b84 @ 10003b84 ====

void FUN_10003b84(void)

{
  int unaff_EBP;
  
  FUN_10003bfa(*(int **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_10003b8e @ 10003b8e ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

undefined4 FUN_10003b8e(void)

{
  int iVar1;
  int unaff_EBP;
  
  iVar1 = *(int *)(unaff_EBP + -0x18);
  *(undefined4 *)(unaff_EBP + -0x2c) = 0;
  *(undefined4 *)(iVar1 + -4) = 0xffffffff;
  *(int *)(iVar1 + -8) = unaff_EBP + -0x10;
  *(undefined4 *)(iVar1 + -0xc) = 0x10003ba0;
  __local_unwind2(*(int *)(iVar1 + -8),*(int *)(iVar1 + -4));
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_10003bac @ 10003bac ====

void FUN_10003bac(void)

{
  DWORD *pDVar1;
  int unaff_EBP;
  int unaff_ESI;
  int *unaff_EDI;
  
  *(undefined4 *)(unaff_ESI + -4) = *(undefined4 *)(unaff_EBP + -0x28);
  pDVar1 = FUN_10003f51();
  pDVar1[0x1b] = *(DWORD *)(unaff_EBP + -0x1c);
  pDVar1 = FUN_10003f51();
  pDVar1[0x1c] = *(DWORD *)(unaff_EBP + -0x20);
  if ((((*unaff_EDI == -0x1f928c9d) && (unaff_EDI[4] == 3)) && (unaff_EDI[5] == 0x19930520)) &&
     ((*(int *)(unaff_EBP + -0x24) == 0 && (*(int *)(unaff_EBP + -0x2c) != 0)))) {
    __abnormal_termination();
    FUN_10003de8((int)unaff_EDI);
  }
  return;
}


// ==== FUN_10003bfa @ 10003bfa ====

undefined4 __cdecl FUN_10003bfa(int *param_1)

{
  int *piVar1;
  
  piVar1 = (int *)*param_1;
  if ((((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) &&
     (piVar1[7] == 0)) {
    return 1;
  }
  return 0;
}


// ==== FUN_10003c24 @ 10003c24 ====

void __cdecl FUN_10003c24(int param_1,int param_2,byte *param_3,byte *param_4)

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
  
  puStack_c = &DAT_1000b260;
  pcStack_10 = FUN_10005864;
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
        bVar2 = FUN_10006349(*(void **)(param_1 + 0x18),1);
        if ((CONCAT31(extraout_var_03,bVar2) != 0) &&
           (bVar2 = FUN_10006365(piVar1,1), CONCAT31(extraout_var_04,bVar2) != 0)) {
          uVar5 = *(uint *)(param_4 + 0x14);
          puVar4 = (undefined4 *)FUN_10003e4f(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_10006430(piVar1,puVar4,uVar5);
          ExceptionList = local_14;
          return;
        }
      }
      else {
        ExceptionList = &local_14;
        bVar2 = FUN_10006349(*(void **)(param_1 + 0x18),1);
        if (((CONCAT31(extraout_var_05,bVar2) != 0) &&
            (bVar2 = FUN_10006365(piVar1,1), CONCAT31(extraout_var_06,bVar2) != 0)) &&
           (bVar2 = FUN_10006381(*(FARPROC *)(param_4 + 0x18)), CONCAT31(extraout_var_07,bVar2) != 0
           )) {
          if ((*param_4 & 4) != 0) {
            FUN_10003e4f(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
            FUN_10002eeb(piVar1,*(undefined **)(param_4 + 0x18));
            ExceptionList = local_14;
            return;
          }
          FUN_10003e4f(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_10002ee4(piVar1,*(undefined **)(param_4 + 0x18));
          ExceptionList = local_14;
          return;
        }
      }
    }
    else {
      ExceptionList = &local_14;
      bVar2 = FUN_10006349(*(void **)(param_1 + 0x18),1);
      if ((CONCAT31(extraout_var_01,bVar2) != 0) &&
         (bVar2 = FUN_10006365(piVar1,1), CONCAT31(extraout_var_02,bVar2) != 0)) {
        FUN_10006430(piVar1,*(undefined4 **)(param_1 + 0x18),*(uint *)(param_4 + 0x14));
        if (*(int *)(param_4 + 0x14) != 4) {
          ExceptionList = local_14;
          return;
        }
        iVar3 = *piVar1;
        if (iVar3 == 0) {
          ExceptionList = local_14;
          return;
        }
        goto LAB_10003cb2;
      }
    }
  }
  else {
    ExceptionList = &local_14;
    bVar2 = FUN_10006349(*(void **)(param_1 + 0x18),1);
    if ((CONCAT31(extraout_var,bVar2) != 0) &&
       (bVar2 = FUN_10006365(piVar1,1), CONCAT31(extraout_var_00,bVar2) != 0)) {
      iVar3 = *(int *)(param_1 + 0x18);
      *piVar1 = iVar3;
LAB_10003cb2:
      iVar3 = FUN_10003e4f(iVar3,(int *)(param_4 + 8));
      *piVar1 = iVar3;
      ExceptionList = local_14;
      return;
    }
  }
  FUN_100040b9();
  ExceptionList = local_14;
  return;
}


// ==== FUN_10003ddc @ 10003ddc ====

undefined4 FUN_10003ddc(void)

{
  return 1;
}


// ==== FUN_10003de0 @ 10003de0 ====

void FUN_10003de0(void)

{
  FUN_10004058();
  return;
}


// ==== FUN_10003de8 @ 10003de8 ====

void __cdecl FUN_10003de8(int param_1)

{
  undefined *UNRECOVERED_JUMPTABLE;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_1000b270;
  pcStack_10 = FUN_10005864;
  local_14 = ExceptionList;
  if ((param_1 != 0) &&
     (UNRECOVERED_JUMPTABLE = *(undefined **)(*(int *)(param_1 + 0x1c) + 4),
     UNRECOVERED_JUMPTABLE != (undefined *)0x0)) {
    local_8 = 0;
    ExceptionList = &local_14;
    FUN_10002ee4(*(undefined4 *)(param_1 + 0x18),UNRECOVERED_JUMPTABLE);
  }
  ExceptionList = local_14;
  return;
}


// ==== FUN_10003e3e @ 10003e3e ====

bool FUN_10003e3e(void)

{
  int unaff_EBP;
  
  return *(char *)(unaff_EBP + 0xc) != '\0';
}


// ==== FUN_10003e47 @ 10003e47 ====

void FUN_10003e47(void)

{
  FUN_10004058();
  return;
}


// ==== FUN_10003e4f @ 10003e4f ====

int __cdecl FUN_10003e4f(int param_1,int *param_2)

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


// ==== __CallSettingFrame@12 @ 10003e80 ====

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


// ==== FUN_10003ecc @ 10003ecc ====

undefined4 FUN_10003ecc(void)

{
  DWORD *lpTlsValue;
  BOOL BVar1;
  DWORD DVar2;
  
  FUN_100067f2();
  DAT_1000d340 = TlsAlloc();
  if (DAT_1000d340 != 0xffffffff) {
    lpTlsValue = (DWORD *)FUN_10006765(1,0x74);
    if (lpTlsValue != (DWORD *)0x0) {
      BVar1 = TlsSetValue(DAT_1000d340,lpTlsValue);
      if (BVar1 != 0) {
        FUN_10003f3e((int)lpTlsValue);
        DVar2 = GetCurrentThreadId();
        lpTlsValue[1] = 0xffffffff;
        *lpTlsValue = DVar2;
        return 1;
      }
    }
  }
  return 0;
}


// ==== FUN_10003f20 @ 10003f20 ====

void FUN_10003f20(void)

{
  FUN_1000681b();
  if (DAT_1000d340 != 0xffffffff) {
    TlsFree(DAT_1000d340);
    DAT_1000d340 = 0xffffffff;
  }
  return;
}


// ==== FUN_10003f3e @ 10003f3e ====

void __cdecl FUN_10003f3e(int param_1)

{
  *(undefined **)(param_1 + 0x50) = &DAT_1000d670;
  *(undefined4 *)(param_1 + 0x14) = 1;
  return;
}


// ==== FUN_10003f51 @ 10003f51 ====

DWORD * FUN_10003f51(void)

{
  DWORD dwErrCode;
  DWORD *lpTlsValue;
  BOOL BVar1;
  DWORD DVar2;
  
  dwErrCode = GetLastError();
  lpTlsValue = TlsGetValue(DAT_1000d340);
  if (lpTlsValue == (DWORD *)0x0) {
    lpTlsValue = (DWORD *)FUN_10006765(1,0x74);
    if (lpTlsValue != (DWORD *)0x0) {
      BVar1 = TlsSetValue(DAT_1000d340,lpTlsValue);
      if (BVar1 != 0) {
        FUN_10003f3e((int)lpTlsValue);
        DVar2 = GetCurrentThreadId();
        lpTlsValue[1] = 0xffffffff;
        *lpTlsValue = DVar2;
        goto LAB_10003fac;
      }
    }
    __amsg_exit(0x10);
  }
LAB_10003fac:
  SetLastError(dwErrCode);
  return lpTlsValue;
}


// ==== FUN_10003fb8 @ 10003fb8 ====

void __cdecl FUN_10003fb8(LPVOID param_1)

{
  if (DAT_1000d340 != 0xffffffff) {
    if ((param_1 != (LPVOID)0x0) || (param_1 = TlsGetValue(DAT_1000d340), param_1 != (LPVOID)0x0)) {
      if (*(LPVOID *)((int)param_1 + 0x24) != (LPVOID)0x0) {
        FUN_100045ae(*(LPVOID *)((int)param_1 + 0x24));
      }
      if (*(LPVOID *)((int)param_1 + 0x28) != (LPVOID)0x0) {
        FUN_100045ae(*(LPVOID *)((int)param_1 + 0x28));
      }
      if (*(LPVOID *)((int)param_1 + 0x30) != (LPVOID)0x0) {
        FUN_100045ae(*(LPVOID *)((int)param_1 + 0x30));
      }
      if (*(LPVOID *)((int)param_1 + 0x38) != (LPVOID)0x0) {
        FUN_100045ae(*(LPVOID *)((int)param_1 + 0x38));
      }
      if (*(LPVOID *)((int)param_1 + 0x40) != (LPVOID)0x0) {
        FUN_100045ae(*(LPVOID *)((int)param_1 + 0x40));
      }
      if (*(LPVOID *)((int)param_1 + 0x44) != (LPVOID)0x0) {
        FUN_100045ae(*(LPVOID *)((int)param_1 + 0x44));
      }
      if (*(undefined **)((int)param_1 + 0x50) != &DAT_1000d670) {
        FUN_100045ae(*(undefined **)((int)param_1 + 0x50));
      }
      FUN_100045ae(param_1);
    }
    TlsSetValue(DAT_1000d340,(LPVOID)0x0);
    return;
  }
  return;
}


// ==== FUN_10004058 @ 10004058 ====

void FUN_10004058(void)

{
  DWORD *pDVar1;
  void *pvStack_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_1000b280;
  pcStack_10 = FUN_10005864;
  pvStack_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &pvStack_14;
  pDVar1 = FUN_10003f51();
  if (pDVar1[0x18] != 0) {
    local_8 = 1;
    pDVar1 = FUN_10003f51();
    (*(code *)pDVar1[0x18])();
  }
  local_8 = 0xffffffff;
  FUN_100068fd();
  return;
}


// ==== FUN_100040a0 @ 100040a0 ====

undefined4 FUN_100040a0(void)

{
  return 1;
}


// ==== FUN_100040a4 @ 100040a4 ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_100040a4(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  *(undefined4 *)(*(int *)(unaff_EBP + -0x18) + -4) = 0x100040b4;
  FUN_100068fd();
  return;
}


// ==== FUN_100040b9 @ 100040b9 ====

void FUN_100040b9(void)

{
  void *pvStack_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_1000b298;
  pcStack_10 = FUN_10005864;
  pvStack_14 = ExceptionList;
  ExceptionList = &pvStack_14;
  if (PTR_FUN_1000d344 != (undefined *)0x0) {
    local_8 = 1;
    ExceptionList = &pvStack_14;
    (*(code *)PTR_FUN_1000d344)();
  }
  local_8 = 0xffffffff;
  FUN_10004058();
  return;
}


// ==== FUN_100040f6 @ 100040f6 ====

undefined4 FUN_100040f6(void)

{
  return 1;
}


// ==== FUN_100040fa @ 100040fa ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_100040fa(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  *(undefined4 *)(*(int *)(unaff_EBP + -0x18) + -4) = 0x1000410a;
  FUN_10004058();
  return;
}


// ==== FUN_1000410f @ 1000410f ====

void __fastcall FUN_1000410f(void *param_1)

{
  FUN_10006949(param_1,0x10000,0x30000);
  return;
}


// ==== FUN_10004121 @ 10004121 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_10004121(void)

{
  if (_DAT_1000b188 < _DAT_1000b2b0 - (_DAT_1000b2b0 / _DAT_1000b2b8) * _DAT_1000b2b8) {
    return 1;
  }
  return 0;
}


// ==== FUN_1000415f @ 1000415f ====

void FUN_1000415f(void)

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
  FUN_10004121();
  return;
}


// ==== FUN_10004188 @ 10004188 ====

void __cdecl FUN_10004188(char *param_1)

{
  char cVar1;
  char cVar2;
  undefined *this;
  uint uVar3;
  undefined *puVar4;
  
  this = (undefined *)(int)*param_1;
  uVar3 = FUN_10006aef((uint)this);
  if (uVar3 != 0x65) {
    do {
      param_1 = param_1 + 1;
      if (DAT_1000d6f8 < 2) {
        uVar3 = (byte)PTR_DAT_1000d704[*param_1 * 2] & 4;
        this = PTR_DAT_1000d704;
      }
      else {
        puVar4 = (undefined *)0x4;
        uVar3 = FUN_10006a7a(this,(int)*param_1,4);
        this = puVar4;
      }
    } while (uVar3 != 0);
  }
  cVar2 = *param_1;
  *param_1 = DAT_1000d6fc;
  do {
    param_1 = param_1 + 1;
    cVar1 = *param_1;
    *param_1 = cVar2;
    cVar2 = cVar1;
  } while (*param_1 != '\0');
  return;
}


// ==== FUN_100041e2 @ 100041e2 ====

void FUN_100041e2(char *param_1)

{
  char cVar1;
  char *pcVar2;
  char *pcVar3;
  
  cVar1 = *param_1;
  while ((cVar1 != '\0' && (cVar1 != DAT_1000d6fc))) {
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
    if (*pcVar2 == DAT_1000d6fc) {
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


// ==== FUN_10004230 @ 10004230 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_10004230(double *param_1)

{
  if (_DAT_1000b2e8 <= *param_1) {
    return 1;
  }
  return 0;
}


// ==== __fassign @ 10004248 ====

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
    FUN_10006fbb(in_ECX,(uint *)&local_c,(byte *)number);
    *(void **)argument = local_c;
    *(void **)(argument + 4) = local_8;
    return;
  }
  FUN_10006fe8(in_ECX,(uint *)&number,(byte *)number);
  *(char **)argument = number;
  return;
}


// ==== FUN_10004286 @ 10004286 ====

undefined1 * __cdecl FUN_10004286(undefined8 *param_1,undefined1 *param_2,int param_3,int param_4)

{
  uint local_2c [6];
  int local_14 [4];
  
  FUN_1000708c((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),local_14,local_2c);
  FUN_10007015(param_2 + (uint)(0 < param_3) + (uint)(local_14[0] == 0x2d),param_3 + 1,(int)local_14
              );
  FUN_100042e7(param_2,param_3,param_4,local_14,'\0');
  return param_2;
}


// ==== FUN_100042e7 @ 100042e7 ====

undefined1 * __cdecl
FUN_100042e7(undefined1 *param_1,int param_2,int param_3,int *param_4,char param_5)

{
  undefined1 *puVar1;
  undefined1 *puVar2;
  uint *puVar3;
  int iVar4;
  
  if (param_5 != '\0') {
    FUN_10004589(param_1 + (*param_4 == 0x2d),(uint)(0 < param_2));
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
    *puVar2 = DAT_1000d6fc;
  }
  puVar3 = FUN_100071a0((uint *)(puVar2 + param_2 + (uint)(param_5 == '\0')),(uint *)"e+000");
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


// ==== FUN_100043a9 @ 100043a9 ====

char * __cdecl FUN_100043a9(undefined8 *param_1,char *param_2,size_t param_3)

{
  uint local_2c [6];
  int local_14;
  int local_10;
  
  FUN_1000708c((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),&local_14,local_2c);
  FUN_10007015(param_2 + (local_14 == 0x2d),local_10 + param_3,(int)&local_14);
  FUN_100043fe(param_2,param_3,&local_14,'\0');
  return param_2;
}


// ==== FUN_100043fe @ 100043fe ====

char * __cdecl FUN_100043fe(char *param_1,size_t param_2,int *param_3,char param_4)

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
    FUN_10004589(pcVar3,1);
    *pcVar3 = '0';
    pcVar3 = pcVar3 + 1;
  }
  else {
    pcVar3 = pcVar3 + param_3[1];
  }
  if (0 < (int)param_2) {
    FUN_10004589(pcVar3,1);
    *pcVar3 = DAT_1000d6fc;
    iVar1 = param_3[1];
    if (iVar1 < 0) {
      if ((param_4 != '\0') || (-iVar1 <= (int)param_2)) {
        param_2 = -iVar1;
      }
      FUN_10004589(pcVar3 + 1,param_2);
      _memset(pcVar3 + 1,0x30,param_2);
    }
  }
  return param_1;
}


// ==== FUN_100044a5 @ 100044a5 ====

void __cdecl FUN_100044a5(undefined8 *param_1,char *param_2,size_t param_3,int param_4)

{
  int iVar1;
  char *pcVar2;
  char *pcVar3;
  uint local_2c [6];
  int local_14;
  int local_10;
  
  FUN_1000708c((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),&local_14,local_2c);
  iVar1 = local_10 + -1;
  FUN_10007015(param_2 + (local_14 == 0x2d),param_3,(int)&local_14);
  local_10 = local_10 + -1;
  if ((local_10 < -4) || ((int)param_3 <= local_10)) {
    FUN_100042e7(param_2,param_3,param_4,&local_14,'\x01');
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
    FUN_100043fe(param_2,param_3,&local_14,'\x01');
  }
  return;
}


// ==== __cfltcvt @ 10004538 ====

/* Library Function - Single Match
    __cfltcvt
   
   Library: Visual Studio 2003 Release */

errno_t __cdecl
__cfltcvt(double *arg,char *buffer,size_t sizeInBytes,int format,int precision,int caps)

{
  char *pcVar1;
  undefined1 *puVar2;
  
  if ((sizeInBytes == 0x65) || (sizeInBytes == 0x45)) {
    puVar2 = FUN_10004286(arg,buffer,format,precision);
  }
  else {
    if (sizeInBytes == 0x66) {
      pcVar1 = FUN_100043a9(arg,buffer,format);
      return (errno_t)pcVar1;
    }
    puVar2 = (undefined1 *)FUN_100044a5(arg,buffer,format,precision);
  }
  return (errno_t)puVar2;
}


// ==== FUN_10004589 @ 10004589 ====

void __cdecl FUN_10004589(char *param_1,int param_2)

{
  size_t sVar1;
  
  if (param_2 != 0) {
    sVar1 = _strlen(param_1);
    FUN_10006430((undefined4 *)(param_1 + param_2),(undefined4 *)param_1,sVar1 + 1);
  }
  return;
}


// ==== FUN_100045ae @ 100045ae ====

void __cdecl FUN_100045ae(LPVOID param_1)

{
  uint *puVar1;
  
  if (param_1 != (LPVOID)0x0) {
    FUN_10006887(9);
    puVar1 = (uint *)FUN_100073b2((int)param_1);
    if (puVar1 != (uint *)0x0) {
      FUN_100073dd(puVar1,(uint)param_1);
      FUN_100068e8(9);
      return;
    }
    FUN_100068e8(9);
    HeapFree(DAT_1000e860,0,param_1);
  }
  return;
}


// ==== _malloc @ 100045f6 ====

/* Library Function - Single Match
    _malloc
   
   Library: Visual Studio 2003 Release */

void * __cdecl _malloc(size_t _Size)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(_Size,DAT_1000e480);
  return pvVar1;
}


// ==== __nh_malloc @ 10004608 ====

/* Library Function - Single Match
    __nh_malloc
   
   Library: Visual Studio 2003 Release */

void * __cdecl __nh_malloc(size_t _Size,int _NhFlag)

{
  int *piVar1;
  int iVar2;
  
  if (_Size < 0xffffffe1) {
    do {
      piVar1 = FUN_10004634((uint *)_Size);
      if (piVar1 != (int *)0x0) {
        return piVar1;
      }
      if (_NhFlag == 0) {
        return (void *)0x0;
      }
      iVar2 = FUN_10007bbd(_Size);
    } while (iVar2 != 0);
  }
  return (void *)0x0;
}


// ==== FUN_10004634 @ 10004634 ====

int * __cdecl FUN_10004634(uint *param_1)

{
  int *piVar1;
  
  if (param_1 <= DAT_1000d940) {
    FUN_10006887(9);
    piVar1 = FUN_10007708(param_1);
    FUN_100068e8(9);
    if (piVar1 != (int *)0x0) {
      return piVar1;
    }
  }
  if (param_1 == (uint *)0x0) {
    param_1 = (uint *)0x1;
  }
  piVar1 = HeapAlloc(DAT_1000e860,0,(int)param_1 + 0xfU & 0xfffffff0);
  return piVar1;
}


// ==== __cintrindisp2 @ 10004690 ====

/* Library Function - Single Match
    __cintrindisp2
   
   Library: Visual Studio */

void __fastcall __cintrindisp2(undefined4 param_1,int param_2)

{
  __trandisp2(param_1,param_2);
  FUN_1000475a();
  return;
}


// ==== __cintrindisp1 @ 100046ce ====

/* Library Function - Single Match
    __cintrindisp1
   
   Library: Visual Studio */

void __fastcall __cintrindisp1(undefined4 param_1,int param_2)

{
  __trandisp1(param_1,param_2);
  FUN_1000475a();
  return;
}


// ==== __ctrandisp2 @ 1000470b ====

/* Library Function - Single Match
    __ctrandisp2
   
   Libraries: Visual Studio 1998, Visual Studio 2003, Visual Studio 2005, Visual Studio 2008 */

void __cdecl __ctrandisp2(uint param_1,int param_2,uint param_3,int param_4)

{
  undefined4 extraout_ECX;
  int extraout_EDX;
  
  __fload(param_1,param_2);
  __fload(param_3,param_4);
  __trandisp2(extraout_ECX,extraout_EDX);
  FUN_10004753();
  return;
}


// ==== FUN_10004753 @ 10004753 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10004753(void)

{
  char cVar1;
  ushort uVar2;
  int unaff_EBP;
  ushort in_FPUStatusWord;
  float10 in_ST0;
  
  *(byte *)(unaff_EBP + -0x2c8) = *(byte *)(unaff_EBP + -0x2c8) & 0xfe;
  if (DAT_1000e2b0 != 0) {
    return;
  }
  *(double *)(unaff_EBP + -0x2d0) = (double)in_ST0;
  cVar1 = *(char *)(unaff_EBP + -0x90);
  if (cVar1 != '\0') {
    if ((cVar1 != -1) && (cVar1 != -2)) {
      if (cVar1 == '\0') {
        return;
      }
      *(int *)(unaff_EBP + -0x8e) = (int)cVar1;
      goto LAB_10004829;
    }
    uVar2 = *(ushort *)(unaff_EBP + -0x2ca) & 0x7ff0;
    if (uVar2 == 0) {
      *(undefined4 *)(unaff_EBP + -0x8e) = 4;
      in_ST0 = (float10)fscale(in_ST0,(float10)_DAT_1000b318);
      if (ABS(in_ST0) < (float10)_DAT_1000b308) {
        in_ST0 = in_ST0 * (float10)_DAT_1000b328;
      }
      goto LAB_10004829;
    }
    if (uVar2 == 0x7ff0) {
      *(undefined4 *)(unaff_EBP + -0x8e) = 3;
      in_ST0 = (float10)fscale(in_ST0,(float10)_DAT_1000b310);
      if ((float10)_DAT_1000b300 < ABS(in_ST0)) {
        in_ST0 = in_ST0 * (float10)_DAT_1000b320;
      }
      goto LAB_10004829;
    }
  }
  if ((*(ushort *)(unaff_EBP + -0xa4) & 0x20) != 0) {
    return;
  }
  if ((in_FPUStatusWord & 0x20) == 0) {
    return;
  }
  *(undefined4 *)(unaff_EBP + -0x8e) = 8;
LAB_10004829:
  *(int *)(unaff_EBP + -0x8a) = *(int *)(unaff_EBP + -0x94) + 1;
  if ((*(byte *)(unaff_EBP + -0x2c8) & 1) == 0) {
    *(undefined4 *)(unaff_EBP + -0x86) = *(undefined4 *)(unaff_EBP + 8);
    *(undefined4 *)(unaff_EBP + -0x82) = *(undefined4 *)(unaff_EBP + 0xc);
    if (*(char *)(*(int *)(unaff_EBP + -0x94) + 0xd) != '\x01') {
      *(undefined4 *)(unaff_EBP + -0x7e) = *(undefined4 *)(unaff_EBP + 0x10);
      *(undefined4 *)(unaff_EBP + -0x7a) = *(undefined4 *)(unaff_EBP + 0x14);
    }
  }
  *(double *)(unaff_EBP + -0x76) = (double)in_ST0;
  FUN_10007bd8((int)*(char *)(*(int *)(unaff_EBP + -0x94) + 0xe),(int *)(unaff_EBP + -0x8e),
               (ushort *)(unaff_EBP + -0xa4));
  return;
}


// ==== FUN_1000475a @ 1000475a ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_1000475a(void)

{
  char cVar1;
  ushort uVar2;
  int unaff_EBP;
  ushort in_FPUStatusWord;
  float10 in_ST0;
  
  if (DAT_1000e2b0 != 0) {
    return;
  }
  *(double *)(unaff_EBP + -0x2d0) = (double)in_ST0;
  cVar1 = *(char *)(unaff_EBP + -0x90);
  if (cVar1 != '\0') {
    if ((cVar1 != -1) && (cVar1 != -2)) {
      if (cVar1 == '\0') {
        return;
      }
      *(int *)(unaff_EBP + -0x8e) = (int)cVar1;
      goto LAB_10004829;
    }
    uVar2 = *(ushort *)(unaff_EBP + -0x2ca) & 0x7ff0;
    if (uVar2 == 0) {
      *(undefined4 *)(unaff_EBP + -0x8e) = 4;
      in_ST0 = (float10)fscale(in_ST0,(float10)_DAT_1000b318);
      if (ABS(in_ST0) < (float10)_DAT_1000b308) {
        in_ST0 = in_ST0 * (float10)_DAT_1000b328;
      }
      goto LAB_10004829;
    }
    if (uVar2 == 0x7ff0) {
      *(undefined4 *)(unaff_EBP + -0x8e) = 3;
      in_ST0 = (float10)fscale(in_ST0,(float10)_DAT_1000b310);
      if ((float10)_DAT_1000b300 < ABS(in_ST0)) {
        in_ST0 = in_ST0 * (float10)_DAT_1000b320;
      }
      goto LAB_10004829;
    }
  }
  if ((*(ushort *)(unaff_EBP + -0xa4) & 0x20) != 0) {
    return;
  }
  if ((in_FPUStatusWord & 0x20) == 0) {
    return;
  }
  *(undefined4 *)(unaff_EBP + -0x8e) = 8;
LAB_10004829:
  *(int *)(unaff_EBP + -0x8a) = *(int *)(unaff_EBP + -0x94) + 1;
  if ((*(byte *)(unaff_EBP + -0x2c8) & 1) == 0) {
    *(undefined4 *)(unaff_EBP + -0x86) = *(undefined4 *)(unaff_EBP + 8);
    *(undefined4 *)(unaff_EBP + -0x82) = *(undefined4 *)(unaff_EBP + 0xc);
    if (*(char *)(*(int *)(unaff_EBP + -0x94) + 0xd) != '\x01') {
      *(undefined4 *)(unaff_EBP + -0x7e) = *(undefined4 *)(unaff_EBP + 0x10);
      *(undefined4 *)(unaff_EBP + -0x7a) = *(undefined4 *)(unaff_EBP + 0x14);
    }
  }
  *(double *)(unaff_EBP + -0x76) = (double)in_ST0;
  FUN_10007bd8((int)*(char *)(*(int *)(unaff_EBP + -0x94) + 0xe),(int *)(unaff_EBP + -0x8e),
               (ushort *)(unaff_EBP + -0xa4));
  return;
}


// ==== __ctrandisp1 @ 1000488b ====

/* Library Function - Single Match
    __ctrandisp1
   
   Library: Visual Studio */

void __cdecl __ctrandisp1(uint param_1,int param_2)

{
  undefined4 extraout_ECX;
  int extraout_EDX;
  
  __fload(param_1,param_2);
  __trandisp1(extraout_ECX,extraout_EDX);
  FUN_10004753();
  return;
}


// ==== __fload @ 100048be ====

/* Library Function - Single Match
    __fload
   
   Libraries: Visual Studio 1998, Visual Studio 2003, Visual Studio 2005, Visual Studio 2008 */

float10 __cdecl __fload(uint param_1,int param_2)

{
  float10 fVar1;
  
  if ((param_2._2_2_ & 0x7ff0) == 0x7ff0) {
    fVar1 = (float10)CONCAT28(param_2._2_2_ | 0x7fff,
                              CONCAT44(param_2 << 0xb | param_1 >> 0x15,param_1));
  }
  else {
    fVar1 = (float10)(double)CONCAT26(param_2._2_2_,CONCAT24((undefined2)param_2,param_1));
  }
  return fVar1;
}


// ==== __trandisp1 @ 10004900 ====

/* Library Function - Single Match
    __trandisp1
   
   Library: Visual Studio */

void __fastcall __trandisp1(undefined4 param_1,int param_2)

{
  float10 fVar1;
  byte bVar2;
  undefined2 uVar3;
  int unaff_EBP;
  float10 in_ST0;
  
  if (*(char *)(param_2 + 0xe) == '\x05') {
    uVar3 = (undefined2)
            CONCAT31((uint3)((byte)((ushort)*(undefined2 *)(unaff_EBP + -0xa4) >> 8) & 0xfe | 2),
                     0x3f);
  }
  else {
    uVar3 = 0x133f;
  }
  *(undefined2 *)(unaff_EBP + -0xa2) = uVar3;
  fVar1 = (float10)0;
  *(int *)(unaff_EBP + -0x94) = param_2;
  *(ushort *)(unaff_EBP + -0xa0) =
       (ushort)NAN(in_ST0) << 8 | (ushort)(in_ST0 < fVar1) << 9 | (ushort)(in_ST0 != fVar1) << 10 |
       (ushort)(in_ST0 == fVar1) << 0xe;
  *(undefined1 *)(unaff_EBP + -0x90) = 0;
  bVar2 = (char)(*(char *)(unaff_EBP + -0x9f) << 1) >> 1;
                    /* WARNING: Could not recover jumptable at 0x10004965. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (**(code **)(param_2 + (char)(&DAT_1000d37c)[(byte)((bVar2 & 7) << 1 | (char)bVar2 < '\0')] + 0x10
              ))();
  return;
}


// ==== __trandisp2 @ 10004967 ====

/* Library Function - Single Match
    __trandisp2
   
   Libraries: Visual Studio 1998, Visual Studio 2003, Visual Studio 2005, Visual Studio 2008 */

void __fastcall __trandisp2(undefined4 param_1,int param_2)

{
  float10 fVar1;
  char cVar2;
  byte bVar3;
  undefined2 uVar4;
  int unaff_EBP;
  float10 in_ST0;
  float10 in_ST1;
  
  if (*(char *)(param_2 + 0xe) == '\x05') {
    uVar4 = (undefined2)
            CONCAT31((uint3)((byte)((ushort)*(undefined2 *)(unaff_EBP + -0xa4) >> 8) & 0xfe | 2),
                     0x3f);
  }
  else {
    uVar4 = 0x133f;
  }
  *(undefined2 *)(unaff_EBP + -0xa2) = uVar4;
  fVar1 = (float10)0;
  *(int *)(unaff_EBP + -0x94) = param_2;
  *(ushort *)(unaff_EBP + -0xa0) =
       (ushort)NAN(in_ST0) << 8 | (ushort)(in_ST0 < fVar1) << 9 | (ushort)(in_ST0 != fVar1) << 10 |
       (ushort)(in_ST0 == fVar1) << 0xe;
  *(undefined1 *)(unaff_EBP + -0x90) = 0;
  fVar1 = (float10)0;
  *(ushort *)(unaff_EBP + -0xa0) =
       (ushort)NAN(in_ST1) << 8 | (ushort)(in_ST1 < fVar1) << 9 | (ushort)(in_ST1 != fVar1) << 10 |
       (ushort)(in_ST1 == fVar1) << 0xe;
  bVar3 = (char)(*(char *)(unaff_EBP + -0x9f) << 1) >> 1;
  cVar2 = (char)(*(char *)(unaff_EBP + -0x9f) << 1) >> 1;
                    /* WARNING: Could not recover jumptable at 0x100049f1. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (**(code **)(param_2 + (char)((&DAT_1000d37c)[(byte)(cVar2 << 1 | cVar2 < '\0') & 0xf] |
                               (&DAT_1000d37c)[(byte)((bVar3 & 7) << 1 | (char)bVar3 < '\0')] << 2)
              + 0x10))();
  return;
}


// ==== FUN_100049fa @ 100049fa ====

void FUN_100049fa(void)

{
  return;
}


// ==== FUN_10004a04 @ 10004a04 ====

float10 FUN_10004a04(void)

{
  return (float10)0;
}


// ==== FUN_10004a2f @ 10004a2f ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 FUN_10004a2f(void)

{
  int unaff_EBP;
  float10 in_ST0;
  
  *(undefined1 *)(unaff_EBP + -0x90) = 1;
  return in_ST0 + (float10)_DAT_1000d374;
}


// ==== FUN_10004a3d @ 10004a3d ====

float10 FUN_10004a3d(void)

{
  int unaff_EBP;
  float10 in_ST0;
  unkbyte10 in_ST1;
  
  *(unkbyte10 *)(unaff_EBP + -0x9e) = in_ST1;
  if ((*(byte *)(unaff_EBP + -0x97) & 0x40) == 0) {
    *(undefined1 *)(unaff_EBP + -0x90) = 1;
  }
  else {
    *(undefined1 *)(unaff_EBP + -0x90) = 7;
  }
  return *(float10 *)(unaff_EBP + -0x9e) + in_ST0;
}


// ==== FUN_10004a67 @ 10004a67 ====

float10 FUN_10004a67(void)

{
  float10 fVar1;
  int unaff_EBP;
  unkbyte10 in_ST0;
  float10 fVar2;
  float10 in_ST1;
  
  *(unkbyte10 *)(unaff_EBP + -0x9e) = in_ST0;
  fVar1 = *(float10 *)(unaff_EBP + -0x9e);
  fVar2 = fVar1;
  if ((*(byte *)(unaff_EBP + -0x97) & 0x40) != 0) {
    *(float10 *)(unaff_EBP + -0x9e) = in_ST1;
    fVar2 = *(float10 *)(unaff_EBP + -0x9e);
    in_ST1 = fVar1;
    if ((*(byte *)(unaff_EBP + -0x97) & 0x40) != 0) {
      *(undefined1 *)(unaff_EBP + -0x90) = 7;
      goto LAB_10004aa3;
    }
  }
  *(undefined1 *)(unaff_EBP + -0x90) = 1;
LAB_10004aa3:
  return fVar2 + in_ST1;
}


// ==== FUN_10004aa6 @ 10004aa6 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

unkbyte10 FUN_10004aa6(void)

{
  int unaff_EBP;
  unkbyte10 Var1;
  
  Var1 = _DAT_1000d360;
  if (*(char *)(unaff_EBP + -0x90) < '\x01') {
    *(undefined1 *)(unaff_EBP + -0x90) = 1;
  }
  return Var1;
}


// ==== FUN_10004ac9 @ 10004ac9 ====

void FUN_10004ac9(void)

{
  return;
}


// ==== FUN_10004ad0 @ 10004ad0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

uint FUN_10004ad0(int param_1,uint param_2,ushort param_3,undefined4 param_4,uint param_5,
                 uint param_6)

{
  float10 fVar1;
  uint uVar2;
  float10 fVar3;
  
  fVar1 = (float10)CONCAT28(param_3,CONCAT44(param_2,param_1));
  while (!CARRY4(param_2,param_2)) {
    if (param_1 == 0 && param_2 == 0) {
      return 0;
    }
    if ((param_3 & 0x7fff) != 0) {
      return param_3 & 0x7fff;
    }
    uVar2 = param_6 & 0x7fff;
    if (uVar2 == 0) {
      if (CARRY4(param_5,param_5)) {
        return param_5 * 2;
      }
    }
    else if ((uVar2 == 0x7fff) || (uVar2 = param_5 * 2, !CARRY4(param_5,param_5))) {
      return uVar2;
    }
    fVar3 = fVar1 * (float10)_DAT_1000d3a8;
    param_1 = SUB104(fVar3,0);
    param_3 = (ushort)((unkuint10)fVar3 >> 0x40);
    param_2 = (uint)((unkuint10)fVar3 >> 0x20);
  }
  uVar2 = param_2 * 2 ^ 0xe000000;
  if ((uVar2 & 0xe000000) != 0) {
    return uVar2;
  }
  uVar2 = (param_2 & 0x7fffffff) >> 0x1b;
  if (*(char *)(uVar2 + 0x1000d390) != '\0') {
    if (((param_3 & 0x7fff) != 0) && ((param_3 & 0x7fff) != 0x7fff)) {
      if ((param_6 & 0x7fff) != 1) {
        return param_6 & 0x7fff;
      }
      return 1;
    }
    return param_3 & 0x7fff;
  }
  return uVar2;
}


// ==== FUN_10005086 @ 10005086 ====

void FUN_10005086(void)

{
  FUN_10004ad0();
  return;
}


// ==== FUN_10005099 @ 10005099 ====

void FUN_10005099(void)

{
  FUN_10004ad0();
  return;
}


// ==== FUN_100050d3 @ 100050d3 ====

undefined4 FUN_100050d3(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10005086();
  return unaff_retaddr;
}


// ==== FUN_100050f0 @ 100050f0 ====

undefined4 FUN_100050f0(void)

{
  undefined4 unaff_retaddr;
  
  return unaff_retaddr;
}


// ==== FUN_1000511f @ 1000511f ====

undefined4 FUN_1000511f(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10005086();
  return unaff_retaddr;
}


// ==== FUN_1000513c @ 1000513c ====

undefined4 FUN_1000513c(void)

{
  undefined4 unaff_retaddr;
  
  return unaff_retaddr;
}


// ==== FUN_1000515b @ 1000515b ====

undefined4 FUN_1000515b(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10005086();
  return unaff_retaddr;
}


// ==== FUN_1000518f @ 1000518f ====

undefined4 FUN_1000518f(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10005086();
  return unaff_retaddr;
}


// ==== FUN_100051d3 @ 100051d3 ====

undefined4 FUN_100051d3(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10005099();
  return unaff_retaddr;
}


// ==== FUN_100051f0 @ 100051f0 ====

undefined4 FUN_100051f0(void)

{
  undefined4 unaff_retaddr;
  
  return unaff_retaddr;
}


// ==== FUN_1000521f @ 1000521f ====

undefined4 FUN_1000521f(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10005099();
  return unaff_retaddr;
}


// ==== FUN_1000523c @ 1000523c ====

undefined4 FUN_1000523c(void)

{
  undefined4 unaff_retaddr;
  
  return unaff_retaddr;
}


// ==== FUN_1000525b @ 1000525b ====

undefined4 FUN_1000525b(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10005099();
  return unaff_retaddr;
}


// ==== FUN_1000528f @ 1000528f ====

undefined4 FUN_1000528f(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10005099();
  return unaff_retaddr;
}


// ==== FUN_100052d6 @ 100052d6 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_100052d6(undefined4 param_1,uint param_2,ushort param_3)

{
  undefined4 in_EAX;
  int iVar1;
  float10 fVar2;
  float10 fVar3;
  undefined4 in_stack_0000001c;
  undefined2 in_stack_00000020;
  undefined2 in_stack_00000022;
  ushort in_stack_00000024;
  
  if ((((((CONCAT22(param_3,param_2._2_2_) ^ 0x700) & 0x700) == 0) &&
       ((&DAT_1000d3ac)[(param_2._2_2_ & 0x7800) >> 0xb] != '\0')) && ((param_3 & 0x7fff) != 0x7fff)
      ) && ((((in_stack_00000024 & 0x7fff) != 0 && ((in_stack_00000024 & 0x7fff) != 0x7fff)) &&
            (((CONCAT22(in_stack_00000022,in_stack_00000020) & 0x7fffffff) == 0 &&
             ((param_2 & 0x7fffffff) == 0)))))) {
    if ((ushort)((param_3 & 0x7fff) + 0x3f) < (in_stack_00000024 & 0x7fff)) {
      iVar1 = ((in_stack_00000024 & 0x7fff) - (param_3 & 0x7fff) & 0x3f | 0x20) + 1;
      fVar3 = ABS((float10)CONCAT28(in_stack_00000024 & 0x7fff | param_3 & 0x8000,
                                    CONCAT26(param_2._2_2_,CONCAT24((undefined2)param_2,param_1))));
      fVar2 = ABS((float10)CONCAT28(in_stack_00000024,
                                    CONCAT26(in_stack_00000022,
                                             CONCAT24(in_stack_00000020,in_stack_0000001c))));
      do {
        if (fVar3 <= fVar2) {
          fVar2 = fVar2 - fVar3;
        }
        fVar3 = fVar3 * (float10)_DAT_1000d3dc;
        iVar1 = iVar1 + -1;
      } while (iVar1 != 0);
    }
    else {
      while (-1 < (int)((in_stack_00000024 & 0x7fff) - ((param_3 & 0x7fff) + 10))) {
        fVar2 = (float10)CONCAT28(in_stack_00000024,
                                  CONCAT26(in_stack_00000022,
                                           CONCAT24(in_stack_00000020,in_stack_0000001c)));
        fVar3 = (float10)CONCAT28((in_stack_00000024 & 0x7fff) -
                                  ((in_stack_00000024 & 0x7fff) - param_3 & 7 | 4) |
                                  param_3 & 0x8000,
                                  CONCAT26(param_2._2_2_,CONCAT24((undefined2)param_2,param_1)));
        fVar2 = fVar2 - (float10)(unkint10)(fVar2 / fVar3) * fVar3;
        in_stack_0000001c = SUB104(fVar2,0);
        in_stack_00000020 = (undefined2)((unkuint10)fVar2 >> 0x20);
        in_stack_00000022 = (undefined2)((unkuint10)fVar2 >> 0x30);
        in_stack_00000024 = (ushort)((unkuint10)fVar2 >> 0x40);
      }
    }
  }
  return in_EAX;
}


// ==== FUN_100054dc @ 100054dc ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 FUN_100054dc(void)

{
  float10 in_ST0;
  float10 extraout_ST0;
  float10 extraout_ST0_00;
  float10 in_ST1;
  uint uVar2;
  float10 fVar1;
  
  uVar2 = (uint)((unkuint10)in_ST1 >> 0x20);
  if (((uint)((unkuint10)in_ST1 >> 0x30) & 0x7fff0000) != 0) {
    FUN_100052d6(SUB104(in_ST1,0),uVar2,(ushort)((unkuint10)in_ST1 >> 0x40));
    return extraout_ST0;
  }
  if (SUB104(in_ST1,0) != 0 || uVar2 != 0) {
    fVar1 = in_ST1 * (float10)_DAT_1000d3c4;
    FUN_100052d6(SUB104(fVar1,0),(uint)((unkuint10)fVar1 >> 0x20),(ushort)((unkuint10)fVar1 >> 0x40)
                );
    return extraout_ST0_00;
  }
  return in_ST0 - (float10)(unkint10)(in_ST0 / in_ST1) * in_ST1;
}


// ==== FUN_1000558e @ 1000558e ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_1000558e(undefined4 param_1,uint param_2,ushort param_3)

{
  undefined4 in_EAX;
  int iVar1;
  float10 fVar2;
  float10 fVar3;
  undefined4 in_stack_0000001c;
  undefined2 uStack00000020;
  undefined2 uStack00000022;
  ushort in_stack_00000024;
  
  if ((((((CONCAT22(param_3,param_2._2_2_) ^ 0x700) & 0x700) == 0) &&
       ((&DAT_1000d3ac)[(param_2._2_2_ & 0x7800) >> 0xb] != '\0')) && ((param_3 & 0x7fff) != 0x7fff)
      ) && ((((in_stack_00000024 & 0x7fff) != 0 && ((in_stack_00000024 & 0x7fff) != 0x7fff)) &&
            (((_uStack00000020 & 0x7fffffff) == 0 && ((param_2 & 0x7fffffff) == 0)))))) {
    if ((ushort)((param_3 & 0x7fff) + 0x3f) < (in_stack_00000024 & 0x7fff)) {
      iVar1 = ((in_stack_00000024 & 0x7fff) - (param_3 & 0x7fff) & 0x3f | 0x20) + 1;
      fVar3 = ABS((float10)CONCAT28(in_stack_00000024 & 0x7fff | param_3 & 0x8000,
                                    CONCAT26(param_2._2_2_,CONCAT24((undefined2)param_2,param_1))));
      fVar2 = ABS((float10)CONCAT28(in_stack_00000024,
                                    CONCAT26(uStack00000022,
                                             CONCAT24(uStack00000020,in_stack_0000001c))));
      do {
        if (fVar3 <= fVar2) {
          fVar2 = fVar2 - fVar3;
        }
        fVar3 = fVar3 * (float10)_DAT_1000d3dc;
        iVar1 = iVar1 + -1;
      } while (iVar1 != 0);
    }
    else {
      while (-1 < (int)((in_stack_00000024 & 0x7fff) - ((param_3 & 0x7fff) + 10))) {
        fVar2 = (float10)CONCAT28(in_stack_00000024,
                                  CONCAT26(uStack00000022,CONCAT24(uStack00000020,in_stack_0000001c)
                                          ));
        fVar3 = (float10)CONCAT28((in_stack_00000024 & 0x7fff) -
                                  ((in_stack_00000024 & 0x7fff) - param_3 & 7 | 4) |
                                  param_3 & 0x8000,
                                  CONCAT26(param_2._2_2_,CONCAT24((undefined2)param_2,param_1)));
        fVar2 = fVar2 - (float10)(unkint10)(fVar2 / fVar3) * fVar3;
        in_stack_0000001c = SUB104(fVar2,0);
        uStack00000020 = (undefined2)((unkuint10)fVar2 >> 0x20);
        uStack00000022 = (undefined2)((unkuint10)fVar2 >> 0x30);
        in_stack_00000024 = (ushort)((unkuint10)fVar2 >> 0x40);
      }
    }
  }
  return in_EAX;
}


// ==== FUN_10005794 @ 10005794 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 FUN_10005794(void)

{
  float10 in_ST0;
  float10 fVar1;
  float10 in_ST1;
  
  if (((uint)((unkuint10)in_ST1 >> 0x30) & 0x7fff0000) != 0) {
    fVar1 = (float10)FUN_1000558e();
    return fVar1;
  }
  if (SUB104(in_ST1,0) != 0 || (int)((unkuint10)in_ST1 >> 0x20) != 0) {
    fVar1 = (float10)FUN_1000558e(in_ST1 * (float10)_DAT_1000d3c4);
    return fVar1;
  }
  return in_ST0 - (float10)(unkint10)(in_ST0 / in_ST1) * in_ST1;
}


// ==== FUN_10005864 @ 10005864 ====

undefined4 FUN_10005864(int param_1,PVOID param_2,undefined4 param_3)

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
          FUN_100032be();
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


// ==== FUN_10005921 @ 10005921 ====

void FUN_10005921(int param_1)

{
  __local_unwind2(*(int *)(param_1 + 0x18),*(int *)(param_1 + 0x1c));
  return;
}


// ==== FUN_1000593c @ 1000593c ====

void FUN_1000593c(void)

{
  if (PTR_FUN_1000d2bc != (undefined *)0x0) {
    (*(code *)PTR_FUN_1000d2bc)();
  }
  FUN_10005a40((undefined4 *)&DAT_1000d008,(undefined4 *)&DAT_1000d014);
  FUN_10005a40((undefined4 *)&DAT_1000d000,(undefined4 *)&DAT_1000d004);
  return;
}


// ==== __exit @ 10005969 ====

/* Library Function - Single Match
    __exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __exit(int _Code)

{
  FUN_10005989(_Code,1,0);
  return;
}


// ==== FUN_1000597a @ 1000597a ====

void FUN_1000597a(void)

{
  FUN_10005989(0,0,1);
  return;
}


// ==== FUN_10005989 @ 10005989 ====

void __cdecl FUN_10005989(UINT param_1,int param_2,int param_3)

{
  HANDLE hProcess;
  undefined4 *puVar1;
  UINT uExitCode;
  
  FUN_10005a2e();
  if (DAT_1000e30c == 1) {
    uExitCode = param_1;
    hProcess = GetCurrentProcess();
    TerminateProcess(hProcess,uExitCode);
  }
  DAT_1000e308 = 1;
  DAT_1000e304 = (undefined1)param_3;
  if (param_2 == 0) {
    if ((DAT_1000e990 != (undefined4 *)0x0) &&
       (puVar1 = (undefined4 *)(DAT_1000e98c - 4), DAT_1000e990 <= puVar1)) {
      do {
        if ((code *)*puVar1 != (code *)0x0) {
          (*(code *)*puVar1)();
        }
        puVar1 = puVar1 + -1;
      } while (DAT_1000e990 <= puVar1);
    }
    FUN_10005a40((undefined4 *)&DAT_1000d018,(undefined4 *)&DAT_1000d01c);
  }
  FUN_10005a40((undefined4 *)&DAT_1000d020,(undefined4 *)&DAT_1000d028);
  if (param_3 == 0) {
    DAT_1000e30c = 1;
                    /* WARNING: Subroutine does not return */
    ExitProcess(param_1);
  }
  FUN_10005a37();
  return;
}


// ==== FUN_10005a2e @ 10005a2e ====

void FUN_10005a2e(void)

{
  FUN_10006887(0xd);
  return;
}


// ==== FUN_10005a37 @ 10005a37 ====

void FUN_10005a37(void)

{
  FUN_100068e8(0xd);
  return;
}


// ==== FUN_10005a40 @ 10005a40 ====

void __cdecl FUN_10005a40(undefined4 *param_1,undefined4 *param_2)

{
  for (; param_1 < param_2; param_1 = param_1 + 1) {
    if ((code *)*param_1 != (code *)0x0) {
      (*(code *)*param_1)();
    }
  }
  return;
}


// ==== FUN_10005a5a @ 10005a5a ====

void FUN_10005a5a(void)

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
  DAT_1000e980 = 0x20;
  DAT_1000e880 = puVar2;
  for (; puVar2 < DAT_1000e880 + 0x120; puVar2 = puVar2 + 9) {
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
    if ((int)DAT_1000e980 < (int)UVar8) {
      puVar2 = &DAT_1000e884;
      do {
        puVar3 = _malloc(0x480);
        UVar9 = DAT_1000e980;
        if (puVar3 == (undefined4 *)0x0) break;
        DAT_1000e980 = DAT_1000e980 + 0x20;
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
      } while ((int)DAT_1000e980 < (int)UVar8);
    }
    uVar7 = 0;
    if (0 < (int)UVar9) {
      do {
        if (((*(HANDLE *)local_8 != (HANDLE)0xffffffff) && ((*pUVar5 & 1) != 0)) &&
           (((*pUVar5 & 8) != 0 || (DVar4 = GetFileType(*(HANDLE *)local_8), DVar4 != 0)))) {
          puVar2 = (undefined4 *)((int)(&DAT_1000e880)[(int)uVar7 >> 5] + (uVar7 & 0x1f) * 0x24);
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
    puVar2 = DAT_1000e880 + iVar6 * 9;
    if (DAT_1000e880[iVar6 * 9] == -1) {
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
          goto LAB_10005bff;
        }
      }
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x40;
    }
    else {
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x80;
    }
LAB_10005bff:
    iVar6 = iVar6 + 1;
    if (2 < iVar6) {
      SetHandleCount(DAT_1000e980);
      return;
    }
  } while( true );
}


// ==== FUN_10005c16 @ 10005c16 ====

void FUN_10005c16(void)

{
  LPCRITICAL_SECTION lpCriticalSection;
  uint *puVar1;
  uint uVar2;
  
  puVar1 = &DAT_1000e880;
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
      FUN_100045ae((LPVOID)*puVar1);
      *puVar1 = 0;
    }
    puVar1 = puVar1 + 1;
  } while ((int)puVar1 < 0x1000e980);
  return;
}


// ==== FUN_10005c6a @ 10005c6a ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10005c6a(void)

{
  char cVar1;
  size_t sVar2;
  undefined4 *puVar3;
  void *pvVar4;
  int iVar5;
  uint *puVar6;
  
  if (DAT_1000e988 == 0) {
    FUN_10008080();
  }
  iVar5 = 0;
  for (puVar6 = DAT_1000e2bc; (char)*puVar6 != '\0'; puVar6 = (uint *)((int)puVar6 + sVar2 + 1)) {
    if ((char)*puVar6 != '=') {
      iVar5 = iVar5 + 1;
    }
    sVar2 = _strlen((char *)puVar6);
  }
  puVar3 = _malloc(iVar5 * 4 + 4);
  _DAT_1000e2ec = puVar3;
  if (puVar3 == (undefined4 *)0x0) {
    __amsg_exit(9);
  }
  cVar1 = (char)*DAT_1000e2bc;
  puVar6 = DAT_1000e2bc;
  while (cVar1 != '\0') {
    sVar2 = _strlen((char *)puVar6);
    if ((char)*puVar6 != '=') {
      pvVar4 = _malloc(sVar2 + 1);
      *puVar3 = pvVar4;
      if (pvVar4 == (void *)0x0) {
        __amsg_exit(9);
      }
      FUN_100071a0((uint *)*puVar3,puVar6);
      puVar3 = puVar3 + 1;
    }
    puVar6 = (uint *)((int)puVar6 + sVar2 + 1);
    cVar1 = (char)*puVar6;
  }
  FUN_100045ae(DAT_1000e2bc);
  DAT_1000e2bc = (uint *)0x0;
  *puVar3 = 0;
  _DAT_1000e984 = 1;
  return;
}


// ==== FUN_10005d23 @ 10005d23 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10005d23(void)

{
  undefined4 *puVar1;
  byte *pbVar2;
  int local_c;
  int local_8;
  
  if (DAT_1000e988 == 0) {
    FUN_10008080();
  }
  GetModuleFileNameA((HMODULE)0x0,&DAT_1000e310,0x104);
  _DAT_1000e2fc = &DAT_1000e310;
  pbVar2 = &DAT_1000e310;
  if (*DAT_1000e994 != 0) {
    pbVar2 = DAT_1000e994;
  }
  FUN_10005dbc(pbVar2,(undefined4 *)0x0,(byte *)0x0,&local_8,&local_c);
  puVar1 = _malloc(local_c + local_8 * 4);
  if (puVar1 == (undefined4 *)0x0) {
    __amsg_exit(8);
  }
  FUN_10005dbc(pbVar2,puVar1,(byte *)(puVar1 + local_8),&local_8,&local_c);
  _DAT_1000e2e4 = puVar1;
  _DAT_1000e2e0 = local_8 + -1;
  return;
}


// ==== FUN_10005dbc @ 10005dbc ====

void __cdecl FUN_10005dbc(byte *param_1,undefined4 *param_2,byte *param_3,int *param_4,int *param_5)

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
      if (((*(byte *)((int)&DAT_1000e740 + bVar1 + 1) & 4) != 0) &&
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
      if ((*(byte *)((int)&DAT_1000e740 + bVar1 + 1) & 4) != 0) {
        *param_5 = *param_5 + 1;
        if (param_3 != (byte *)0x0) {
          *param_3 = *pbVar4;
          param_3 = param_3 + 1;
        }
        pbVar4 = param_1 + 2;
      }
      if (bVar1 == 0x20) break;
      if (bVar1 == 0) goto LAB_10005e67;
      param_1 = pbVar4;
    } while (bVar1 != 9);
    if (bVar1 == 0) {
LAB_10005e67:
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
          if ((*(byte *)((int)&DAT_1000e740 + bVar1 + 1) & 4) != 0) {
            pbVar4 = pbVar4 + 1;
            *param_5 = *param_5 + 1;
          }
        }
        else {
          if ((*(byte *)((int)&DAT_1000e740 + bVar1 + 1) & 4) != 0) {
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


// ==== FUN_10005f70 @ 10005f70 ====

LPSTR FUN_10005f70(void)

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
  if (DAT_1000e414 == 0) {
    lpWideCharStr = GetEnvironmentStringsW();
    if (lpWideCharStr != (LPWCH)0x0) {
      DAT_1000e414 = 1;
LAB_10005fc7:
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
        FUN_100045ae(pCVar6);
        local_8 = (LPSTR)0x0;
      }
      FreeEnvironmentStringsW(lpWideCharStr);
      return local_8;
    }
    pCVar9 = GetEnvironmentStrings();
    if (pCVar9 == (LPCH)0x0) {
      return (LPSTR)0x0;
    }
    DAT_1000e414 = 2;
  }
  else {
    if (DAT_1000e414 == 1) goto LAB_10005fc7;
    if (DAT_1000e414 != 2) {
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
    FUN_100080a0((undefined4 *)pCVar6,(undefined4 *)pCVar9,(uint)(pcVar7 + (1 - (int)pCVar9)));
  }
  FreeEnvironmentStringsA(pCVar9);
  return pCVar6;
}


// ==== FUN_100060a2 @ 100060a2 ====

undefined4 __cdecl FUN_100060a2(int param_1)

{
  int iVar1;
  
  DAT_1000e860 = HeapCreate((uint)(param_1 == 0),0x1000,0);
  if (DAT_1000e860 != (HANDLE)0x0) {
    iVar1 = FUN_10007374();
    if (iVar1 != 0) {
      return 1;
    }
    HeapDestroy(DAT_1000e860);
  }
  return 0;
}


// ==== FUN_100060de @ 100060de ====

void FUN_100060de(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  iVar1 = 0;
  if (0 < DAT_1000e858) {
    puVar2 = (undefined4 *)((int)DAT_1000e85c + 0xc);
    do {
      VirtualFree((LPVOID)*puVar2,0x100000,0x4000);
      VirtualFree((LPVOID)*puVar2,0,0x8000);
      HeapFree(DAT_1000e860,0,(LPVOID)puVar2[1]);
      puVar2 = puVar2 + 5;
      iVar1 = iVar1 + 1;
    } while (iVar1 < DAT_1000e858);
  }
  HeapFree(DAT_1000e860,0,DAT_1000e85c);
  HeapDestroy(DAT_1000e860);
  return;
}


// ==== FUN_10006153 @ 10006153 ====

undefined4 FUN_10006153(void)

{
  return 1;
}


// ==== FUN_10006159 @ 10006159 ====

void FUN_10006159(void)

{
  if ((DAT_1000e2c4 == 1) || ((DAT_1000e2c4 == 0 && (DAT_1000e2c8 == 1)))) {
    FUN_10006192(0xfc);
    if (DAT_1000e418 != (code *)0x0) {
      (*DAT_1000e418)();
    }
    FUN_10006192(0xff);
  }
  return;
}


// ==== FUN_10006192 @ 10006192 ====

void __cdecl FUN_10006192(DWORD param_1)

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
  pDVar2 = &DAT_1000d518;
  do {
    if (param_1 == *pDVar2) break;
    pDVar2 = pDVar2 + 2;
    iVar5 = iVar5 + 1;
  } while ((int)pDVar2 < 0x1000d5a8);
  if (param_1 == (&DAT_1000d518)[iVar5 * 2]) {
    if ((DAT_1000e2c4 == 1) || ((DAT_1000e2c4 == 0 && (DAT_1000e2c8 == 1)))) {
      pDVar2 = &param_1;
      puVar1 = (undefined4 *)(iVar5 * 8 + 0x1000d51c);
      lpOverlapped = (LPOVERLAPPED)0x0;
      sVar4 = _strlen((char *)*puVar1);
      lpBuffer = (LPCVOID)*puVar1;
      hFile = GetStdHandle(0xfffffff4);
      WriteFile(hFile,lpBuffer,sVar4,pDVar2,lpOverlapped);
    }
    else if (param_1 != 0xfc) {
      DVar3 = GetModuleFileNameA((HMODULE)0x0,(LPSTR)local_1a8,0x104);
      if (DVar3 == 0) {
        FUN_100071a0(local_1a8,(uint *)"<program name unknown>");
      }
      _Dest = local_1a8;
      sVar4 = _strlen((char *)local_1a8);
      if (0x3c < sVar4 + 1) {
        sVar4 = _strlen((char *)local_1a8);
        _Dest = (uint *)(auStackY_1e3 + sVar4);
        _strncpy((char *)_Dest,"...",3);
      }
      FUN_100071a0(local_a4,(uint *)"Runtime Error!\n\nProgram: ");
      FUN_100071b0(local_a4,_Dest);
      FUN_100071b0(local_a4,(uint *)&DAT_1000b5e4);
      FUN_100071b0(local_a4,*(uint **)(iVar5 * 8 + 0x1000d51c));
      auStackY_1e3._3_4_ = 0x100062b6;
      FUN_100083d5(local_a4,"Microsoft Visual C++ Runtime Library",0x12010);
    }
  }
  return;
}


// ==== FUN_100062e5 @ 100062e5 ====

int FUN_100062e5(int *param_1)

{
  int *piVar1;
  bool bVar2;
  int iVar3;
  undefined3 extraout_var;
  
  piVar1 = (int *)*param_1;
  if (((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) {
    iVar3 = FUN_10004058();
    return iVar3;
  }
  if ((DAT_1000e41c != (FARPROC)0x0) &&
     (bVar2 = FUN_10006381(DAT_1000e41c), CONCAT31(extraout_var,bVar2) != 0)) {
    iVar3 = (*DAT_1000e41c)(param_1);
    return iVar3;
  }
  return 0;
}


// ==== FUN_1000632b @ 1000632b ====

void FUN_1000632b(void)

{
  DAT_1000e41c = SetUnhandledExceptionFilter(FUN_100062e5);
  return;
}


// ==== FUN_10006349 @ 10006349 ====

bool __cdecl FUN_10006349(void *param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadReadPtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_10006365 @ 10006365 ====

bool __cdecl FUN_10006365(LPVOID param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadWritePtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_10006381 @ 10006381 ====

bool __cdecl FUN_10006381(FARPROC param_1)

{
  BOOL BVar1;
  
  BVar1 = IsBadCodePtr(param_1);
  return BVar1 == 0;
}


// ==== _strcmp @ 100063a0 ====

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
      if (bVar4 != *_Str2) goto LAB_100063e4;
      _Str2 = _Str2 + 1;
      if (bVar4 == 0) {
        return 0;
      }
      if (((uint)_Str1 & 2) == 0) goto LAB_100063b0;
    }
    uVar1 = *(undefined2 *)_Str1;
    _Str1 = _Str1 + 2;
    bVar4 = (byte)uVar1;
    bVar5 = bVar4 < (byte)*_Str2;
    if (bVar4 != *_Str2) goto LAB_100063e4;
    if (bVar4 == 0) {
      return 0;
    }
    bVar4 = (byte)((ushort)uVar1 >> 8);
    bVar5 = bVar4 < (byte)_Str2[1];
    if (bVar4 != _Str2[1]) goto LAB_100063e4;
    if (bVar4 == 0) {
      return 0;
    }
    _Str2 = _Str2 + 2;
  }
LAB_100063b0:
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
LAB_100063e4:
  return (uint)bVar5 * -2 + 1;
}


// ==== FUN_10006430 @ 10006430 ====

undefined4 * __cdecl FUN_10006430(undefined4 *param_1,undefined4 *param_2,uint param_3)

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
          goto switchD_100065e7_caseD_2;
        case 3:
          goto switchD_100065e7_caseD_3;
        }
        goto switchD_100065e7_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_100065e7_caseD_0;
      case 1:
        goto switchD_100065e7_caseD_1;
      case 2:
        goto switchD_100065e7_caseD_2;
      case 3:
        goto switchD_100065e7_caseD_3;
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
              goto switchD_100065e7_caseD_2;
            case 3:
              goto switchD_100065e7_caseD_3;
            }
            goto switchD_100065e7_caseD_1;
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
              goto switchD_100065e7_caseD_2;
            case 3:
              goto switchD_100065e7_caseD_3;
            }
            goto switchD_100065e7_caseD_1;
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
              goto switchD_100065e7_caseD_2;
            case 3:
              goto switchD_100065e7_caseD_3;
            }
            goto switchD_100065e7_caseD_1;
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
switchD_100065e7_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_100065e7_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_100065e7_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_100065e7_caseD_0:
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
        goto switchD_10006465_caseD_2;
      case 3:
        goto switchD_10006465_caseD_3;
      }
      goto switchD_10006465_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_10006465_caseD_0;
    case 1:
      goto switchD_10006465_caseD_1;
    case 2:
      goto switchD_10006465_caseD_2;
    case 3:
      goto switchD_10006465_caseD_3;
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
            goto switchD_10006465_caseD_2;
          case 3:
            goto switchD_10006465_caseD_3;
          }
          goto switchD_10006465_caseD_1;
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
            goto switchD_10006465_caseD_2;
          case 3:
            goto switchD_10006465_caseD_3;
          }
          goto switchD_10006465_caseD_1;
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
            goto switchD_10006465_caseD_2;
          case 3:
            goto switchD_10006465_caseD_3;
          }
          goto switchD_10006465_caseD_1;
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
switchD_10006465_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_10006465_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_10006465_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_10006465_caseD_0:
  return param_1;
}


// ==== FUN_10006765 @ 10006765 ====

int * __cdecl FUN_10006765(int param_1,int param_2)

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
      if (_Size < DAT_1000d940 || (int)_Size - (int)DAT_1000d940 == 0) {
        FUN_10006887(9);
        piVar1 = FUN_10007708(_Size);
        FUN_100068e8(9);
        if (piVar1 != (int *)0x0) {
          _memset(piVar1,0,(size_t)_Size);
          return piVar1;
        }
      }
      piVar1 = HeapAlloc(DAT_1000e860,8,(SIZE_T)puVar3);
      if (piVar1 != (int *)0x0) {
        return piVar1;
      }
    }
    if (DAT_1000e480 == 0) {
      return (int *)0x0;
    }
    iVar2 = FUN_10007bbd(puVar3);
  } while (iVar2 != 0);
  return (int *)0x0;
}


// ==== FUN_100067f2 @ 100067f2 ====

void FUN_100067f2(void)

{
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000d5f4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000d5e4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000d5d4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000d5b4);
  return;
}


// ==== FUN_1000681b @ 1000681b ====

void FUN_1000681b(void)

{
  undefined **ppuVar1;
  
  ppuVar1 = (undefined **)&DAT_1000d5b0;
  do {
    if (((((LPCRITICAL_SECTION)*ppuVar1 != (LPCRITICAL_SECTION)0x0) &&
         (ppuVar1 != &PTR_DAT_1000d5f4)) && (ppuVar1 != &PTR_DAT_1000d5e4)) &&
       ((ppuVar1 != &PTR_DAT_1000d5d4 && (ppuVar1 != &PTR_DAT_1000d5b4)))) {
      DeleteCriticalSection((LPCRITICAL_SECTION)*ppuVar1);
      FUN_100045ae(*ppuVar1);
    }
    ppuVar1 = ppuVar1 + 1;
  } while ((int)ppuVar1 < 0x1000d670);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000d5d4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000d5e4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000d5f4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000d5b4);
  return;
}


// ==== FUN_10006887 @ 10006887 ====

void __cdecl FUN_10006887(int param_1)

{
  int *piVar1;
  LPCRITICAL_SECTION lpCriticalSection;
  
  piVar1 = &DAT_1000d5b0 + param_1;
  if ((&DAT_1000d5b0)[param_1] == 0) {
    lpCriticalSection = _malloc(0x18);
    if (lpCriticalSection == (LPCRITICAL_SECTION)0x0) {
      __amsg_exit(0x11);
    }
    FUN_10006887(0x11);
    if (*piVar1 == 0) {
      InitializeCriticalSection(lpCriticalSection);
      *piVar1 = (int)lpCriticalSection;
    }
    else {
      FUN_100045ae(lpCriticalSection);
    }
    FUN_100068e8(0x11);
  }
  EnterCriticalSection((LPCRITICAL_SECTION)*piVar1);
  return;
}


// ==== FUN_100068e8 @ 100068e8 ====

void __cdecl FUN_100068e8(int param_1)

{
  LeaveCriticalSection((LPCRITICAL_SECTION)(&DAT_1000d5b0)[param_1]);
  return;
}


// ==== FUN_100068fd @ 100068fd ====

void FUN_100068fd(void)

{
  FUN_10006192(10);
  FUN_1000855e((DWORD *)0x16);
                    /* WARNING: Subroutine does not return */
  __exit(3);
}


// ==== FUN_10006914 @ 10006914 ====

uint __thiscall FUN_10006914(void *this,uint param_1,uint param_2)

{
  uint uVar1;
  undefined2 in_FPUControlWord;
  undefined4 local_8;
  
  local_8 = CONCAT22((short)((uint)this >> 0x10),in_FPUControlWord);
  uVar1 = FUN_1000695f(local_8);
  uVar1 = uVar1 & ~param_2 | param_1 & param_2;
  FUN_100069f1(uVar1);
  return uVar1;
}


// ==== FUN_10006949 @ 10006949 ====

void __thiscall FUN_10006949(void *this,uint param_1,uint param_2)

{
  FUN_10006914(this,param_1,param_2 & 0xfff7ffff);
  return;
}


// ==== FUN_1000695f @ 1000695f ====

uint __cdecl FUN_1000695f(uint param_1)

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


// ==== FUN_100069f1 @ 100069f1 ====

uint __cdecl FUN_100069f1(uint param_1)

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


// ==== FUN_10006a7a @ 10006a7a ====

uint __thiscall FUN_10006a7a(void *this,int param_1,uint param_2)

{
  BOOL BVar1;
  int iVar2;
  undefined4 local_8;
  
  if (param_1 + 1U < 0x101) {
    param_1._2_2_ = *(ushort *)(PTR_DAT_1000d704 + param_1 * 2);
  }
  else {
    if ((PTR_DAT_1000d704[(param_1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      local_8 = CONCAT31((int3)((uint)this >> 8),(char)param_1) & 0xffff00ff;
      iVar2 = 1;
    }
    else {
      local_8._0_2_ = CONCAT11((char)param_1,(char)((uint)param_1 >> 8));
      local_8 = CONCAT22((short)((uint)this >> 0x10),(undefined2)local_8) & 0xff00ffff;
      iVar2 = 2;
    }
    BVar1 = FUN_1000871d(1,(LPCSTR)&local_8,iVar2,(LPWORD)((int)&param_1 + 2),0,0,1);
    if (BVar1 == 0) {
      return 0;
    }
  }
  return param_1._2_2_ & param_2;
}


// ==== FUN_10006aef @ 10006aef ====

uint __cdecl FUN_10006aef(uint param_1)

{
  void *extraout_ECX;
  bool bVar1;
  void *this;
  
  if (DAT_1000e4c4 == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      return param_1 + 0x20;
    }
  }
  else {
    InterlockedIncrement((LONG *)&DAT_1000e624);
    bVar1 = DAT_1000e620 != 0;
    this = extraout_ECX;
    if (bVar1) {
      InterlockedDecrement((LONG *)&DAT_1000e624);
      this = (void *)0x13;
      FUN_10006887(0x13);
    }
    param_1 = FUN_10006b5e(this,param_1);
    if (bVar1) {
      FUN_100068e8(0x13);
    }
    else {
      InterlockedDecrement((LONG *)&DAT_1000e624);
    }
  }
  return param_1;
}


// ==== FUN_10006b5e @ 10006b5e ====

uint __thiscall FUN_10006b5e(void *this,uint param_1)

{
  uint uVar1;
  uint uVar2;
  int iVar3;
  void *local_8;
  
  uVar1 = param_1;
  if (DAT_1000e4c4 == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      uVar1 = param_1 + 0x20;
    }
  }
  else {
    iVar3 = 1;
    local_8 = this;
    if ((int)param_1 < 0x100) {
      if (DAT_1000d6f8 < 2) {
        uVar2 = (byte)PTR_DAT_1000d704[param_1 * 2] & 1;
      }
      else {
        uVar2 = FUN_10006a7a(this,param_1,1);
      }
      if (uVar2 == 0) {
        return uVar1;
      }
    }
    if ((PTR_DAT_1000d704[((int)uVar1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      param_1 = CONCAT31((int3)(param_1 >> 8),(char)uVar1) & 0xffff00ff;
    }
    else {
      uVar2 = param_1 >> 0x10;
      param_1._0_2_ = CONCAT11((char)uVar1,(char)(uVar1 >> 8));
      param_1 = CONCAT22((short)uVar2,(undefined2)param_1) & 0xff00ffff;
      iVar3 = 2;
    }
    iVar3 = FUN_10008866(DAT_1000e4c4,0x100,(char *)&param_1,iVar3,(LPWSTR)&local_8,3,0,1);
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


// ==== FUN_10006c29 @ 10006c29 ====

undefined4 __cdecl FUN_10006c29(int param_1,int param_2)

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


// ==== FUN_10006c72 @ 10006c72 ====

void __cdecl FUN_10006c72(int param_1,int param_2)

{
  int iVar1;
  int iVar2;
  uint *puVar3;
  
  puVar3 = (uint *)(param_1 + (param_2 / 0x20) * 4);
  iVar1 = FUN_10008ab5(*puVar3,1 << (0x1fU - (char)(param_2 % 0x20) & 0x1f),puVar3);
  iVar2 = param_2 / 0x20 + -1;
  if (-1 < iVar2) {
    puVar3 = (uint *)(param_1 + iVar2 * 4);
    do {
      if (iVar1 == 0) {
        return;
      }
      iVar1 = FUN_10008ab5(*puVar3,1,puVar3);
      iVar2 = iVar2 + -1;
      puVar3 = puVar3 + -1;
    } while (-1 < iVar2);
  }
  return;
}


// ==== FUN_10006cc8 @ 10006cc8 ====

undefined4 __cdecl FUN_10006cc8(int param_1,int param_2)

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
     (iVar2 = FUN_10006c29(param_1,param_2 + 1), iVar2 == 0)) {
    local_8 = FUN_10006c72(param_1,param_2 + -1);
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


// ==== FUN_10006d54 @ 10006d54 ====

void __cdecl FUN_10006d54(int param_1,undefined4 *param_2)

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


// ==== FUN_10006d6f @ 10006d6f ====

void __cdecl FUN_10006d6f(undefined4 *param_1)

{
  *param_1 = 0;
  param_1[1] = 0;
  param_1[2] = 0;
  return;
}


// ==== FUN_10006d7b @ 10006d7b ====

undefined4 __cdecl FUN_10006d7b(int *param_1)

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


// ==== FUN_10006d96 @ 10006d96 ====

void __cdecl FUN_10006d96(uint *param_1,uint param_2)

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


// ==== FUN_10006e23 @ 10006e23 ====

undefined4 __cdecl FUN_10006e23(ushort *param_1,uint *param_2,int *param_3)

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
    iVar2 = FUN_10006d7b((int *)&local_10);
    if (iVar2 != 0) {
LAB_10006f4f:
      uVar5 = 0;
      goto LAB_10006f51;
    }
    FUN_10006d6f(&local_10);
  }
  else {
    FUN_10006d54((int)local_1c,&local_10);
    iVar2 = FUN_10006cc8((int)&local_10,param_3[2]);
    if (iVar2 != 0) {
      iVar4 = uVar3 - 0x3ffe;
    }
    iVar2 = param_3[1];
    if (iVar4 < iVar2 - param_3[2]) {
      FUN_10006d6f(&local_10);
    }
    else {
      if (iVar2 < iVar4) {
        if (*param_3 <= iVar4) {
          FUN_10006d6f(&local_10);
          local_10 = local_10 | 0x80000000;
          FUN_10006d96(&local_10,param_3[3]);
          iVar4 = param_3[5] + *param_3;
          uVar5 = 1;
          goto LAB_10006f51;
        }
        local_10 = local_10 & 0x7fffffff;
        iVar4 = param_3[5] + iVar4;
        FUN_10006d96(&local_10,param_3[3]);
        goto LAB_10006f4f;
      }
      FUN_10006d54((int)&local_10,local_1c);
      FUN_10006d96(&local_10,iVar2 - iVar4);
      FUN_10006cc8((int)&local_10,param_3[2]);
      FUN_10006d96(&local_10,param_3[3] + 1);
    }
  }
  iVar4 = 0;
  uVar5 = 2;
LAB_10006f51:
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


// ==== FUN_10006f8f @ 10006f8f ====

void __cdecl FUN_10006f8f(ushort *param_1,uint *param_2)

{
  FUN_10006e23(param_1,param_2,(int *)&DAT_1000d910);
  return;
}


// ==== FUN_10006fa5 @ 10006fa5 ====

void __cdecl FUN_10006fa5(ushort *param_1,uint *param_2)

{
  FUN_10006e23(param_1,param_2,(int *)&DAT_1000d928);
  return;
}


// ==== FUN_10006fbb @ 10006fbb ====

void __thiscall FUN_10006fbb(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_10008c56(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_10006f8f(local_10,param_1);
  return;
}


// ==== FUN_10006fe8 @ 10006fe8 ====

void __thiscall FUN_10006fe8(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_10008c56(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_10006fa5(local_10,param_1);
  return;
}


// ==== FUN_10007015 @ 10007015 ====

void __cdecl FUN_10007015(char *param_1,int param_2,int param_3)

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
    FUN_10006430((undefined4 *)pcVar1,(undefined4 *)_Str,sVar3 + 1);
  }
  return;
}


// ==== FUN_1000708c @ 1000708c ====

int * __cdecl FUN_1000708c(undefined4 param_1,undefined4 param_2,int *param_3,uint *param_4)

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
  FUN_100070e8(&local_10,&param_1);
  iVar3 = FUN_10009127(local_10,uStack_c,CONCAT22(uVar4,uStack_8),0x11,0,&local_2c);
  puVar2 = param_4;
  piVar1 = param_3;
  param_3[2] = iVar3;
  *param_3 = (int)local_2a;
  param_3[1] = (int)local_2c;
  FUN_100071a0(param_4,local_28);
  piVar1[3] = (int)puVar2;
  return piVar1;
}


// ==== FUN_100070e8 @ 100070e8 ====

void __cdecl FUN_100070e8(uint *param_1,uint *param_2)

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


// ==== FUN_100071a0 @ 100071a0 ====

uint * __cdecl FUN_100071a0(uint *param_1,uint *param_2)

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
    if (bVar1 == 0) goto LAB_10007288;
    *(byte *)puVar4 = bVar1;
    puVar4 = (uint *)((int)puVar4 + 1);
  }
  do {
    uVar2 = *param_2;
    uVar3 = *param_2;
    param_2 = param_2 + 1;
    if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
      if ((char)uVar3 == '\0') {
LAB_10007288:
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


// ==== FUN_100071b0 @ 100071b0 ====

uint * __cdecl FUN_100071b0(uint *param_1,uint *param_2)

{
  byte bVar1;
  uint uVar2;
  uint *puVar3;
  uint uVar4;
  uint *puVar5;
  
  puVar3 = param_1;
  do {
    if (((uint)puVar3 & 3) == 0) goto LAB_100071cc;
    uVar4 = *puVar3;
    puVar3 = (uint *)((int)puVar3 + 1);
  } while ((byte)uVar4 != 0);
  goto LAB_100071ff;
  while( true ) {
    if ((uVar4 & 0xff0000) == 0) {
      puVar5 = (uint *)((int)puVar5 + 2);
      goto joined_r0x1000721b;
    }
    if ((uVar4 & 0xff000000) == 0) break;
LAB_100071cc:
    do {
      puVar5 = puVar3;
      puVar3 = puVar5 + 1;
    } while (((*puVar5 ^ 0xffffffff ^ *puVar5 + 0x7efefeff) & 0x81010100) == 0);
    uVar4 = *puVar5;
    if ((char)uVar4 == '\0') goto joined_r0x1000721b;
    if ((char)(uVar4 >> 8) == '\0') {
      puVar5 = (uint *)((int)puVar5 + 1);
      goto joined_r0x1000721b;
    }
  }
LAB_100071ff:
  puVar5 = (uint *)((int)puVar3 + -1);
joined_r0x1000721b:
  do {
    if (((uint)param_2 & 3) == 0) {
      do {
        uVar2 = *param_2;
        uVar4 = *param_2;
        param_2 = param_2 + 1;
        if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
          if ((char)uVar4 == '\0') {
LAB_10007288:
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
    if (bVar1 == 0) goto LAB_10007288;
    *(byte *)puVar5 = bVar1;
    puVar5 = (uint *)((int)puVar5 + 1);
  } while( true );
}


// ==== _memset @ 10007290 ====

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


// ==== _strlen @ 100072f0 ====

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
    if (((uint)puVar2 & 3) == 0) goto LAB_10007310;
    uVar1 = *puVar2;
    puVar2 = (uint *)((int)puVar2 + 1);
  } while ((char)uVar1 != '\0');
LAB_10007343:
  return (size_t)((int)puVar2 + (-1 - (int)_Str));
LAB_10007310:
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
  goto LAB_10007343;
}


// ==== FUN_1000736b @ 1000736b ====

void FUN_1000736b(void)

{
  __amsg_exit(2);
  return;
}


// ==== FUN_10007374 @ 10007374 ====

undefined4 FUN_10007374(void)

{
  DAT_1000e85c = HeapAlloc(DAT_1000e860,0,0x140);
  if (DAT_1000e85c == (LPVOID)0x0) {
    return 0;
  }
  DAT_1000e854 = 0;
  DAT_1000e858 = 0;
  DAT_1000e850 = DAT_1000e85c;
  DAT_1000e848 = 0x10;
  return 1;
}


// ==== FUN_100073b2 @ 100073b2 ====

uint __cdecl FUN_100073b2(int param_1)

{
  uint uVar1;
  
  uVar1 = DAT_1000e85c;
  while( true ) {
    if (DAT_1000e85c + DAT_1000e858 * 0x14 <= uVar1) {
      return 0;
    }
    if ((uint)(param_1 - *(int *)(uVar1 + 0xc)) < 0x100000) break;
    uVar1 = uVar1 + 0x14;
  }
  return uVar1;
}


// ==== FUN_100073dd @ 100073dd ====

void __cdecl FUN_100073dd(uint *param_1,uint param_2)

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
  uVar5 = DAT_1000e84c;
  puVar2 = DAT_1000e854;
  if ((*piVar3 == 0) && (uVar5 = uVar10, puVar2 = param_1, DAT_1000e854 != (uint *)0x0)) {
    VirtualFree((LPVOID)(DAT_1000e84c * 0x8000 + DAT_1000e854[3]),0x8000,0x4000);
    DAT_1000e854[2] = DAT_1000e854[2] | 0x80000000U >> ((byte)DAT_1000e84c & 0x1f);
    *(undefined4 *)(DAT_1000e854[4] + 0xc4 + DAT_1000e84c * 4) = 0;
    *(char *)(DAT_1000e854[4] + 0x43) = *(char *)(DAT_1000e854[4] + 0x43) + -1;
    if (*(char *)(DAT_1000e854[4] + 0x43) == '\0') {
      DAT_1000e854[1] = DAT_1000e854[1] & 0xfffffffe;
    }
    puVar2 = param_1;
    if (DAT_1000e854[2] == 0xffffffff) {
      VirtualFree((LPVOID)DAT_1000e854[3],0,0x8000);
      HeapFree(DAT_1000e860,0,(LPVOID)DAT_1000e854[4]);
      FUN_10006430(DAT_1000e854,DAT_1000e854 + 5,
                   (DAT_1000e858 * 0x14 - (int)DAT_1000e854) + -0x14 + DAT_1000e85c);
      DAT_1000e858 = DAT_1000e858 + -1;
      if (DAT_1000e854 < param_1) {
        param_1 = param_1 + -5;
      }
      DAT_1000e850 = DAT_1000e85c;
      puVar2 = param_1;
    }
  }
  DAT_1000e854 = puVar2;
  DAT_1000e84c = uVar5;
  return;
}


// ==== FUN_10007708 @ 10007708 ====

int * __cdecl FUN_10007708(uint *param_1)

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
  
  puVar8 = DAT_1000e85c + DAT_1000e858 * 5;
  uVar6 = (int)param_1 + 0x17U & 0xfffffff0;
  iVar7 = ((int)((int)param_1 + 0x17U) >> 4) + -1;
  bVar5 = (byte)iVar7;
  param_1 = DAT_1000e850;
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
  puVar11 = DAT_1000e85c;
  if (param_1 == puVar8) {
    for (; (puVar11 < DAT_1000e850 && ((puVar11[1] & local_c) == 0 && (*puVar11 & local_10) == 0));
        puVar11 = puVar11 + 5) {
    }
    param_1 = puVar11;
    if (puVar11 == DAT_1000e850) {
      for (; (puVar11 < puVar8 && (puVar11[2] == 0)); puVar11 = puVar11 + 5) {
      }
      puVar12 = DAT_1000e85c;
      param_1 = puVar11;
      if (puVar11 == puVar8) {
        for (; (puVar12 < DAT_1000e850 && (puVar12[2] == 0)); puVar12 = puVar12 + 5) {
        }
        param_1 = puVar12;
        if ((puVar12 == DAT_1000e850) && (param_1 = FUN_10007a11(), param_1 == (uint *)0x0)) {
          return (int *)0x0;
        }
      }
      iVar7 = FUN_10007ac2((int)param_1);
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
  DAT_1000e850 = param_1;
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
    if (iVar9 == 0) goto LAB_100079ce;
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
LAB_100079ce:
  piVar10 = (int *)((int)piVar10 + iVar9);
  *piVar10 = uVar6 + 1;
  *(uint *)((int)piVar10 + (uVar6 - 4)) = uVar6 + 1;
  iVar7 = *piVar2;
  *piVar2 = iVar7 + 1;
  if (((iVar7 == 0) && (param_1 == DAT_1000e854)) && (local_8 == DAT_1000e84c)) {
    DAT_1000e854 = (uint *)0x0;
  }
  *piVar4 = local_8;
  return piVar10 + 1;
}


// ==== FUN_10007a11 @ 10007a11 ====

undefined4 * FUN_10007a11(void)

{
  undefined4 *puVar1;
  LPVOID pvVar2;
  
  if (DAT_1000e858 == DAT_1000e848) {
    pvVar2 = HeapReAlloc(DAT_1000e860,0,DAT_1000e85c,(DAT_1000e848 * 5 + 0x50) * 4);
    if (pvVar2 == (LPVOID)0x0) {
      return (undefined4 *)0x0;
    }
    DAT_1000e848 = DAT_1000e848 + 0x10;
    DAT_1000e85c = pvVar2;
  }
  puVar1 = (undefined4 *)((int)DAT_1000e85c + DAT_1000e858 * 0x14);
  pvVar2 = HeapAlloc(DAT_1000e860,8,0x41c4);
  puVar1[4] = pvVar2;
  if (pvVar2 != (LPVOID)0x0) {
    pvVar2 = VirtualAlloc((LPVOID)0x0,0x100000,0x2000,4);
    puVar1[3] = pvVar2;
    if (pvVar2 != (LPVOID)0x0) {
      puVar1[2] = 0xffffffff;
      *puVar1 = 0;
      puVar1[1] = 0;
      DAT_1000e858 = DAT_1000e858 + 1;
      *(undefined4 *)puVar1[4] = 0xffffffff;
      return puVar1;
    }
    HeapFree(DAT_1000e860,0,(LPVOID)puVar1[4]);
  }
  return (undefined4 *)0x0;
}


// ==== FUN_10007ac2 @ 10007ac2 ====

int __cdecl FUN_10007ac2(int param_1)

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


// ==== FUN_10007bbd @ 10007bbd ====

undefined4 __cdecl FUN_10007bbd(undefined4 param_1)

{
  int iVar1;
  
  if (DAT_1000e484 != (code *)0x0) {
    iVar1 = (*DAT_1000e484)(param_1);
    if (iVar1 != 0) {
      return 1;
    }
  }
  return 0;
}


// ==== FUN_10007bd8 @ 10007bd8 ====

void __cdecl FUN_10007bd8(uint param_1,int *param_2,ushort *param_3)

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
LAB_10007c1d:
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
    if (iVar2 == 5) goto LAB_10007c1d;
    if (iVar2 == 7) {
      *param_2 = 1;
      goto LAB_10007c73;
    }
    if (iVar2 != 8) goto LAB_10007c73;
    uVar3 = 0x10;
  }
  bVar1 = FUN_1000966d(uVar3,(double *)(param_2 + 6),(uint)param_3);
  if (CONCAT31(extraout_var,bVar1) == 0) {
    if (((param_1 == 0x10) || (param_1 == 0x16)) || (param_1 == 0x1d)) {
      local_34 = *(undefined8 *)(param_2 + 4);
      local_24 = local_24 & 0xffffffe3 | 3;
    }
    else {
      local_24 = local_24 & 0xfffffffe;
    }
    FUN_100093ba(local_5c,(uint *)&param_3,uVar3,param_1,(undefined8 *)(param_2 + 2),
                 (undefined8 *)(param_2 + 6));
  }
LAB_10007c73:
  FUN_100098cc();
  if (((*param_2 != 8) && (DAT_1000dc28 == 0)) && (iVar2 = FUN_100098ac(), iVar2 != 0)) {
    return;
  }
  FUN_10009884(*param_2);
  return;
}


// ==== FUN_10007ca8 @ 10007ca8 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_10007ca8(int param_1)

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
  
  FUN_10006887(0x19);
  CodePage = FUN_10007e55(param_1);
  if (CodePage != DAT_1000e628) {
    if (CodePage != 0) {
      iVar12 = 0;
      pUVar5 = &DAT_1000d950;
LAB_10007ce5:
      if (*pUVar5 != CodePage) goto code_r0x10007ce9;
      local_8 = 0;
      puVar15 = &DAT_1000e740;
      for (iVar10 = 0x40; iVar10 != 0; iVar10 = iVar10 + -1) {
        *puVar15 = 0;
        puVar15 = puVar15 + 1;
      }
      iVar12 = iVar12 * 0x30;
      *(undefined1 *)puVar15 = 0;
      pbVar13 = (byte *)(iVar12 + 0x1000d960);
      do {
        bVar3 = *pbVar13;
        pbVar11 = pbVar13;
        while ((bVar3 != 0 && (bVar3 = pbVar11[1], bVar3 != 0))) {
          uVar8 = (uint)*pbVar11;
          if (uVar8 <= bVar3) {
            bVar4 = (&DAT_1000d948)[local_8];
            do {
              pbVar2 = (byte *)((int)&DAT_1000e740 + uVar8 + 1);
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
      _DAT_1000e63c = 1;
      DAT_1000e628 = CodePage;
      DAT_1000e844 = FUN_10007e9f(CodePage);
      DAT_1000e630 = *(undefined4 *)(iVar12 + 0x1000d954);
      DAT_1000e634 = *(undefined4 *)(iVar12 + 0x1000d958);
      DAT_1000e638 = *(undefined4 *)(iVar12 + 0x1000d95c);
      goto LAB_10007e39;
    }
    goto LAB_10007e34;
  }
  goto LAB_10007ccf;
code_r0x10007ce9:
  pUVar5 = pUVar5 + 0xc;
  iVar12 = iVar12 + 1;
  if (0x1000da3f < (int)pUVar5) goto code_r0x10007cf4;
  goto LAB_10007ce5;
code_r0x10007cf4:
  BVar6 = GetCPInfo(CodePage,&local_1c);
  uVar8 = 1;
  if (BVar6 == 1) {
    DAT_1000e844 = 0;
    puVar15 = &DAT_1000e740;
    for (iVar12 = 0x40; iVar12 != 0; iVar12 = iVar12 + -1) {
      *puVar15 = 0;
      puVar15 = puVar15 + 1;
    }
    *(undefined1 *)puVar15 = 0;
    if (local_1c.MaxCharSize < 2) {
      _DAT_1000e63c = 0;
      DAT_1000e628 = CodePage;
    }
    else {
      DAT_1000e628 = CodePage;
      if (local_1c.LeadByte[0] != '\0') {
        pBVar9 = local_1c.LeadByte + 1;
        do {
          bVar3 = *pBVar9;
          if (bVar3 == 0) break;
          for (uVar7 = (uint)pBVar9[-1]; uVar7 <= bVar3; uVar7 = uVar7 + 1) {
            pbVar13 = (byte *)((int)&DAT_1000e740 + uVar7 + 1);
            *pbVar13 = *pbVar13 | 4;
          }
          pBVar1 = pBVar9 + 1;
          pBVar9 = pBVar9 + 2;
        } while (*pBVar1 != 0);
      }
      do {
        pbVar13 = (byte *)((int)&DAT_1000e740 + uVar8 + 1);
        *pbVar13 = *pbVar13 | 8;
        uVar8 = uVar8 + 1;
      } while (uVar8 < 0xff);
      DAT_1000e844 = FUN_10007e9f(CodePage);
      _DAT_1000e63c = 1;
    }
    DAT_1000e630 = 0;
    DAT_1000e634 = 0;
    DAT_1000e638 = 0;
  }
  else {
    if (DAT_1000e488 == 0) {
      uVar14 = 0xffffffff;
      goto LAB_10007e46;
    }
LAB_10007e34:
    FUN_10007ed2();
  }
LAB_10007e39:
  FUN_10007efb();
LAB_10007ccf:
  uVar14 = 0;
LAB_10007e46:
  FUN_100068e8(0x19);
  return uVar14;
}


// ==== FUN_10007e55 @ 10007e55 ====

int __cdecl FUN_10007e55(int param_1)

{
  int iVar1;
  bool bVar2;
  
  if (param_1 == -2) {
    DAT_1000e488 = 1;
                    /* WARNING: Could not recover jumptable at 0x10007e6f. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetOEMCP();
    return iVar1;
  }
  if (param_1 == -3) {
    DAT_1000e488 = 1;
                    /* WARNING: Could not recover jumptable at 0x10007e84. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetACP();
    return iVar1;
  }
  bVar2 = param_1 == -4;
  if (bVar2) {
    param_1 = DAT_1000e4d4;
  }
  DAT_1000e488 = (uint)bVar2;
  return param_1;
}


// ==== FUN_10007e9f @ 10007e9f ====

undefined4 __cdecl FUN_10007e9f(int param_1)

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


// ==== FUN_10007ed2 @ 10007ed2 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10007ed2(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  puVar2 = &DAT_1000e740;
  for (iVar1 = 0x40; iVar1 != 0; iVar1 = iVar1 + -1) {
    *puVar2 = 0;
    puVar2 = puVar2 + 1;
  }
  *(undefined1 *)puVar2 = 0;
  DAT_1000e628 = 0;
  _DAT_1000e63c = 0;
  DAT_1000e844 = 0;
  DAT_1000e630 = 0;
  DAT_1000e634 = 0;
  DAT_1000e638 = 0;
  return;
}


// ==== FUN_10007efb @ 10007efb ====

void FUN_10007efb(void)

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
  
  BVar2 = GetCPInfo(DAT_1000e628,&local_18);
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
    FUN_1000871d(1,local_118,0x100,local_518,DAT_1000e628,DAT_1000e844,0);
    FUN_10008866(DAT_1000e844,0x100,local_118,0x100,local_218,0x100,DAT_1000e628,0);
    FUN_10008866(DAT_1000e844,0x200,local_118,0x100,local_318,0x100,DAT_1000e628,0);
    uVar3 = 0;
    puVar7 = local_518;
    do {
      if ((*puVar7 & 1) == 0) {
        if ((*puVar7 & 2) != 0) {
          pbVar1 = (byte *)((int)&DAT_1000e740 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          uVar8 = *(undefined1 *)((int)local_318 + uVar3);
          goto LAB_10008007;
        }
        (&DAT_1000e640)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_1000e740 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        uVar8 = *(undefined1 *)((int)local_218 + uVar3);
LAB_10008007:
        (&DAT_1000e640)[uVar3] = uVar8;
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
          pbVar1 = (byte *)((int)&DAT_1000e740 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          cVar4 = (char)uVar3 + -0x20;
          goto LAB_10008051;
        }
        (&DAT_1000e640)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_1000e740 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        cVar4 = (char)uVar3 + ' ';
LAB_10008051:
        (&DAT_1000e640)[uVar3] = cVar4;
      }
      uVar3 = uVar3 + 1;
    } while (uVar3 < 0x100);
  }
  return;
}


// ==== FUN_10008080 @ 10008080 ====

void FUN_10008080(void)

{
  if (DAT_1000e988 == 0) {
    FUN_10007ca8(-3);
    DAT_1000e988 = 1;
  }
  return;
}


// ==== FUN_100080a0 @ 100080a0 ====

undefined4 * __cdecl FUN_100080a0(undefined4 *param_1,undefined4 *param_2,uint param_3)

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
          goto switchD_10008257_caseD_2;
        case 3:
          goto switchD_10008257_caseD_3;
        }
        goto switchD_10008257_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_10008257_caseD_0;
      case 1:
        goto switchD_10008257_caseD_1;
      case 2:
        goto switchD_10008257_caseD_2;
      case 3:
        goto switchD_10008257_caseD_3;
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
              goto switchD_10008257_caseD_2;
            case 3:
              goto switchD_10008257_caseD_3;
            }
            goto switchD_10008257_caseD_1;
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
              goto switchD_10008257_caseD_2;
            case 3:
              goto switchD_10008257_caseD_3;
            }
            goto switchD_10008257_caseD_1;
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
              goto switchD_10008257_caseD_2;
            case 3:
              goto switchD_10008257_caseD_3;
            }
            goto switchD_10008257_caseD_1;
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
switchD_10008257_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_10008257_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_10008257_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_10008257_caseD_0:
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
        goto switchD_100080d5_caseD_2;
      case 3:
        goto switchD_100080d5_caseD_3;
      }
      goto switchD_100080d5_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_100080d5_caseD_0;
    case 1:
      goto switchD_100080d5_caseD_1;
    case 2:
      goto switchD_100080d5_caseD_2;
    case 3:
      goto switchD_100080d5_caseD_3;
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
            goto switchD_100080d5_caseD_2;
          case 3:
            goto switchD_100080d5_caseD_3;
          }
          goto switchD_100080d5_caseD_1;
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
            goto switchD_100080d5_caseD_2;
          case 3:
            goto switchD_100080d5_caseD_3;
          }
          goto switchD_100080d5_caseD_1;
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
            goto switchD_100080d5_caseD_2;
          case 3:
            goto switchD_100080d5_caseD_3;
          }
          goto switchD_100080d5_caseD_1;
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
switchD_100080d5_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_100080d5_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_100080d5_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_100080d5_caseD_0:
  return param_1;
}


// ==== FUN_100083d5 @ 100083d5 ====

int __cdecl FUN_100083d5(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  HMODULE hModule;
  int iVar1;
  
  iVar1 = 0;
  if (DAT_1000e48c == (FARPROC)0x0) {
    hModule = LoadLibraryA("user32.dll");
    if (hModule != (HMODULE)0x0) {
      DAT_1000e48c = GetProcAddress(hModule,"MessageBoxA");
      if (DAT_1000e48c != (FARPROC)0x0) {
        DAT_1000e490 = GetProcAddress(hModule,"GetActiveWindow");
        DAT_1000e494 = GetProcAddress(hModule,"GetLastActivePopup");
        goto LAB_10008424;
      }
    }
    iVar1 = 0;
  }
  else {
LAB_10008424:
    if (DAT_1000e490 != (FARPROC)0x0) {
      iVar1 = (*DAT_1000e490)();
      if ((iVar1 != 0) && (DAT_1000e494 != (FARPROC)0x0)) {
        iVar1 = (*DAT_1000e494)(iVar1);
      }
    }
    iVar1 = (*DAT_1000e48c)(iVar1,param_1,param_2,param_3);
  }
  return iVar1;
}


// ==== _strncpy @ 10008460 ====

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
        goto joined_r0x1000849e;
      }
    }
    do {
      if (((uint)puVar5 & 3) == 0) {
        uVar4 = _Count >> 2;
        cVar3 = '\0';
        if (uVar4 == 0) goto LAB_100084db;
        goto LAB_10008549;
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
joined_r0x10008545:
          while( true ) {
            uVar4 = uVar4 - 1;
            puVar5 = puVar5 + 1;
            if (uVar4 == 0) break;
LAB_10008549:
            *puVar5 = 0;
          }
          cVar3 = '\0';
          _Count = _Count & 3;
          if (_Count != 0) goto LAB_100084db;
          return _Dest;
        }
        if ((char)(uVar2 >> 8) == '\0') {
          *puVar5 = uVar2 & 0xff;
          goto joined_r0x10008545;
        }
        if ((uVar2 & 0xff0000) == 0) {
          *puVar5 = uVar2 & 0xffff;
          goto joined_r0x10008545;
        }
        if ((uVar2 & 0xff000000) == 0) {
          *puVar5 = uVar2;
          goto joined_r0x10008545;
        }
      }
      *puVar5 = uVar2;
      puVar5 = puVar5 + 1;
      uVar4 = uVar4 - 1;
joined_r0x1000849e:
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
LAB_100084db:
        *(char *)puVar5 = cVar3;
        puVar5 = (uint *)((int)puVar5 + 1);
      }
      return _Dest;
    }
    _Count = _Count - 1;
  } while (_Count != 0);
  return _Dest;
}


// ==== FUN_1000855e @ 1000855e ====

undefined4 __cdecl FUN_1000855e(DWORD *param_1)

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
    puVar7 = &DAT_1000e498;
    pcVar6 = DAT_1000e498;
LAB_100085e4:
    bVar1 = true;
    FUN_10006887(1);
    pDVar2 = param_1;
  }
  else {
    if (((param_1 != (DWORD *)0x4) && (param_1 != (DWORD *)0x8)) && (param_1 != (DWORD *)0xb)) {
      if (param_1 == (DWORD *)0xf) {
        puVar7 = &DAT_1000e4a4;
        pcVar6 = DAT_1000e4a4;
      }
      else if (param_1 == (DWORD *)0x15) {
        puVar7 = &DAT_1000e49c;
        pcVar6 = DAT_1000e49c;
      }
      else {
        if (param_1 != (DWORD *)0x16) {
          return 0xffffffff;
        }
        puVar7 = &DAT_1000e4a0;
        pcVar6 = DAT_1000e4a0;
      }
      goto LAB_100085e4;
    }
    pDVar2 = FUN_10003f51();
    uVar3 = FUN_100086e0((int)param_1,pDVar2[0x14]);
    puVar7 = (undefined4 *)(uVar3 + 8);
    pcVar6 = (code *)*puVar7;
  }
  if (pcVar6 == (code *)0x1) {
    if (!bVar1) {
      return 0;
    }
    FUN_100068e8(1);
    return 0;
  }
  if (pcVar6 == (code *)0x0) {
    if (bVar1) {
      FUN_100068e8(1);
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
      goto LAB_10008658;
    }
  }
  else {
LAB_10008658:
    if (param_1 == (DWORD *)0x8) {
      if (DAT_1000d6e8 < DAT_1000d6ec + DAT_1000d6e8) {
        iVar4 = DAT_1000d6e8 * 0xc;
        iVar5 = DAT_1000d6e8;
        do {
          iVar4 = iVar4 + 0xc;
          *(undefined4 *)((pDVar2[0x14] - 4) + iVar4) = 0;
          iVar5 = iVar5 + 1;
        } while (iVar5 < DAT_1000d6ec + DAT_1000d6e8);
      }
      goto LAB_10008696;
    }
  }
  *puVar7 = 0;
LAB_10008696:
  if (bVar1) {
    FUN_100068e8(1);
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


// ==== FUN_100086e0 @ 100086e0 ====

uint __cdecl FUN_100086e0(int param_1,uint param_2)

{
  int *piVar1;
  uint uVar2;
  uint uVar3;
  
  uVar2 = param_2;
  if (*(int *)(param_2 + 4) != param_1) {
    uVar3 = param_2;
    do {
      uVar2 = uVar3 + 0xc;
      if (param_2 + DAT_1000d6f4 * 0xc <= uVar2) break;
      piVar1 = (int *)(uVar3 + 0x10);
      uVar3 = uVar2;
    } while (*piVar1 != param_1);
  }
  if ((param_2 + DAT_1000d6f4 * 0xc <= uVar2) || (*(int *)(uVar2 + 4) != param_1)) {
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_1000871d @ 1000871d ====

BOOL __cdecl
FUN_1000871d(DWORD param_1,LPCSTR param_2,int param_3,LPWORD param_4,UINT param_5,LCID param_6,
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
  puStack_c = &DAT_1000b668;
  pcStack_10 = FUN_10005864;
  local_14 = ExceptionList;
  local_1c = &stack0xffffffc8;
  iVar3 = DAT_1000e4ac;
  ExceptionList = &local_14;
  puVar1 = &stack0xffffffc8;
  if (DAT_1000e4ac == 0) {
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
  DAT_1000e4ac = iVar3;
  if (DAT_1000e4ac != 2) {
    if (DAT_1000e4ac == 1) {
      if (param_5 == 0) {
        param_5 = DAT_1000e4d4;
      }
      iVar3 = MultiByteToWideChar(param_5,(-(uint)(param_7 != 0) & 8) + 1,param_2,param_3,
                                  (LPWSTR)0x0,0);
      if (iVar3 != 0) {
        local_8 = 0;
        FUN_10009950();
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
    param_6 = DAT_1000e4c4;
  }
  BVar2 = GetStringTypeA(param_6,param_1,param_2,param_3,param_4);
  ExceptionList = local_14;
  return BVar2;
}


// ==== FUN_10008816 @ 10008816 ====

undefined4 FUN_10008816(void)

{
  return 1;
}


// ==== FUN_1000881a @ 1000881a ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */
/* WARNING: Removing unreachable block (ram,0x10008829) */
/* WARNING: Removing unreachable block (ram,0x10008842) */

undefined4 FUN_1000881a(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_10008866 @ 10008866 ====

int __cdecl
FUN_10008866(LCID param_1,uint param_2,char *param_3,int param_4,LPWSTR param_5,int param_6,
            UINT param_7,int param_8)

{
  int iVar1;
  int iVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_1000b678;
  pcStack_10 = FUN_10005864;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  if (DAT_1000e4dc == 0) {
    ExceptionList = &local_14;
    iVar1 = LCMapStringW(0,0x100,L"",1,(LPWSTR)0x0,0);
    if (iVar1 == 0) {
      iVar1 = LCMapStringA(0,0x100,"",1,(LPSTR)0x0,0);
      if (iVar1 == 0) {
        ExceptionList = local_14;
        return 0;
      }
      DAT_1000e4dc = 2;
    }
    else {
      DAT_1000e4dc = 1;
    }
  }
  if (0 < param_4) {
    param_4 = FUN_10008a8a(param_3,param_4);
  }
  if (DAT_1000e4dc == 2) {
    iVar1 = LCMapStringA(param_1,param_2,param_3,param_4,(LPSTR)param_5,param_6);
    ExceptionList = local_14;
    return iVar1;
  }
  if (DAT_1000e4dc == 1) {
    if (param_7 == 0) {
      param_7 = DAT_1000e4d4;
    }
    iVar1 = MultiByteToWideChar(param_7,(-(uint)(param_8 != 0) & 8) + 1,param_3,param_4,(LPWSTR)0x0,
                                0);
    if (iVar1 != 0) {
      local_8 = 0;
      FUN_10009950();
      local_8 = 0xffffffff;
      if ((&stack0x00000000 != (undefined1 *)0x3c) &&
         (iVar2 = MultiByteToWideChar(param_7,1,param_3,param_4,(LPWSTR)&stack0xffffffc4,iVar1),
         iVar2 != 0)) {
        iVar2 = LCMapStringW(param_1,param_2,(LPCWSTR)&stack0xffffffc4,iVar1,(LPWSTR)0x0,0);
        if (iVar2 != 0) {
          if ((param_2 & 0x400) == 0) {
            local_8 = 1;
            FUN_10009950();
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


// ==== FUN_10008976 @ 10008976 ====

undefined4 FUN_10008976(void)

{
  return 1;
}


// ==== FUN_1000897a @ 1000897a ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

int FUN_1000897a(void)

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
    *(undefined4 *)(iVar2 + -0x1c) = 0x100089a3;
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
      *(undefined4 *)(puVar4 + -0x1c) = 0x100089b9;
      iVar2 = LCMapStringW(*(LCID *)(puVar4 + -0x18),*(DWORD *)(puVar4 + -0x14),
                           *(LPCWSTR *)(puVar4 + -0x10),*(int *)(puVar4 + -0xc),
                           *(LPWSTR *)(puVar4 + -8),*(int *)(puVar4 + -4));
      *(int *)(unaff_EBP + -0x28) = iVar2;
      if (iVar2 != 0) {
        if ((*(byte *)(unaff_EBP + 0xd) & 4) == 0) {
          *(undefined4 *)(unaff_EBP + -4) = 1;
          *(undefined4 *)(puVar5 + -4) = 0x10008a1c;
          FUN_10009950();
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
            *(undefined4 *)(puVar5 + -0x1c) = 0x10008a54;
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
              *(undefined4 *)(puVar6 + -0x24) = 0x10008a79;
              iVar2 = WideCharToMultiByte(*(UINT *)(puVar6 + -0x20),*(DWORD *)(puVar6 + -0x1c),
                                          *(LPCWSTR *)(puVar6 + -0x18),*(int *)(puVar6 + -0x14),
                                          *(LPSTR *)(puVar6 + -0x10),*(int *)(puVar6 + -0xc),
                                          *(LPCSTR *)(puVar6 + -8),*(LPBOOL *)(puVar6 + -4));
              iVar3 = iVar2;
              goto joined_r0x10008a7d;
            }
          }
        }
        else {
          if (*(int *)(unaff_EBP + 0x1c) == 0) goto LAB_100089f6;
          if (iVar2 <= *(int *)(unaff_EBP + 0x1c)) {
            *(undefined4 *)(puVar5 + -4) = *(undefined4 *)(unaff_EBP + 0x1c);
            *(undefined4 *)(puVar5 + -8) = *(undefined4 *)(unaff_EBP + 0x18);
            *(undefined4 *)(puVar5 + -0xc) = uVar1;
            *(undefined4 *)(puVar5 + -0x10) = *(undefined4 *)(unaff_EBP + -0x24);
            *(undefined4 *)(puVar5 + -0x14) = *(undefined4 *)(unaff_EBP + 0xc);
            *(undefined4 *)(puVar5 + -0x18) = *(undefined4 *)(unaff_EBP + 8);
            *(undefined4 *)(puVar5 + -0x1c) = 0x100089ec;
            iVar3 = LCMapStringW(*(LCID *)(puVar5 + -0x18),*(DWORD *)(puVar5 + -0x14),
                                 *(LPCWSTR *)(puVar5 + -0x10),*(int *)(puVar5 + -0xc),
                                 *(LPWSTR *)(puVar5 + -8),*(int *)(puVar5 + -4));
joined_r0x10008a7d:
            if (iVar3 != 0) goto LAB_100089f6;
          }
        }
      }
    }
  }
  iVar2 = 0;
LAB_100089f6:
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return iVar2;
}


// ==== FUN_10008a2a @ 10008a2a ====

undefined4 FUN_10008a2a(void)

{
  return 1;
}


// ==== FUN_10008a2e @ 10008a2e ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */
/* WARNING: Removing unreachable block (ram,0x10008a40) */
/* WARNING: Removing unreachable block (ram,0x10008a58) */
/* WARNING: Removing unreachable block (ram,0x10008a63) */
/* WARNING: Removing unreachable block (ram,0x10008a5f) */
/* WARNING: Removing unreachable block (ram,0x10008a69) */
/* WARNING: Removing unreachable block (ram,0x10008a83) */

undefined4 FUN_10008a2e(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_10008a8a @ 10008a8a ====

int __cdecl FUN_10008a8a(char *param_1,int param_2)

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


// ==== FUN_10008ab5 @ 10008ab5 ====

undefined4 __cdecl FUN_10008ab5(uint param_1,uint param_2,uint *param_3)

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


// ==== ___add_12 @ 10008ad6 ====

/* Library Function - Single Match
    ___add_12
   
   Library: Visual Studio 2003 Release */

void __cdecl ___add_12(uint *param_1,uint *param_2)

{
  int iVar1;
  
  iVar1 = FUN_10008ab5(*param_1,*param_2,param_1);
  if (iVar1 != 0) {
    iVar1 = FUN_10008ab5(param_1[1],1,param_1 + 1);
    if (iVar1 != 0) {
      param_1[2] = param_1[2] + 1;
    }
  }
  iVar1 = FUN_10008ab5(param_1[1],param_2[1],param_1 + 1);
  if (iVar1 != 0) {
    param_1[2] = param_1[2] + 1;
  }
  FUN_10008ab5(param_1[2],param_2[2],param_1 + 2);
  return;
}


// ==== FUN_10008b34 @ 10008b34 ====

void __cdecl FUN_10008b34(uint *param_1)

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


// ==== FUN_10008b62 @ 10008b62 ====

void __cdecl FUN_10008b62(uint *param_1)

{
  uint uVar1;
  
  uVar1 = param_1[1];
  param_1[1] = uVar1 >> 1 | param_1[2] << 0x1f;
  param_1[2] = param_1[2] >> 1;
  *param_1 = *param_1 >> 1 | uVar1 << 0x1f;
  return;
}


// ==== FUN_10008b8f @ 10008b8f ====

void __cdecl FUN_10008b8f(char *param_1,int param_2,uint *param_3)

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
      FUN_10008b34(puVar1);
      FUN_10008b34(puVar1);
      ___add_12(puVar1,&local_14);
      FUN_10008b34(puVar1);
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
    FUN_10008b34(puVar1);
    local_8 = local_8 + 0xffff;
  }
  *(undefined2 *)((int)puVar1 + 10) = (undefined2)local_8;
  return;
}


// ==== FUN_10008c56 @ 10008c56 ====

undefined4 __thiscall
FUN_10008c56(void *this,ushort *param_1,int *param_2,byte *param_3,int param_4,int param_5,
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
LAB_10008cad:
  local_14 = iVar5;
  pbVar7 = pbVar8;
  iVar5 = 1;
  bVar6 = *pbVar7;
  pbVar8 = pbVar7 + 1;
  iVar2 = local_14;
  switch(iVar9) {
  case 0:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) {
LAB_10008cca:
      local_14 = iVar2;
      iVar9 = 3;
      goto LAB_10008eef;
    }
    if (bVar6 == DAT_1000d6fc) goto LAB_10008cd9;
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
      if (bVar6 != 0x30) goto LAB_10008fc9;
    }
    goto LAB_10008cad;
  case 1:
    local_14 = 1;
    if (('0' < (char)bVar6) && (iVar2 = iVar5, (char)bVar6 < ':')) goto LAB_10008cca;
    iVar9 = iVar1;
    if (bVar6 != DAT_1000d6fc) {
      iVar9 = iVar5;
      if ((bVar6 == 0x2b) || (iVar9 = local_14, bVar6 == 0x2d)) goto LAB_10008d5e;
      iVar9 = iVar5;
      local_14 = iVar5;
      if (bVar6 != 0x30) goto LAB_10008d37;
    }
    goto LAB_10008cad;
  case 2:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) goto LAB_10008cca;
    if (bVar6 == DAT_1000d6fc) {
LAB_10008cd9:
      iVar9 = 5;
      iVar5 = local_14;
    }
    else {
      iVar9 = iVar5;
      pbVar7 = param_3;
      iVar5 = local_14;
      if (bVar6 != 0x30) goto LAB_10008fce;
    }
    goto LAB_10008cad;
  case 3:
    local_14 = iVar5;
    while( true ) {
      if (DAT_1000d6f8 < 2) {
        uVar3 = (byte)PTR_DAT_1000d704[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_1000d704;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_10006a7a(this,(uint)bVar6,4);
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
    if (bVar6 != DAT_1000d6fc) goto LAB_10008e4b;
    goto LAB_10008cad;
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
      if (DAT_1000d6f8 < 2) {
        uVar3 = (byte)PTR_DAT_1000d704[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_1000d704;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_10006a7a(this,(uint)bVar6,4);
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
LAB_10008e4b:
    iVar9 = local_14;
    if ((bVar6 == 0x2b) || (bVar6 == 0x2d)) {
LAB_10008d5e:
      local_14 = iVar9;
      iVar9 = 0xb;
      pbVar8 = pbVar8 + -1;
      iVar5 = local_14;
    }
    else {
LAB_10008d37:
      if (((char)bVar6 < 'D') ||
         (('E' < (char)bVar6 && (((char)bVar6 < 'd' || ('e' < (char)bVar6)))))) goto LAB_10008fc9;
      iVar9 = 6;
      iVar5 = local_14;
    }
    goto LAB_10008cad;
  case 5:
    local_28 = iVar5;
    if (DAT_1000d6f8 < 2) {
      uVar3 = (byte)PTR_DAT_1000d704[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_1000d704;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_10006a7a(this,(uint)bVar6,4);
      this = pbVar7;
    }
    iVar9 = iVar1;
    pbVar7 = param_3;
    if (uVar3 != 0) goto LAB_10008eef;
    goto LAB_10008fce;
  case 6:
    pbVar7 = pbVar7 + -1;
    this = pbVar7;
    param_3 = pbVar7;
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      if (bVar6 == 0x2b) goto LAB_10008f24;
      if (bVar6 == 0x2d) goto LAB_10008f18;
      if (bVar6 != 0x30) goto LAB_10008fce;
LAB_10008ebd:
      iVar9 = 8;
      iVar5 = local_14;
      goto LAB_10008cad;
    }
    break;
  case 7:
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      pbVar7 = param_3;
      if (bVar6 == 0x30) goto LAB_10008ebd;
      goto LAB_10008fce;
    }
    break;
  case 8:
    local_24 = 1;
    while (bVar6 == 0x30) {
      bVar6 = *pbVar8;
      pbVar8 = pbVar8 + 1;
    }
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) goto LAB_10008fc9;
    break;
  case 9:
    local_24 = 1;
    pbVar7 = (byte *)0x0;
    goto LAB_10008f4f;
  default:
    goto switchD_10008cb9_caseD_a;
  case 0xb:
    if (param_7 != 0) {
      if (bVar6 == 0x2b) {
LAB_10008f24:
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      else {
        param_3 = pbVar7;
        if (bVar6 != 0x2d) goto LAB_10008fce;
LAB_10008f18:
        local_1c = -1;
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      goto LAB_10008cad;
    }
    iVar9 = 10;
    pbVar8 = pbVar7;
switchD_10008cb9_caseD_a:
    pbVar7 = pbVar8;
    iVar5 = local_14;
    if (iVar9 != 10) goto LAB_10008cad;
    goto LAB_10008fce;
  }
  iVar9 = 9;
LAB_10008eef:
  pbVar8 = pbVar8 + -1;
  iVar5 = local_14;
  goto LAB_10008cad;
LAB_10008f4f:
  if (DAT_1000d6f8 < 2) {
    uVar3 = (byte)PTR_DAT_1000d704[(uint)bVar6 * 2] & 4;
    this = PTR_DAT_1000d704;
  }
  else {
    pbVar10 = (byte *)0x4;
    uVar3 = FUN_10006a7a(this,(uint)bVar6,4);
    this = pbVar10;
  }
  if (uVar3 == 0) goto LAB_10008f99;
  this = (void *)(int)(char)bVar6;
  pbVar7 = (byte *)((int)this + (int)pbVar7 * 10 + -0x30);
  if (0x1450 < (int)pbVar7) goto LAB_10008f91;
  bVar6 = *pbVar8;
  pbVar8 = pbVar8 + 1;
  goto LAB_10008f4f;
LAB_10008f91:
  pbVar7 = (byte *)0x1451;
LAB_10008f99:
  while( true ) {
    local_20 = pbVar7;
    if (DAT_1000d6f8 < 2) {
      uVar3 = (byte)PTR_DAT_1000d704[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_1000d704;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_10006a7a(this,(uint)bVar6,4);
      this = pbVar7;
    }
    if (uVar3 == 0) break;
    bVar6 = *pbVar8;
    pbVar8 = pbVar8 + 1;
    pbVar7 = local_20;
  }
LAB_10008fc9:
  pbVar7 = pbVar8 + -1;
LAB_10008fce:
  *param_2 = (int)pbVar7;
  if (local_14 == 0) {
    local_44 = 0;
    local_3a = 0;
    local_3e = (byte *)0x0;
    param_3 = (byte *)0x0;
    local_18 = 4;
    goto LAB_100090dc;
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
    FUN_10008b8f(local_60,local_8,(uint *)&local_44);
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
        FUN_10009c5a((int *)&local_44,(uint)pbVar8,param_4);
        param_3 = (byte *)CONCAT22(uStack_40,uStack_42);
        goto LAB_10009061;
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
LAB_10009061:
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
LAB_100090dc:
  *(byte **)(param_1 + 3) = local_3e;
  *(byte **)(param_1 + 1) = param_3;
  param_1[5] = local_3a | (ushort)local_2c;
  *param_1 = local_44;
  return local_18;
}


// ==== FUN_10009127 @ 10009127 ====

undefined4 __cdecl
FUN_10009127(uint param_1,uint param_2,uint param_3,int param_4,byte param_5,short *param_6)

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
          if ((param_2 != 0x80000000) || (param_1 != 0)) goto LAB_1000921c;
          pcVar11 = "1#INF";
        }
        else {
          if (param_1 != 0) {
LAB_1000921c:
            pcVar11 = "1#QNAN";
            goto LAB_10009221;
          }
          pcVar11 = "1#IND";
        }
        FUN_100071a0((uint *)(param_6 + 2),(uint *)pcVar11);
        *(undefined1 *)((int)psVar3 + 3) = 5;
      }
      else {
        pcVar11 = "1#SNAN";
LAB_10009221:
        FUN_100071a0((uint *)(param_6 + 2),(uint *)pcVar11);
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
    FUN_10009c5a((int *)&local_14,-(int)sVar8,1);
    if (0x3ffe < CONCAT11(cStack_9,local_a)) {
      sVar8 = sVar8 + 1;
      FUN_10009a3a((int *)&local_14,(int *)&local_20);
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
        FUN_10008b34((uint *)&local_14);
        param_6 = (short *)((int)param_6 + -1);
      } while (param_6 != (short *)0x0);
      if (iVar9 < 0) {
        param_6 = (short *)0x0;
        for (uVar5 = -iVar9 & 0xff; uVar5 != 0; uVar5 = uVar5 - 1) {
          FUN_10008b62((uint *)&local_14);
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
          FUN_10008b34((uint *)&local_14);
          FUN_10008b34((uint *)&local_14);
          ___add_12((uint *)&local_14,&param_1);
          FUN_10008b34((uint *)&local_14);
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
            if (psVar1 <= psVar7) goto LAB_10009379;
            break;
          }
          *(char *)psVar7 = '0';
        }
        psVar7 = (short *)((int)psVar7 + 1);
        *psVar3 = *psVar3 + 1;
LAB_10009379:
        *(char *)psVar7 = (char)*psVar7 + '\x01';
LAB_1000937b:
        cVar4 = ((char)psVar7 - (char)psVar3) + -3;
        *(char *)((int)psVar3 + 3) = cVar4;
        *(undefined1 *)(cVar4 + 4 + (int)psVar3) = 0;
        return local_8;
      }
      for (; psVar1 <= psVar7; psVar7 = (short *)((int)psVar7 + -1)) {
        if ((char)*psVar7 != '0') {
          if (psVar1 <= psVar7) goto LAB_1000937b;
          break;
        }
      }
      *psVar3 = 0;
      *(undefined1 *)(psVar3 + 1) = 0x20;
      *(undefined1 *)((int)psVar3 + 3) = 1;
      *(char *)psVar1 = '0';
      goto LAB_100093b1;
    }
  }
  *psVar3 = 0;
  *(undefined1 *)(psVar3 + 1) = 0x20;
  *(undefined1 *)((int)psVar3 + 3) = 1;
  *(undefined1 *)(psVar3 + 2) = 0x30;
LAB_100093b1:
  *(undefined1 *)((int)psVar3 + 5) = 0;
  return 1;
}


// ==== FUN_100093ba @ 100093ba ====

void __cdecl
FUN_100093ba(uint *param_1,uint *param_2,uint param_3,uint param_4,undefined8 *param_5,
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
  uVar3 = FUN_100098af();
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
        goto LAB_1000952f;
      }
      uVar3 = *param_1 & 0xfffffffe | 2;
    }
    *param_1 = uVar3;
  }
LAB_1000952f:
  uVar3 = *puVar1 & 0x300;
  if (uVar3 == 0) {
    uVar3 = *param_1 & 0xffffffeb | 8;
LAB_10009565:
    *param_1 = uVar3;
  }
  else {
    if (uVar3 == 0x200) {
      uVar3 = *param_1 & 0xffffffe7 | 4;
      goto LAB_10009565;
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
  FUN_100098bd();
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
        goto LAB_1000963a;
      }
      uVar3 = *puVar1 & 0xfffffbff | 0x800;
    }
    *puVar1 = uVar3;
  }
LAB_1000963a:
  uVar3 = *param_1 >> 2 & 7;
  if (uVar3 == 0) {
    uVar3 = *puVar1 & 0xfffff3ff | 0x300;
  }
  else {
    if (uVar3 != 1) {
      if (uVar3 == 2) {
        *puVar1 = *puVar1 & 0xfffff3ff;
      }
      goto LAB_10009663;
    }
    uVar3 = *puVar1 & 0xfffff3ff | 0x200;
  }
  *puVar1 = uVar3;
LAB_10009663:
  *puVar2 = *(undefined8 *)(param_1 + 0x10);
  return;
}


// ==== FUN_1000966d @ 1000966d ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

bool __cdecl FUN_1000966d(uint param_1,double *param_2,uint param_3)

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
    FUN_100098ef();
    uVar3 = param_1 & 0x17;
    goto LAB_10009862;
  }
  if (((param_1 & 4) != 0) && ((param_3 & 4) != 0)) {
    FUN_100098ef();
    uVar3 = param_1 & 0x1b;
    goto LAB_10009862;
  }
  if (((param_1 & 1) == 0) || ((param_3 & 8) == 0)) {
    if (((param_1 & 2) != 0) && ((param_3 & 0x10) != 0)) {
      bVar4 = (param_1 & 0x10) != 0;
      dVar1 = *param_2;
      if (dVar1 != _DAT_1000b2e8) {
        fVar5 = FUN_10009cff(SUB84(dVar1,0),(uint)((ulonglong)dVar1 >> 0x20),&local_8);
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
          if ((double)fVar5 < _DAT_1000b2e8) {
            local_10 = -local_10;
          }
        }
        *param_2 = local_10;
        bVar2 = bVar4;
      }
      if (bVar2) {
        FUN_100098ef();
      }
      uVar3 = param_1 & 0x1d;
    }
    goto LAB_10009862;
  }
  FUN_100098ef();
  uVar3 = param_3 & 0xc00;
  dVar1 = _DAT_1000ddb0;
  if (uVar3 == 0) {
    if (*param_2 <= _DAT_1000b2e8) {
      dVar1 = -_DAT_1000ddb0;
    }
LAB_10009782:
    *param_2 = dVar1;
  }
  else {
    if (uVar3 == 0x400) {
      dVar1 = _DAT_1000ddc0;
      if (*param_2 <= _DAT_1000b2e8) {
        dVar1 = -_DAT_1000ddb0;
      }
      goto LAB_10009782;
    }
    if (uVar3 == 0x800) {
      if (*param_2 <= _DAT_1000b2e8) {
        dVar1 = -_DAT_1000ddc0;
      }
      goto LAB_10009782;
    }
    if (uVar3 == 0xc00) {
      dVar1 = _DAT_1000ddc0;
      if (*param_2 <= _DAT_1000b2e8) {
        dVar1 = -_DAT_1000ddc0;
      }
      goto LAB_10009782;
    }
  }
  uVar3 = param_1 & 0x1e;
LAB_10009862:
  if (((param_1 & 0x10) != 0) && ((param_3 & 0x20) != 0)) {
    FUN_100098ef();
    uVar3 = uVar3 & 0xffffffef;
  }
  return uVar3 == 0;
}


// ==== FUN_10009884 @ 10009884 ====

void __cdecl FUN_10009884(int param_1)

{
  DWORD *pDVar1;
  
  if (param_1 == 1) {
    pDVar1 = FUN_10009945();
    *pDVar1 = 0x21;
  }
  else if ((1 < param_1) && (param_1 < 4)) {
    pDVar1 = FUN_10009945();
    *pDVar1 = 0x22;
    return;
  }
  return;
}


// ==== FUN_100098ac @ 100098ac ====

undefined4 FUN_100098ac(void)

{
  return 0;
}


// ==== FUN_100098af @ 100098af ====

int FUN_100098af(void)

{
  short in_FPUStatusWord;
  
  return (int)in_FPUStatusWord;
}


// ==== FUN_100098bd @ 100098bd ====

int FUN_100098bd(void)

{
  short in_FPUStatusWord;
  
  return (int)in_FPUStatusWord;
}


// ==== FUN_100098cc @ 100098cc ====

int FUN_100098cc(void)

{
  short in_FPUControlWord;
  
  return (int)in_FPUControlWord;
}


// ==== FUN_100098ef @ 100098ef ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_100098ef(void)

{
  return;
}


// ==== FUN_10009945 @ 10009945 ====

DWORD * FUN_10009945(void)

{
  DWORD *pDVar1;
  
  pDVar1 = FUN_10003f51();
  return pDVar1 + 2;
}


// ==== FUN_10009950 @ 10009950 ====

/* WARNING: Unable to track spacebase fully for stack */

void FUN_10009950(void)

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


// ==== FUN_10009980 @ 10009980 ====

int __cdecl FUN_10009980(byte *param_1,byte *param_2)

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


// ==== _strncmp @ 100099c0 ====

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


// ==== FUN_10009a00 @ 10009a00 ====

byte * __cdecl FUN_10009a00(byte *param_1,byte *param_2)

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


// ==== FUN_10009a3a @ 10009a3a ====

void __cdecl FUN_10009a3a(int *param_1,int *param_2)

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
LAB_10009add:
      piVar4[2] = 0;
      piVar4[1] = 0;
      *piVar4 = 0;
      return;
    }
    if (((uVar6 != 0) || (piVar1 = (int *)((int)piVar1 + 1), (param_1[2] & 0x7fffffffU) != 0)) ||
       ((uVar6 = 0, param_1[1] != 0 || (*param_1 != 0)))) {
      param_1 = piVar1;
      if (((uVar9 == 0) && (param_1 = (int *)((int)param_1 + 1), (param_2[2] & 0x7fffffffU) == 0))
         && ((param_2[1] == 0 && (*param_2 == 0)))) goto LAB_10009add;
      local_14 = 0;
      local_8 = &local_24;
      param_2 = (int *)0x5;
      do {
        if (0 < (int)param_2) {
          local_c = (ushort *)(local_14 * 2 + (int)piVar4);
          local_10 = (ushort *)(piVar5 + 2);
          local_1c = param_2;
          do {
            iVar8 = FUN_10008ab5(*(uint *)(local_8 + -2),(uint)*local_c * (uint)*local_10,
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
LAB_10009b91:
        param_1._0_2_ = (ushort)param_1 - 1;
        if ((short)(ushort)param_1 < 0) {
          iVar8 = -(int)(short)(ushort)param_1;
          param_1._0_2_ = (ushort)param_1 + (short)iVar8;
          do {
            if ((local_28 & 1) != 0) {
              local_18 = local_18 + 1;
            }
            FUN_10008b62((uint *)&local_28);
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
          FUN_10008b34((uint *)&local_28);
          param_1 = (int *)((int)param_1 + 0xffff);
        } while (0 < (short)(ushort)param_1);
        if ((short)(ushort)param_1 < 1) goto LAB_10009b91;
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
      if (0x7ffe < (ushort)param_1) goto LAB_10009c3a;
      uVar6 = (ushort)param_1 | uVar11;
      *(undefined2 *)piVar4 = uStack_26;
      *(uint *)((int)piVar4 + 2) = CONCAT22(uStack_22,local_24);
      *(uint *)((int)piVar4 + 6) = CONCAT13(bStack_1d,CONCAT12(uStack_1e,local_20));
    }
    *(ushort *)((int)piVar4 + 10) = uVar6;
  }
  else {
LAB_10009c3a:
    piVar4[1] = 0;
    *piVar4 = 0;
    piVar4[2] = (-(uint)(uVar11 != 0) & 0x80000000) + 0x7fff8000;
  }
  return;
}


// ==== FUN_10009c5a @ 10009c5a ====

void __cdecl FUN_10009c5a(int *param_1,uint param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  undefined **ppuVar3;
  undefined **ppuVar4;
  undefined2 local_10;
  undefined4 local_e;
  undefined2 uStack_a;
  undefined *puStack_8;
  
  ppuVar3 = &PTR_s_November_1000de70;
  if (param_2 != 0) {
    if ((int)param_2 < 0) {
      param_2 = -param_2;
      ppuVar3 = (undefined **)0x1000dfd0;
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
        FUN_10009a3a(param_1,(int *)ppuVar4);
      }
    }
  }
  return;
}


// ==== FUN_10009cd6 @ 10009cd6 ====

float10 __cdecl FUN_10009cd6(undefined8 param_1,short param_2)

{
  undefined8 local_c;
  
  local_c = (double)CONCAT26((param_2 + 0x3fe) * 0x10 | param_1._6_2_ & 0x800f,(int6)param_1);
  return (float10)local_c;
}


// ==== FUN_10009cff @ 10009cff ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 __cdecl FUN_10009cff(uint param_1,uint param_2,int *param_3)

{
  ushort uVar1;
  int iVar2;
  bool bVar3;
  int iVar4;
  float10 fVar5;
  undefined8 local_c;
  
  if ((double)CONCAT17(param_2._3_1_,CONCAT16(param_2._2_1_,CONCAT24((ushort)param_2,param_1))) ==
      _DAT_1000b2e8) {
    iVar4 = 0;
    local_c = 0.0;
  }
  else if (((param_2 & 0x7ff00000) == 0) && (((param_2 & 0xfffff) != 0 || (param_1 != 0)))) {
    iVar4 = -0x3fd;
    if (_DAT_1000b2e8 <=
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
    fVar5 = FUN_10009cd6(CONCAT17(param_2._3_1_,
                                  CONCAT16(param_2._2_1_,CONCAT24((ushort)param_2,param_1))),0);
    local_c = (double)fVar5;
  }
  else {
    fVar5 = FUN_10009cd6(CONCAT17(param_2._3_1_,
                                  CONCAT16(param_2._2_1_,CONCAT24((ushort)param_2,param_1))),0);
    local_c = (double)fVar5;
    iVar4 = (short)((ushort)(param_2 >> 0x14) & 0x7ff) + -0x3fe;
  }
  *param_3 = iVar4;
  return (float10)local_c;
}


// ==== FUN_10009dc0 @ 10009dc0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

uint __thiscall FUN_10009dc0(void *this,byte *param_1,byte *param_2)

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
  
  iVar2 = _DAT_1000e624;
  if (DAT_1000e4c4 == 0) {
    bVar5 = 0xff;
    do {
      do {
        cVar6 = '\0';
        if (bVar5 == 0) goto LAB_10009e0e;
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
LAB_10009e0e:
    uVar7 = (uint)cVar6;
  }
  else {
    LOCK();
    _DAT_1000e624 = _DAT_1000e624 + 1;
    UNLOCK();
    bVar1 = 0 < DAT_1000e620;
    if (bVar1) {
      LOCK();
      UNLOCK();
      _DAT_1000e624 = iVar2;
      FUN_10006887(0x13);
      this = extraout_ECX;
    }
    uVar9 = (uint)bVar1;
    uVar7 = 0xff;
    uVar8 = 0;
    do {
      do {
        if ((char)uVar7 == '\0') goto LAB_10009e6f;
        bVar5 = *param_2;
        uVar7 = CONCAT31((int3)(uVar7 >> 8),bVar5);
        param_2 = param_2 + 1;
        bVar4 = *param_1;
        uVar8 = CONCAT31((int3)(uVar8 >> 8),bVar4);
        param_1 = param_1 + 1;
      } while (bVar5 == bVar4);
      uVar8 = FUN_10006b5e(this,uVar8);
      uVar7 = FUN_10006b5e(this_00,uVar7);
      this = extraout_ECX_00;
    } while ((byte)uVar8 == (byte)uVar7);
    uVar8 = (uint)((byte)uVar8 < (byte)uVar7);
    uVar7 = (1 - uVar8) - (uint)(uVar8 != 0);
LAB_10009e6f:
    if (uVar9 == 0) {
      LOCK();
      _DAT_1000e624 = _DAT_1000e624 + -1;
      UNLOCK();
    }
    else {
      FUN_100068e8(0x13);
    }
  }
  return uVar7;
}


// ==== FUN_10009e90 @ 10009e90 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_10009e90(byte *param_1,char *param_2,void *param_3)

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
  
  iVar2 = _DAT_1000e624;
  uVar6 = 0;
  if (param_3 != (void *)0x0) {
    if (DAT_1000e4c4 == 0) {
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
        if (bVar3 != (byte)uVar4) goto LAB_10009eef;
        param_3 = (void *)((int)param_3 + -1);
      } while (param_3 != (void *)0x0);
      uVar6 = 0;
      bVar3 = (byte)(uVar4 >> 8);
      bVar8 = bVar3 < (byte)uVar4;
      if (bVar3 != (byte)uVar4) {
LAB_10009eef:
        uVar6 = 0xffffffff;
        if (!bVar8) {
          uVar6 = 1;
        }
      }
    }
    else {
      LOCK();
      _DAT_1000e624 = _DAT_1000e624 + 1;
      UNLOCK();
      bVar8 = 0 < DAT_1000e620;
      if (bVar8) {
        LOCK();
        UNLOCK();
        _DAT_1000e624 = iVar2;
        FUN_10006887(0x13);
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
        uVar7 = FUN_10006b5e(param_3,uVar7);
        uVar5 = FUN_10006b5e(this,uVar5);
        bVar8 = uVar5 < uVar7;
        if (uVar5 != uVar7) goto LAB_10009f65;
        param_3 = (void *)((int)param_3 + -1);
      } while (param_3 != (void *)0x0);
      uVar6 = 0;
      bVar8 = uVar5 < uVar7;
      if (uVar5 != uVar7) {
LAB_10009f65:
        uVar6 = 0xffffffff;
        if (!bVar8) {
          uVar6 = 1;
        }
      }
      if (uVar9 == 0) {
        LOCK();
        _DAT_1000e624 = _DAT_1000e624 + -1;
        UNLOCK();
      }
      else {
        FUN_100068e8(0x13);
      }
    }
  }
  return uVar6;
}


// ==== FUN_10009fc2 @ 10009fc2 ====

int FUN_10009fc2(undefined4 param_1,undefined4 param_2,uint param_3,uint param_4,uint param_5,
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


// ==== FUN_1000a031 @ 1000a031 ====

undefined8 FUN_1000a031(undefined4 param_1,uint param_2,uint param_3,uint param_4,int param_5)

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


// ==== FUN_1000a0a9 @ 1000a0a9 ====

undefined8 __thiscall
FUN_1000a0a9(uint param_1,uint param_2,undefined4 param_3,undefined4 param_4,int param_5)

{
  int in_EAX;
  
  return CONCAT44((int)((ulonglong)param_2 * (ulonglong)param_1 >> 0x20) +
                  in_EAX * param_1 + param_2 * param_5,
                  (int)((ulonglong)param_2 * (ulonglong)param_1));
}


// ==== FUN_1000a0d0 @ 1000a0d0 ====

int __fastcall FUN_1000a0d0(undefined4 param_1,int param_2)

{
  return param_2 + -1;
}


// ==== FUN_1000a0f8 @ 1000a0f8 ====

uint * __fastcall FUN_1000a0f8(undefined4 param_1,uint *param_2)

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


// ==== Unwind@1000a1b0 @ 1000a1b0 ====

void Unwind_1000a1b0(void)

{
  int unaff_EBP;
  
  FUN_10002d10(*(undefined4 **)(unaff_EBP + -0x18));
  return;
}


// ==== Unwind@1000a1b8 @ 1000a1b8 ====

void Unwind_1000a1b8(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a1c1. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 0xcb4));
  return;
}


// ==== Unwind@1000a1c7 @ 1000a1c7 ====

void Unwind_1000a1c7(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a1ca. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@1000a1d0 @ 1000a1d0 ====

void Unwind_1000a1d0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a1d3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@1000a1d9 @ 1000a1d9 ====

void Unwind_1000a1d9(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a1dc. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@1000a1e2 @ 1000a1e2 ====

void Unwind_1000a1e2(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a1e5. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@1000a1eb @ 1000a1eb ====

void Unwind_1000a1eb(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a1ee. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@1000a1f4 @ 1000a1f4 ====

void Unwind_1000a1f4(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a1f7. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== FUN_1000a1fd @ 1000a1fd ====

void FUN_1000a1fd(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a210 @ 1000a210 ====

void Unwind_1000a210(void)

{
  int unaff_EBP;
  
  FUN_10002d10(*(undefined4 **)(unaff_EBP + -0x10));
  return;
}


// ==== FUN_1000a218 @ 1000a218 ====

void FUN_1000a218(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a230 @ 1000a230 ====

void Unwind_1000a230(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a233. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_1000a239 @ 1000a239 ====

void FUN_1000a239(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a250 @ 1000a250 ====

void Unwind_1000a250(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a253. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_1000a259 @ 1000a259 ====

void FUN_1000a259(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a270 @ 1000a270 ====

void Unwind_1000a270(void)

{
  int unaff_EBP;
  
  FUN_100032d6(*(LPVOID *)(unaff_EBP + -0x4c));
  return;
}


// ==== Unwind@1000a27b @ 1000a27b ====

void Unwind_1000a27b(void)

{
  int unaff_EBP;
  
  FUN_100032d6(*(LPVOID *)(unaff_EBP + -0x4c));
  return;
}


// ==== FUN_1000a286 @ 1000a286 ====

void FUN_1000a286(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a290 @ 1000a290 ====

void Unwind_1000a290(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a296. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 4));
  return;
}


// ==== Unwind@1000a29c @ 1000a29c ====

void Unwind_1000a29c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a2a2. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 8));
  return;
}


// ==== Unwind@1000a2a8 @ 1000a2a8 ====

void Unwind_1000a2a8(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a2ae. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 0xc));
  return;
}


// ==== Unwind@1000a2b4 @ 1000a2b4 ====

void Unwind_1000a2b4(void)

{
  int unaff_EBP;
  
  FUN_10003352(*(int *)(unaff_EBP + -0x18) + 0x30,0x14,100,FUN_100029c0);
  return;
}


// ==== Unwind@1000a2ca @ 1000a2ca ====

void Unwind_1000a2ca(void)

{
  int unaff_EBP;
  
  FUN_100028e0(*(int *)(unaff_EBP + -0x18));
  return;
}


// ==== Unwind@1000a2d2 @ 1000a2d2 ====

void Unwind_1000a2d2(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a2d5. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@1000a2db @ 1000a2db ====

void Unwind_1000a2db(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a2de. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@1000a2e4 @ 1000a2e4 ====

void Unwind_1000a2e4(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a2e7. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== FUN_1000a2ed @ 1000a2ed ====

void FUN_1000a2ed(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a300 @ 1000a300 ====

void Unwind_1000a300(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a306. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@1000a30c @ 1000a30c ====

void Unwind_1000a30c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a312. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@1000a318 @ 1000a318 ====

void Unwind_1000a318(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a31e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 0xc));
  return;
}


// ==== Unwind@1000a324 @ 1000a324 ====

void Unwind_1000a324(void)

{
  int unaff_EBP;
  
  FUN_10003352(*(int *)(unaff_EBP + -0x10) + 0x30,0x14,100,FUN_100029c0);
  return;
}


// ==== FUN_1000a33a @ 1000a33a ====

void FUN_1000a33a(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a350 @ 1000a350 ====

void Unwind_1000a350(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a356. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_1000a35c @ 1000a35c ====

void FUN_1000a35c(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a370 @ 1000a370 ====

void Unwind_1000a370(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a376. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_1000a37c @ 1000a37c ====

void FUN_1000a37c(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a390 @ 1000a390 ====

void Unwind_1000a390(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a396. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_1000a39c @ 1000a39c ====

void FUN_1000a39c(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a3b0 @ 1000a3b0 ====

void Unwind_1000a3b0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a3b6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_1000a3bc @ 1000a3bc ====

void FUN_1000a3bc(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a3d0 @ 1000a3d0 ====

void Unwind_1000a3d0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a3d3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 8));
  return;
}


// ==== Unwind@1000a3d9 @ 1000a3d9 ====

void Unwind_1000a3d9(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a3dc. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_1000a3e2 @ 1000a3e2 ====

void FUN_1000a3e2(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a3f0 @ 1000a3f0 ====

void Unwind_1000a3f0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a3f3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 8));
  return;
}


// ==== Unwind@1000a3f9 @ 1000a3f9 ====

void Unwind_1000a3f9(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a3fc. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_1000a402 @ 1000a402 ====

void FUN_1000a402(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a410 @ 1000a410 ====

void Unwind_1000a410(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a413. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_1000a419 @ 1000a419 ====

void FUN_1000a419(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a430 @ 1000a430 ====

void Unwind_1000a430(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a436. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@1000a43c @ 1000a43c ====

void Unwind_1000a43c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a442. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@1000a448 @ 1000a448 ====

void Unwind_1000a448(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a44e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 0xc));
  return;
}


// ==== Unwind@1000a454 @ 1000a454 ====

void Unwind_1000a454(void)

{
  int unaff_EBP;
  
  FUN_10003352(*(int *)(unaff_EBP + -0x10) + 0x30,0x14,100,FUN_100029c0);
  return;
}


// ==== FUN_1000a46a @ 1000a46a ====

void FUN_1000a46a(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@1000a480 @ 1000a480 ====

void Unwind_1000a480(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000a483. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_1000a489 @ 1000a489 ====

void FUN_1000a489(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002f41(param_1,param_2,param_3,param_4);
  return;
}


