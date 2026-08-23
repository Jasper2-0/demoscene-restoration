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
  pcStack_8 = FUN_10009966;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  FUN_10001880(param_1);
  this = (cAxStr *)(param_1 + 0x32d);
  local_4 = 0;
  cAxStr::cAxStr(this);
  local_4._0_1_ = 1;
  *param_1 = &PTR_FUN_1000a140;
  cAxStr::operator=((cAxStr *)(param_1 + 3),s_Here_you_type_your_description_o_1000c150);
  cAxStr::operator=((cAxStr *)(param_1 + 1),s_greets_1000c148);
  uVar3 = 2;
  puVar4 = param_1 + 0x32f;
  param_1[5] = 0x41f00000;
  *puVar4 = 0x42700000;
  param_1[0x330] = 0x41a00000;
  param_1[0x331] = 0x437a0000;
  param_1[0x332] = 0x3f99999a;
  uVar2 = extraout_ECX;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Filename_of_zeus_file_to_use_1000c128);
  local_4._0_1_ = 2;
  uVar1 = extraout_ECX_00;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_filename_1000c11c);
  local_4._0_1_ = 1;
  FUN_10001bf0(param_1,uVar1,uVar2,uVar3,this);
  uVar3 = 0;
  uVar2 = extraout_ECX_01;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Straal_enzo_1000c110);
  local_4._0_1_ = 3;
  uVar1 = extraout_ECX_02;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_straal_1000c108);
  local_4._0_1_ = 1;
  FUN_10001bf0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x330;
  uVar3 = 0;
  uVar2 = extraout_ECX_03;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_hoogte_van_segmentje__lintje_voo_1000c0e0);
  local_4._0_1_ = 4;
  uVar1 = extraout_ECX_04;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_hoogte_1000c0d8);
  local_4._0_1_ = 1;
  FUN_10001bf0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x331;
  uVar3 = 0;
  uVar2 = extraout_ECX_05;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_hoogte2_dus_hoogte_van_het_gehee_1000c0b4);
  local_4._0_1_ = 5;
  uVar1 = extraout_ECX_06;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_hoogte2_1000c0ac);
  local_4._0_1_ = 1;
  FUN_10001bf0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x332;
  uVar3 = 0;
  uVar2 = extraout_ECX_07;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_hoe_hoger_hoe_meer_wit_en_zwart_h_1000c074);
  local_4._0_1_ = 6;
  uVar1 = extraout_ECX_08;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_designmul_1000c068);
  local_4._0_1_ = 1;
  FUN_10001bf0(param_1,uVar1,uVar2,uVar3,puVar4);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd4,s_Resets_the_effect_1000c054);
  local_4._0_1_ = 7;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd0,s_reset_1000c04c);
  local_4._0_1_ = 1;
  FUN_10001ca0((int)param_1);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd4,s_Load_the_zeusfile_1000c038);
  local_4._0_1_ = 8;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd0,&DAT_1000c030);
  local_4 = CONCAT31(local_4._1_3_,1);
  FUN_10001ca0((int)param_1);
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10001210 @ 10001210 ====

undefined4 * __thiscall FUN_10001210(void *this,byte param_1)

{
  FUN_10001230(this);
  if ((param_1 & 1) != 0) {
    FUN_10002416(this);
  }
  return this;
}


// ==== FUN_10001230 @ 10001230 ====

void __fastcall FUN_10001230(undefined4 *param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_10009978;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *param_1 = &PTR_FUN_1000a140;
  local_4 = 0;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 0x32d));
  local_4 = 0xffffffff;
  FUN_10001e50(param_1);
  ExceptionList = local_c;
  return;
}


// ==== FUN_10001290 @ 10001290 ====

undefined4 __fastcall FUN_10001290(int param_1)

{
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_10009999;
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

void __fastcall FUN_100012e0(int param_1)

{
  uint uVar1;
  
  *(undefined1 *)(param_1 + 0x10) = 1;
  uVar1 = AxGetTimer();
  *(uint *)(param_1 + 0x28) = uVar1;
  *(undefined4 *)(param_1 + 0x2c) = 0;
  return;
}


// ==== FUN_10001300 @ 10001300 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_10001300(int *param_1)

{
  int iVar1;
  uint uVar2;
  cCamera *this;
  undefined4 uStack_c;
  
  if ((char)param_1[6] != '\0') {
    if ((char)param_1[4] == '\0') {
      uStack_c = 0x10001317;
      (**(code **)(*param_1 + 0x10))();
    }
    uStack_c = 0x1000131d;
    uVar2 = AxGetTimer();
    iVar1 = param_1[10];
    param_1[10] = uVar2;
    param_1[0xb] = (int)((float)(int)(uVar2 - iVar1) * _DAT_1000a174 * (float)param_1[5] +
                        (float)param_1[0xb]);
    uStack_c = 0x10001345;
    FUN_10001830((int)param_1);
    cAxStr::cAxStr((cAxStr *)&uStack_c,s_camera01_1000c180);
    this = cScene::GetCamera((cScene *)param_1[0x32e]);
    cCamera::SetAsCurrent(this);
    cScene::Render((cScene *)param_1[0x32e],(float)param_1[0xb]);
  }
  return;
}


// ==== FUN_10001380 @ 10001380 ====

void __thiscall FUN_10001380(int *param_1,int param_2)

{
  int *piStack_8;
  
  piStack_8 = param_1;
  cAxStr::cAxStr((cAxStr *)&piStack_8,(cAxStr *)(param_1 + param_2 * 3 + 0x201));
  (**(code **)(*param_1 + 0x24))();
  return;
}


// ==== FUN_100013b0 @ 100013b0 ====

void __fastcall FUN_100013b0(int param_1)

{
  int iVar1;
  cScene *pcVar2;
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_100099b9;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  iVar1 = cAxStr::operator==((cAxStr *)&stack0x00000004,&DAT_1000c030);
  if (iVar1 != 0) {
    cAxStr::cAxStr((cAxStr *)&stack0xffffffe8,(cAxStr *)(param_1 + 0xcb4));
    pcVar2 = LoadZeu();
    *(cScene **)(param_1 + 0xcb8) = pcVar2;
    FUN_10001450(param_1);
  }
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  ExceptionList = local_c;
  return;
}


// ==== FUN_10001440 @ 10001440 ====

void FUN_10001440(void)

{
  return;
}


// ==== FUN_10001450 @ 10001450 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_10001450(int param_1)

{
  float fVar1;
  float fVar2;
  int iVar3;
  float fVar4;
  float fVar5;
  short sVar6;
  cSceneObject *pcVar7;
  void *pvVar8;
  short sVar9;
  uint uVar10;
  int iVar11;
  int iVar12;
  float10 fVar13;
  float10 extraout_ST0;
  float10 fVar14;
  longlong lVar15;
  int iStack_24;
  int iStack_10;
  int iStack_8;
  
  iStack_24 = param_1;
  cAxStr::cAxStr((cAxStr *)&iStack_24,s_Spring01_1000c1b0);
  pcVar7 = cScene::GetObjectA(*(cScene **)(param_1 + 0xcb8));
  *(cSceneObject **)(param_1 + 0xccc) = pcVar7;
  if (pcVar7 == (cSceneObject *)0x0) {
    AxError(true,s_Pleas_name_the_object___Spring01_1000c18c);
  }
  c3dObject::FreeVertices(*(c3dObject **)(param_1 + 0xccc));
  c3dObject::FreePolygons(*(c3dObject **)(param_1 + 0xccc));
  *(undefined4 *)(param_1 + 0xcd4) = 1000;
  c3dObject::AllocatePolygons
            (*(c3dObject **)(param_1 + 0xccc),0,(*(short *)(param_1 + 0xcd4) + 0x7fff) * 2);
  c3dObject::AllocateVertices(*(c3dObject **)(param_1 + 0xccc),0,*(short *)(param_1 + 0xcd4) << 1);
  pvVar8 = operator_new(*(int *)(param_1 + 0xcd4) << 3);
  *(void **)(param_1 + 0xcd0) = pvVar8;
  iStack_8 = *(int *)(param_1 + 0xcd4);
  iStack_10 = 0;
  if (0 < iStack_8) {
    iVar11 = 0;
    iVar12 = 0;
    do {
      fVar2 = (float)iStack_10;
      fVar4 = ((float)_DAT_1000a1a8 / (float)iStack_8) * fVar2;
      fVar13 = (float10)FUN_10002460();
      fVar1 = (float)(fVar13 * (float10)_DAT_1000a198 + (float10)_DAT_1000a190);
      lVar15 = __ftol();
      uVar10 = 0xff - (int)lVar15;
      if (0xff < (int)uVar10) {
        uVar10 = 0xff;
      }
      fVar13 = (float10)fcos((float10)fVar4);
      fVar14 = (float10)fsin((float10)fVar4);
      *(float *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + iVar12) =
           (float)(extraout_ST0 * fVar14);
      *(float *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + 4 + iVar12) =
           ((fVar2 / (float)*(int *)(param_1 + 0xcd4)) * fVar1 * *(float *)(param_1 + 0xcc4) -
           *(float *)(param_1 + 0xcc4) * _DAT_1000a18c) + _DAT_1000a188;
      *(float *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + 8 + iVar12) =
           (float)(extraout_ST0 * fVar13);
      iVar3 = (uVar10 & ((int)uVar10 < 0) - 1) * 0x1010101;
      fVar5 = (float)_DAT_1000a180;
      *(int *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + 0x18 + iVar12) = iVar3;
      fVar4 = (float)_DAT_1000a178 - fVar4 * fVar5;
      *(float *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + 0x1c + iVar12) = fVar4;
      *(undefined4 *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + 0x20 + iVar12) = 0x3f800000;
      *(undefined4 *)(*(int *)(param_1 + 0xcd0) + iStack_10 * 8) =
           *(undefined4 *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + 0x1c + iVar12);
      *(float *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + 0x2c + iVar12) =
           (float)(extraout_ST0 * fVar14);
      *(float *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + 0x30 + iVar12) =
           ((fVar2 / (float)*(int *)(param_1 + 0xcd4)) * fVar1 * *(float *)(param_1 + 0xcc4) -
           *(float *)(param_1 + 0xcc4) * _DAT_1000a18c) + *(float *)(param_1 + 0xcc0) +
           _DAT_1000a188;
      *(float *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + 0x34 + iVar12) =
           (float)(extraout_ST0 * fVar13);
      *(int *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + 0x44 + iVar12) = iVar3;
      *(float *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + 0x48 + iVar12) = fVar4;
      *(undefined4 *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + 0x4c + iVar12) = 0;
      *(undefined4 *)(*(int *)(param_1 + 0xcd0) + 4 + iStack_10 * 8) =
           *(undefined4 *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + 0x48 + iVar12);
      if (iStack_10 < *(int *)(param_1 + 0xcd4) + -1) {
        sVar6 = (short)iStack_10 * 2;
        *(short *)(*(int *)(*(int *)(*(int *)(param_1 + 0xccc) + 0xc4) + 8) + iVar11) = sVar6;
        *(short *)(*(int *)(*(int *)(*(int *)(param_1 + 0xccc) + 0xc4) + 8) + 2 + iVar11) =
             sVar6 + 1;
        sVar9 = (short)iStack_10 * 2 + 2;
        *(short *)(*(int *)(*(int *)(*(int *)(param_1 + 0xccc) + 0xc4) + 8) + 4 + iVar11) = sVar9;
        *(short *)(*(int *)(*(int *)(*(int *)(param_1 + 0xccc) + 0xc4) + 8) + 6 + iVar11) = sVar9;
        *(short *)(*(int *)(*(int *)(*(int *)(param_1 + 0xccc) + 0xc4) + 8) + 8 + iVar11) =
             sVar6 + 3;
        *(short *)(*(int *)(*(int *)(*(int *)(param_1 + 0xccc) + 0xc4) + 8) + 10 + iVar11) =
             sVar6 + 1;
      }
      iStack_8 = *(int *)(param_1 + 0xcd4);
      iStack_10 = iStack_10 + 1;
      iVar12 = iVar12 + 0x58;
      iVar11 = iVar11 + 0xc;
    } while (iStack_10 < iStack_8);
  }
  *(int *)(param_1 + 0xcd4) = *(int *)(param_1 + 0xcd4) << 1;
  return;
}


// ==== FUN_10001830 @ 10001830 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_10001830(int param_1)

{
  int iVar1;
  int iVar2;
  
  iVar1 = 0;
  if (0 < *(int *)(param_1 + 0xcd4)) {
    iVar2 = 0;
    do {
      iVar1 = iVar1 + 1;
      iVar2 = iVar2 + 0x2c;
      *(float *)(**(int **)(*(int *)(param_1 + 0xccc) + 0xc4) + -0x10 + iVar2) =
           *(float *)(param_1 + 0x2c) * _DAT_1000a1b0 +
           *(float *)(*(int *)(param_1 + 0xcd0) + -4 + iVar1 * 4);
    } while (iVar1 < *(int *)(param_1 + 0xcd4));
  }
  return;
}


// ==== FUN_10001880 @ 10001880 ====

undefined4 * __fastcall FUN_10001880(undefined4 *param_1)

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
  pcStack_8 = FUN_10009a2d;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 1));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 2));
  local_4._0_1_ = 1;
  cAxStr::cAxStr((cAxStr *)(param_1 + 3));
  local_4._0_1_ = 2;
  FUN_1000275b(param_1 + 0xc,0x14,100,FUN_10001ab0);
  local_4 = CONCAT31(local_4._1_3_,3);
  FUN_1000275b(param_1 + 0x200,0xc,100,FUN_10001b50);
  local_4 = 4;
  *param_1 = &PTR_FUN_1000a1b4;
  cAxStr::operator=((cAxStr *)(param_1 + 1),s_NONE_DEFINED_1000c2b4);
  cAxStr::operator=((cAxStr *)(param_1 + 2),s_NONE_DEFINED_1000c2b4);
  cAxStr::operator=((cAxStr *)(param_1 + 3),s_No_help_available_1000c2a0);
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
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Speed_of_the_effect__normal_spee_1000c24c);
  local_4._0_1_ = 5;
  uVar1 = extraout_ECX;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_SPEED_1000c244);
  local_4._0_1_ = 4;
  FUN_10001bf0(param_1,uVar1,uVar2,uVar3,puVar4);
  uVar3 = 3;
  uVar2 = extraout_ECX_00;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Show_the_effect_on_the_screen__t_1000c214);
  local_4._0_1_ = 6;
  uVar1 = extraout_ECX_01;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,&DAT_1000c210);
  local_4._0_1_ = 4;
  FUN_10001bf0(param_1,uVar1,uVar2,uVar3,puVar5);
  uVar3 = 1;
  uVar2 = extraout_ECX_02;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Which_layer_does_the_effect_run__1000c1c4);
  local_4._0_1_ = 7;
  uVar1 = extraout_ECX_03;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_LAYER_1000c1bc);
  local_4 = CONCAT31(local_4._1_3_,4);
  FUN_10001bf0(param_1,uVar1,uVar2,uVar3,puVar6);
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10001a00 @ 10001a00 ====

undefined4 * __thiscall FUN_10001a00(void *this,byte param_1)

{
  FUN_10001e50(this);
  if ((param_1 & 1) != 0) {
    FUN_10002416(this);
  }
  return this;
}


// ==== FUN_10001a20 @ 10001a20 ====

void __fastcall FUN_10001a20(int param_1)

{
  void *local_c;
  code *pcStack_8;
  int local_4;
  
  pcStack_8 = FUN_10009a7a;
  local_c = ExceptionList;
  local_4 = 3;
  ExceptionList = &local_c;
  FUN_1000267d(param_1 + 0x800,0xc,100,FUN_10001ba0);
  local_4._0_1_ = 2;
  FUN_1000267d(param_1 + 0x30,0x14,100,FUN_10001b00);
  local_4._0_1_ = 1;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 0xc));
  local_4 = (uint)local_4._1_3_ << 8;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10001ab0 @ 10001ab0 ====

int __fastcall FUN_10001ab0(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_10009a9c;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 4));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 8));
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10001b00 @ 10001b00 ====

void __fastcall FUN_10001b00(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_10009abc;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10001b50 @ 10001b50 ====

int __fastcall FUN_10001b50(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_10009adc;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 4));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 8));
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10001ba0 @ 10001ba0 ====

void __fastcall FUN_10001ba0(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_10009afc;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10001bf0 @ 10001bf0 ====

void __thiscall
FUN_10001bf0(void *this,undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4)

{
  void *local_c;
  code *pcStack_8;
  uint local_4;
  
  pcStack_8 = FUN_10009b22;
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


// ==== FUN_10001ca0 @ 10001ca0 ====

void __fastcall FUN_10001ca0(int param_1)

{
  void *local_c;
  code *pcStack_8;
  uint local_4;
  
  pcStack_8 = FUN_10009b42;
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


// ==== FUN_10001d40 @ 10001d40 ====

void __thiscall FUN_10001d40(int *param_1,undefined4 param_2,undefined4 param_3)

{
  int iVar1;
  cAxStr *this;
  int iVar2;
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_10009b59;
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


// ==== FUN_10001dc0 @ 10001dc0 ====

void __thiscall FUN_10001dc0(int param_1,int param_2,cAxStr *param_3)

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


// ==== FUN_10001e50 @ 10001e50 ====

void __fastcall FUN_10001e50(undefined4 *param_1)

{
  void *local_c;
  code *pcStack_8;
  int local_4;
  
  pcStack_8 = FUN_10009baa;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *param_1 = &PTR_FUN_1000a1b4;
  local_4 = 3;
  FUN_1000267d(param_1 + 0x200,0xc,100,FUN_10001ba0);
  local_4._0_1_ = 2;
  FUN_1000267d(param_1 + 0xc,0x14,100,FUN_10001b00);
  local_4._0_1_ = 1;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 3));
  local_4 = (uint)local_4._1_3_ << 8;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 2));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 1));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10001ee0 @ 10001ee0 ====

undefined1 FUN_10001ee0(void)

{
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  return 1;
}


// ==== FUN_10001ef0 @ 10001ef0 ====

undefined1 FUN_10001ef0(void)

{
  return 1;
}


// ==== FUN_10001f00 @ 10001f00 ====

void FUN_10001f00(void)

{
  return;
}


// ==== FUN_10001f10 @ 10001f10 ====

void FUN_10001f10(void)

{
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_10009bc9;
  pvStack_c = ExceptionList;
  uStack_4 = 0xffffffff;
  ExceptionList = &pvStack_c;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  ExceptionList = pvStack_c;
  return;
}


// ==== FUN_10001f50 @ 10001f50 ====

void FUN_10001f50(void)

{
  return;
}


// ==== GetEffectInterface @ 10001f60 ====

undefined4 __cdecl GetEffectInterface(int *param_1)

{
  uint in_EAX;
  undefined4 *puVar1;
  
                    /* 0x1f60  2  GetEffectInterface */
  if (*param_1 != 0) {
    return in_EAX & 0xffffff00;
  }
  puVar1 = operator_new(0xcd8);
  if (puVar1 != (undefined4 *)0x0) {
    puVar1 = FUN_10001000(puVar1);
    *param_1 = (int)puVar1;
    return CONCAT31((int3)((uint)puVar1 >> 8),1);
  }
  *param_1 = 0;
  return 1;
}


// ==== FreeEffectInterface @ 10001fa0 ====

uint __cdecl FreeEffectInterface(int *param_1)

{
  uint in_EAX;
  undefined4 uVar1;
  
                    /* 0x1fa0  1  FreeEffectInterface */
  if ((int *)*param_1 == (int *)0x0) {
    return in_EAX & 0xffffff00;
  }
  uVar1 = (**(code **)(*(int *)*param_1 + 0x30))(1);
  *param_1 = 0;
  return CONCAT31((int3)((uint)uVar1 >> 8),1);
}


// ==== GetName @ 10001fc0 ====

void __cdecl GetName(undefined4 *param_1)

{
  char cVar1;
  uint uVar2;
  uint uVar3;
  char *pcVar4;
  
                    /* 0x1fc0  3  GetName */
  uVar2 = 0xffffffff;
  pcVar4 = s_greets_1000c148;
  do {
    if (uVar2 == 0) break;
    uVar2 = uVar2 - 1;
    cVar1 = *pcVar4;
    pcVar4 = pcVar4 + 1;
  } while (cVar1 != '\0');
  pcVar4 = s_greets_1000c148;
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


// ==== FUN_10001ff0 @ 10001ff0 ====

void FUN_10001ff0(undefined *UNRECOVERED_JUMPTABLE)

{
  ExceptionList = *(void **)ExceptionList;
                    /* WARNING: Could not recover jumptable at 0x1000201b. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10002024 @ 10002024 ====

void FUN_10002024(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x10002029. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_1000202b @ 1000202b ====

void FUN_1000202b(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x10002030. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10002032 @ 10002032 ====

void FUN_10002032(PVOID param_1,PEXCEPTION_RECORD param_2)

{
  void *pvVar1;
  
  pvVar1 = ExceptionList;
  RtlUnwind(param_1,(PVOID)0x1000205a,param_2,(PVOID)0x0);
  param_2->ExceptionFlags = param_2->ExceptionFlags & 0xfffffffd;
  *(void **)pvVar1 = ExceptionList;
  ExceptionList = pvVar1;
  return;
}


// ==== FUN_10002081 @ 10002081 ====

undefined4 __cdecl
FUN_10002081(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  int *in_EAX;
  undefined4 uVar1;
  
  uVar1 = FUN_10002986(param_1,param_2,param_3,param_4,in_EAX,0,(PVOID)0x0,'\0');
  return uVar1;
}


// ==== FUN_100020b7 @ 100020b7 ====

undefined4 __cdecl
FUN_100020b7(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4,int param_5)

{
  undefined4 uVar1;
  void *local_18;
  code *local_14;
  undefined4 local_10;
  undefined4 local_c;
  int local_8;
  
  local_10 = param_2;
  local_14 = FUN_1000210b;
  local_8 = param_4 + 1;
  local_c = param_1;
  local_18 = ExceptionList;
  ExceptionList = &local_18;
  uVar1 = __CallSettingFrame_12(param_3,param_1,param_5);
  ExceptionList = local_18;
  return uVar1;
}


// ==== FUN_1000210b @ 1000210b ====

void __cdecl FUN_1000210b(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3)

{
  FUN_10002986(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),param_2,'\0');
  return;
}


// ==== FUN_10002130 @ 10002130 ====

undefined4 __cdecl
FUN_10002130(undefined4 *param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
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
  local_28 = FUN_100021e6;
  local_24 = param_5;
  local_20 = param_2;
  local_1c = param_6;
  local_18 = param_7;
  local_8 = 0;
  local_14 = 0x100021b8;
  local_2c = ExceptionList;
  ExceptionList = &local_2c;
  local_34 = param_1;
  local_30 = param_3;
  ppuVar3 = &local_34;
  uVar2 = *param_1;
  pDVar1 = FUN_10003271();
  (*(code *)pDVar1[0x1a])(uVar2,ppuVar3);
  if (local_8 != 0) {
    *local_2c = *(undefined4 *)ExceptionList;
  }
  ExceptionList = local_2c;
  return 0;
}


// ==== FUN_100021e6 @ 100021e6 ====

undefined4 __cdecl FUN_100021e6(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3)

{
  undefined4 uVar1;
  
  if ((param_1->ExceptionFlags & 0x66) != 0) {
    *(undefined4 *)((int)param_2 + 0x24) = 1;
    return 1;
  }
  FUN_10002986(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),*(PVOID *)((int)param_2 + 0x14),'\x01');
  if (*(int *)((int)param_2 + 0x24) == 0) {
    FUN_10002032(param_2,param_1);
  }
                    /* WARNING: Could not recover jumptable at 0x10002250. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  uVar1 = (**(code **)((int)param_2 + 0x18))();
  return uVar1;
}


// ==== FUN_1000225b @ 1000225b ====

int __cdecl FUN_1000225b(int param_1,int param_2,int param_3,uint *param_4,uint *param_5)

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
      FUN_100033d9();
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
    FUN_100033d9();
  }
  return iVar1 + uVar5 * 0x14;
}


// ==== FUN_100022d6 @ 100022d6 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_100022d6(void)

{
  void *extraout_ECX;
  
  FUN_100022ee();
  _DAT_1000d2f4 = FUN_1000347f();
  FUN_1000342f(extraout_ECX);
  return;
}


// ==== FUN_100022ed @ 100022ed ====

void FUN_100022ed(void)

{
  return;
}


// ==== FUN_100022ee @ 100022ee ====

void FUN_100022ee(void)

{
  PTR_FUN_1000c31c = FUN_10003502;
  PTR_FUN_1000c318 = __cfltcvt;
  PTR_FUN_1000c320 = __fassign;
  PTR_FUN_1000c324 = FUN_100034a8;
  PTR_FUN_1000c328 = FUN_10003550;
  PTR_FUN_1000c32c = __cfltcvt;
  return;
}


// ==== __global_unwind2 @ 10002328 ====

/* Library Function - Single Match
    __global_unwind2
   
   Library: Visual Studio */

void __cdecl __global_unwind2(PVOID param_1)

{
  RtlUnwind(param_1,(PVOID)0x10002340,(PEXCEPTION_RECORD)0x0,(PVOID)0x0);
  return;
}


// ==== FUN_10002348 @ 10002348 ====

undefined4 FUN_10002348(int param_1,undefined4 param_2,undefined4 param_3,undefined4 *param_4)

{
  undefined4 uVar1;
  
  uVar1 = 1;
  if ((*(uint *)(param_1 + 4) & 6) != 0) {
    *param_4 = param_2;
    uVar1 = 3;
  }
  return uVar1;
}


// ==== __local_unwind2 @ 1000236a ====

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
  pcStack_18 = FUN_10002348;
  pvStack_1c = ExceptionList;
  ExceptionList = &pvStack_1c;
  while( true ) {
    iVar1 = *(int *)(param_1 + 8);
    iVar2 = *(int *)(param_1 + 0xc);
    if ((iVar2 == -1) || (iVar2 == param_2)) break;
    local_14 = *(undefined4 *)(iVar1 + iVar2 * 0xc);
    *(undefined4 *)(param_1 + 0xc) = local_14;
    if (*(int *)(iVar1 + 4 + iVar2 * 0xc) == 0) {
      FUN_100023fe();
      (**(code **)(iVar1 + 8 + iVar2 * 0xc))();
    }
  }
  ExceptionList = pvStack_1c;
  return;
}


// ==== __abnormal_termination @ 100023d2 ====

/* Library Function - Single Match
    __abnormal_termination
   
   Library: Visual Studio */

int __cdecl __abnormal_termination(void)

{
  int iVar1;
  
  iVar1 = 0;
  if ((*(code **)((int)ExceptionList + 4) == FUN_10002348) &&
     (*(int *)((int)ExceptionList + 8) == *(int *)(*(int *)((int)ExceptionList + 0xc) + 0xc))) {
    iVar1 = 1;
  }
  return iVar1;
}


// ==== __NLG_Notify1 @ 100023f5 ====

/* Library Function - Single Match
    __NLG_Notify1
   
   Libraries: Visual Studio 2017 Debug, Visual Studio 2017 Release, Visual Studio 2019 Debug, Visual
   Studio 2019 Release */

void __fastcall __NLG_Notify1(undefined4 param_1)

{
  undefined4 in_EAX;
  undefined4 unaff_EBP;
  
  DAT_1000c2e0 = param_1;
  DAT_1000c2dc = in_EAX;
  DAT_1000c2e4 = unaff_EBP;
  return;
}


// ==== FUN_100023fe @ 100023fe ====

void FUN_100023fe(void)

{
  undefined4 in_EAX;
  int unaff_EBP;
  
  DAT_1000c2e0 = *(undefined4 *)(unaff_EBP + 8);
  DAT_1000c2dc = in_EAX;
  DAT_1000c2e4 = unaff_EBP;
  return;
}


// ==== FUN_10002416 @ 10002416 ====

void __cdecl FUN_10002416(LPVOID param_1)

{
  FUN_100038ce(param_1);
  return;
}


// ==== operator_new @ 10002421 ====

/* Library Function - Single Match
    void * __cdecl operator new(unsigned int)
   
   Library: Visual Studio 2003 Release */

void * __cdecl operator_new(uint param_1)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(param_1,1);
  return pvVar1;
}


// ==== __ftol @ 10002430 ====

/* Library Function - Single Match
    __ftol
   
   Library: Visual Studio */

longlong __ftol(void)

{
  float10 in_ST0;
  
  return (longlong)ROUND(in_ST0);
}


// ==== FUN_10002460 @ 10002460 ====

void FUN_10002460(void)

{
  float10 in_ST0;
  float10 in_ST1;
  
  FUN_10002482(SUB84((double)in_ST1,0),(uint)((ulonglong)(double)in_ST1 >> 0x20),
               SUB84((double)in_ST0,0),(uint)((ulonglong)(double)in_ST0 >> 0x20));
  return;
}


// ==== FUN_10002482 @ 10002482 ====
// DECOMPILE FAILED
// ==== FUN_10002655 @ 10002655 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10002655(void)

{
  float10 in_ST0;
  
  if (ROUND(in_ST0) == in_ST0) {
    return;
  }
  return;
}


// ==== FUN_1000267d @ 1000267d ====

void FUN_1000267d(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_1000a1e8;
  pcStack_10 = FUN_1000411c;
  local_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &local_14;
  while( true ) {
    param_3 = param_3 + -1;
    if (param_3 < 0) break;
    (*(code *)param_4)();
  }
  local_8 = 0xffffffff;
  FUN_100026e5();
  ExceptionList = local_14;
  return;
}


// ==== FUN_100026e5 @ 100026e5 ====

void FUN_100026e5(void)

{
  int unaff_EBP;
  
  if (*(int *)(unaff_EBP + -0x1c) == 0) {
    FUN_100026fd(*(undefined4 *)(unaff_EBP + 8),*(undefined4 *)(unaff_EBP + 0xc),
                 *(int *)(unaff_EBP + 0x10),*(undefined **)(unaff_EBP + 0x14));
  }
  return;
}


// ==== FUN_100026fd @ 100026fd ====

void FUN_100026fd(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_1000a1f8;
  pcStack_10 = FUN_1000411c;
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


// ==== FUN_10002739 @ 10002739 ====

void FUN_10002739(void)

{
  int unaff_EBP;
  
  FUN_10002d79(*(undefined4 **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_10002743 @ 10002743 ====

void FUN_10002743(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return;
}


// ==== FUN_1000275b @ 1000275b ====

void FUN_1000275b(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  int local_20;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_1000a208;
  pcStack_10 = FUN_1000411c;
  local_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &local_14;
  for (local_20 = 0; local_20 < param_3; local_20 = local_20 + 1) {
    (*(code *)param_4)();
  }
  local_8 = 0xffffffff;
  FUN_100027c5();
  ExceptionList = local_14;
  return;
}


// ==== FUN_100027c5 @ 100027c5 ====

void FUN_100027c5(void)

{
  int unaff_EBP;
  
  if (*(int *)(unaff_EBP + -0x20) == 0) {
    FUN_100026fd(*(undefined4 *)(unaff_EBP + 8),*(undefined4 *)(unaff_EBP + 0xc),
                 *(int *)(unaff_EBP + -0x1c),*(undefined **)(unaff_EBP + 0x18));
  }
  return;
}


// ==== FUN_100027dd @ 100027dd ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_100027dd(undefined4 param_1,int param_2)

{
  int iVar1;
  undefined4 uVar2;
  
  if (param_2 == 1) {
    DAT_1000d310 = GetVersion();
    iVar1 = FUN_1000495a(1);
    if (iVar1 != 0) {
      _DAT_1000d31c = DAT_1000d310 >> 8 & 0xff;
      _DAT_1000d318 = DAT_1000d310 & 0xff;
      DAT_1000d310 = DAT_1000d310 >> 0x10;
      _DAT_1000d314 = _DAT_1000d318 * 0x100 + _DAT_1000d31c;
      iVar1 = FUN_100031ec();
      if (iVar1 != 0) {
        DAT_1000d9d4 = GetCommandLineA();
        DAT_1000d2fc = FUN_10004828();
        FUN_10004312();
        FUN_100045db();
        FUN_10004522();
        FUN_100041f4();
        DAT_1000d2f8 = DAT_1000d2f8 + 1;
        goto LAB_100028b0;
      }
      FUN_10004996();
    }
LAB_1000283d:
    uVar2 = 0;
  }
  else {
    if (param_2 == 0) {
      if (DAT_1000d2f8 < 1) goto LAB_1000283d;
      DAT_1000d2f8 = DAT_1000d2f8 + -1;
      if (DAT_1000d348 == 0) {
        FUN_10004232();
      }
      FUN_100044ce();
      FUN_10003240();
      FUN_10004996();
    }
    else if (param_2 == 3) {
      FUN_100032d8((LPVOID)0x0);
    }
LAB_100028b0:
    uVar2 = 1;
  }
  return uVar2;
}


// ==== entry @ 100028b6 ====

int entry(undefined4 param_1,int param_2,undefined4 param_3)

{
  int iVar1;
  int iVar2;
  int iVar3;
  
  iVar1 = param_2;
  iVar2 = DAT_1000d2f8;
  if (param_2 != 0) {
    if ((param_2 != 1) && (param_2 != 2)) goto LAB_100028fe;
    if ((DAT_1000d9d8 != (code *)0x0) &&
       (iVar2 = (*DAT_1000d9d8)(param_1,param_2,param_3), iVar2 == 0)) {
      return 0;
    }
    iVar2 = FUN_100027dd(param_1,param_2);
  }
  if (iVar2 == 0) {
    return 0;
  }
LAB_100028fe:
  iVar2 = FUN_10004a0b();
  if (param_2 == 1) {
    if (iVar2 != 0) {
      return iVar2;
    }
    FUN_100027dd(param_1,0);
  }
  if ((param_2 != 0) && (param_2 != 3)) {
    return iVar2;
  }
  iVar3 = FUN_100027dd(param_1,param_2);
  param_2 = iVar2;
  if (iVar3 == 0) {
    param_2 = 0;
  }
  if (param_2 != 0) {
    if (DAT_1000d9d8 != (code *)0x0) {
      iVar2 = (*DAT_1000d9d8)(param_1,iVar1,param_3);
      return iVar2;
    }
    return param_2;
  }
  return 0;
}


// ==== __amsg_exit @ 10002953 ====

/* Library Function - Single Match
    __amsg_exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __amsg_exit(int param_1)

{
  if ((DAT_1000d304 == 1) || ((DAT_1000d304 == 0 && (DAT_1000d308 == 1)))) {
    FUN_10004a11();
  }
  FUN_10004a4a(param_1);
  (*(code *)PTR___exit_1000c2fc)(0xff);
  return;
}


// ==== FUN_10002986 @ 10002986 ====

undefined4 __cdecl
FUN_10002986(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int *param_5,
            int param_6,PVOID param_7,char param_8)

{
  code *pcVar1;
  undefined4 uVar2;
  
  if (*param_5 != 0x19930520) {
    FUN_100033d9();
  }
  if ((param_1->ExceptionFlags & 0x66) == 0) {
    if (param_5[3] != 0) {
      if (((param_1->ExceptionCode == 0xe06d7363) && (0x19930520 < param_1->ExceptionInformation[0])
          ) && (pcVar1 = *(code **)(param_1->ExceptionInformation[2] + 8), pcVar1 != (code *)0x0)) {
        uVar2 = (*pcVar1)(param_1,param_2,param_3,param_4,param_5,param_6,param_7,param_8);
        return uVar2;
      }
      FUN_10002a21(param_1,param_2,param_3,param_4,(int)param_5,param_8,param_6,param_7);
    }
  }
  else if ((param_5[1] != 0) && (param_6 == 0)) {
    FUN_10002cdb((int)param_2,param_4,(int)param_5,-1);
  }
  return 1;
}


// ==== FUN_10002a21 @ 10002a21 ====

void __cdecl
FUN_10002a21(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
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
    FUN_100033d9();
  }
  if (param_1->ExceptionCode == 0xe06d7363) {
    if (((param_1->NumberParameters == 3) && (param_1->ExceptionInformation[0] == 0x19930520)) &&
       (param_1->ExceptionInformation[2] == 0)) {
      pDVar3 = FUN_10003271();
      if (pDVar3[0x1b] == 0) {
        return;
      }
      pDVar3 = FUN_10003271();
      param_1 = (PEXCEPTION_RECORD)pDVar3[0x1b];
      pDVar3 = FUN_10003271();
      param_3 = pDVar3[0x1c];
      local_18 = CONCAT31(local_18._1_3_,1);
      bVar2 = FUN_10004c01(param_1,1);
      if (CONCAT31(extraout_var,bVar2) == 0) {
        FUN_100033d9();
      }
      if (param_1->ExceptionCode != 0xe06d7363) goto LAB_10002ba9;
      if (((param_1->NumberParameters == 3) && (param_1->ExceptionInformation[0] == 0x19930520)) &&
         (param_1->ExceptionInformation[2] == 0)) {
        FUN_100033d9();
      }
    }
    iVar5 = local_14;
    if (((param_1->ExceptionCode == 0xe06d7363) && (param_1->NumberParameters == 3)) &&
       (param_1->ExceptionInformation[0] == 0x19930520)) {
      piVar4 = (int *)FUN_1000225b(param_5,param_7,local_14,&local_8,&local_1c);
      do {
        if (local_1c <= local_8) {
          if (param_6 == '\0') {
            return;
          }
          FUN_10003113((int)param_1);
          return;
        }
        if ((*piVar4 <= iVar5) && (iVar5 <= piVar4[1])) {
          pbVar1 = (byte *)piVar4[4];
          for (local_10 = piVar4[3]; iVar5 = local_14, 0 < local_10; local_10 = local_10 + -1) {
            piVar6 = *(int **)(param_1->ExceptionInformation[2] + 0xc);
            for (local_c = *piVar6; 0 < local_c; local_c = local_c + -1) {
              piVar6 = piVar6 + 1;
              iVar5 = FUN_10002c7e(pbVar1,(byte *)*piVar6,(uint *)param_1->ExceptionInformation[2]);
              if (iVar5 != 0) {
                FUN_10002d8f(param_1,param_2,param_3,param_4,param_5,pbVar1,(byte *)*piVar6,piVar4,
                             param_7,param_8);
                iVar5 = local_14;
                goto LAB_10002b89;
              }
            }
            pbVar1 = pbVar1 + 0x10;
          }
        }
LAB_10002b89:
        local_8 = local_8 + 1;
        piVar4 = piVar4 + 5;
      } while( true );
    }
  }
LAB_10002ba9:
  if (param_6 == '\0') {
    FUN_10002bd4(param_1,param_2,param_3,param_4,param_5,local_14,param_7,param_8);
    return;
  }
  FUN_10003378();
  return;
}


// ==== FUN_10002bd4 @ 10002bd4 ====

void __cdecl
FUN_10002bd4(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
            int param_6,int param_7,PVOID param_8)

{
  DWORD *pDVar1;
  int iVar2;
  int *piVar3;
  int iVar4;
  uint local_c;
  uint local_8;
  
  pDVar1 = FUN_10003271();
  if ((pDVar1[0x1a] != 0) &&
     (iVar2 = FUN_10002130(&param_1->ExceptionCode,param_2,param_3,param_4,param_5,param_7,param_8),
     iVar2 != 0)) {
    return;
  }
  piVar3 = (int *)FUN_1000225b(param_5,param_7,param_6,&local_8,&local_c);
  for (; local_8 < local_c; local_8 = local_8 + 1) {
    if ((*piVar3 <= param_6) && (param_6 <= piVar3[1])) {
      iVar4 = piVar3[3] * 0x10 + piVar3[4];
      iVar2 = *(int *)(iVar4 + -0xc);
      if ((iVar2 == 0) || (*(char *)(iVar2 + 8) == '\0')) {
        FUN_10002d8f(param_1,param_2,param_3,param_4,param_5,(byte *)(iVar4 + -0x10),(byte *)0x0,
                     piVar3,param_7,param_8);
      }
    }
    piVar3 = piVar3 + 5;
  }
  return;
}


// ==== FUN_10002c7e @ 10002c7e ====

undefined4 __cdecl FUN_10002c7e(byte *param_1,byte *param_2,uint *param_3)

{
  int iVar1;
  undefined4 uVar2;
  
  iVar1 = *(int *)(param_1 + 4);
  if ((iVar1 == 0) || (*(char *)(iVar1 + 8) == '\0')) {
LAB_10002cd5:
    uVar2 = 1;
  }
  else {
    if (iVar1 == *(int *)(param_2 + 4)) {
LAB_10002caf:
      if (((((*param_2 & 2) == 0) || ((*param_1 & 8) != 0)) &&
          (((*param_3 & 1) == 0 || ((*param_1 & 1) != 0)))) &&
         (((*param_3 & 2) == 0 || ((*param_1 & 2) != 0)))) goto LAB_10002cd5;
    }
    else {
      iVar1 = _strcmp((char *)(iVar1 + 8),(char *)(*(int *)(param_2 + 4) + 8));
      if (iVar1 == 0) goto LAB_10002caf;
    }
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_10002cdb @ 10002cdb ====

void __cdecl FUN_10002cdb(int param_1,undefined4 param_2,int param_3,int param_4)

{
  int iVar1;
  int iVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_1000a218;
  pcStack_10 = FUN_1000411c;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  for (iVar2 = *(int *)(param_1 + 8); local_8 = 0xffffffff, iVar2 != param_4;
      iVar2 = *(int *)(*(int *)(param_3 + 8) + iVar2 * 8)) {
    if ((iVar2 < 0) || (*(int *)(param_3 + 4) <= iVar2)) {
      FUN_100033d9();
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


// ==== FUN_10002d42 @ 10002d42 ====

void FUN_10002d42(void)

{
  int unaff_EBP;
  
  FUN_10002d79(*(undefined4 **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_10002d4c @ 10002d4c ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_10002d4c(void)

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
      *(undefined4 *)(iVar2 + -4) = 0x10002d21;
      FUN_100033d9();
    }
    *(undefined4 *)(unaff_EBP + -4) = 0;
    iVar1 = *(int *)(*(int *)(iVar3 + 8) + 4 + iVar5 * 8);
    if (iVar1 != 0) {
      *(undefined4 *)(iVar2 + -4) = 0x103;
      *(int *)(iVar2 + -8) = iVar4;
      *(int *)(iVar2 + -0xc) = iVar1;
      *(undefined4 *)(iVar2 + -0x10) = 0x10002d3c;
      __CallSettingFrame_12
                (*(undefined4 *)(iVar2 + -0xc),*(undefined4 *)(iVar2 + -8),*(int *)(iVar2 + -4));
    }
    *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  }
  *(int *)(iVar4 + 8) = iVar5;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return;
}


// ==== FUN_10002d79 @ 10002d79 ====

undefined4 __cdecl FUN_10002d79(undefined4 *param_1)

{
  undefined4 uVar1;
  
  if (*(int *)*param_1 != -0x1f928c9d) {
    return 0;
  }
  uVar1 = FUN_10003378();
  return uVar1;
}


// ==== FUN_10002d8f @ 10002d8f ====

void __cdecl
FUN_10002d8f(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
            byte *param_6,byte *param_7,int *param_8,int param_9,PVOID param_10)

{
  undefined *UNRECOVERED_JUMPTABLE;
  
  if (param_7 != (byte *)0x0) {
    FUN_10002f4f((int)param_1,(int)param_2,param_6,param_7);
  }
  if (param_10 == (PVOID)0x0) {
    param_10 = param_2;
  }
  FUN_10002032(param_10,param_1);
  FUN_10002cdb((int)param_2,param_4,param_5,*param_8);
  *(int *)((int)param_2 + 8) = param_8[1] + 1;
  UNRECOVERED_JUMPTABLE =
       (undefined *)
       FUN_10002e0a((DWORD)param_1,param_2,param_3,param_5,*(undefined4 *)(param_6 + 0xc),param_9,
                    0x100);
  if (UNRECOVERED_JUMPTABLE != (undefined *)0x0) {
    FUN_10001ff0(UNRECOVERED_JUMPTABLE);
  }
  return;
}


// ==== FUN_10002e0a @ 10002e0a ====

undefined4 __cdecl
FUN_10002e0a(DWORD param_1,undefined4 param_2,DWORD param_3,undefined4 param_4,undefined4 param_5,
            int param_6,int param_7)

{
  DWORD *pDVar1;
  undefined4 uVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_1000a228;
  pcStack_10 = FUN_1000411c;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  FUN_10003271();
  FUN_10003271();
  pDVar1 = FUN_10003271();
  pDVar1[0x1b] = param_1;
  pDVar1 = FUN_10003271();
  pDVar1[0x1c] = param_3;
  local_8 = 1;
  uVar2 = FUN_100020b7(param_2,param_4,param_5,param_6,param_7);
  local_8 = 0xffffffff;
  FUN_10002ed7();
  ExceptionList = local_14;
  return uVar2;
}


// ==== FUN_10002eaf @ 10002eaf ====

void FUN_10002eaf(void)

{
  int unaff_EBP;
  
  FUN_10002f25(*(int **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_10002eb9 @ 10002eb9 ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

undefined4 FUN_10002eb9(void)

{
  int iVar1;
  int unaff_EBP;
  
  iVar1 = *(int *)(unaff_EBP + -0x18);
  *(undefined4 *)(unaff_EBP + -0x2c) = 0;
  *(undefined4 *)(iVar1 + -4) = 0xffffffff;
  *(int *)(iVar1 + -8) = unaff_EBP + -0x10;
  *(undefined4 *)(iVar1 + -0xc) = 0x10002ecb;
  __local_unwind2(*(int *)(iVar1 + -8),*(int *)(iVar1 + -4));
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_10002ed7 @ 10002ed7 ====

void FUN_10002ed7(void)

{
  DWORD *pDVar1;
  int unaff_EBP;
  int unaff_ESI;
  int *unaff_EDI;
  
  *(undefined4 *)(unaff_ESI + -4) = *(undefined4 *)(unaff_EBP + -0x28);
  pDVar1 = FUN_10003271();
  pDVar1[0x1b] = *(DWORD *)(unaff_EBP + -0x1c);
  pDVar1 = FUN_10003271();
  pDVar1[0x1c] = *(DWORD *)(unaff_EBP + -0x20);
  if ((((*unaff_EDI == -0x1f928c9d) && (unaff_EDI[4] == 3)) && (unaff_EDI[5] == 0x19930520)) &&
     ((*(int *)(unaff_EBP + -0x24) == 0 && (*(int *)(unaff_EBP + -0x2c) != 0)))) {
    __abnormal_termination();
    FUN_10003113((int)unaff_EDI);
  }
  return;
}


// ==== FUN_10002f25 @ 10002f25 ====

undefined4 __cdecl FUN_10002f25(int *param_1)

{
  int *piVar1;
  
  piVar1 = (int *)*param_1;
  if ((((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) &&
     (piVar1[7] == 0)) {
    return 1;
  }
  return 0;
}


// ==== FUN_10002f4f @ 10002f4f ====

void __cdecl FUN_10002f4f(int param_1,int param_2,byte *param_3,byte *param_4)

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
  
  puStack_c = &DAT_1000a240;
  pcStack_10 = FUN_1000411c;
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
        bVar2 = FUN_10004c01(*(void **)(param_1 + 0x18),1);
        if ((CONCAT31(extraout_var_03,bVar2) != 0) &&
           (bVar2 = FUN_10004c1d(piVar1,1), CONCAT31(extraout_var_04,bVar2) != 0)) {
          uVar5 = *(uint *)(param_4 + 0x14);
          puVar4 = (undefined4 *)FUN_1000317a(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_10004cf0(piVar1,puVar4,uVar5);
          ExceptionList = local_14;
          return;
        }
      }
      else {
        ExceptionList = &local_14;
        bVar2 = FUN_10004c01(*(void **)(param_1 + 0x18),1);
        if (((CONCAT31(extraout_var_05,bVar2) != 0) &&
            (bVar2 = FUN_10004c1d(piVar1,1), CONCAT31(extraout_var_06,bVar2) != 0)) &&
           (bVar2 = FUN_10004c39(*(FARPROC *)(param_4 + 0x18)), CONCAT31(extraout_var_07,bVar2) != 0
           )) {
          if ((*param_4 & 4) != 0) {
            FUN_1000317a(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
            FUN_1000202b(piVar1,*(undefined **)(param_4 + 0x18));
            ExceptionList = local_14;
            return;
          }
          FUN_1000317a(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_10002024(piVar1,*(undefined **)(param_4 + 0x18));
          ExceptionList = local_14;
          return;
        }
      }
    }
    else {
      ExceptionList = &local_14;
      bVar2 = FUN_10004c01(*(void **)(param_1 + 0x18),1);
      if ((CONCAT31(extraout_var_01,bVar2) != 0) &&
         (bVar2 = FUN_10004c1d(piVar1,1), CONCAT31(extraout_var_02,bVar2) != 0)) {
        FUN_10004cf0(piVar1,*(undefined4 **)(param_1 + 0x18),*(uint *)(param_4 + 0x14));
        if (*(int *)(param_4 + 0x14) != 4) {
          ExceptionList = local_14;
          return;
        }
        iVar3 = *piVar1;
        if (iVar3 == 0) {
          ExceptionList = local_14;
          return;
        }
        goto LAB_10002fdd;
      }
    }
  }
  else {
    ExceptionList = &local_14;
    bVar2 = FUN_10004c01(*(void **)(param_1 + 0x18),1);
    if ((CONCAT31(extraout_var,bVar2) != 0) &&
       (bVar2 = FUN_10004c1d(piVar1,1), CONCAT31(extraout_var_00,bVar2) != 0)) {
      iVar3 = *(int *)(param_1 + 0x18);
      *piVar1 = iVar3;
LAB_10002fdd:
      iVar3 = FUN_1000317a(iVar3,(int *)(param_4 + 8));
      *piVar1 = iVar3;
      ExceptionList = local_14;
      return;
    }
  }
  FUN_100033d9();
  ExceptionList = local_14;
  return;
}


// ==== FUN_10003107 @ 10003107 ====

undefined4 FUN_10003107(void)

{
  return 1;
}


// ==== FUN_1000310b @ 1000310b ====

void FUN_1000310b(void)

{
  FUN_10003378();
  return;
}


// ==== FUN_10003113 @ 10003113 ====

void __cdecl FUN_10003113(int param_1)

{
  undefined *UNRECOVERED_JUMPTABLE;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_1000a250;
  pcStack_10 = FUN_1000411c;
  local_14 = ExceptionList;
  if ((param_1 != 0) &&
     (UNRECOVERED_JUMPTABLE = *(undefined **)(*(int *)(param_1 + 0x1c) + 4),
     UNRECOVERED_JUMPTABLE != (undefined *)0x0)) {
    local_8 = 0;
    ExceptionList = &local_14;
    FUN_10002024(*(undefined4 *)(param_1 + 0x18),UNRECOVERED_JUMPTABLE);
  }
  ExceptionList = local_14;
  return;
}


// ==== FUN_10003169 @ 10003169 ====

bool FUN_10003169(void)

{
  int unaff_EBP;
  
  return *(char *)(unaff_EBP + 0xc) != '\0';
}


// ==== FUN_10003172 @ 10003172 ====

void FUN_10003172(void)

{
  FUN_10003378();
  return;
}


// ==== FUN_1000317a @ 1000317a ====

int __cdecl FUN_1000317a(int param_1,int *param_2)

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


// ==== __CallSettingFrame@12 @ 100031a0 ====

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


// ==== FUN_100031ec @ 100031ec ====

undefined4 FUN_100031ec(void)

{
  DWORD *lpTlsValue;
  BOOL BVar1;
  DWORD DVar2;
  
  FUN_100050b2();
  DAT_1000c310 = TlsAlloc();
  if (DAT_1000c310 != 0xffffffff) {
    lpTlsValue = (DWORD *)FUN_10005025(1,0x74);
    if (lpTlsValue != (DWORD *)0x0) {
      BVar1 = TlsSetValue(DAT_1000c310,lpTlsValue);
      if (BVar1 != 0) {
        FUN_1000325e((int)lpTlsValue);
        DVar2 = GetCurrentThreadId();
        lpTlsValue[1] = 0xffffffff;
        *lpTlsValue = DVar2;
        return 1;
      }
    }
  }
  return 0;
}


// ==== FUN_10003240 @ 10003240 ====

void FUN_10003240(void)

{
  FUN_100050db();
  if (DAT_1000c310 != 0xffffffff) {
    TlsFree(DAT_1000c310);
    DAT_1000c310 = 0xffffffff;
  }
  return;
}


// ==== FUN_1000325e @ 1000325e ====

void __cdecl FUN_1000325e(int param_1)

{
  *(undefined **)(param_1 + 0x50) = &DAT_1000c540;
  *(undefined4 *)(param_1 + 0x14) = 1;
  return;
}


// ==== FUN_10003271 @ 10003271 ====

DWORD * FUN_10003271(void)

{
  DWORD dwErrCode;
  DWORD *lpTlsValue;
  BOOL BVar1;
  DWORD DVar2;
  
  dwErrCode = GetLastError();
  lpTlsValue = TlsGetValue(DAT_1000c310);
  if (lpTlsValue == (DWORD *)0x0) {
    lpTlsValue = (DWORD *)FUN_10005025(1,0x74);
    if (lpTlsValue != (DWORD *)0x0) {
      BVar1 = TlsSetValue(DAT_1000c310,lpTlsValue);
      if (BVar1 != 0) {
        FUN_1000325e((int)lpTlsValue);
        DVar2 = GetCurrentThreadId();
        lpTlsValue[1] = 0xffffffff;
        *lpTlsValue = DVar2;
        goto LAB_100032cc;
      }
    }
    __amsg_exit(0x10);
  }
LAB_100032cc:
  SetLastError(dwErrCode);
  return lpTlsValue;
}


// ==== FUN_100032d8 @ 100032d8 ====

void __cdecl FUN_100032d8(LPVOID param_1)

{
  if (DAT_1000c310 != 0xffffffff) {
    if ((param_1 != (LPVOID)0x0) || (param_1 = TlsGetValue(DAT_1000c310), param_1 != (LPVOID)0x0)) {
      if (*(LPVOID *)((int)param_1 + 0x24) != (LPVOID)0x0) {
        FUN_100038ce(*(LPVOID *)((int)param_1 + 0x24));
      }
      if (*(LPVOID *)((int)param_1 + 0x28) != (LPVOID)0x0) {
        FUN_100038ce(*(LPVOID *)((int)param_1 + 0x28));
      }
      if (*(LPVOID *)((int)param_1 + 0x30) != (LPVOID)0x0) {
        FUN_100038ce(*(LPVOID *)((int)param_1 + 0x30));
      }
      if (*(LPVOID *)((int)param_1 + 0x38) != (LPVOID)0x0) {
        FUN_100038ce(*(LPVOID *)((int)param_1 + 0x38));
      }
      if (*(LPVOID *)((int)param_1 + 0x40) != (LPVOID)0x0) {
        FUN_100038ce(*(LPVOID *)((int)param_1 + 0x40));
      }
      if (*(LPVOID *)((int)param_1 + 0x44) != (LPVOID)0x0) {
        FUN_100038ce(*(LPVOID *)((int)param_1 + 0x44));
      }
      if (*(undefined **)((int)param_1 + 0x50) != &DAT_1000c540) {
        FUN_100038ce(*(undefined **)((int)param_1 + 0x50));
      }
      FUN_100038ce(param_1);
    }
    TlsSetValue(DAT_1000c310,(LPVOID)0x0);
    return;
  }
  return;
}


// ==== FUN_10003378 @ 10003378 ====

void FUN_10003378(void)

{
  DWORD *pDVar1;
  void *pvStack_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_1000a260;
  pcStack_10 = FUN_1000411c;
  pvStack_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &pvStack_14;
  pDVar1 = FUN_10003271();
  if (pDVar1[0x18] != 0) {
    local_8 = 1;
    pDVar1 = FUN_10003271();
    (*(code *)pDVar1[0x18])();
  }
  local_8 = 0xffffffff;
  FUN_100051bd();
  return;
}


// ==== FUN_100033c0 @ 100033c0 ====

undefined4 FUN_100033c0(void)

{
  return 1;
}


// ==== FUN_100033c4 @ 100033c4 ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_100033c4(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  *(undefined4 *)(*(int *)(unaff_EBP + -0x18) + -4) = 0x100033d4;
  FUN_100051bd();
  return;
}


// ==== FUN_100033d9 @ 100033d9 ====

void FUN_100033d9(void)

{
  void *pvStack_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_1000a278;
  pcStack_10 = FUN_1000411c;
  pvStack_14 = ExceptionList;
  ExceptionList = &pvStack_14;
  if (PTR_FUN_1000c314 != (undefined *)0x0) {
    local_8 = 1;
    ExceptionList = &pvStack_14;
    (*(code *)PTR_FUN_1000c314)();
  }
  local_8 = 0xffffffff;
  FUN_10003378();
  return;
}


// ==== FUN_10003416 @ 10003416 ====

undefined4 FUN_10003416(void)

{
  return 1;
}


// ==== FUN_1000341a @ 1000341a ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_1000341a(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  *(undefined4 *)(*(int *)(unaff_EBP + -0x18) + -4) = 0x1000342a;
  FUN_10003378();
  return;
}


// ==== FUN_1000342f @ 1000342f ====

void __fastcall FUN_1000342f(void *param_1)

{
  FUN_10005209(param_1,0x10000,0x30000);
  return;
}


// ==== FUN_10003441 @ 10003441 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_10003441(void)

{
  if (_DAT_1000a178 < _DAT_1000a290 - (_DAT_1000a290 / _DAT_1000a298) * _DAT_1000a298) {
    return 1;
  }
  return 0;
}


// ==== FUN_1000347f @ 1000347f ====

void FUN_1000347f(void)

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
  FUN_10003441();
  return;
}


// ==== FUN_100034a8 @ 100034a8 ====

void __cdecl FUN_100034a8(char *param_1)

{
  char cVar1;
  char cVar2;
  undefined *this;
  uint uVar3;
  undefined *puVar4;
  
  this = (undefined *)(int)*param_1;
  uVar3 = FUN_100053af((uint)this);
  if (uVar3 != 0x65) {
    do {
      param_1 = param_1 + 1;
      if (DAT_1000c5c8 < 2) {
        uVar3 = (byte)PTR_DAT_1000c5d4[*param_1 * 2] & 4;
        this = PTR_DAT_1000c5d4;
      }
      else {
        puVar4 = (undefined *)0x4;
        uVar3 = FUN_1000533a(this,(int)*param_1,4);
        this = puVar4;
      }
    } while (uVar3 != 0);
  }
  cVar2 = *param_1;
  *param_1 = DAT_1000c5cc;
  do {
    param_1 = param_1 + 1;
    cVar1 = *param_1;
    *param_1 = cVar2;
    cVar2 = cVar1;
  } while (*param_1 != '\0');
  return;
}


// ==== FUN_10003502 @ 10003502 ====

void FUN_10003502(char *param_1)

{
  char cVar1;
  char *pcVar2;
  char *pcVar3;
  
  cVar1 = *param_1;
  while ((cVar1 != '\0' && (cVar1 != DAT_1000c5cc))) {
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
    if (*pcVar2 == DAT_1000c5cc) {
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


// ==== FUN_10003550 @ 10003550 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_10003550(double *param_1)

{
  if (_DAT_1000a2c8 <= *param_1) {
    return 1;
  }
  return 0;
}


// ==== __fassign @ 10003568 ====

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
    FUN_1000587b(in_ECX,(uint *)&local_c,(byte *)number);
    *(void **)argument = local_c;
    *(void **)(argument + 4) = local_8;
    return;
  }
  FUN_100058a8(in_ECX,(uint *)&number,(byte *)number);
  *(char **)argument = number;
  return;
}


// ==== FUN_100035a6 @ 100035a6 ====

undefined1 * __cdecl FUN_100035a6(undefined8 *param_1,undefined1 *param_2,int param_3,int param_4)

{
  uint local_2c [6];
  int local_14 [4];
  
  FUN_1000594c((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),local_14,local_2c);
  FUN_100058d5(param_2 + (uint)(0 < param_3) + (uint)(local_14[0] == 0x2d),param_3 + 1,(int)local_14
              );
  FUN_10003607(param_2,param_3,param_4,local_14,'\0');
  return param_2;
}


// ==== FUN_10003607 @ 10003607 ====

undefined1 * __cdecl
FUN_10003607(undefined1 *param_1,int param_2,int param_3,int *param_4,char param_5)

{
  undefined1 *puVar1;
  undefined1 *puVar2;
  uint *puVar3;
  int iVar4;
  
  if (param_5 != '\0') {
    FUN_100038a9(param_1 + (*param_4 == 0x2d),(uint)(0 < param_2));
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
    *puVar2 = DAT_1000c5cc;
  }
  puVar3 = FUN_10005a60((uint *)(puVar2 + param_2 + (uint)(param_5 == '\0')),(uint *)"e+000");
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


// ==== FUN_100036c9 @ 100036c9 ====

char * __cdecl FUN_100036c9(undefined8 *param_1,char *param_2,size_t param_3)

{
  uint local_2c [6];
  int local_14;
  int local_10;
  
  FUN_1000594c((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),&local_14,local_2c);
  FUN_100058d5(param_2 + (local_14 == 0x2d),local_10 + param_3,(int)&local_14);
  FUN_1000371e(param_2,param_3,&local_14,'\0');
  return param_2;
}


// ==== FUN_1000371e @ 1000371e ====

char * __cdecl FUN_1000371e(char *param_1,size_t param_2,int *param_3,char param_4)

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
    FUN_100038a9(pcVar3,1);
    *pcVar3 = '0';
    pcVar3 = pcVar3 + 1;
  }
  else {
    pcVar3 = pcVar3 + param_3[1];
  }
  if (0 < (int)param_2) {
    FUN_100038a9(pcVar3,1);
    *pcVar3 = DAT_1000c5cc;
    iVar1 = param_3[1];
    if (iVar1 < 0) {
      if ((param_4 != '\0') || (-iVar1 <= (int)param_2)) {
        param_2 = -iVar1;
      }
      FUN_100038a9(pcVar3 + 1,param_2);
      _memset(pcVar3 + 1,0x30,param_2);
    }
  }
  return param_1;
}


// ==== FUN_100037c5 @ 100037c5 ====

void __cdecl FUN_100037c5(undefined8 *param_1,char *param_2,size_t param_3,int param_4)

{
  int iVar1;
  char *pcVar2;
  char *pcVar3;
  uint local_2c [6];
  int local_14;
  int local_10;
  
  FUN_1000594c((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),&local_14,local_2c);
  iVar1 = local_10 + -1;
  FUN_100058d5(param_2 + (local_14 == 0x2d),param_3,(int)&local_14);
  local_10 = local_10 + -1;
  if ((local_10 < -4) || ((int)param_3 <= local_10)) {
    FUN_10003607(param_2,param_3,param_4,&local_14,'\x01');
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
    FUN_1000371e(param_2,param_3,&local_14,'\x01');
  }
  return;
}


// ==== __cfltcvt @ 10003858 ====

/* Library Function - Single Match
    __cfltcvt
   
   Library: Visual Studio 2003 Release */

errno_t __cdecl
__cfltcvt(double *arg,char *buffer,size_t sizeInBytes,int format,int precision,int caps)

{
  char *pcVar1;
  undefined1 *puVar2;
  
  if ((sizeInBytes == 0x65) || (sizeInBytes == 0x45)) {
    puVar2 = FUN_100035a6(arg,buffer,format,precision);
  }
  else {
    if (sizeInBytes == 0x66) {
      pcVar1 = FUN_100036c9(arg,buffer,format);
      return (errno_t)pcVar1;
    }
    puVar2 = (undefined1 *)FUN_100037c5(arg,buffer,format,precision);
  }
  return (errno_t)puVar2;
}


// ==== FUN_100038a9 @ 100038a9 ====

void __cdecl FUN_100038a9(char *param_1,int param_2)

{
  size_t sVar1;
  
  if (param_2 != 0) {
    sVar1 = _strlen(param_1);
    FUN_10004cf0((undefined4 *)(param_1 + param_2),(undefined4 *)param_1,sVar1 + 1);
  }
  return;
}


// ==== FUN_100038ce @ 100038ce ====

void __cdecl FUN_100038ce(LPVOID param_1)

{
  uint *puVar1;
  
  if (param_1 != (LPVOID)0x0) {
    FUN_10005147(9);
    puVar1 = (uint *)FUN_10005c72((int)param_1);
    if (puVar1 != (uint *)0x0) {
      FUN_10005c9d(puVar1,(uint)param_1);
      FUN_100051a8(9);
      return;
    }
    FUN_100051a8(9);
    HeapFree(DAT_1000d8a0,0,param_1);
  }
  return;
}


// ==== _malloc @ 10003916 ====

/* Library Function - Single Match
    _malloc
   
   Library: Visual Studio 2003 Release */

void * __cdecl _malloc(size_t _Size)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(_Size,DAT_1000d4c0);
  return pvVar1;
}


// ==== __nh_malloc @ 10003928 ====

/* Library Function - Single Match
    __nh_malloc
   
   Library: Visual Studio 2003 Release */

void * __cdecl __nh_malloc(size_t _Size,int _NhFlag)

{
  int *piVar1;
  int iVar2;
  
  if (_Size < 0xffffffe1) {
    do {
      piVar1 = FUN_10003954((uint *)_Size);
      if (piVar1 != (int *)0x0) {
        return piVar1;
      }
      if (_NhFlag == 0) {
        return (void *)0x0;
      }
      iVar2 = FUN_1000647d(_Size);
    } while (iVar2 != 0);
  }
  return (void *)0x0;
}


// ==== FUN_10003954 @ 10003954 ====

int * __cdecl FUN_10003954(uint *param_1)

{
  int *piVar1;
  
  if (param_1 <= DAT_1000c810) {
    FUN_10005147(9);
    piVar1 = FUN_10005fc8(param_1);
    FUN_100051a8(9);
    if (piVar1 != (int *)0x0) {
      return piVar1;
    }
  }
  if (param_1 == (uint *)0x0) {
    param_1 = (uint *)0x1;
  }
  piVar1 = HeapAlloc(DAT_1000d8a0,0,(int)param_1 + 0xfU & 0xfffffff0);
  return piVar1;
}


// ==== FUN_100039bd @ 100039bd ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 FUN_100039bd(void)

{
  char extraout_CH;
  char extraout_CH_00;
  char cVar1;
  byte extraout_DL;
  byte extraout_DL_00;
  byte bVar2;
  int unaff_EBP;
  unkbyte10 in_ST0;
  float10 fVar3;
  unkbyte10 extraout_ST1;
  unkbyte10 extraout_ST1_00;
  unkbyte10 Var4;
  
  log2(in_ST0);
  fVar3 = (float10)FUN_10003b0e();
  fVar3 = (float10)1 + fVar3;
  cVar1 = extraout_CH;
  bVar2 = extraout_DL;
  Var4 = extraout_ST1;
  if ((*(byte *)(unaff_EBP + -0x9f) & 1) != 0) {
    if (_DAT_1000d2f4 == 1) {
      fVar3 = (float10)FUN_10006c91();
      cVar1 = extraout_CH_00;
      bVar2 = extraout_DL_00;
      Var4 = extraout_ST1_00;
    }
    else {
      fVar3 = (float10)1 / fVar3;
    }
  }
  if ((bVar2 & 0x40) == 0) {
    fVar3 = (float10)fscale(fVar3,Var4);
  }
  if (cVar1 != '\0') {
    fVar3 = -fVar3;
  }
  return fVar3;
}


// ==== FUN_10003a06 @ 10003a06 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 FUN_10003a06(void)

{
  int iVar1;
  char extraout_CH;
  char extraout_CH_00;
  char cVar2;
  byte extraout_DL;
  byte extraout_DL_00;
  byte bVar3;
  int unaff_EBP;
  float10 fVar4;
  unkbyte10 extraout_ST1;
  unkbyte10 extraout_ST1_00;
  unkbyte10 Var5;
  float10 extraout_ST1_01;
  
  iVar1 = FUN_10003b51();
  if (iVar1 != 0) {
    log2(ABS(extraout_ST1_01));
    fVar4 = (float10)FUN_10003b0e();
    fVar4 = (float10)1 + fVar4;
    cVar2 = extraout_CH;
    bVar3 = extraout_DL;
    Var5 = extraout_ST1;
    if ((*(byte *)(unaff_EBP + -0x9f) & 1) != 0) {
      if (_DAT_1000d2f4 == 1) {
        fVar4 = (float10)FUN_10006c91();
        cVar2 = extraout_CH_00;
        bVar3 = extraout_DL_00;
        Var5 = extraout_ST1_00;
      }
      else {
        fVar4 = (float10)1 / fVar4;
      }
    }
    if ((bVar3 & 0x40) == 0) {
      fVar4 = (float10)fscale(fVar4,Var5);
    }
    if (cVar2 != '\0') {
      fVar4 = -fVar4;
    }
    return fVar4;
  }
  fVar4 = _DAT_1000c390;
  if (*(char *)(unaff_EBP + -0x90) < '\x01') {
    *(undefined1 *)(unaff_EBP + -0x90) = 1;
  }
  return fVar4;
}


// ==== FUN_10003ac0 @ 10003ac0 ====

undefined4 FUN_10003ac0(void)

{
  float10 fVar1;
  int unaff_EBP;
  float10 in_ST0;
  undefined4 unaff_retaddr;
  
  fVar1 = (float10)0;
  *(ushort *)(unaff_EBP + -0xa0) =
       (ushort)(in_ST0 < fVar1) << 8 | (ushort)(NAN(in_ST0) || NAN(fVar1)) << 10 |
       (ushort)(in_ST0 == fVar1) << 0xe;
  if ((*(byte *)(unaff_EBP + -0x9f) & 1) == 0) {
    return unaff_retaddr;
  }
  *(undefined1 *)(unaff_EBP + -0x90) = 4;
  return unaff_retaddr;
}


// ==== FUN_10003b0e @ 10003b0e ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined5 __fastcall FUN_10003b0e(undefined4 param_1,undefined1 param_2)

{
  undefined4 in_EAX;
  int unaff_EBP;
  float10 in_ST0;
  float10 fVar1;
  float10 fVar2;
  undefined4 unaff_retaddr;
  
  fVar1 = ABS(in_ST0);
  *(ushort *)(unaff_EBP + -0xa0) =
       (ushort)(_DAT_1000c34e < fVar1) << 8 | (ushort)(NAN(_DAT_1000c34e) || NAN(fVar1)) << 10 |
       (ushort)(_DAT_1000c34e == fVar1) << 0xe;
  if ((*(byte *)(unaff_EBP + -0x9f) & 0x41) == 0) {
    fVar2 = ROUND(in_ST0);
    fVar1 = (float10)0;
    *(ushort *)(unaff_EBP + -0xa0) =
         (ushort)(fVar2 < fVar1) << 8 | (ushort)(NAN(fVar2) || NAN(fVar1)) << 10 |
         (ushort)(fVar2 == fVar1) << 0xe;
    fVar2 = in_ST0 - fVar2;
    fVar1 = (float10)0;
    *(ushort *)(unaff_EBP + -0xa0) =
         (ushort)(fVar2 < fVar1) << 8 | (ushort)(NAN(fVar2) || NAN(fVar1)) << 10 |
         (ushort)(fVar2 == fVar1) << 0xe;
    f2xm1(ABS(fVar2));
    return CONCAT14(*(undefined1 *)(unaff_EBP + -0x9f),in_EAX);
  }
  fVar1 = (float10)0;
  *(ushort *)(unaff_EBP + -0xa0) =
       (ushort)(in_ST0 < fVar1) << 8 | (ushort)(NAN(in_ST0) || NAN(fVar1)) << 10 |
       (ushort)(in_ST0 == fVar1) << 0xe;
  if ((*(byte *)(unaff_EBP + -0x9f) & 1) == 0) {
    return CONCAT14(param_2,unaff_retaddr);
  }
  *(undefined1 *)(unaff_EBP + -0x90) = 4;
  return CONCAT14(param_2,unaff_retaddr);
}


// ==== FUN_10003b51 @ 10003b51 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_10003b51(void)

{
  undefined4 uVar1;
  float10 in_ST0;
  
  if (ROUND(in_ST0) == in_ST0) {
    if (ROUND(in_ST0 * (float10)_DAT_1000c362) == in_ST0 * (float10)_DAT_1000c362) {
      uVar1 = 2;
    }
    else {
      uVar1 = 1;
    }
  }
  else {
    uVar1 = 0;
  }
  return uVar1;
}


// ==== FUN_10003d90 @ 10003d90 ====

float10 __fastcall
FUN_10003d90(undefined4 param_1,uint param_2,undefined2 param_3,undefined4 param_4,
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
  FUN_1000722b(param_2,&local_24,&param_3);
  return (float10)dStack_c;
}


// ==== __startOneArgErrorHandling @ 10003da7 ====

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
  FUN_1000722b(param_2,&local_24,&param_3);
  return (float10)local_c;
}


// ==== FUN_10003df0 @ 10003df0 ====

undefined1  [10] FUN_10003df0(void)

{
  float10 in_ST0;
  float10 fVar1;
  undefined1 auVar2 [10];
  
  fVar1 = (float10)f2xm1(-(ROUND(in_ST0) - in_ST0));
  auVar2 = (undefined1  [10])fscale((float10)1 + fVar1,ROUND(in_ST0));
  return auVar2;
}


// ==== FUN_10003e05 @ 10003e05 ====

void FUN_10003e05(void)

{
  return;
}


// ==== FUN_10003e29 @ 10003e29 ====

undefined4 FUN_10003e29(void)

{
  return 1;
}


// ==== __fload_withFB @ 10003e35 ====

/* Library Function - Single Match
    __fload_withFB
   
   Library: Visual Studio */

uint __fastcall __fload_withFB(undefined4 param_1,int param_2)

{
  uint uVar1;
  
  uVar1 = *(uint *)(param_2 + 4) & 0x7ff00000;
  if (uVar1 != 0x7ff00000) {
    return uVar1;
  }
  return *(uint *)(param_2 + 4);
}


// ==== FUN_10003e89 @ 10003e89 ====

undefined4 FUN_10003e89(undefined4 param_1,undefined4 param_2)

{
  return param_2;
}


// ==== FUN_10003e8e @ 10003e8e ====

void FUN_10003e8e(void)

{
  return;
}


// ==== FUN_10003ec0 @ 10003ec0 ====

void FUN_10003ec0(void)

{
  return;
}


// ==== FUN_10003ed9 @ 10003ed9 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall
FUN_10003ed9(undefined4 param_1,uint param_2,undefined4 param_3,undefined4 param_4,
            undefined4 param_5,undefined4 param_6,undefined4 param_7)

{
  ushort in_FPUStatusWord;
  float10 in_ST0;
  ushort unaff_retaddr;
  uint uStack_4;
  
  uStack_4 = (uint)((ulonglong)(double)in_ST0 >> 0x20);
  if (((ulonglong)(double)in_ST0 & 0x7ff0000000000000) == 0) {
    fscale(in_ST0,(float10)_DAT_1000a30c);
  }
  else if ((uStack_4 & 0x7ff00000) == 0x7ff00000) {
    fscale(in_ST0,(float10)_DAT_1000a304);
  }
  else if (((unaff_retaddr == 0x27f) || ((unaff_retaddr & 0x20) != 0)) ||
          ((in_FPUStatusWord & 0x20) == 0)) {
    return;
  }
  if (param_2 == 0x1d) {
    FUN_10003d90(param_1,0x1d,unaff_retaddr,param_3,param_4,param_5,param_6,param_7);
    return;
  }
  __startOneArgErrorHandling(param_1,param_2,unaff_retaddr,param_3,param_4,param_5);
  return;
}


// ==== FUN_10003f7c @ 10003f7c ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_10003f7c(int param_1,int param_2,double param_3,double *param_4)

{
  double dVar1;
  double dVar2;
  int iVar3;
  
  dVar1 = (double)CONCAT44(param_2,param_1);
  if ((double)CONCAT44(param_2,param_1) < _DAT_1000a2c8) {
    dVar1 = -dVar1;
  }
  dVar2 = _DAT_1000c980;
  if (param_3._4_4_ == 0x7ff00000) {
    if (param_3._0_4_ != 0) {
LAB_10004007:
      if (param_2 == 0x7ff00000) {
        if (param_1 != 0) {
          return 0;
        }
        if (_DAT_1000a2c8 < param_3) goto LAB_100040a2;
        if (param_3 < _DAT_1000a2c8) goto LAB_10004039;
      }
      else {
        if (param_2 != -0x100000) {
          return 0;
        }
        if (param_1 != 0) {
          return 0;
        }
        iVar3 = FUN_100040ac(param_3);
        if (_DAT_1000a2c8 < param_3) {
          dVar2 = _DAT_1000c980;
          if (iVar3 == 1) {
            dVar2 = -_DAT_1000c980;
          }
          goto LAB_100040a2;
        }
        if (param_3 < _DAT_1000a2c8) {
          dVar2 = _DAT_1000c9a0;
          if (iVar3 != 1) {
            dVar2 = 0.0;
          }
          goto LAB_100040a2;
        }
      }
      dVar2 = 1.0;
      goto LAB_100040a2;
    }
    if (_DAT_1000a178 < dVar1) goto LAB_100040a2;
    if (_DAT_1000a178 <= dVar1) {
LAB_10003fcc:
      *param_4 = _DAT_1000c988;
      return 1;
    }
  }
  else {
    if (param_3 != -INFINITY) goto LAB_10004007;
    if (dVar1 <= _DAT_1000a178) {
      if (_DAT_1000a178 <= dVar1) goto LAB_10003fcc;
      goto LAB_100040a2;
    }
  }
LAB_10004039:
  dVar2 = 0.0;
LAB_100040a2:
  *param_4 = dVar2;
  return 0;
}


// ==== FUN_100040ac @ 100040ac ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_100040ac(double param_1)

{
  double dVar1;
  uint uVar2;
  float10 fVar3;
  undefined4 uVar4;
  
  uVar2 = FUN_10007451(SUB84(param_1,0),(uint)((ulonglong)param_1 >> 0x20));
  if ((uVar2 & 0x90) == 0) {
    fVar3 = __frnd(param_1);
    if ((double)fVar3 == param_1) {
      dVar1 = param_1 / _DAT_1000a328;
      fVar3 = __frnd(dVar1);
      if (fVar3 == (float10)dVar1) {
        uVar4 = 2;
      }
      else {
        uVar4 = 1;
      }
      return uVar4;
    }
  }
  return 0;
}


// ==== FUN_1000411c @ 1000411c ====

undefined4 FUN_1000411c(int param_1,PVOID param_2,undefined4 param_3)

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
          FUN_100023fe();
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


// ==== FUN_100041d9 @ 100041d9 ====

void FUN_100041d9(int param_1)

{
  __local_unwind2(*(int *)(param_1 + 0x18),*(int *)(param_1 + 0x1c));
  return;
}


// ==== FUN_100041f4 @ 100041f4 ====

void FUN_100041f4(void)

{
  if (PTR_FUN_1000c2cc != (undefined *)0x0) {
    (*(code *)PTR_FUN_1000c2cc)();
  }
  FUN_100042f8((undefined4 *)&DAT_1000c008,(undefined4 *)&DAT_1000c014);
  FUN_100042f8((undefined4 *)&DAT_1000c000,(undefined4 *)&DAT_1000c004);
  return;
}


// ==== __exit @ 10004221 ====

/* Library Function - Single Match
    __exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __exit(int _Code)

{
  FUN_10004241(_Code,1,0);
  return;
}


// ==== FUN_10004232 @ 10004232 ====

void FUN_10004232(void)

{
  FUN_10004241(0,0,1);
  return;
}


// ==== FUN_10004241 @ 10004241 ====

void __cdecl FUN_10004241(UINT param_1,int param_2,int param_3)

{
  HANDLE hProcess;
  undefined4 *puVar1;
  UINT uExitCode;
  
  FUN_100042e6();
  if (DAT_1000d34c == 1) {
    uExitCode = param_1;
    hProcess = GetCurrentProcess();
    TerminateProcess(hProcess,uExitCode);
  }
  DAT_1000d348 = 1;
  DAT_1000d344 = (undefined1)param_3;
  if (param_2 == 0) {
    if ((DAT_1000d9d0 != (undefined4 *)0x0) &&
       (puVar1 = (undefined4 *)(DAT_1000d9cc - 4), DAT_1000d9d0 <= puVar1)) {
      do {
        if ((code *)*puVar1 != (code *)0x0) {
          (*(code *)*puVar1)();
        }
        puVar1 = puVar1 + -1;
      } while (DAT_1000d9d0 <= puVar1);
    }
    FUN_100042f8((undefined4 *)&DAT_1000c018,(undefined4 *)&DAT_1000c01c);
  }
  FUN_100042f8((undefined4 *)&DAT_1000c020,(undefined4 *)&DAT_1000c028);
  if (param_3 == 0) {
    DAT_1000d34c = 1;
                    /* WARNING: Subroutine does not return */
    ExitProcess(param_1);
  }
  FUN_100042ef();
  return;
}


// ==== FUN_100042e6 @ 100042e6 ====

void FUN_100042e6(void)

{
  FUN_10005147(0xd);
  return;
}


// ==== FUN_100042ef @ 100042ef ====

void FUN_100042ef(void)

{
  FUN_100051a8(0xd);
  return;
}


// ==== FUN_100042f8 @ 100042f8 ====

void __cdecl FUN_100042f8(undefined4 *param_1,undefined4 *param_2)

{
  for (; param_1 < param_2; param_1 = param_1 + 1) {
    if ((code *)*param_1 != (code *)0x0) {
      (*(code *)*param_1)();
    }
  }
  return;
}


// ==== FUN_10004312 @ 10004312 ====

void FUN_10004312(void)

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
  DAT_1000d9c0 = 0x20;
  DAT_1000d8c0 = puVar2;
  for (; puVar2 < DAT_1000d8c0 + 0x120; puVar2 = puVar2 + 9) {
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
    if ((int)DAT_1000d9c0 < (int)UVar8) {
      puVar2 = &DAT_1000d8c4;
      do {
        puVar3 = _malloc(0x480);
        UVar9 = DAT_1000d9c0;
        if (puVar3 == (undefined4 *)0x0) break;
        DAT_1000d9c0 = DAT_1000d9c0 + 0x20;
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
      } while ((int)DAT_1000d9c0 < (int)UVar8);
    }
    uVar7 = 0;
    if (0 < (int)UVar9) {
      do {
        if (((*(HANDLE *)local_8 != (HANDLE)0xffffffff) && ((*pUVar5 & 1) != 0)) &&
           (((*pUVar5 & 8) != 0 || (DVar4 = GetFileType(*(HANDLE *)local_8), DVar4 != 0)))) {
          puVar2 = (undefined4 *)((int)(&DAT_1000d8c0)[(int)uVar7 >> 5] + (uVar7 & 0x1f) * 0x24);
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
    puVar2 = DAT_1000d8c0 + iVar6 * 9;
    if (DAT_1000d8c0[iVar6 * 9] == -1) {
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
          goto LAB_100044b7;
        }
      }
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x40;
    }
    else {
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x80;
    }
LAB_100044b7:
    iVar6 = iVar6 + 1;
    if (2 < iVar6) {
      SetHandleCount(DAT_1000d9c0);
      return;
    }
  } while( true );
}


// ==== FUN_100044ce @ 100044ce ====

void FUN_100044ce(void)

{
  LPCRITICAL_SECTION lpCriticalSection;
  uint *puVar1;
  uint uVar2;
  
  puVar1 = &DAT_1000d8c0;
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
      FUN_100038ce((LPVOID)*puVar1);
      *puVar1 = 0;
    }
    puVar1 = puVar1 + 1;
  } while ((int)puVar1 < 0x1000d9c0);
  return;
}


// ==== FUN_10004522 @ 10004522 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10004522(void)

{
  char cVar1;
  size_t sVar2;
  undefined4 *puVar3;
  void *pvVar4;
  int iVar5;
  uint *puVar6;
  
  if (DAT_1000d9c8 == 0) {
    FUN_100078bb();
  }
  iVar5 = 0;
  for (puVar6 = DAT_1000d2fc; (char)*puVar6 != '\0'; puVar6 = (uint *)((int)puVar6 + sVar2 + 1)) {
    if ((char)*puVar6 != '=') {
      iVar5 = iVar5 + 1;
    }
    sVar2 = _strlen((char *)puVar6);
  }
  puVar3 = _malloc(iVar5 * 4 + 4);
  _DAT_1000d32c = puVar3;
  if (puVar3 == (undefined4 *)0x0) {
    __amsg_exit(9);
  }
  cVar1 = (char)*DAT_1000d2fc;
  puVar6 = DAT_1000d2fc;
  while (cVar1 != '\0') {
    sVar2 = _strlen((char *)puVar6);
    if ((char)*puVar6 != '=') {
      pvVar4 = _malloc(sVar2 + 1);
      *puVar3 = pvVar4;
      if (pvVar4 == (void *)0x0) {
        __amsg_exit(9);
      }
      FUN_10005a60((uint *)*puVar3,puVar6);
      puVar3 = puVar3 + 1;
    }
    puVar6 = (uint *)((int)puVar6 + sVar2 + 1);
    cVar1 = (char)*puVar6;
  }
  FUN_100038ce(DAT_1000d2fc);
  DAT_1000d2fc = (uint *)0x0;
  *puVar3 = 0;
  _DAT_1000d9c4 = 1;
  return;
}


// ==== FUN_100045db @ 100045db ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_100045db(void)

{
  undefined4 *puVar1;
  byte *pbVar2;
  int local_c;
  int local_8;
  
  if (DAT_1000d9c8 == 0) {
    FUN_100078bb();
  }
  GetModuleFileNameA((HMODULE)0x0,&DAT_1000d350,0x104);
  _DAT_1000d33c = &DAT_1000d350;
  pbVar2 = &DAT_1000d350;
  if (*DAT_1000d9d4 != 0) {
    pbVar2 = DAT_1000d9d4;
  }
  FUN_10004674(pbVar2,(undefined4 *)0x0,(byte *)0x0,&local_8,&local_c);
  puVar1 = _malloc(local_c + local_8 * 4);
  if (puVar1 == (undefined4 *)0x0) {
    __amsg_exit(8);
  }
  FUN_10004674(pbVar2,puVar1,(byte *)(puVar1 + local_8),&local_8,&local_c);
  _DAT_1000d324 = puVar1;
  _DAT_1000d320 = local_8 + -1;
  return;
}


// ==== FUN_10004674 @ 10004674 ====

void __cdecl FUN_10004674(byte *param_1,undefined4 *param_2,byte *param_3,int *param_4,int *param_5)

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
      if (((*(byte *)((int)&DAT_1000d780 + bVar1 + 1) & 4) != 0) &&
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
      if ((*(byte *)((int)&DAT_1000d780 + bVar1 + 1) & 4) != 0) {
        *param_5 = *param_5 + 1;
        if (param_3 != (byte *)0x0) {
          *param_3 = *pbVar4;
          param_3 = param_3 + 1;
        }
        pbVar4 = param_1 + 2;
      }
      if (bVar1 == 0x20) break;
      if (bVar1 == 0) goto LAB_1000471f;
      param_1 = pbVar4;
    } while (bVar1 != 9);
    if (bVar1 == 0) {
LAB_1000471f:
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
          if ((*(byte *)((int)&DAT_1000d780 + bVar1 + 1) & 4) != 0) {
            pbVar4 = pbVar4 + 1;
            *param_5 = *param_5 + 1;
          }
        }
        else {
          if ((*(byte *)((int)&DAT_1000d780 + bVar1 + 1) & 4) != 0) {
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


// ==== FUN_10004828 @ 10004828 ====

LPSTR FUN_10004828(void)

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
  if (DAT_1000d454 == 0) {
    lpWideCharStr = GetEnvironmentStringsW();
    if (lpWideCharStr != (LPWCH)0x0) {
      DAT_1000d454 = 1;
LAB_1000487f:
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
        FUN_100038ce(pCVar6);
        local_8 = (LPSTR)0x0;
      }
      FreeEnvironmentStringsW(lpWideCharStr);
      return local_8;
    }
    pCVar9 = GetEnvironmentStrings();
    if (pCVar9 == (LPCH)0x0) {
      return (LPSTR)0x0;
    }
    DAT_1000d454 = 2;
  }
  else {
    if (DAT_1000d454 == 1) goto LAB_1000487f;
    if (DAT_1000d454 != 2) {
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
    FUN_100078e0((undefined4 *)pCVar6,(undefined4 *)pCVar9,(uint)(pcVar7 + (1 - (int)pCVar9)));
  }
  FreeEnvironmentStringsA(pCVar9);
  return pCVar6;
}


// ==== FUN_1000495a @ 1000495a ====

undefined4 __cdecl FUN_1000495a(int param_1)

{
  int iVar1;
  
  DAT_1000d8a0 = HeapCreate((uint)(param_1 == 0),0x1000,0);
  if (DAT_1000d8a0 != (HANDLE)0x0) {
    iVar1 = FUN_10005c34();
    if (iVar1 != 0) {
      return 1;
    }
    HeapDestroy(DAT_1000d8a0);
  }
  return 0;
}


// ==== FUN_10004996 @ 10004996 ====

void FUN_10004996(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  iVar1 = 0;
  if (0 < DAT_1000d898) {
    puVar2 = (undefined4 *)((int)DAT_1000d89c + 0xc);
    do {
      VirtualFree((LPVOID)*puVar2,0x100000,0x4000);
      VirtualFree((LPVOID)*puVar2,0,0x8000);
      HeapFree(DAT_1000d8a0,0,(LPVOID)puVar2[1]);
      puVar2 = puVar2 + 5;
      iVar1 = iVar1 + 1;
    } while (iVar1 < DAT_1000d898);
  }
  HeapFree(DAT_1000d8a0,0,DAT_1000d89c);
  HeapDestroy(DAT_1000d8a0);
  return;
}


// ==== FUN_10004a0b @ 10004a0b ====

undefined4 FUN_10004a0b(void)

{
  return 1;
}


// ==== FUN_10004a11 @ 10004a11 ====

void FUN_10004a11(void)

{
  if ((DAT_1000d304 == 1) || ((DAT_1000d304 == 0 && (DAT_1000d308 == 1)))) {
    FUN_10004a4a(0xfc);
    if (DAT_1000d458 != (code *)0x0) {
      (*DAT_1000d458)();
    }
    FUN_10004a4a(0xff);
  }
  return;
}


// ==== FUN_10004a4a @ 10004a4a ====

void __cdecl FUN_10004a4a(DWORD param_1)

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
  pDVar2 = &DAT_1000c3e8;
  do {
    if (param_1 == *pDVar2) break;
    pDVar2 = pDVar2 + 2;
    iVar5 = iVar5 + 1;
  } while ((int)pDVar2 < 0x1000c478);
  if (param_1 == (&DAT_1000c3e8)[iVar5 * 2]) {
    if ((DAT_1000d304 == 1) || ((DAT_1000d304 == 0 && (DAT_1000d308 == 1)))) {
      pDVar2 = &param_1;
      puVar1 = (undefined4 *)(iVar5 * 8 + 0x1000c3ec);
      lpOverlapped = (LPOVERLAPPED)0x0;
      sVar4 = _strlen((char *)*puVar1);
      lpBuffer = (LPCVOID)*puVar1;
      hFile = GetStdHandle(0xfffffff4);
      WriteFile(hFile,lpBuffer,sVar4,pDVar2,lpOverlapped);
    }
    else if (param_1 != 0xfc) {
      DVar3 = GetModuleFileNameA((HMODULE)0x0,(LPSTR)local_1a8,0x104);
      if (DVar3 == 0) {
        FUN_10005a60(local_1a8,(uint *)"<program name unknown>");
      }
      _Dest = local_1a8;
      sVar4 = _strlen((char *)local_1a8);
      if (0x3c < sVar4 + 1) {
        sVar4 = _strlen((char *)local_1a8);
        _Dest = (uint *)(auStackY_1e3 + sVar4);
        _strncpy((char *)_Dest,"...",3);
      }
      FUN_10005a60(local_a4,(uint *)"Runtime Error!\n\nProgram: ");
      FUN_10005a70(local_a4,_Dest);
      FUN_10005a70(local_a4,(uint *)&DAT_1000a5e4);
      FUN_10005a70(local_a4,*(uint **)(iVar5 * 8 + 0x1000c3ec));
      auStackY_1e3._3_4_ = 0x10004b6e;
      FUN_10007c15(local_a4,"Microsoft Visual C++ Runtime Library",0x12010);
    }
  }
  return;
}


// ==== FUN_10004b9d @ 10004b9d ====

int FUN_10004b9d(int *param_1)

{
  int *piVar1;
  bool bVar2;
  int iVar3;
  undefined3 extraout_var;
  
  piVar1 = (int *)*param_1;
  if (((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) {
    iVar3 = FUN_10003378();
    return iVar3;
  }
  if ((DAT_1000d45c != (FARPROC)0x0) &&
     (bVar2 = FUN_10004c39(DAT_1000d45c), CONCAT31(extraout_var,bVar2) != 0)) {
    iVar3 = (*DAT_1000d45c)(param_1);
    return iVar3;
  }
  return 0;
}


// ==== FUN_10004be3 @ 10004be3 ====

void FUN_10004be3(void)

{
  DAT_1000d45c = SetUnhandledExceptionFilter(FUN_10004b9d);
  return;
}


// ==== FUN_10004c01 @ 10004c01 ====

bool __cdecl FUN_10004c01(void *param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadReadPtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_10004c1d @ 10004c1d ====

bool __cdecl FUN_10004c1d(LPVOID param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadWritePtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_10004c39 @ 10004c39 ====

bool __cdecl FUN_10004c39(FARPROC param_1)

{
  BOOL BVar1;
  
  BVar1 = IsBadCodePtr(param_1);
  return BVar1 == 0;
}


// ==== _strcmp @ 10004c60 ====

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
      if (bVar4 != *_Str2) goto LAB_10004ca4;
      _Str2 = _Str2 + 1;
      if (bVar4 == 0) {
        return 0;
      }
      if (((uint)_Str1 & 2) == 0) goto LAB_10004c70;
    }
    uVar1 = *(undefined2 *)_Str1;
    _Str1 = _Str1 + 2;
    bVar4 = (byte)uVar1;
    bVar5 = bVar4 < (byte)*_Str2;
    if (bVar4 != *_Str2) goto LAB_10004ca4;
    if (bVar4 == 0) {
      return 0;
    }
    bVar4 = (byte)((ushort)uVar1 >> 8);
    bVar5 = bVar4 < (byte)_Str2[1];
    if (bVar4 != _Str2[1]) goto LAB_10004ca4;
    if (bVar4 == 0) {
      return 0;
    }
    _Str2 = _Str2 + 2;
  }
LAB_10004c70:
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
LAB_10004ca4:
  return (uint)bVar5 * -2 + 1;
}


// ==== FUN_10004cf0 @ 10004cf0 ====

undefined4 * __cdecl FUN_10004cf0(undefined4 *param_1,undefined4 *param_2,uint param_3)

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
          goto switchD_10004ea7_caseD_2;
        case 3:
          goto switchD_10004ea7_caseD_3;
        }
        goto switchD_10004ea7_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_10004ea7_caseD_0;
      case 1:
        goto switchD_10004ea7_caseD_1;
      case 2:
        goto switchD_10004ea7_caseD_2;
      case 3:
        goto switchD_10004ea7_caseD_3;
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
              goto switchD_10004ea7_caseD_2;
            case 3:
              goto switchD_10004ea7_caseD_3;
            }
            goto switchD_10004ea7_caseD_1;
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
              goto switchD_10004ea7_caseD_2;
            case 3:
              goto switchD_10004ea7_caseD_3;
            }
            goto switchD_10004ea7_caseD_1;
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
              goto switchD_10004ea7_caseD_2;
            case 3:
              goto switchD_10004ea7_caseD_3;
            }
            goto switchD_10004ea7_caseD_1;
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
switchD_10004ea7_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_10004ea7_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_10004ea7_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_10004ea7_caseD_0:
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
        goto switchD_10004d25_caseD_2;
      case 3:
        goto switchD_10004d25_caseD_3;
      }
      goto switchD_10004d25_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_10004d25_caseD_0;
    case 1:
      goto switchD_10004d25_caseD_1;
    case 2:
      goto switchD_10004d25_caseD_2;
    case 3:
      goto switchD_10004d25_caseD_3;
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
            goto switchD_10004d25_caseD_2;
          case 3:
            goto switchD_10004d25_caseD_3;
          }
          goto switchD_10004d25_caseD_1;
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
            goto switchD_10004d25_caseD_2;
          case 3:
            goto switchD_10004d25_caseD_3;
          }
          goto switchD_10004d25_caseD_1;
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
            goto switchD_10004d25_caseD_2;
          case 3:
            goto switchD_10004d25_caseD_3;
          }
          goto switchD_10004d25_caseD_1;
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
switchD_10004d25_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_10004d25_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_10004d25_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_10004d25_caseD_0:
  return param_1;
}


// ==== FUN_10005025 @ 10005025 ====

int * __cdecl FUN_10005025(int param_1,int param_2)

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
      if (_Size < DAT_1000c810 || (int)_Size - (int)DAT_1000c810 == 0) {
        FUN_10005147(9);
        piVar1 = FUN_10005fc8(_Size);
        FUN_100051a8(9);
        if (piVar1 != (int *)0x0) {
          _memset(piVar1,0,(size_t)_Size);
          return piVar1;
        }
      }
      piVar1 = HeapAlloc(DAT_1000d8a0,8,(SIZE_T)puVar3);
      if (piVar1 != (int *)0x0) {
        return piVar1;
      }
    }
    if (DAT_1000d4c0 == 0) {
      return (int *)0x0;
    }
    iVar2 = FUN_1000647d(puVar3);
  } while (iVar2 != 0);
  return (int *)0x0;
}


// ==== FUN_100050b2 @ 100050b2 ====

void FUN_100050b2(void)

{
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c4c4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c4b4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c4a4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c484);
  return;
}


// ==== FUN_100050db @ 100050db ====

void FUN_100050db(void)

{
  undefined **ppuVar1;
  
  ppuVar1 = (undefined **)&DAT_1000c480;
  do {
    if (((((LPCRITICAL_SECTION)*ppuVar1 != (LPCRITICAL_SECTION)0x0) &&
         (ppuVar1 != &PTR_DAT_1000c4c4)) && (ppuVar1 != &PTR_DAT_1000c4b4)) &&
       ((ppuVar1 != &PTR_DAT_1000c4a4 && (ppuVar1 != &PTR_DAT_1000c484)))) {
      DeleteCriticalSection((LPCRITICAL_SECTION)*ppuVar1);
      FUN_100038ce(*ppuVar1);
    }
    ppuVar1 = ppuVar1 + 1;
  } while ((int)ppuVar1 < 0x1000c540);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c4a4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c4b4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c4c4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c484);
  return;
}


// ==== FUN_10005147 @ 10005147 ====

void __cdecl FUN_10005147(int param_1)

{
  int *piVar1;
  LPCRITICAL_SECTION lpCriticalSection;
  
  piVar1 = &DAT_1000c480 + param_1;
  if ((&DAT_1000c480)[param_1] == 0) {
    lpCriticalSection = _malloc(0x18);
    if (lpCriticalSection == (LPCRITICAL_SECTION)0x0) {
      __amsg_exit(0x11);
    }
    FUN_10005147(0x11);
    if (*piVar1 == 0) {
      InitializeCriticalSection(lpCriticalSection);
      *piVar1 = (int)lpCriticalSection;
    }
    else {
      FUN_100038ce(lpCriticalSection);
    }
    FUN_100051a8(0x11);
  }
  EnterCriticalSection((LPCRITICAL_SECTION)*piVar1);
  return;
}


// ==== FUN_100051a8 @ 100051a8 ====

void __cdecl FUN_100051a8(int param_1)

{
  LeaveCriticalSection((LPCRITICAL_SECTION)(&DAT_1000c480)[param_1]);
  return;
}


// ==== FUN_100051bd @ 100051bd ====

void FUN_100051bd(void)

{
  FUN_10004a4a(10);
  FUN_10007d9e((DWORD *)0x16);
                    /* WARNING: Subroutine does not return */
  __exit(3);
}


// ==== FUN_100051d4 @ 100051d4 ====

uint __thiscall FUN_100051d4(void *this,uint param_1,uint param_2)

{
  uint uVar1;
  undefined2 in_FPUControlWord;
  undefined4 local_8;
  
  local_8 = CONCAT22((short)((uint)this >> 0x10),in_FPUControlWord);
  uVar1 = FUN_1000521f(local_8);
  uVar1 = uVar1 & ~param_2 | param_1 & param_2;
  FUN_100052b1(uVar1);
  return uVar1;
}


// ==== FUN_10005209 @ 10005209 ====

void __thiscall FUN_10005209(void *this,uint param_1,uint param_2)

{
  FUN_100051d4(this,param_1,param_2 & 0xfff7ffff);
  return;
}


// ==== FUN_1000521f @ 1000521f ====

uint __cdecl FUN_1000521f(uint param_1)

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


// ==== FUN_100052b1 @ 100052b1 ====

uint __cdecl FUN_100052b1(uint param_1)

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


// ==== FUN_1000533a @ 1000533a ====

uint __thiscall FUN_1000533a(void *this,int param_1,uint param_2)

{
  BOOL BVar1;
  int iVar2;
  undefined4 local_8;
  
  if (param_1 + 1U < 0x101) {
    param_1._2_2_ = *(ushort *)(PTR_DAT_1000c5d4 + param_1 * 2);
  }
  else {
    if ((PTR_DAT_1000c5d4[(param_1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      local_8 = CONCAT31((int3)((uint)this >> 8),(char)param_1) & 0xffff00ff;
      iVar2 = 1;
    }
    else {
      local_8._0_2_ = CONCAT11((char)param_1,(char)((uint)param_1 >> 8));
      local_8 = CONCAT22((short)((uint)this >> 0x10),(undefined2)local_8) & 0xff00ffff;
      iVar2 = 2;
    }
    BVar1 = FUN_10007f5d(1,(LPCSTR)&local_8,iVar2,(LPWORD)((int)&param_1 + 2),0,0,1);
    if (BVar1 == 0) {
      return 0;
    }
  }
  return param_1._2_2_ & param_2;
}


// ==== FUN_100053af @ 100053af ====

uint __cdecl FUN_100053af(uint param_1)

{
  void *extraout_ECX;
  bool bVar1;
  void *this;
  
  if (DAT_1000d504 == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      return param_1 + 0x20;
    }
  }
  else {
    InterlockedIncrement((LONG *)&DAT_1000d664);
    bVar1 = DAT_1000d660 != 0;
    this = extraout_ECX;
    if (bVar1) {
      InterlockedDecrement((LONG *)&DAT_1000d664);
      this = (void *)0x13;
      FUN_10005147(0x13);
    }
    param_1 = FUN_1000541e(this,param_1);
    if (bVar1) {
      FUN_100051a8(0x13);
    }
    else {
      InterlockedDecrement((LONG *)&DAT_1000d664);
    }
  }
  return param_1;
}


// ==== FUN_1000541e @ 1000541e ====

uint __thiscall FUN_1000541e(void *this,uint param_1)

{
  uint uVar1;
  uint uVar2;
  int iVar3;
  void *local_8;
  
  uVar1 = param_1;
  if (DAT_1000d504 == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      uVar1 = param_1 + 0x20;
    }
  }
  else {
    iVar3 = 1;
    local_8 = this;
    if ((int)param_1 < 0x100) {
      if (DAT_1000c5c8 < 2) {
        uVar2 = (byte)PTR_DAT_1000c5d4[param_1 * 2] & 1;
      }
      else {
        uVar2 = FUN_1000533a(this,param_1,1);
      }
      if (uVar2 == 0) {
        return uVar1;
      }
    }
    if ((PTR_DAT_1000c5d4[((int)uVar1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      param_1 = CONCAT31((int3)(param_1 >> 8),(char)uVar1) & 0xffff00ff;
    }
    else {
      uVar2 = param_1 >> 0x10;
      param_1._0_2_ = CONCAT11((char)uVar1,(char)(uVar1 >> 8));
      param_1 = CONCAT22((short)uVar2,(undefined2)param_1) & 0xff00ffff;
      iVar3 = 2;
    }
    iVar3 = FUN_100080a6(DAT_1000d504,0x100,(char *)&param_1,iVar3,(LPWSTR)&local_8,3,0,1);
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


// ==== FUN_100054e9 @ 100054e9 ====

undefined4 __cdecl FUN_100054e9(int param_1,int param_2)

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


// ==== FUN_10005532 @ 10005532 ====

void __cdecl FUN_10005532(int param_1,int param_2)

{
  int iVar1;
  int iVar2;
  uint *puVar3;
  
  puVar3 = (uint *)(param_1 + (param_2 / 0x20) * 4);
  iVar1 = FUN_100082f5(*puVar3,1 << (0x1fU - (char)(param_2 % 0x20) & 0x1f),puVar3);
  iVar2 = param_2 / 0x20 + -1;
  if (-1 < iVar2) {
    puVar3 = (uint *)(param_1 + iVar2 * 4);
    do {
      if (iVar1 == 0) {
        return;
      }
      iVar1 = FUN_100082f5(*puVar3,1,puVar3);
      iVar2 = iVar2 + -1;
      puVar3 = puVar3 + -1;
    } while (-1 < iVar2);
  }
  return;
}


// ==== FUN_10005588 @ 10005588 ====

undefined4 __cdecl FUN_10005588(int param_1,int param_2)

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
     (iVar2 = FUN_100054e9(param_1,param_2 + 1), iVar2 == 0)) {
    local_8 = FUN_10005532(param_1,param_2 + -1);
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


// ==== FUN_10005614 @ 10005614 ====

void __cdecl FUN_10005614(int param_1,undefined4 *param_2)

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


// ==== FUN_1000562f @ 1000562f ====

void __cdecl FUN_1000562f(undefined4 *param_1)

{
  *param_1 = 0;
  param_1[1] = 0;
  param_1[2] = 0;
  return;
}


// ==== FUN_1000563b @ 1000563b ====

undefined4 __cdecl FUN_1000563b(int *param_1)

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


// ==== FUN_10005656 @ 10005656 ====

void __cdecl FUN_10005656(uint *param_1,uint param_2)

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


// ==== FUN_100056e3 @ 100056e3 ====

undefined4 __cdecl FUN_100056e3(ushort *param_1,uint *param_2,int *param_3)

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
    iVar2 = FUN_1000563b((int *)&local_10);
    if (iVar2 != 0) {
LAB_1000580f:
      uVar5 = 0;
      goto LAB_10005811;
    }
    FUN_1000562f(&local_10);
  }
  else {
    FUN_10005614((int)local_1c,&local_10);
    iVar2 = FUN_10005588((int)&local_10,param_3[2]);
    if (iVar2 != 0) {
      iVar4 = uVar3 - 0x3ffe;
    }
    iVar2 = param_3[1];
    if (iVar4 < iVar2 - param_3[2]) {
      FUN_1000562f(&local_10);
    }
    else {
      if (iVar2 < iVar4) {
        if (*param_3 <= iVar4) {
          FUN_1000562f(&local_10);
          local_10 = local_10 | 0x80000000;
          FUN_10005656(&local_10,param_3[3]);
          iVar4 = param_3[5] + *param_3;
          uVar5 = 1;
          goto LAB_10005811;
        }
        local_10 = local_10 & 0x7fffffff;
        iVar4 = param_3[5] + iVar4;
        FUN_10005656(&local_10,param_3[3]);
        goto LAB_1000580f;
      }
      FUN_10005614((int)&local_10,local_1c);
      FUN_10005656(&local_10,iVar2 - iVar4);
      FUN_10005588((int)&local_10,param_3[2]);
      FUN_10005656(&local_10,param_3[3] + 1);
    }
  }
  iVar4 = 0;
  uVar5 = 2;
LAB_10005811:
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


// ==== FUN_1000584f @ 1000584f ====

void __cdecl FUN_1000584f(ushort *param_1,uint *param_2)

{
  FUN_100056e3(param_1,param_2,(int *)&DAT_1000c7e0);
  return;
}


// ==== FUN_10005865 @ 10005865 ====

void __cdecl FUN_10005865(ushort *param_1,uint *param_2)

{
  FUN_100056e3(param_1,param_2,(int *)&DAT_1000c7f8);
  return;
}


// ==== FUN_1000587b @ 1000587b ====

void __thiscall FUN_1000587b(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_10008496(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_1000584f(local_10,param_1);
  return;
}


// ==== FUN_100058a8 @ 100058a8 ====

void __thiscall FUN_100058a8(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_10008496(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_10005865(local_10,param_1);
  return;
}


// ==== FUN_100058d5 @ 100058d5 ====

void __cdecl FUN_100058d5(char *param_1,int param_2,int param_3)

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
    FUN_10004cf0((undefined4 *)pcVar1,(undefined4 *)_Str,sVar3 + 1);
  }
  return;
}


// ==== FUN_1000594c @ 1000594c ====

int * __cdecl FUN_1000594c(undefined4 param_1,undefined4 param_2,int *param_3,uint *param_4)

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
  FUN_100059a8(&local_10,&param_1);
  iVar3 = FUN_10008967(local_10,uStack_c,CONCAT22(uVar4,uStack_8),0x11,0,&local_2c);
  puVar2 = param_4;
  piVar1 = param_3;
  param_3[2] = iVar3;
  *param_3 = (int)local_2a;
  param_3[1] = (int)local_2c;
  FUN_10005a60(param_4,local_28);
  piVar1[3] = (int)puVar2;
  return piVar1;
}


// ==== FUN_100059a8 @ 100059a8 ====

void __cdecl FUN_100059a8(uint *param_1,uint *param_2)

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


// ==== FUN_10005a60 @ 10005a60 ====

uint * __cdecl FUN_10005a60(uint *param_1,uint *param_2)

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
    if (bVar1 == 0) goto LAB_10005b48;
    *(byte *)puVar4 = bVar1;
    puVar4 = (uint *)((int)puVar4 + 1);
  }
  do {
    uVar2 = *param_2;
    uVar3 = *param_2;
    param_2 = param_2 + 1;
    if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
      if ((char)uVar3 == '\0') {
LAB_10005b48:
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


// ==== FUN_10005a70 @ 10005a70 ====

uint * __cdecl FUN_10005a70(uint *param_1,uint *param_2)

{
  byte bVar1;
  uint uVar2;
  uint *puVar3;
  uint uVar4;
  uint *puVar5;
  
  puVar3 = param_1;
  do {
    if (((uint)puVar3 & 3) == 0) goto LAB_10005a8c;
    uVar4 = *puVar3;
    puVar3 = (uint *)((int)puVar3 + 1);
  } while ((byte)uVar4 != 0);
  goto LAB_10005abf;
  while( true ) {
    if ((uVar4 & 0xff0000) == 0) {
      puVar5 = (uint *)((int)puVar5 + 2);
      goto joined_r0x10005adb;
    }
    if ((uVar4 & 0xff000000) == 0) break;
LAB_10005a8c:
    do {
      puVar5 = puVar3;
      puVar3 = puVar5 + 1;
    } while (((*puVar5 ^ 0xffffffff ^ *puVar5 + 0x7efefeff) & 0x81010100) == 0);
    uVar4 = *puVar5;
    if ((char)uVar4 == '\0') goto joined_r0x10005adb;
    if ((char)(uVar4 >> 8) == '\0') {
      puVar5 = (uint *)((int)puVar5 + 1);
      goto joined_r0x10005adb;
    }
  }
LAB_10005abf:
  puVar5 = (uint *)((int)puVar3 + -1);
joined_r0x10005adb:
  do {
    if (((uint)param_2 & 3) == 0) {
      do {
        uVar2 = *param_2;
        uVar4 = *param_2;
        param_2 = param_2 + 1;
        if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
          if ((char)uVar4 == '\0') {
LAB_10005b48:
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
    if (bVar1 == 0) goto LAB_10005b48;
    *(byte *)puVar5 = bVar1;
    puVar5 = (uint *)((int)puVar5 + 1);
  } while( true );
}


// ==== _memset @ 10005b50 ====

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


// ==== _strlen @ 10005bb0 ====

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
    if (((uint)puVar2 & 3) == 0) goto LAB_10005bd0;
    uVar1 = *puVar2;
    puVar2 = (uint *)((int)puVar2 + 1);
  } while ((char)uVar1 != '\0');
LAB_10005c03:
  return (size_t)((int)puVar2 + (-1 - (int)_Str));
LAB_10005bd0:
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
  goto LAB_10005c03;
}


// ==== FUN_10005c2b @ 10005c2b ====

void FUN_10005c2b(void)

{
  __amsg_exit(2);
  return;
}


// ==== FUN_10005c34 @ 10005c34 ====

undefined4 FUN_10005c34(void)

{
  DAT_1000d89c = HeapAlloc(DAT_1000d8a0,0,0x140);
  if (DAT_1000d89c == (LPVOID)0x0) {
    return 0;
  }
  DAT_1000d894 = 0;
  DAT_1000d898 = 0;
  DAT_1000d890 = DAT_1000d89c;
  DAT_1000d888 = 0x10;
  return 1;
}


// ==== FUN_10005c72 @ 10005c72 ====

uint __cdecl FUN_10005c72(int param_1)

{
  uint uVar1;
  
  uVar1 = DAT_1000d89c;
  while( true ) {
    if (DAT_1000d89c + DAT_1000d898 * 0x14 <= uVar1) {
      return 0;
    }
    if ((uint)(param_1 - *(int *)(uVar1 + 0xc)) < 0x100000) break;
    uVar1 = uVar1 + 0x14;
  }
  return uVar1;
}


// ==== FUN_10005c9d @ 10005c9d ====

void __cdecl FUN_10005c9d(uint *param_1,uint param_2)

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
  uVar5 = DAT_1000d88c;
  puVar2 = DAT_1000d894;
  if ((*piVar3 == 0) && (uVar5 = uVar10, puVar2 = param_1, DAT_1000d894 != (uint *)0x0)) {
    VirtualFree((LPVOID)(DAT_1000d88c * 0x8000 + DAT_1000d894[3]),0x8000,0x4000);
    DAT_1000d894[2] = DAT_1000d894[2] | 0x80000000U >> ((byte)DAT_1000d88c & 0x1f);
    *(undefined4 *)(DAT_1000d894[4] + 0xc4 + DAT_1000d88c * 4) = 0;
    *(char *)(DAT_1000d894[4] + 0x43) = *(char *)(DAT_1000d894[4] + 0x43) + -1;
    if (*(char *)(DAT_1000d894[4] + 0x43) == '\0') {
      DAT_1000d894[1] = DAT_1000d894[1] & 0xfffffffe;
    }
    puVar2 = param_1;
    if (DAT_1000d894[2] == 0xffffffff) {
      VirtualFree((LPVOID)DAT_1000d894[3],0,0x8000);
      HeapFree(DAT_1000d8a0,0,(LPVOID)DAT_1000d894[4]);
      FUN_10004cf0(DAT_1000d894,DAT_1000d894 + 5,
                   (DAT_1000d898 * 0x14 - (int)DAT_1000d894) + -0x14 + DAT_1000d89c);
      DAT_1000d898 = DAT_1000d898 + -1;
      if (DAT_1000d894 < param_1) {
        param_1 = param_1 + -5;
      }
      DAT_1000d890 = DAT_1000d89c;
      puVar2 = param_1;
    }
  }
  DAT_1000d894 = puVar2;
  DAT_1000d88c = uVar5;
  return;
}


// ==== FUN_10005fc8 @ 10005fc8 ====

int * __cdecl FUN_10005fc8(uint *param_1)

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
  
  puVar8 = DAT_1000d89c + DAT_1000d898 * 5;
  uVar6 = (int)param_1 + 0x17U & 0xfffffff0;
  iVar7 = ((int)((int)param_1 + 0x17U) >> 4) + -1;
  bVar5 = (byte)iVar7;
  param_1 = DAT_1000d890;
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
  puVar11 = DAT_1000d89c;
  if (param_1 == puVar8) {
    for (; (puVar11 < DAT_1000d890 && ((puVar11[1] & local_c) == 0 && (*puVar11 & local_10) == 0));
        puVar11 = puVar11 + 5) {
    }
    param_1 = puVar11;
    if (puVar11 == DAT_1000d890) {
      for (; (puVar11 < puVar8 && (puVar11[2] == 0)); puVar11 = puVar11 + 5) {
      }
      puVar12 = DAT_1000d89c;
      param_1 = puVar11;
      if (puVar11 == puVar8) {
        for (; (puVar12 < DAT_1000d890 && (puVar12[2] == 0)); puVar12 = puVar12 + 5) {
        }
        param_1 = puVar12;
        if ((puVar12 == DAT_1000d890) && (param_1 = FUN_100062d1(), param_1 == (uint *)0x0)) {
          return (int *)0x0;
        }
      }
      iVar7 = FUN_10006382((int)param_1);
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
  DAT_1000d890 = param_1;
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
    if (iVar9 == 0) goto LAB_1000628e;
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
LAB_1000628e:
  piVar10 = (int *)((int)piVar10 + iVar9);
  *piVar10 = uVar6 + 1;
  *(uint *)((int)piVar10 + (uVar6 - 4)) = uVar6 + 1;
  iVar7 = *piVar2;
  *piVar2 = iVar7 + 1;
  if (((iVar7 == 0) && (param_1 == DAT_1000d894)) && (local_8 == DAT_1000d88c)) {
    DAT_1000d894 = (uint *)0x0;
  }
  *piVar4 = local_8;
  return piVar10 + 1;
}


// ==== FUN_100062d1 @ 100062d1 ====

undefined4 * FUN_100062d1(void)

{
  undefined4 *puVar1;
  LPVOID pvVar2;
  
  if (DAT_1000d898 == DAT_1000d888) {
    pvVar2 = HeapReAlloc(DAT_1000d8a0,0,DAT_1000d89c,(DAT_1000d888 * 5 + 0x50) * 4);
    if (pvVar2 == (LPVOID)0x0) {
      return (undefined4 *)0x0;
    }
    DAT_1000d888 = DAT_1000d888 + 0x10;
    DAT_1000d89c = pvVar2;
  }
  puVar1 = (undefined4 *)((int)DAT_1000d89c + DAT_1000d898 * 0x14);
  pvVar2 = HeapAlloc(DAT_1000d8a0,8,0x41c4);
  puVar1[4] = pvVar2;
  if (pvVar2 != (LPVOID)0x0) {
    pvVar2 = VirtualAlloc((LPVOID)0x0,0x100000,0x2000,4);
    puVar1[3] = pvVar2;
    if (pvVar2 != (LPVOID)0x0) {
      puVar1[2] = 0xffffffff;
      *puVar1 = 0;
      puVar1[1] = 0;
      DAT_1000d898 = DAT_1000d898 + 1;
      *(undefined4 *)puVar1[4] = 0xffffffff;
      return puVar1;
    }
    HeapFree(DAT_1000d8a0,0,(LPVOID)puVar1[4]);
  }
  return (undefined4 *)0x0;
}


// ==== FUN_10006382 @ 10006382 ====

int __cdecl FUN_10006382(int param_1)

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


// ==== FUN_1000647d @ 1000647d ====

undefined4 __cdecl FUN_1000647d(undefined4 param_1)

{
  int iVar1;
  
  if (DAT_1000d4c4 != (code *)0x0) {
    iVar1 = (*DAT_1000d4c4)(param_1);
    if (iVar1 != 0) {
      return 1;
    }
  }
  return 0;
}


// ==== FUN_100064a0 @ 100064a0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

uint FUN_100064a0(int param_1,uint param_2,ushort param_3,undefined4 param_4,uint param_5,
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
    fVar3 = fVar1 * (float10)_DAT_1000c838;
    param_1 = SUB104(fVar3,0);
    param_3 = (ushort)((unkuint10)fVar3 >> 0x40);
    param_2 = (uint)((unkuint10)fVar3 >> 0x20);
  }
  uVar2 = param_2 * 2 ^ 0xe000000;
  if ((uVar2 & 0xe000000) != 0) {
    return uVar2;
  }
  uVar2 = (param_2 & 0x7fffffff) >> 0x1b;
  if (*(char *)(uVar2 + 0x1000c820) != '\0') {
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


// ==== FUN_10006a56 @ 10006a56 ====

void FUN_10006a56(void)

{
  FUN_100064a0();
  return;
}


// ==== FUN_10006a69 @ 10006a69 ====

void FUN_10006a69(void)

{
  FUN_100064a0();
  return;
}


// ==== FUN_10006aa3 @ 10006aa3 ====

undefined4 FUN_10006aa3(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10006a56();
  return unaff_retaddr;
}


// ==== FUN_10006ac0 @ 10006ac0 ====

undefined4 FUN_10006ac0(void)

{
  undefined4 unaff_retaddr;
  
  return unaff_retaddr;
}


// ==== FUN_10006aef @ 10006aef ====

undefined4 FUN_10006aef(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10006a56();
  return unaff_retaddr;
}


// ==== FUN_10006b0c @ 10006b0c ====

undefined4 FUN_10006b0c(void)

{
  undefined4 unaff_retaddr;
  
  return unaff_retaddr;
}


// ==== FUN_10006b2b @ 10006b2b ====

undefined4 FUN_10006b2b(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10006a56();
  return unaff_retaddr;
}


// ==== FUN_10006b5f @ 10006b5f ====

undefined4 FUN_10006b5f(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10006a56();
  return unaff_retaddr;
}


// ==== FUN_10006ba3 @ 10006ba3 ====

undefined4 FUN_10006ba3(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10006a69();
  return unaff_retaddr;
}


// ==== FUN_10006bc0 @ 10006bc0 ====

undefined4 FUN_10006bc0(void)

{
  undefined4 unaff_retaddr;
  
  return unaff_retaddr;
}


// ==== FUN_10006bef @ 10006bef ====

undefined4 FUN_10006bef(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10006a69();
  return unaff_retaddr;
}


// ==== FUN_10006c0c @ 10006c0c ====

undefined4 FUN_10006c0c(void)

{
  undefined4 unaff_retaddr;
  
  return unaff_retaddr;
}


// ==== FUN_10006c2b @ 10006c2b ====

undefined4 FUN_10006c2b(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10006a69();
  return unaff_retaddr;
}


// ==== FUN_10006c5f @ 10006c5f ====

undefined4 FUN_10006c5f(void)

{
  undefined4 unaff_retaddr;
  
  FUN_10006a69();
  return unaff_retaddr;
}


// ==== FUN_10006c91 @ 10006c91 ====

undefined4 FUN_10006c91(void)

{
  undefined4 in_EAX;
  
  FUN_100064a0();
  return in_EAX;
}


// ==== FUN_10006ca6 @ 10006ca6 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_10006ca6(undefined4 param_1,uint param_2,ushort param_3)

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
       (*(char *)(((param_2._2_2_ & 0x7800) >> 0xb) + 0x1000c83c) != '\0')) &&
      ((param_3 & 0x7fff) != 0x7fff)) &&
     ((((in_stack_00000024 & 0x7fff) != 0 && ((in_stack_00000024 & 0x7fff) != 0x7fff)) &&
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
        fVar3 = fVar3 * (float10)_DAT_1000c86c;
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


// ==== FUN_10006eac @ 10006eac ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 FUN_10006eac(void)

{
  float10 in_ST0;
  float10 fVar1;
  float10 in_ST1;
  
  if (((uint)((unkuint10)in_ST1 >> 0x30) & 0x7fff0000) != 0) {
    fVar1 = (float10)FUN_10006ca6();
    return fVar1;
  }
  if (SUB104(in_ST1,0) != 0 || (int)((unkuint10)in_ST1 >> 0x20) != 0) {
    fVar1 = (float10)FUN_10006ca6(in_ST1 * (float10)_DAT_1000c854);
    return fVar1;
  }
  return in_ST0 - (float10)(unkint10)(in_ST0 / in_ST1) * in_ST1;
}


// ==== FUN_10006f5e @ 10006f5e ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_10006f5e(undefined4 param_1,uint param_2,ushort param_3)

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
       (*(char *)(((param_2._2_2_ & 0x7800) >> 0xb) + 0x1000c83c) != '\0')) &&
      ((param_3 & 0x7fff) != 0x7fff)) &&
     ((((in_stack_00000024 & 0x7fff) != 0 && ((in_stack_00000024 & 0x7fff) != 0x7fff)) &&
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
        fVar3 = fVar3 * (float10)_DAT_1000c86c;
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


// ==== FUN_10007164 @ 10007164 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 FUN_10007164(void)

{
  float10 in_ST0;
  float10 fVar1;
  float10 in_ST1;
  
  if (((uint)((unkuint10)in_ST1 >> 0x30) & 0x7fff0000) != 0) {
    fVar1 = (float10)FUN_10006f5e();
    return fVar1;
  }
  if (SUB104(in_ST1,0) != 0 || (int)((unkuint10)in_ST1 >> 0x20) != 0) {
    fVar1 = (float10)FUN_10006f5e(in_ST1 * (float10)_DAT_1000c854);
    return fVar1;
  }
  return in_ST0 - (float10)(unkint10)(in_ST0 / in_ST1) * in_ST1;
}


// ==== FUN_1000722b @ 1000722b ====

void __cdecl FUN_1000722b(uint param_1,int *param_2,ushort *param_3)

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
LAB_10007270:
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
    if (iVar2 == 5) goto LAB_10007270;
    if (iVar2 == 7) {
      *param_2 = 1;
      goto LAB_100072c6;
    }
    if (iVar2 != 8) goto LAB_100072c6;
    uVar3 = 0x10;
  }
  bVar1 = FUN_10008ead(uVar3,(double *)(param_2 + 6),(uint)param_3);
  if (CONCAT31(extraout_var,bVar1) == 0) {
    if (((param_1 == 0x10) || (param_1 == 0x16)) || (param_1 == 0x1d)) {
      local_34 = *(undefined8 *)(param_2 + 4);
      local_24 = local_24 & 0xffffffe3 | 3;
    }
    else {
      local_24 = local_24 & 0xfffffffe;
    }
    FUN_10008bfa(local_5c,(uint *)&param_3,uVar3,param_1,(undefined8 *)(param_2 + 2),
                 (undefined8 *)(param_2 + 6));
  }
LAB_100072c6:
  FUN_1000910c();
  if (((*param_2 != 8) && (DAT_1000cc88 == 0)) && (iVar2 = FUN_100090ec(), iVar2 != 0)) {
    return;
  }
  FUN_100090c4(*param_2);
  return;
}


// ==== FUN_100072fb @ 100072fb ====

float10 __cdecl FUN_100072fb(undefined8 param_1,short param_2)

{
  undefined8 local_c;
  
  local_c = (double)CONCAT26((param_2 + 0x3fe) * 0x10 | param_1._6_2_ & 0x800f,(int6)param_1);
  return (float10)local_c;
}


// ==== FUN_10007324 @ 10007324 ====

undefined4 __cdecl FUN_10007324(int param_1,uint param_2)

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


// ==== FUN_1000737e @ 1000737e ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 __cdecl FUN_1000737e(uint param_1,uint param_2,int *param_3)

{
  ushort uVar1;
  int iVar2;
  bool bVar3;
  int iVar4;
  float10 fVar5;
  undefined8 local_c;
  
  if ((double)CONCAT17(param_2._3_1_,CONCAT16(param_2._2_1_,CONCAT24((ushort)param_2,param_1))) ==
      _DAT_1000a2c8) {
    iVar4 = 0;
    local_c = 0.0;
  }
  else if (((param_2 & 0x7ff00000) == 0) && (((param_2 & 0xfffff) != 0 || (param_1 != 0)))) {
    iVar4 = -0x3fd;
    if (_DAT_1000a2c8 <=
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
    fVar5 = FUN_100072fb(CONCAT17(param_2._3_1_,
                                  CONCAT16(param_2._2_1_,CONCAT24((ushort)param_2,param_1))),0);
    local_c = (double)fVar5;
  }
  else {
    fVar5 = FUN_100072fb(CONCAT17(param_2._3_1_,
                                  CONCAT16(param_2._2_1_,CONCAT24((ushort)param_2,param_1))),0);
    local_c = (double)fVar5;
    iVar4 = (short)((ushort)(param_2 >> 0x14) & 0x7ff) + -0x3fe;
  }
  *param_3 = iVar4;
  return (float10)local_c;
}


// ==== __frnd @ 1000743f ====

/* Library Function - Single Match
    __frnd
   
   Libraries: Visual Studio 2008 Release, Visual Studio 2010 Release, Visual Studio 2012 Release,
   Visual Studio 2019 Release */

float10 __cdecl __frnd(double param_1)

{
  return (float10)ROUND(param_1);
}


// ==== FUN_10007451 @ 10007451 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

int __cdecl FUN_10007451(int param_1,uint param_2)

{
  int iVar1;
  
  if ((param_2._2_2_ & 0x7ff0) == 0x7ff0) {
    iVar1 = FUN_10007324(param_1,(uint)(CONCAT26(param_2._2_2_,CONCAT24((undefined2)param_2,param_1)
                                                ) >> 0x20));
    if (iVar1 != 1) {
      if (iVar1 == 2) {
        iVar1 = 4;
      }
      else if (iVar1 == 3) {
        iVar1 = 2;
      }
      else {
        iVar1 = 1;
      }
      return iVar1;
    }
    return 0x200;
  }
  if (((param_2 & 0x7ff00000) == 0) && (((param_2 & 0xfffff) != 0 || (param_1 != 0)))) {
    return (-(uint)((param_2 & 0x80000000) != 0) & 0xffffff90) + 0x80;
  }
  if ((double)CONCAT26(param_2._2_2_,CONCAT24((undefined2)param_2,param_1)) == _DAT_1000a2c8) {
    return (-(uint)((param_2 & 0x80000000) != 0) & 0xffffffe0) + 0x40;
  }
  return (-(uint)((param_2 & 0x80000000) != 0) & 0xffffff08) + 0x100;
}


// ==== FUN_100074e3 @ 100074e3 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_100074e3(int param_1)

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
  
  FUN_10005147(0x19);
  CodePage = FUN_10007690(param_1);
  if (CodePage != DAT_1000d668) {
    if (CodePage != 0) {
      iVar12 = 0;
      pUVar5 = &DAT_1000c9b0;
LAB_10007520:
      if (*pUVar5 != CodePage) goto code_r0x10007524;
      local_8 = 0;
      puVar15 = &DAT_1000d780;
      for (iVar10 = 0x40; iVar10 != 0; iVar10 = iVar10 + -1) {
        *puVar15 = 0;
        puVar15 = puVar15 + 1;
      }
      iVar12 = iVar12 * 0x30;
      *(undefined1 *)puVar15 = 0;
      pbVar13 = (byte *)(iVar12 + 0x1000c9c0);
      do {
        bVar3 = *pbVar13;
        pbVar11 = pbVar13;
        while ((bVar3 != 0 && (bVar3 = pbVar11[1], bVar3 != 0))) {
          uVar8 = (uint)*pbVar11;
          if (uVar8 <= bVar3) {
            bVar4 = (&DAT_1000c9a8)[local_8];
            do {
              pbVar2 = (byte *)((int)&DAT_1000d780 + uVar8 + 1);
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
      _DAT_1000d67c = 1;
      DAT_1000d668 = CodePage;
      DAT_1000d884 = FUN_100076da(CodePage);
      DAT_1000d670 = *(undefined4 *)(iVar12 + 0x1000c9b4);
      DAT_1000d674 = *(undefined4 *)(iVar12 + 0x1000c9b8);
      DAT_1000d678 = *(undefined4 *)(iVar12 + 0x1000c9bc);
      goto LAB_10007674;
    }
    goto LAB_1000766f;
  }
  goto LAB_1000750a;
code_r0x10007524:
  pUVar5 = pUVar5 + 0xc;
  iVar12 = iVar12 + 1;
  if (0x1000ca9f < (int)pUVar5) goto code_r0x1000752f;
  goto LAB_10007520;
code_r0x1000752f:
  BVar6 = GetCPInfo(CodePage,&local_1c);
  uVar8 = 1;
  if (BVar6 == 1) {
    DAT_1000d884 = 0;
    puVar15 = &DAT_1000d780;
    for (iVar12 = 0x40; iVar12 != 0; iVar12 = iVar12 + -1) {
      *puVar15 = 0;
      puVar15 = puVar15 + 1;
    }
    *(undefined1 *)puVar15 = 0;
    if (local_1c.MaxCharSize < 2) {
      _DAT_1000d67c = 0;
      DAT_1000d668 = CodePage;
    }
    else {
      DAT_1000d668 = CodePage;
      if (local_1c.LeadByte[0] != '\0') {
        pBVar9 = local_1c.LeadByte + 1;
        do {
          bVar3 = *pBVar9;
          if (bVar3 == 0) break;
          for (uVar7 = (uint)pBVar9[-1]; uVar7 <= bVar3; uVar7 = uVar7 + 1) {
            pbVar13 = (byte *)((int)&DAT_1000d780 + uVar7 + 1);
            *pbVar13 = *pbVar13 | 4;
          }
          pBVar1 = pBVar9 + 1;
          pBVar9 = pBVar9 + 2;
        } while (*pBVar1 != 0);
      }
      do {
        pbVar13 = (byte *)((int)&DAT_1000d780 + uVar8 + 1);
        *pbVar13 = *pbVar13 | 8;
        uVar8 = uVar8 + 1;
      } while (uVar8 < 0xff);
      DAT_1000d884 = FUN_100076da(CodePage);
      _DAT_1000d67c = 1;
    }
    DAT_1000d670 = 0;
    DAT_1000d674 = 0;
    DAT_1000d678 = 0;
  }
  else {
    if (DAT_1000d4c8 == 0) {
      uVar14 = 0xffffffff;
      goto LAB_10007681;
    }
LAB_1000766f:
    FUN_1000770d();
  }
LAB_10007674:
  FUN_10007736();
LAB_1000750a:
  uVar14 = 0;
LAB_10007681:
  FUN_100051a8(0x19);
  return uVar14;
}


// ==== FUN_10007690 @ 10007690 ====

int __cdecl FUN_10007690(int param_1)

{
  int iVar1;
  bool bVar2;
  
  if (param_1 == -2) {
    DAT_1000d4c8 = 1;
                    /* WARNING: Could not recover jumptable at 0x100076aa. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetOEMCP();
    return iVar1;
  }
  if (param_1 == -3) {
    DAT_1000d4c8 = 1;
                    /* WARNING: Could not recover jumptable at 0x100076bf. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetACP();
    return iVar1;
  }
  bVar2 = param_1 == -4;
  if (bVar2) {
    param_1 = DAT_1000d514;
  }
  DAT_1000d4c8 = (uint)bVar2;
  return param_1;
}


// ==== FUN_100076da @ 100076da ====

undefined4 __cdecl FUN_100076da(int param_1)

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


// ==== FUN_1000770d @ 1000770d ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_1000770d(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  puVar2 = &DAT_1000d780;
  for (iVar1 = 0x40; iVar1 != 0; iVar1 = iVar1 + -1) {
    *puVar2 = 0;
    puVar2 = puVar2 + 1;
  }
  *(undefined1 *)puVar2 = 0;
  DAT_1000d668 = 0;
  _DAT_1000d67c = 0;
  DAT_1000d884 = 0;
  DAT_1000d670 = 0;
  DAT_1000d674 = 0;
  DAT_1000d678 = 0;
  return;
}


// ==== FUN_10007736 @ 10007736 ====

void FUN_10007736(void)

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
  
  BVar2 = GetCPInfo(DAT_1000d668,&local_18);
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
    FUN_10007f5d(1,local_118,0x100,local_518,DAT_1000d668,DAT_1000d884,0);
    FUN_100080a6(DAT_1000d884,0x100,local_118,0x100,local_218,0x100,DAT_1000d668,0);
    FUN_100080a6(DAT_1000d884,0x200,local_118,0x100,local_318,0x100,DAT_1000d668,0);
    uVar3 = 0;
    puVar7 = local_518;
    do {
      if ((*puVar7 & 1) == 0) {
        if ((*puVar7 & 2) != 0) {
          pbVar1 = (byte *)((int)&DAT_1000d780 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          uVar8 = *(undefined1 *)((int)local_318 + uVar3);
          goto LAB_10007842;
        }
        (&DAT_1000d680)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_1000d780 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        uVar8 = *(undefined1 *)((int)local_218 + uVar3);
LAB_10007842:
        (&DAT_1000d680)[uVar3] = uVar8;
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
          pbVar1 = (byte *)((int)&DAT_1000d780 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          cVar4 = (char)uVar3 + -0x20;
          goto LAB_1000788c;
        }
        (&DAT_1000d680)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_1000d780 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        cVar4 = (char)uVar3 + ' ';
LAB_1000788c:
        (&DAT_1000d680)[uVar3] = cVar4;
      }
      uVar3 = uVar3 + 1;
    } while (uVar3 < 0x100);
  }
  return;
}


// ==== FUN_100078bb @ 100078bb ====

void FUN_100078bb(void)

{
  if (DAT_1000d9c8 == 0) {
    FUN_100074e3(-3);
    DAT_1000d9c8 = 1;
  }
  return;
}


// ==== FUN_100078e0 @ 100078e0 ====

undefined4 * __cdecl FUN_100078e0(undefined4 *param_1,undefined4 *param_2,uint param_3)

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
          goto switchD_10007a97_caseD_2;
        case 3:
          goto switchD_10007a97_caseD_3;
        }
        goto switchD_10007a97_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_10007a97_caseD_0;
      case 1:
        goto switchD_10007a97_caseD_1;
      case 2:
        goto switchD_10007a97_caseD_2;
      case 3:
        goto switchD_10007a97_caseD_3;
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
              goto switchD_10007a97_caseD_2;
            case 3:
              goto switchD_10007a97_caseD_3;
            }
            goto switchD_10007a97_caseD_1;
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
              goto switchD_10007a97_caseD_2;
            case 3:
              goto switchD_10007a97_caseD_3;
            }
            goto switchD_10007a97_caseD_1;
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
              goto switchD_10007a97_caseD_2;
            case 3:
              goto switchD_10007a97_caseD_3;
            }
            goto switchD_10007a97_caseD_1;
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
switchD_10007a97_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_10007a97_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_10007a97_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_10007a97_caseD_0:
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
        goto switchD_10007915_caseD_2;
      case 3:
        goto switchD_10007915_caseD_3;
      }
      goto switchD_10007915_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_10007915_caseD_0;
    case 1:
      goto switchD_10007915_caseD_1;
    case 2:
      goto switchD_10007915_caseD_2;
    case 3:
      goto switchD_10007915_caseD_3;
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
            goto switchD_10007915_caseD_2;
          case 3:
            goto switchD_10007915_caseD_3;
          }
          goto switchD_10007915_caseD_1;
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
            goto switchD_10007915_caseD_2;
          case 3:
            goto switchD_10007915_caseD_3;
          }
          goto switchD_10007915_caseD_1;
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
            goto switchD_10007915_caseD_2;
          case 3:
            goto switchD_10007915_caseD_3;
          }
          goto switchD_10007915_caseD_1;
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
switchD_10007915_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_10007915_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_10007915_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_10007915_caseD_0:
  return param_1;
}


// ==== FUN_10007c15 @ 10007c15 ====

int __cdecl FUN_10007c15(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  HMODULE hModule;
  int iVar1;
  
  iVar1 = 0;
  if (DAT_1000d4cc == (FARPROC)0x0) {
    hModule = LoadLibraryA("user32.dll");
    if (hModule != (HMODULE)0x0) {
      DAT_1000d4cc = GetProcAddress(hModule,"MessageBoxA");
      if (DAT_1000d4cc != (FARPROC)0x0) {
        DAT_1000d4d0 = GetProcAddress(hModule,"GetActiveWindow");
        DAT_1000d4d4 = GetProcAddress(hModule,"GetLastActivePopup");
        goto LAB_10007c64;
      }
    }
    iVar1 = 0;
  }
  else {
LAB_10007c64:
    if (DAT_1000d4d0 != (FARPROC)0x0) {
      iVar1 = (*DAT_1000d4d0)();
      if ((iVar1 != 0) && (DAT_1000d4d4 != (FARPROC)0x0)) {
        iVar1 = (*DAT_1000d4d4)(iVar1);
      }
    }
    iVar1 = (*DAT_1000d4cc)(iVar1,param_1,param_2,param_3);
  }
  return iVar1;
}


// ==== _strncpy @ 10007ca0 ====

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
        goto joined_r0x10007cde;
      }
    }
    do {
      if (((uint)puVar5 & 3) == 0) {
        uVar4 = _Count >> 2;
        cVar3 = '\0';
        if (uVar4 == 0) goto LAB_10007d1b;
        goto LAB_10007d89;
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
joined_r0x10007d85:
          while( true ) {
            uVar4 = uVar4 - 1;
            puVar5 = puVar5 + 1;
            if (uVar4 == 0) break;
LAB_10007d89:
            *puVar5 = 0;
          }
          cVar3 = '\0';
          _Count = _Count & 3;
          if (_Count != 0) goto LAB_10007d1b;
          return _Dest;
        }
        if ((char)(uVar2 >> 8) == '\0') {
          *puVar5 = uVar2 & 0xff;
          goto joined_r0x10007d85;
        }
        if ((uVar2 & 0xff0000) == 0) {
          *puVar5 = uVar2 & 0xffff;
          goto joined_r0x10007d85;
        }
        if ((uVar2 & 0xff000000) == 0) {
          *puVar5 = uVar2;
          goto joined_r0x10007d85;
        }
      }
      *puVar5 = uVar2;
      puVar5 = puVar5 + 1;
      uVar4 = uVar4 - 1;
joined_r0x10007cde:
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
LAB_10007d1b:
        *(char *)puVar5 = cVar3;
        puVar5 = (uint *)((int)puVar5 + 1);
      }
      return _Dest;
    }
    _Count = _Count - 1;
  } while (_Count != 0);
  return _Dest;
}


// ==== FUN_10007d9e @ 10007d9e ====

undefined4 __cdecl FUN_10007d9e(DWORD *param_1)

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
    puVar7 = &DAT_1000d4d8;
    pcVar6 = DAT_1000d4d8;
LAB_10007e24:
    bVar1 = true;
    FUN_10005147(1);
    pDVar2 = param_1;
  }
  else {
    if (((param_1 != (DWORD *)0x4) && (param_1 != (DWORD *)0x8)) && (param_1 != (DWORD *)0xb)) {
      if (param_1 == (DWORD *)0xf) {
        puVar7 = &DAT_1000d4e4;
        pcVar6 = DAT_1000d4e4;
      }
      else if (param_1 == (DWORD *)0x15) {
        puVar7 = &DAT_1000d4dc;
        pcVar6 = DAT_1000d4dc;
      }
      else {
        if (param_1 != (DWORD *)0x16) {
          return 0xffffffff;
        }
        puVar7 = &DAT_1000d4e0;
        pcVar6 = DAT_1000d4e0;
      }
      goto LAB_10007e24;
    }
    pDVar2 = FUN_10003271();
    uVar3 = FUN_10007f20((int)param_1,pDVar2[0x14]);
    puVar7 = (undefined4 *)(uVar3 + 8);
    pcVar6 = (code *)*puVar7;
  }
  if (pcVar6 == (code *)0x1) {
    if (!bVar1) {
      return 0;
    }
    FUN_100051a8(1);
    return 0;
  }
  if (pcVar6 == (code *)0x0) {
    if (bVar1) {
      FUN_100051a8(1);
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
      goto LAB_10007e98;
    }
  }
  else {
LAB_10007e98:
    if (param_1 == (DWORD *)0x8) {
      if (DAT_1000c5b8 < DAT_1000c5bc + DAT_1000c5b8) {
        iVar4 = DAT_1000c5b8 * 0xc;
        iVar5 = DAT_1000c5b8;
        do {
          iVar4 = iVar4 + 0xc;
          *(undefined4 *)((pDVar2[0x14] - 4) + iVar4) = 0;
          iVar5 = iVar5 + 1;
        } while (iVar5 < DAT_1000c5bc + DAT_1000c5b8);
      }
      goto LAB_10007ed6;
    }
  }
  *puVar7 = 0;
LAB_10007ed6:
  if (bVar1) {
    FUN_100051a8(1);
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


// ==== FUN_10007f20 @ 10007f20 ====

uint __cdecl FUN_10007f20(int param_1,uint param_2)

{
  int *piVar1;
  uint uVar2;
  uint uVar3;
  
  uVar2 = param_2;
  if (*(int *)(param_2 + 4) != param_1) {
    uVar3 = param_2;
    do {
      uVar2 = uVar3 + 0xc;
      if (param_2 + DAT_1000c5c4 * 0xc <= uVar2) break;
      piVar1 = (int *)(uVar3 + 0x10);
      uVar3 = uVar2;
    } while (*piVar1 != param_1);
  }
  if ((param_2 + DAT_1000c5c4 * 0xc <= uVar2) || (*(int *)(uVar2 + 4) != param_1)) {
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_10007f5d @ 10007f5d ====

BOOL __cdecl
FUN_10007f5d(DWORD param_1,LPCSTR param_2,int param_3,LPWORD param_4,UINT param_5,LCID param_6,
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
  puStack_c = &DAT_1000a668;
  pcStack_10 = FUN_1000411c;
  local_14 = ExceptionList;
  local_1c = &stack0xffffffc8;
  iVar3 = DAT_1000d4ec;
  ExceptionList = &local_14;
  puVar1 = &stack0xffffffc8;
  if (DAT_1000d4ec == 0) {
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
  DAT_1000d4ec = iVar3;
  if (DAT_1000d4ec != 2) {
    if (DAT_1000d4ec == 1) {
      if (param_5 == 0) {
        param_5 = DAT_1000d514;
      }
      iVar3 = MultiByteToWideChar(param_5,(-(uint)(param_7 != 0) & 8) + 1,param_2,param_3,
                                  (LPWSTR)0x0,0);
      if (iVar3 != 0) {
        local_8 = 0;
        FUN_10009190();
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
    param_6 = DAT_1000d504;
  }
  BVar2 = GetStringTypeA(param_6,param_1,param_2,param_3,param_4);
  ExceptionList = local_14;
  return BVar2;
}


// ==== FUN_10008056 @ 10008056 ====

undefined4 FUN_10008056(void)

{
  return 1;
}


// ==== FUN_1000805a @ 1000805a ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */
/* WARNING: Removing unreachable block (ram,0x10008069) */
/* WARNING: Removing unreachable block (ram,0x10008082) */

undefined4 FUN_1000805a(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_100080a6 @ 100080a6 ====

int __cdecl
FUN_100080a6(LCID param_1,uint param_2,char *param_3,int param_4,LPWSTR param_5,int param_6,
            UINT param_7,int param_8)

{
  int iVar1;
  int iVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_1000a678;
  pcStack_10 = FUN_1000411c;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  if (DAT_1000d51c == 0) {
    ExceptionList = &local_14;
    iVar1 = LCMapStringW(0,0x100,L"",1,(LPWSTR)0x0,0);
    if (iVar1 == 0) {
      iVar1 = LCMapStringA(0,0x100,"",1,(LPSTR)0x0,0);
      if (iVar1 == 0) {
        ExceptionList = local_14;
        return 0;
      }
      DAT_1000d51c = 2;
    }
    else {
      DAT_1000d51c = 1;
    }
  }
  if (0 < param_4) {
    param_4 = FUN_100082ca(param_3,param_4);
  }
  if (DAT_1000d51c == 2) {
    iVar1 = LCMapStringA(param_1,param_2,param_3,param_4,(LPSTR)param_5,param_6);
    ExceptionList = local_14;
    return iVar1;
  }
  if (DAT_1000d51c == 1) {
    if (param_7 == 0) {
      param_7 = DAT_1000d514;
    }
    iVar1 = MultiByteToWideChar(param_7,(-(uint)(param_8 != 0) & 8) + 1,param_3,param_4,(LPWSTR)0x0,
                                0);
    if (iVar1 != 0) {
      local_8 = 0;
      FUN_10009190();
      local_8 = 0xffffffff;
      if ((&stack0x00000000 != (undefined1 *)0x3c) &&
         (iVar2 = MultiByteToWideChar(param_7,1,param_3,param_4,(LPWSTR)&stack0xffffffc4,iVar1),
         iVar2 != 0)) {
        iVar2 = LCMapStringW(param_1,param_2,(LPCWSTR)&stack0xffffffc4,iVar1,(LPWSTR)0x0,0);
        if (iVar2 != 0) {
          if ((param_2 & 0x400) == 0) {
            local_8 = 1;
            FUN_10009190();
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


// ==== FUN_100081b6 @ 100081b6 ====

undefined4 FUN_100081b6(void)

{
  return 1;
}


// ==== FUN_100081ba @ 100081ba ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

int FUN_100081ba(void)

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
    *(undefined4 *)(iVar2 + -0x1c) = 0x100081e3;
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
      *(undefined4 *)(puVar4 + -0x1c) = 0x100081f9;
      iVar2 = LCMapStringW(*(LCID *)(puVar4 + -0x18),*(DWORD *)(puVar4 + -0x14),
                           *(LPCWSTR *)(puVar4 + -0x10),*(int *)(puVar4 + -0xc),
                           *(LPWSTR *)(puVar4 + -8),*(int *)(puVar4 + -4));
      *(int *)(unaff_EBP + -0x28) = iVar2;
      if (iVar2 != 0) {
        if ((*(byte *)(unaff_EBP + 0xd) & 4) == 0) {
          *(undefined4 *)(unaff_EBP + -4) = 1;
          *(undefined4 *)(puVar5 + -4) = 0x1000825c;
          FUN_10009190();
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
            *(undefined4 *)(puVar5 + -0x1c) = 0x10008294;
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
              *(undefined4 *)(puVar6 + -0x24) = 0x100082b9;
              iVar2 = WideCharToMultiByte(*(UINT *)(puVar6 + -0x20),*(DWORD *)(puVar6 + -0x1c),
                                          *(LPCWSTR *)(puVar6 + -0x18),*(int *)(puVar6 + -0x14),
                                          *(LPSTR *)(puVar6 + -0x10),*(int *)(puVar6 + -0xc),
                                          *(LPCSTR *)(puVar6 + -8),*(LPBOOL *)(puVar6 + -4));
              iVar3 = iVar2;
              goto joined_r0x100082bd;
            }
          }
        }
        else {
          if (*(int *)(unaff_EBP + 0x1c) == 0) goto LAB_10008236;
          if (iVar2 <= *(int *)(unaff_EBP + 0x1c)) {
            *(undefined4 *)(puVar5 + -4) = *(undefined4 *)(unaff_EBP + 0x1c);
            *(undefined4 *)(puVar5 + -8) = *(undefined4 *)(unaff_EBP + 0x18);
            *(undefined4 *)(puVar5 + -0xc) = uVar1;
            *(undefined4 *)(puVar5 + -0x10) = *(undefined4 *)(unaff_EBP + -0x24);
            *(undefined4 *)(puVar5 + -0x14) = *(undefined4 *)(unaff_EBP + 0xc);
            *(undefined4 *)(puVar5 + -0x18) = *(undefined4 *)(unaff_EBP + 8);
            *(undefined4 *)(puVar5 + -0x1c) = 0x1000822c;
            iVar3 = LCMapStringW(*(LCID *)(puVar5 + -0x18),*(DWORD *)(puVar5 + -0x14),
                                 *(LPCWSTR *)(puVar5 + -0x10),*(int *)(puVar5 + -0xc),
                                 *(LPWSTR *)(puVar5 + -8),*(int *)(puVar5 + -4));
joined_r0x100082bd:
            if (iVar3 != 0) goto LAB_10008236;
          }
        }
      }
    }
  }
  iVar2 = 0;
LAB_10008236:
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return iVar2;
}


// ==== FUN_1000826a @ 1000826a ====

undefined4 FUN_1000826a(void)

{
  return 1;
}


// ==== FUN_1000826e @ 1000826e ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */
/* WARNING: Removing unreachable block (ram,0x10008280) */
/* WARNING: Removing unreachable block (ram,0x10008298) */
/* WARNING: Removing unreachable block (ram,0x100082a3) */
/* WARNING: Removing unreachable block (ram,0x1000829f) */
/* WARNING: Removing unreachable block (ram,0x100082a9) */
/* WARNING: Removing unreachable block (ram,0x100082c3) */

undefined4 FUN_1000826e(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_100082ca @ 100082ca ====

int __cdecl FUN_100082ca(char *param_1,int param_2)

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


// ==== FUN_100082f5 @ 100082f5 ====

undefined4 __cdecl FUN_100082f5(uint param_1,uint param_2,uint *param_3)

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


// ==== ___add_12 @ 10008316 ====

/* Library Function - Single Match
    ___add_12
   
   Library: Visual Studio 2003 Release */

void __cdecl ___add_12(uint *param_1,uint *param_2)

{
  int iVar1;
  
  iVar1 = FUN_100082f5(*param_1,*param_2,param_1);
  if (iVar1 != 0) {
    iVar1 = FUN_100082f5(param_1[1],1,param_1 + 1);
    if (iVar1 != 0) {
      param_1[2] = param_1[2] + 1;
    }
  }
  iVar1 = FUN_100082f5(param_1[1],param_2[1],param_1 + 1);
  if (iVar1 != 0) {
    param_1[2] = param_1[2] + 1;
  }
  FUN_100082f5(param_1[2],param_2[2],param_1 + 2);
  return;
}


// ==== FUN_10008374 @ 10008374 ====

void __cdecl FUN_10008374(uint *param_1)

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


// ==== FUN_100083a2 @ 100083a2 ====

void __cdecl FUN_100083a2(uint *param_1)

{
  uint uVar1;
  
  uVar1 = param_1[1];
  param_1[1] = uVar1 >> 1 | param_1[2] << 0x1f;
  param_1[2] = param_1[2] >> 1;
  *param_1 = *param_1 >> 1 | uVar1 << 0x1f;
  return;
}


// ==== FUN_100083cf @ 100083cf ====

void __cdecl FUN_100083cf(char *param_1,int param_2,uint *param_3)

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
      FUN_10008374(puVar1);
      FUN_10008374(puVar1);
      ___add_12(puVar1,&local_14);
      FUN_10008374(puVar1);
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
    FUN_10008374(puVar1);
    local_8 = local_8 + 0xffff;
  }
  *(undefined2 *)((int)puVar1 + 10) = (undefined2)local_8;
  return;
}


// ==== FUN_10008496 @ 10008496 ====

undefined4 __thiscall
FUN_10008496(void *this,ushort *param_1,int *param_2,byte *param_3,int param_4,int param_5,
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
LAB_100084ed:
  local_14 = iVar5;
  pbVar7 = pbVar8;
  iVar5 = 1;
  bVar6 = *pbVar7;
  pbVar8 = pbVar7 + 1;
  iVar2 = local_14;
  switch(iVar9) {
  case 0:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) {
LAB_1000850a:
      local_14 = iVar2;
      iVar9 = 3;
      goto LAB_1000872f;
    }
    if (bVar6 == DAT_1000c5cc) goto LAB_10008519;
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
      if (bVar6 != 0x30) goto LAB_10008809;
    }
    goto LAB_100084ed;
  case 1:
    local_14 = 1;
    if (('0' < (char)bVar6) && (iVar2 = iVar5, (char)bVar6 < ':')) goto LAB_1000850a;
    iVar9 = iVar1;
    if (bVar6 != DAT_1000c5cc) {
      iVar9 = iVar5;
      if ((bVar6 == 0x2b) || (iVar9 = local_14, bVar6 == 0x2d)) goto LAB_1000859e;
      iVar9 = iVar5;
      local_14 = iVar5;
      if (bVar6 != 0x30) goto LAB_10008577;
    }
    goto LAB_100084ed;
  case 2:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) goto LAB_1000850a;
    if (bVar6 == DAT_1000c5cc) {
LAB_10008519:
      iVar9 = 5;
      iVar5 = local_14;
    }
    else {
      iVar9 = iVar5;
      pbVar7 = param_3;
      iVar5 = local_14;
      if (bVar6 != 0x30) goto LAB_1000880e;
    }
    goto LAB_100084ed;
  case 3:
    local_14 = iVar5;
    while( true ) {
      if (DAT_1000c5c8 < 2) {
        uVar3 = (byte)PTR_DAT_1000c5d4[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_1000c5d4;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_1000533a(this,(uint)bVar6,4);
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
    if (bVar6 != DAT_1000c5cc) goto LAB_1000868b;
    goto LAB_100084ed;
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
      if (DAT_1000c5c8 < 2) {
        uVar3 = (byte)PTR_DAT_1000c5d4[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_1000c5d4;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_1000533a(this,(uint)bVar6,4);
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
LAB_1000868b:
    iVar9 = local_14;
    if ((bVar6 == 0x2b) || (bVar6 == 0x2d)) {
LAB_1000859e:
      local_14 = iVar9;
      iVar9 = 0xb;
      pbVar8 = pbVar8 + -1;
      iVar5 = local_14;
    }
    else {
LAB_10008577:
      if (((char)bVar6 < 'D') ||
         (('E' < (char)bVar6 && (((char)bVar6 < 'd' || ('e' < (char)bVar6)))))) goto LAB_10008809;
      iVar9 = 6;
      iVar5 = local_14;
    }
    goto LAB_100084ed;
  case 5:
    local_28 = iVar5;
    if (DAT_1000c5c8 < 2) {
      uVar3 = (byte)PTR_DAT_1000c5d4[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_1000c5d4;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_1000533a(this,(uint)bVar6,4);
      this = pbVar7;
    }
    iVar9 = iVar1;
    pbVar7 = param_3;
    if (uVar3 != 0) goto LAB_1000872f;
    goto LAB_1000880e;
  case 6:
    pbVar7 = pbVar7 + -1;
    this = pbVar7;
    param_3 = pbVar7;
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      if (bVar6 == 0x2b) goto LAB_10008764;
      if (bVar6 == 0x2d) goto LAB_10008758;
      if (bVar6 != 0x30) goto LAB_1000880e;
LAB_100086fd:
      iVar9 = 8;
      iVar5 = local_14;
      goto LAB_100084ed;
    }
    break;
  case 7:
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      pbVar7 = param_3;
      if (bVar6 == 0x30) goto LAB_100086fd;
      goto LAB_1000880e;
    }
    break;
  case 8:
    local_24 = 1;
    while (bVar6 == 0x30) {
      bVar6 = *pbVar8;
      pbVar8 = pbVar8 + 1;
    }
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) goto LAB_10008809;
    break;
  case 9:
    local_24 = 1;
    pbVar7 = (byte *)0x0;
    goto LAB_1000878f;
  default:
    goto switchD_100084f9_caseD_a;
  case 0xb:
    if (param_7 != 0) {
      if (bVar6 == 0x2b) {
LAB_10008764:
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      else {
        param_3 = pbVar7;
        if (bVar6 != 0x2d) goto LAB_1000880e;
LAB_10008758:
        local_1c = -1;
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      goto LAB_100084ed;
    }
    iVar9 = 10;
    pbVar8 = pbVar7;
switchD_100084f9_caseD_a:
    pbVar7 = pbVar8;
    iVar5 = local_14;
    if (iVar9 != 10) goto LAB_100084ed;
    goto LAB_1000880e;
  }
  iVar9 = 9;
LAB_1000872f:
  pbVar8 = pbVar8 + -1;
  iVar5 = local_14;
  goto LAB_100084ed;
LAB_1000878f:
  if (DAT_1000c5c8 < 2) {
    uVar3 = (byte)PTR_DAT_1000c5d4[(uint)bVar6 * 2] & 4;
    this = PTR_DAT_1000c5d4;
  }
  else {
    pbVar10 = (byte *)0x4;
    uVar3 = FUN_1000533a(this,(uint)bVar6,4);
    this = pbVar10;
  }
  if (uVar3 == 0) goto LAB_100087d9;
  this = (void *)(int)(char)bVar6;
  pbVar7 = (byte *)((int)this + (int)pbVar7 * 10 + -0x30);
  if (0x1450 < (int)pbVar7) goto LAB_100087d1;
  bVar6 = *pbVar8;
  pbVar8 = pbVar8 + 1;
  goto LAB_1000878f;
LAB_100087d1:
  pbVar7 = (byte *)0x1451;
LAB_100087d9:
  while( true ) {
    local_20 = pbVar7;
    if (DAT_1000c5c8 < 2) {
      uVar3 = (byte)PTR_DAT_1000c5d4[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_1000c5d4;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_1000533a(this,(uint)bVar6,4);
      this = pbVar7;
    }
    if (uVar3 == 0) break;
    bVar6 = *pbVar8;
    pbVar8 = pbVar8 + 1;
    pbVar7 = local_20;
  }
LAB_10008809:
  pbVar7 = pbVar8 + -1;
LAB_1000880e:
  *param_2 = (int)pbVar7;
  if (local_14 == 0) {
    local_44 = 0;
    local_3a = 0;
    local_3e = (byte *)0x0;
    param_3 = (byte *)0x0;
    local_18 = 4;
    goto LAB_1000891c;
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
    FUN_100083cf(local_60,local_8,(uint *)&local_44);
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
        FUN_1000949a((int *)&local_44,(uint)pbVar8,param_4);
        param_3 = (byte *)CONCAT22(uStack_40,uStack_42);
        goto LAB_100088a1;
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
LAB_100088a1:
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
LAB_1000891c:
  *(byte **)(param_1 + 3) = local_3e;
  *(byte **)(param_1 + 1) = param_3;
  param_1[5] = local_3a | (ushort)local_2c;
  *param_1 = local_44;
  return local_18;
}


// ==== FUN_10008967 @ 10008967 ====

undefined4 __cdecl
FUN_10008967(uint param_1,uint param_2,uint param_3,int param_4,byte param_5,short *param_6)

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
          if ((param_2 != 0x80000000) || (param_1 != 0)) goto LAB_10008a5c;
          pcVar11 = "1#INF";
        }
        else {
          if (param_1 != 0) {
LAB_10008a5c:
            pcVar11 = "1#QNAN";
            goto LAB_10008a61;
          }
          pcVar11 = "1#IND";
        }
        FUN_10005a60((uint *)(param_6 + 2),(uint *)pcVar11);
        *(undefined1 *)((int)psVar3 + 3) = 5;
      }
      else {
        pcVar11 = "1#SNAN";
LAB_10008a61:
        FUN_10005a60((uint *)(param_6 + 2),(uint *)pcVar11);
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
    FUN_1000949a((int *)&local_14,-(int)sVar8,1);
    if (0x3ffe < CONCAT11(cStack_9,local_a)) {
      sVar8 = sVar8 + 1;
      FUN_1000927a((int *)&local_14,(int *)&local_20);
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
        FUN_10008374((uint *)&local_14);
        param_6 = (short *)((int)param_6 + -1);
      } while (param_6 != (short *)0x0);
      if (iVar9 < 0) {
        param_6 = (short *)0x0;
        for (uVar5 = -iVar9 & 0xff; uVar5 != 0; uVar5 = uVar5 - 1) {
          FUN_100083a2((uint *)&local_14);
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
          FUN_10008374((uint *)&local_14);
          FUN_10008374((uint *)&local_14);
          ___add_12((uint *)&local_14,&param_1);
          FUN_10008374((uint *)&local_14);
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
            if (psVar1 <= psVar7) goto LAB_10008bb9;
            break;
          }
          *(char *)psVar7 = '0';
        }
        psVar7 = (short *)((int)psVar7 + 1);
        *psVar3 = *psVar3 + 1;
LAB_10008bb9:
        *(char *)psVar7 = (char)*psVar7 + '\x01';
LAB_10008bbb:
        cVar4 = ((char)psVar7 - (char)psVar3) + -3;
        *(char *)((int)psVar3 + 3) = cVar4;
        *(undefined1 *)(cVar4 + 4 + (int)psVar3) = 0;
        return local_8;
      }
      for (; psVar1 <= psVar7; psVar7 = (short *)((int)psVar7 + -1)) {
        if ((char)*psVar7 != '0') {
          if (psVar1 <= psVar7) goto LAB_10008bbb;
          break;
        }
      }
      *psVar3 = 0;
      *(undefined1 *)(psVar3 + 1) = 0x20;
      *(undefined1 *)((int)psVar3 + 3) = 1;
      *(char *)psVar1 = '0';
      goto LAB_10008bf1;
    }
  }
  *psVar3 = 0;
  *(undefined1 *)(psVar3 + 1) = 0x20;
  *(undefined1 *)((int)psVar3 + 3) = 1;
  *(undefined1 *)(psVar3 + 2) = 0x30;
LAB_10008bf1:
  *(undefined1 *)((int)psVar3 + 5) = 0;
  return 1;
}


// ==== FUN_10008bfa @ 10008bfa ====

void __cdecl
FUN_10008bfa(uint *param_1,uint *param_2,uint param_3,uint param_4,undefined8 *param_5,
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
  uVar3 = FUN_100090ef();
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
        goto LAB_10008d6f;
      }
      uVar3 = *param_1 & 0xfffffffe | 2;
    }
    *param_1 = uVar3;
  }
LAB_10008d6f:
  uVar3 = *puVar1 & 0x300;
  if (uVar3 == 0) {
    uVar3 = *param_1 & 0xffffffeb | 8;
LAB_10008da5:
    *param_1 = uVar3;
  }
  else {
    if (uVar3 == 0x200) {
      uVar3 = *param_1 & 0xffffffe7 | 4;
      goto LAB_10008da5;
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
  FUN_100090fd();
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
        goto LAB_10008e7a;
      }
      uVar3 = *puVar1 & 0xfffffbff | 0x800;
    }
    *puVar1 = uVar3;
  }
LAB_10008e7a:
  uVar3 = *param_1 >> 2 & 7;
  if (uVar3 == 0) {
    uVar3 = *puVar1 & 0xfffff3ff | 0x300;
  }
  else {
    if (uVar3 != 1) {
      if (uVar3 == 2) {
        *puVar1 = *puVar1 & 0xfffff3ff;
      }
      goto LAB_10008ea3;
    }
    uVar3 = *puVar1 & 0xfffff3ff | 0x200;
  }
  *puVar1 = uVar3;
LAB_10008ea3:
  *puVar2 = *(undefined8 *)(param_1 + 0x10);
  return;
}


// ==== FUN_10008ead @ 10008ead ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

bool __cdecl FUN_10008ead(uint param_1,double *param_2,uint param_3)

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
    FUN_1000912f();
    uVar3 = param_1 & 0x17;
    goto LAB_100090a2;
  }
  if (((param_1 & 4) != 0) && ((param_3 & 4) != 0)) {
    FUN_1000912f();
    uVar3 = param_1 & 0x1b;
    goto LAB_100090a2;
  }
  if (((param_1 & 1) == 0) || ((param_3 & 8) == 0)) {
    if (((param_1 & 2) != 0) && ((param_3 & 0x10) != 0)) {
      bVar4 = (param_1 & 0x10) != 0;
      dVar1 = *param_2;
      if (dVar1 != _DAT_1000a2c8) {
        fVar5 = FUN_1000737e(SUB84(dVar1,0),(uint)((ulonglong)dVar1 >> 0x20),&local_8);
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
          if ((double)fVar5 < _DAT_1000a2c8) {
            local_10 = -local_10;
          }
        }
        *param_2 = local_10;
        bVar2 = bVar4;
      }
      if (bVar2) {
        FUN_1000912f();
      }
      uVar3 = param_1 & 0x1d;
    }
    goto LAB_100090a2;
  }
  FUN_1000912f();
  uVar3 = param_3 & 0xc00;
  dVar1 = _DAT_1000c980;
  if (uVar3 == 0) {
    if (*param_2 <= _DAT_1000a2c8) {
      dVar1 = -_DAT_1000c980;
    }
LAB_10008fc2:
    *param_2 = dVar1;
  }
  else {
    if (uVar3 == 0x400) {
      dVar1 = _DAT_1000c990;
      if (*param_2 <= _DAT_1000a2c8) {
        dVar1 = -_DAT_1000c980;
      }
      goto LAB_10008fc2;
    }
    if (uVar3 == 0x800) {
      if (*param_2 <= _DAT_1000a2c8) {
        dVar1 = -_DAT_1000c990;
      }
      goto LAB_10008fc2;
    }
    if (uVar3 == 0xc00) {
      dVar1 = _DAT_1000c990;
      if (*param_2 <= _DAT_1000a2c8) {
        dVar1 = -_DAT_1000c990;
      }
      goto LAB_10008fc2;
    }
  }
  uVar3 = param_1 & 0x1e;
LAB_100090a2:
  if (((param_1 & 0x10) != 0) && ((param_3 & 0x20) != 0)) {
    FUN_1000912f();
    uVar3 = uVar3 & 0xffffffef;
  }
  return uVar3 == 0;
}


// ==== FUN_100090c4 @ 100090c4 ====

void __cdecl FUN_100090c4(int param_1)

{
  DWORD *pDVar1;
  
  if (param_1 == 1) {
    pDVar1 = FUN_10009185();
    *pDVar1 = 0x21;
  }
  else if ((1 < param_1) && (param_1 < 4)) {
    pDVar1 = FUN_10009185();
    *pDVar1 = 0x22;
    return;
  }
  return;
}


// ==== FUN_100090ec @ 100090ec ====

undefined4 FUN_100090ec(void)

{
  return 0;
}


// ==== FUN_100090ef @ 100090ef ====

int FUN_100090ef(void)

{
  short in_FPUStatusWord;
  
  return (int)in_FPUStatusWord;
}


// ==== FUN_100090fd @ 100090fd ====

int FUN_100090fd(void)

{
  short in_FPUStatusWord;
  
  return (int)in_FPUStatusWord;
}


// ==== FUN_1000910c @ 1000910c ====

int FUN_1000910c(void)

{
  short in_FPUControlWord;
  
  return (int)in_FPUControlWord;
}


// ==== FUN_1000912f @ 1000912f ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_1000912f(void)

{
  return;
}


// ==== FUN_10009185 @ 10009185 ====

DWORD * FUN_10009185(void)

{
  DWORD *pDVar1;
  
  pDVar1 = FUN_10003271();
  return pDVar1 + 2;
}


// ==== FUN_10009190 @ 10009190 ====

/* WARNING: Unable to track spacebase fully for stack */

void FUN_10009190(void)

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


// ==== FUN_100091c0 @ 100091c0 ====

int __cdecl FUN_100091c0(byte *param_1,byte *param_2)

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


// ==== _strncmp @ 10009200 ====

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


// ==== FUN_10009240 @ 10009240 ====

byte * __cdecl FUN_10009240(byte *param_1,byte *param_2)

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


// ==== FUN_1000927a @ 1000927a ====

void __cdecl FUN_1000927a(int *param_1,int *param_2)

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
LAB_1000931d:
      piVar4[2] = 0;
      piVar4[1] = 0;
      *piVar4 = 0;
      return;
    }
    if (((uVar6 != 0) || (piVar1 = (int *)((int)piVar1 + 1), (param_1[2] & 0x7fffffffU) != 0)) ||
       ((uVar6 = 0, param_1[1] != 0 || (*param_1 != 0)))) {
      param_1 = piVar1;
      if (((uVar9 == 0) && (param_1 = (int *)((int)param_1 + 1), (param_2[2] & 0x7fffffffU) == 0))
         && ((param_2[1] == 0 && (*param_2 == 0)))) goto LAB_1000931d;
      local_14 = 0;
      local_8 = &local_24;
      param_2 = (int *)0x5;
      do {
        if (0 < (int)param_2) {
          local_c = (ushort *)(local_14 * 2 + (int)piVar4);
          local_10 = (ushort *)(piVar5 + 2);
          local_1c = param_2;
          do {
            iVar8 = FUN_100082f5(*(uint *)(local_8 + -2),(uint)*local_c * (uint)*local_10,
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
LAB_100093d1:
        param_1._0_2_ = (ushort)param_1 - 1;
        if ((short)(ushort)param_1 < 0) {
          iVar8 = -(int)(short)(ushort)param_1;
          param_1._0_2_ = (ushort)param_1 + (short)iVar8;
          do {
            if ((local_28 & 1) != 0) {
              local_18 = local_18 + 1;
            }
            FUN_100083a2((uint *)&local_28);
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
          FUN_10008374((uint *)&local_28);
          param_1 = (int *)((int)param_1 + 0xffff);
        } while (0 < (short)(ushort)param_1);
        if ((short)(ushort)param_1 < 1) goto LAB_100093d1;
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
      if (0x7ffe < (ushort)param_1) goto LAB_1000947a;
      uVar6 = (ushort)param_1 | uVar11;
      *(undefined2 *)piVar4 = uStack_26;
      *(uint *)((int)piVar4 + 2) = CONCAT22(uStack_22,local_24);
      *(uint *)((int)piVar4 + 6) = CONCAT13(bStack_1d,CONCAT12(uStack_1e,local_20));
    }
    *(ushort *)((int)piVar4 + 10) = uVar6;
  }
  else {
LAB_1000947a:
    piVar4[1] = 0;
    *piVar4 = 0;
    piVar4[2] = (-(uint)(uVar11 != 0) & 0x80000000) + 0x7fff8000;
  }
  return;
}


// ==== FUN_1000949a @ 1000949a ====

void __cdecl FUN_1000949a(int *param_1,uint param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  undefined **ppuVar3;
  undefined **ppuVar4;
  undefined2 local_10;
  undefined4 local_e;
  undefined2 uStack_a;
  undefined *puStack_8;
  
  ppuVar3 = &PTR_DAT_1000ceb0;
  if (param_2 != 0) {
    if ((int)param_2 < 0) {
      param_2 = -param_2;
      ppuVar3 = (undefined **)0x1000d010;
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
        FUN_1000927a(param_1,(int *)ppuVar4);
      }
    }
  }
  return;
}


// ==== FUN_10009520 @ 10009520 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

uint __thiscall FUN_10009520(void *this,byte *param_1,byte *param_2)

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
  
  iVar2 = _DAT_1000d664;
  if (DAT_1000d504 == 0) {
    bVar5 = 0xff;
    do {
      do {
        cVar6 = '\0';
        if (bVar5 == 0) goto LAB_1000956e;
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
LAB_1000956e:
    uVar7 = (uint)cVar6;
  }
  else {
    LOCK();
    _DAT_1000d664 = _DAT_1000d664 + 1;
    UNLOCK();
    bVar1 = 0 < DAT_1000d660;
    if (bVar1) {
      LOCK();
      UNLOCK();
      _DAT_1000d664 = iVar2;
      FUN_10005147(0x13);
      this = extraout_ECX;
    }
    uVar9 = (uint)bVar1;
    uVar7 = 0xff;
    uVar8 = 0;
    do {
      do {
        if ((char)uVar7 == '\0') goto LAB_100095cf;
        bVar5 = *param_2;
        uVar7 = CONCAT31((int3)(uVar7 >> 8),bVar5);
        param_2 = param_2 + 1;
        bVar4 = *param_1;
        uVar8 = CONCAT31((int3)(uVar8 >> 8),bVar4);
        param_1 = param_1 + 1;
      } while (bVar5 == bVar4);
      uVar8 = FUN_1000541e(this,uVar8);
      uVar7 = FUN_1000541e(this_00,uVar7);
      this = extraout_ECX_00;
    } while ((byte)uVar8 == (byte)uVar7);
    uVar8 = (uint)((byte)uVar8 < (byte)uVar7);
    uVar7 = (1 - uVar8) - (uint)(uVar8 != 0);
LAB_100095cf:
    if (uVar9 == 0) {
      LOCK();
      _DAT_1000d664 = _DAT_1000d664 + -1;
      UNLOCK();
    }
    else {
      FUN_100051a8(0x13);
    }
  }
  return uVar7;
}


// ==== FUN_100095f0 @ 100095f0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_100095f0(byte *param_1,char *param_2,void *param_3)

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
  
  iVar2 = _DAT_1000d664;
  uVar6 = 0;
  if (param_3 != (void *)0x0) {
    if (DAT_1000d504 == 0) {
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
        if (bVar3 != (byte)uVar4) goto LAB_1000964f;
        param_3 = (void *)((int)param_3 + -1);
      } while (param_3 != (void *)0x0);
      uVar6 = 0;
      bVar3 = (byte)(uVar4 >> 8);
      bVar8 = bVar3 < (byte)uVar4;
      if (bVar3 != (byte)uVar4) {
LAB_1000964f:
        uVar6 = 0xffffffff;
        if (!bVar8) {
          uVar6 = 1;
        }
      }
    }
    else {
      LOCK();
      _DAT_1000d664 = _DAT_1000d664 + 1;
      UNLOCK();
      bVar8 = 0 < DAT_1000d660;
      if (bVar8) {
        LOCK();
        UNLOCK();
        _DAT_1000d664 = iVar2;
        FUN_10005147(0x13);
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
        uVar7 = FUN_1000541e(param_3,uVar7);
        uVar5 = FUN_1000541e(this,uVar5);
        bVar8 = uVar5 < uVar7;
        if (uVar5 != uVar7) goto LAB_100096c5;
        param_3 = (void *)((int)param_3 + -1);
      } while (param_3 != (void *)0x0);
      uVar6 = 0;
      bVar8 = uVar5 < uVar7;
      if (uVar5 != uVar7) {
LAB_100096c5:
        uVar6 = 0xffffffff;
        if (!bVar8) {
          uVar6 = 1;
        }
      }
      if (uVar9 == 0) {
        LOCK();
        _DAT_1000d664 = _DAT_1000d664 + -1;
        UNLOCK();
      }
      else {
        FUN_100051a8(0x13);
      }
    }
  }
  return uVar6;
}


// ==== FUN_10009722 @ 10009722 ====

int FUN_10009722(undefined4 param_1,undefined4 param_2,uint param_3,uint param_4,uint param_5,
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


// ==== FUN_10009791 @ 10009791 ====

undefined8 FUN_10009791(undefined4 param_1,uint param_2,uint param_3,uint param_4,int param_5)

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


// ==== FUN_10009809 @ 10009809 ====

undefined8 __thiscall
FUN_10009809(uint param_1,uint param_2,undefined4 param_3,undefined4 param_4,int param_5)

{
  int in_EAX;
  
  return CONCAT44((int)((ulonglong)param_2 * (ulonglong)param_1 >> 0x20) +
                  in_EAX * param_1 + param_2 * param_5,
                  (int)((ulonglong)param_2 * (ulonglong)param_1));
}


// ==== FUN_10009830 @ 10009830 ====

int __fastcall FUN_10009830(undefined4 param_1,int param_2)

{
  return param_2 + -1;
}


// ==== FUN_10009858 @ 10009858 ====

uint * __fastcall FUN_10009858(undefined4 param_1,uint *param_2)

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


// ==== Unwind@10009910 @ 10009910 ====

void Unwind_10009910(void)

{
  int unaff_EBP;
  
  FUN_10001e50(*(undefined4 **)(unaff_EBP + -0x18));
  return;
}


// ==== Unwind@10009918 @ 10009918 ====

void Unwind_10009918(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009921. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 0xcb4));
  return;
}


// ==== Unwind@10009927 @ 10009927 ====

void Unwind_10009927(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000992a. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@10009930 @ 10009930 ====

void Unwind_10009930(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009933. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10009939 @ 10009939 ====

void Unwind_10009939(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000993c. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10009942 @ 10009942 ====

void Unwind_10009942(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009945. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@1000994b @ 1000994b ====

void Unwind_1000994b(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000994e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10009954 @ 10009954 ====

void Unwind_10009954(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009957. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@1000995d @ 1000995d ====

void Unwind_1000995d(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009960. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== FUN_10009966 @ 10009966 ====

void FUN_10009966(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10009970 @ 10009970 ====

void Unwind_10009970(void)

{
  int unaff_EBP;
  
  FUN_10001e50(*(undefined4 **)(unaff_EBP + -0x10));
  return;
}


// ==== FUN_10009978 @ 10009978 ====

void FUN_10009978(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10009990 @ 10009990 ====

void Unwind_10009990(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009993. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10009999 @ 10009999 ====

void FUN_10009999(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@100099b0 @ 100099b0 ====

void Unwind_100099b0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100099b3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_100099b9 @ 100099b9 ====

void FUN_100099b9(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@100099d0 @ 100099d0 ====

void Unwind_100099d0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100099d6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 4));
  return;
}


// ==== Unwind@100099dc @ 100099dc ====

void Unwind_100099dc(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100099e2. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 8));
  return;
}


// ==== Unwind@100099e8 @ 100099e8 ====

void Unwind_100099e8(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100099ee. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 0xc));
  return;
}


// ==== Unwind@100099f4 @ 100099f4 ====

void Unwind_100099f4(void)

{
  int unaff_EBP;
  
  FUN_1000267d(*(int *)(unaff_EBP + -0x18) + 0x30,0x14,100,FUN_10001b00);
  return;
}


// ==== Unwind@10009a0a @ 10009a0a ====

void Unwind_10009a0a(void)

{
  int unaff_EBP;
  
  FUN_10001a20(*(int *)(unaff_EBP + -0x18));
  return;
}


// ==== Unwind@10009a12 @ 10009a12 ====

void Unwind_10009a12(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009a15. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@10009a1b @ 10009a1b ====

void Unwind_10009a1b(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009a1e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10009a24 @ 10009a24 ====

void Unwind_10009a24(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009a27. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== FUN_10009a2d @ 10009a2d ====

void FUN_10009a2d(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10009a40 @ 10009a40 ====

void Unwind_10009a40(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009a46. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@10009a4c @ 10009a4c ====

void Unwind_10009a4c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009a52. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@10009a58 @ 10009a58 ====

void Unwind_10009a58(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009a5e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 0xc));
  return;
}


// ==== Unwind@10009a64 @ 10009a64 ====

void Unwind_10009a64(void)

{
  int unaff_EBP;
  
  FUN_1000267d(*(int *)(unaff_EBP + -0x10) + 0x30,0x14,100,FUN_10001b00);
  return;
}


// ==== FUN_10009a7a @ 10009a7a ====

void FUN_10009a7a(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10009a90 @ 10009a90 ====

void Unwind_10009a90(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009a96. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_10009a9c @ 10009a9c ====

void FUN_10009a9c(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10009ab0 @ 10009ab0 ====

void Unwind_10009ab0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009ab6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_10009abc @ 10009abc ====

void FUN_10009abc(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10009ad0 @ 10009ad0 ====

void Unwind_10009ad0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009ad6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_10009adc @ 10009adc ====

void FUN_10009adc(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10009af0 @ 10009af0 ====

void Unwind_10009af0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009af6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_10009afc @ 10009afc ====

void FUN_10009afc(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10009b10 @ 10009b10 ====

void Unwind_10009b10(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009b13. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 8));
  return;
}


// ==== Unwind@10009b19 @ 10009b19 ====

void Unwind_10009b19(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009b1c. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10009b22 @ 10009b22 ====

void FUN_10009b22(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10009b30 @ 10009b30 ====

void Unwind_10009b30(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009b33. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 8));
  return;
}


// ==== Unwind@10009b39 @ 10009b39 ====

void Unwind_10009b39(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009b3c. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10009b42 @ 10009b42 ====

void FUN_10009b42(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10009b50 @ 10009b50 ====

void Unwind_10009b50(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009b53. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10009b59 @ 10009b59 ====

void FUN_10009b59(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10009b70 @ 10009b70 ====

void Unwind_10009b70(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009b76. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@10009b7c @ 10009b7c ====

void Unwind_10009b7c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009b82. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@10009b88 @ 10009b88 ====

void Unwind_10009b88(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009b8e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 0xc));
  return;
}


// ==== Unwind@10009b94 @ 10009b94 ====

void Unwind_10009b94(void)

{
  int unaff_EBP;
  
  FUN_1000267d(*(int *)(unaff_EBP + -0x10) + 0x30,0x14,100,FUN_10001b00);
  return;
}


// ==== FUN_10009baa @ 10009baa ====

void FUN_10009baa(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10009bc0 @ 10009bc0 ====

void Unwind_10009bc0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10009bc3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10009bc9 @ 10009bc9 ====

void FUN_10009bc9(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002081(param_1,param_2,param_3,param_4);
  return;
}


