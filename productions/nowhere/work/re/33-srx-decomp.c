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
  undefined4 extraout_ECX_09;
  undefined4 extraout_ECX_10;
  undefined4 extraout_ECX_11;
  undefined4 extraout_ECX_12;
  undefined4 uVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  cAxStr *this;
  undefined4 *puVar4;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  puStack_8 = &LAB_10008908;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  FUN_10002810(param_1);
  this = (cAxStr *)(param_1 + 0x32d);
  local_4 = 0;
  cAxStr::cAxStr(this);
  local_4._0_1_ = 1;
  *param_1 = &PTR_LAB_10009140;
  cAxStr::operator=((cAxStr *)(param_1 + 3),s_Here_you_type_your_description_o_1000b1dc);
  cAxStr::operator=((cAxStr *)(param_1 + 1),(char *)&DAT_1000b1d8);
  uVar3 = 2;
  puVar4 = param_1 + 0x33c;
  param_1[5] = 0x41f00000;
  *puVar4 = 0x42480000;
  param_1[0x33d] = 0x41c80000;
  param_1[0x332] = 0x3ecccccd;
  param_1[0x333] = 0x42480000;
  param_1[0x334] = 0x42700000;
  param_1[0x337] = 0x40000000;
  uVar2 = extraout_ECX;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Filename_of_zeus_file_to_use_1000b1b8);
  local_4._0_1_ = 2;
  uVar1 = extraout_ECX_00;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_filename_1000b1ac);
  local_4._0_1_ = 1;
  FUN_10002b80(param_1,uVar1,uVar2,uVar3,this);
  uVar3 = 0;
  uVar2 = extraout_ECX_01;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Maximale_uitslag_van_de_paal_1000b18c);
  local_4._0_1_ = 3;
  uVar1 = extraout_ECX_02;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_uitslag_1000b184);
  local_4._0_1_ = 1;
  FUN_10002b80(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x33d;
  uVar3 = 0;
  uVar2 = extraout_ECX_03;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Maximale_uitslag_tov_het_midden_1000b164);
  local_4._0_1_ = 4;
  uVar1 = extraout_ECX_04;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_center_1000b15c);
  local_4._0_1_ = 1;
  FUN_10002b80(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x332;
  uVar3 = 0;
  uVar2 = extraout_ECX_05;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_groote_van_de_bol_1000b148);
  local_4._0_1_ = 5;
  uVar1 = extraout_ECX_06;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_bolscale_1000b13c);
  local_4._0_1_ = 1;
  FUN_10002b80(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x333;
  uVar3 = 0;
  uVar2 = extraout_ECX_07;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_turbulentie_divider__hoe_groter_d_1000b108);
  local_4._0_1_ = 6;
  uVar1 = extraout_ECX_08;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_bolturbdiv_1000b0fc);
  local_4._0_1_ = 1;
  FUN_10002b80(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x334;
  uVar3 = 0;
  uVar2 = extraout_ECX_09;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_angle_divider__hoe_groter___dan_m_1000b0cc);
  local_4._0_1_ = 7;
  uVar1 = extraout_ECX_10;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_bolanglediv_1000b0c0);
  local_4._0_1_ = 1;
  FUN_10002b80(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x337;
  uVar3 = 0;
  uVar2 = extraout_ECX_11;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_divider_standaard_op_2_dus_als_j_1000b074);
  local_4._0_1_ = 8;
  uVar1 = extraout_ECX_12;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_movietime_1000b068);
  local_4._0_1_ = 1;
  FUN_10002b80(param_1,uVar1,uVar2,uVar3,puVar4);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd4,s_Resets_the_effect_1000b054);
  local_4._0_1_ = 9;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd0,s_reset_1000b04c);
  local_4._0_1_ = 1;
  FUN_10002c30((int)param_1);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd4,s_Load_the_zeusfile_1000b038);
  local_4._0_1_ = 10;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd0,&DAT_1000b030);
  local_4 = CONCAT31(local_4._1_3_,1);
  FUN_10002c30((int)param_1);
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10001290 @ 10001290 ====

undefined4 * __thiscall FUN_10001290(void *this,byte param_1)

{
  FUN_100012b0(this);
  if ((param_1 & 1) != 0) {
    FUN_10003316(this);
  }
  return this;
}


// ==== FUN_100012b0 @ 100012b0 ====

void __fastcall FUN_100012b0(undefined4 *param_1)

{
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
  puStack_8 = &LAB_10008928;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *param_1 = &PTR_LAB_10009140;
  local_4 = 0;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 0x32d));
  local_4 = 0xffffffff;
  FUN_10002de0(param_1);
  ExceptionList = local_c;
  return;
}


// ==== FUN_10001360 @ 10001360 ====

void __fastcall FUN_10001360(int param_1)

{
  uint uVar1;
  
  *(undefined1 *)(param_1 + 0x10) = 1;
  uVar1 = AxGetTimer();
  *(uint *)(param_1 + 0x28) = uVar1;
  *(undefined4 *)(param_1 + 0x2c) = 0;
  return;
}


// ==== FUN_10001460 @ 10001460 ====

void __fastcall FUN_10001460(int param_1)

{
  undefined4 uVar1;
  int iVar2;
  cScene *pcVar3;
  cSceneObject *pcVar4;
  void *pvVar5;
  int iVar6;
  undefined4 *puVar7;
  void *pvStack_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
  puStack_8 = &LAB_10008969;
  pvStack_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &pvStack_c;
  iVar2 = cAxStr::operator==((cAxStr *)&stack0x00000004,&DAT_1000b030);
  if (iVar2 != 0) {
    cAxStr::cAxStr((cAxStr *)&stack0xffffffe0,(cAxStr *)(param_1 + 0xcb4));
    pcVar3 = LoadZeu();
    *(cScene **)(param_1 + 0xcb8) = pcVar3;
    FUN_10001580(param_1);
    FUN_10001bb0(param_1);
    FUN_10001fc0(param_1);
    cAxStr::cAxStr((cAxStr *)&stack0xffffffe0,&DAT_1000b218);
    pcVar4 = cScene::GetObjectA(*(cScene **)(param_1 + 0xcb8));
    iVar2 = **(int **)(pcVar4 + 0xc4);
    pvVar5 = operator_new((uint)*(ushort *)(*(int **)(pcVar4 + 0xc4) + 1) << 2);
    *(void **)(param_1 + 0xce0) = pvVar5;
    iVar6 = 0;
    if (*(short *)(*(int *)(pcVar4 + 0xc4) + 4) != 0) {
      puVar7 = (undefined4 *)(iVar2 + 0x1c);
      do {
        uVar1 = *puVar7;
        puVar7 = puVar7 + 0xb;
        *(undefined4 *)(*(int *)(param_1 + 0xce0) + iVar6 * 4) = uVar1;
        iVar6 = iVar6 + 1;
      } while (iVar6 < (int)(uint)*(ushort *)(*(int *)(pcVar4 + 0xc4) + 4));
    }
  }
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  ExceptionList = pvStack_c;
  return;
}


// ==== FUN_10001580 @ 10001580 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_10001580(int param_1)

{
  int iVar1;
  float fVar2;
  float *pfVar3;
  int iVar4;
  short sVar5;
  cSceneObject *this;
  int iVar6;
  float *pfVar7;
  short *psVar8;
  uint uVar9;
  int iVar10;
  int iVar11;
  float10 fVar12;
  int iStack_30;
  float fVar13;
  float fStack_1c;
  float fStack_18;
  float fStack_14;
  float fStack_10;
  
  iStack_30 = param_1;
  cAxStr::cAxStr((cAxStr *)&iStack_30,s_Cylinder01_1000b24c);
  this = cScene::GetObjectA(*(cScene **)(param_1 + 0xcb8));
  if (this == (cSceneObject *)0x0) {
    AxError(true,s_Please_name_the_cylinder_object_C_1000b220);
  }
  *(undefined4 *)(param_1 + 0xcf8) = 0x32;
  *(undefined4 *)(param_1 + 0xcfc) = 10;
  pfVar3 = (float *)**(int **)(this + 0xc4);
  fStack_18 = *pfVar3;
  fStack_1c = pfVar3[1];
  fStack_14 = *pfVar3;
  pfVar7 = pfVar3 + 2;
  fVar13 = pfVar3[1];
  fStack_10 = *pfVar7;
  fVar2 = *pfVar7;
  for (uVar9 = (uint)*(ushort *)(this + 0xca); uVar9 != 0; uVar9 = uVar9 - 1) {
    if (pfVar7[-2] < fStack_14) {
      fStack_14 = pfVar7[-2];
    }
    if (pfVar7[-1] < fVar13) {
      fVar13 = pfVar7[-1];
    }
    if (*pfVar7 < fStack_10) {
      fStack_10 = *pfVar7;
    }
    if (fStack_18 < pfVar7[-2]) {
      fStack_18 = pfVar7[-2];
    }
    if (fStack_1c < pfVar7[-1]) {
      fStack_1c = pfVar7[-1];
    }
    if (fVar2 < *pfVar7) {
      fVar2 = *pfVar7;
    }
    pfVar7 = pfVar7 + 0xb;
  }
  c3dObject::FreeVertices((c3dObject *)this);
  c3dObject::FreePolygons((c3dObject *)this);
  c3dObject::AllocatePolygons
            ((c3dObject *)this,0,*(short *)(param_1 + 0xcfc) * *(short *)(param_1 + 0xcf8) * 2);
  c3dObject::AllocateVertices
            ((c3dObject *)this,0,(*(short *)(param_1 + 0xcf8) + 1) * *(short *)(param_1 + 0xcfc));
  iVar11 = **(int **)(this + 0xc4);
  iVar4 = (*(int **)(this + 0xc4))[2];
  fStack_1c = fStack_1c - fVar13;
  *(float *)(param_1 + 0xcec) = fStack_18;
  iVar10 = 0;
  *(float *)(param_1 + 0xce8) = fVar13;
  *(float *)(param_1 + 0xce4) = fStack_1c / (float)*(int *)(param_1 + 0xcf8);
  if (-1 < *(int *)(param_1 + 0xcf8)) {
    do {
      iVar6 = *(int *)(param_1 + 0xcfc);
      fStack_14 = 0.0;
      if (0 < iVar6) {
        do {
          fVar12 = (float10)fsin(((float10)_DAT_10009178 / (float10)iVar6) * (float10)(int)fStack_14
                                );
          *(float *)(iVar11 + (iVar6 * iVar10 + (int)fStack_14) * 0x2c) =
               (float)(fVar12 * (float10)*(float *)(param_1 + 0xcec));
          *(float *)(iVar11 + 4 + (*(int *)(param_1 + 0xcfc) * iVar10 + (int)fStack_14) * 0x2c) =
               fVar13;
          fVar12 = (float10)fcos(((float10)_DAT_10009178 / (float10)*(int *)(param_1 + 0xcfc)) *
                                 (float10)(int)fStack_14);
          *(float *)(iVar11 + 8 + (*(int *)(param_1 + 0xcfc) * iVar10 + (int)fStack_14) * 0x2c) =
               (float)(fVar12 * (float10)*(float *)(param_1 + 0xcec));
          iVar6 = *(int *)(param_1 + 0xcfc) * iVar10 + (int)fStack_14;
          *(float *)(iVar11 + iVar6 * 0x2c + 0x1c) =
               *(float *)(iVar11 + iVar6 * 0x2c) / *(float *)(param_1 + 0xcec);
          iVar6 = *(int *)(param_1 + 0xcfc) * iVar10 + (int)fStack_14;
          fStack_14 = (float)((int)fStack_14 + 1);
          *(float *)(iVar11 + iVar6 * 0x2c + 0x20) =
               *(float *)(iVar11 + 4 + iVar6 * 0x2c) / fStack_1c;
          iVar6 = *(int *)(param_1 + 0xcfc);
        } while ((int)fStack_14 < iVar6);
      }
      iVar10 = iVar10 + 1;
      fVar13 = fVar13 + *(float *)(param_1 + 0xce4);
    } while (iVar10 <= *(int *)(param_1 + 0xcf8));
  }
  iVar11 = 0;
  fStack_18 = 0.0;
  if (0 < *(int *)(param_1 + 0xcf8)) {
    do {
      iVar10 = *(int *)(param_1 + 0xcfc);
      if (0 < iVar10) {
        psVar8 = (short *)(iVar4 + 4 + (int)fStack_18 * 2);
        iVar6 = 0;
        do {
          sVar5 = (short)iVar11;
          iVar1 = iVar6 + 1;
          psVar8[-2] = (short)(iVar6 % iVar10) + sVar5 * *(short *)(param_1 + 0xcfc);
          psVar8[-1] = (short)(iVar1 % *(int *)(param_1 + 0xcfc)) +
                       sVar5 * *(short *)(param_1 + 0xcfc);
          *psVar8 = (short)(iVar1 % *(int *)(param_1 + 0xcfc)) +
                    (sVar5 + 1) * *(short *)(param_1 + 0xcfc);
          psVar8[1] = (short)(iVar6 % *(int *)(param_1 + 0xcfc)) +
                      sVar5 * *(short *)(param_1 + 0xcfc);
          psVar8[2] = (short)(iVar1 % *(int *)(param_1 + 0xcfc)) +
                      (sVar5 + 1) * *(short *)(param_1 + 0xcfc);
          fStack_18 = (float)((int)fStack_18 + 6);
          psVar8[3] = (short)(iVar6 % *(int *)(param_1 + 0xcfc)) +
                      (sVar5 + 1) * *(short *)(param_1 + 0xcfc);
          iVar10 = *(int *)(param_1 + 0xcfc);
          psVar8 = psVar8 + 6;
          iVar6 = iVar1;
        } while (iVar1 < iVar10);
      }
      iVar11 = iVar11 + 1;
    } while (iVar11 < *(int *)(param_1 + 0xcf8));
  }
  c3dObject::CalcNormals((c3dObject *)this,*(sBucket **)(this + 0xc4));
  return;
}


// ==== FUN_10001930 @ 10001930 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_10001930(int param_1)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  int iVar6;
  c3dObject *pcVar7;
  c3dObject *pcVar8;
  int iVar9;
  c3dObject *unaff_EBX;
  float10 fVar10;
  float10 fVar11;
  float10 fVar12;
  float10 fVar13;
  float10 fVar14;
  float10 fVar15;
  float10 fVar16;
  float10 fVar17;
  float10 fVar18;
  float10 fVar19;
  int iStack_2c;
  int iVar20;
  int iVar21;
  
  iStack_2c = param_1;
  cAxStr::cAxStr((cAxStr *)&iStack_2c,s_Cylinder01_1000b24c);
  cScene::GetObjectA(*(cScene **)(param_1 + 0xcb8));
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd0,s_Cylinder01_1000b24c);
  pcVar7 = cScene::Get3dObject(*(cScene **)(param_1 + 0xcb8));
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_GeoSphere01_1000b274);
  pcVar8 = cScene::Get3dObject(*(cScene **)(param_1 + 0xcb8));
  if (*(int *)(*(int *)(pcVar7 + 0xc4) + 0x18) != *(int *)(*(int *)(pcVar8 + 0xc4) + 0x18)) {
    AxError(true,s_materials_niet_hetzelfde_1000b258);
  }
  fVar1 = *(float *)(param_1 + 0xce8);
  iVar6 = **(int **)(unaff_EBX + 0xc4);
  iVar20 = 0;
  if (-1 < *(int *)(param_1 + 0xcf8)) {
    do {
      fVar10 = (float10)*(float *)(param_1 + 0xcf0) * (float10)_DAT_100091b8;
      iVar9 = *(int *)(param_1 + 0xcfc);
      iVar21 = 0;
      fVar11 = (float10)fsin(((float10)*(float *)(param_1 + 0x2c) * (float10)_DAT_100091b4 +
                             (float10)iVar20) * (float10)_DAT_100091b0);
      fVar12 = (float10)fcos(((float10)*(float *)(param_1 + 0x2c) * (float10)_DAT_100091ac +
                             (float10)iVar20) * (float10)_DAT_100091a8);
      fVar13 = (float10)fcos(((float10)*(float *)(param_1 + 0x2c) * (float10)_DAT_100091a4 +
                             (float10)iVar20) * (float10)_DAT_100091a0);
      fVar14 = (float10)fcos(((float10)*(float *)(param_1 + 0x2c) * (float10)_DAT_1000919c +
                             (float10)iVar20) * (float10)_DAT_10009198);
      fVar2 = *(float *)(param_1 + 0xcf4);
      fVar15 = (float10)fcos(((float10)*(float *)(param_1 + 0x2c) * (float10)_DAT_10009194 +
                             (float10)iVar20) * (float10)_DAT_10009190);
      fVar3 = *(float *)(param_1 + 0xcf4);
      fVar16 = (float10)fsin(((float10)*(float *)(param_1 + 0x2c) * (float10)_DAT_1000918c +
                             (float10)iVar20) * (float10)_DAT_10009188);
      fVar4 = *(float *)(param_1 + 0xcf4);
      fVar17 = (float10)fsin(((float10)*(float *)(param_1 + 0x2c) * (float10)_DAT_10009184 +
                             (float10)iVar20) * (float10)_DAT_10009180);
      fVar5 = *(float *)(param_1 + 0xcf4);
      if (0 < iVar9) {
        do {
          fVar18 = (float10)(float)(fVar10 + fVar10 * fVar13 + fVar10 * fVar12 * fVar11) +
                   (float10)*(float *)(param_1 + 0xcec);
          fVar19 = (float10)fsin(((float10)_DAT_10009178 / (float10)iVar9) * (float10)iVar21);
          *(float *)(iVar6 + (iVar9 * iVar20 + iVar21) * 0x2c) =
               (float)(fVar18 * fVar19 +
                      (float10)(float)(fVar15 * (float10)fVar3 + fVar14 * (float10)fVar2));
          *(float *)(iVar6 + 4 + (*(int *)(param_1 + 0xcfc) * iVar20 + iVar21) * 0x2c) = fVar1;
          fVar19 = (float10)fcos(((float10)_DAT_10009178 / (float10)*(int *)(param_1 + 0xcfc)) *
                                 (float10)iVar21);
          *(float *)(iVar6 + 8 + (*(int *)(param_1 + 0xcfc) * iVar20 + iVar21) * 0x2c) =
               (float)((float10)(float)(fVar17 * (float10)fVar5 + fVar16 * (float10)fVar4) +
                      fVar18 * fVar19);
          iVar9 = *(int *)(param_1 + 0xcfc) * iVar20 + iVar21;
          iVar21 = iVar21 + 1;
          *(undefined4 *)(iVar6 + 0x18 + iVar9 * 0x2c) = 0xffffffff;
          iVar9 = *(int *)(param_1 + 0xcfc);
        } while (iVar21 < iVar9);
      }
      iVar20 = iVar20 + 1;
      fVar1 = fVar1 + *(float *)(param_1 + 0xce4);
    } while (iVar20 <= *(int *)(param_1 + 0xcf8));
  }
  c3dObject::CalcNormals(unaff_EBX);
  return;
}


// ==== FUN_10001bb0 @ 10001bb0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_10001bb0(int param_1)

{
  void *pvVar1;
  int iVar2;
  cSceneObject *pcVar3;
  int iVar4;
  int iVar5;
  undefined4 *puVar6;
  undefined4 *puVar7;
  longlong lVar8;
  int local_c;
  int local_8;
  
  pvVar1 = operator_new(0x10000);
  *(void **)(param_1 + 0xcc4) = pvVar1;
  iVar5 = 0;
  local_c = -0x80;
  do {
    local_8 = 0;
    do {
      __ftol();
      fsin((float10)local_8 * (float10)_DAT_10009178);
      lVar8 = __ftol();
      iVar2 = (int)lVar8;
      if (iVar2 < 0) {
        iVar2 = 0;
      }
      iVar4 = local_8 + iVar5;
      local_8 = local_8 + 1;
      *(char *)(iVar4 + *(int *)(param_1 + 0xcc4)) = (char)iVar2;
    } while (local_8 < 0x100);
    iVar5 = iVar5 + 0x100;
    iVar2 = local_c + 0x81;
    local_c = local_c + 1;
  } while (iVar2 < 0x100);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffe0,s_GeoSphere01_1000b274);
  pcVar3 = cScene::GetObjectA(*(cScene **)(param_1 + 0xcb8));
  if (pcVar3 == (cSceneObject *)0x0) {
    AxError(true,s_Please_name_the_sphere_in_the_ce_1000b280);
  }
  pvVar1 = operator_new((uint)*(ushort *)(pcVar3 + 0xca) * 0x2c);
  iVar5 = 0;
  *(void **)(param_1 + 0xcbc) = pvVar1;
  if (*(short *)(pcVar3 + 0xca) != 0) {
    iVar2 = 0;
    do {
      puVar7 = (undefined4 *)(*(int *)(param_1 + 0xcbc) + iVar2);
      puVar6 = (undefined4 *)(**(int **)(pcVar3 + 0xc4) + iVar2);
      iVar2 = iVar2 + 0x2c;
      for (iVar4 = 0xb; iVar4 != 0; iVar4 = iVar4 + -1) {
        *puVar7 = *puVar6;
        puVar6 = puVar6 + 1;
        puVar7 = puVar7 + 1;
      }
      iVar5 = iVar5 + 1;
      *(undefined4 *)(*(int *)(param_1 + 0xcbc) + -0x10 + iVar2) = 0;
      *(undefined4 *)(*(int *)(param_1 + 0xcbc) + -0xc + iVar2) = 0;
    } while (iVar5 < (int)(uint)*(ushort *)(pcVar3 + 0xca));
  }
  *(undefined4 *)(param_1 + 0xcc0) = 0x3fe66666;
  return;
}


// ==== FUN_10001d20 @ 10001d20 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_10001d20(int param_1)

{
  float fVar1;
  int iVar2;
  cSceneObject *this;
  int iVar3;
  float *pfVar4;
  int iVar5;
  int iVar6;
  float *pfVar7;
  float10 fVar8;
  float10 extraout_ST0;
  float10 extraout_ST0_00;
  float10 fVar9;
  float10 extraout_ST1;
  longlong lVar10;
  int iStack_30;
  uint uStack_14;
  
  iStack_30 = param_1;
  cAxStr::cAxStr((cAxStr *)&iStack_30,s_GeoSphere01_1000b274);
  this = cScene::GetObjectA(*(cScene **)(param_1 + 0xcb8));
  iVar6 = 0;
  iVar2 = **(int **)(this + 0xc4);
  fVar8 = (float10)fsin((float10)*(float *)(param_1 + 0x2c) / (float10)*(float *)(param_1 + 0xccc));
  *(float *)(param_1 + 0xcc0) = (float)(fVar8 * (float10)_DAT_10009228 + (float10)_DAT_10009220);
  if (*(short *)(this + 0xca) != 0) {
    iVar3 = 0;
    do {
      pfVar4 = (float *)(*(int *)(param_1 + 0xcbc) + iVar3);
      pfVar4[7] = (*pfVar4 * (float)_DAT_10009218 + (float)_DAT_10009210) *
                  *(float *)(param_1 + 0xcc0);
      iVar5 = *(int *)(param_1 + 0xcbc) + iVar3;
      iVar6 = iVar6 + 1;
      iVar3 = iVar3 + 0x2c;
      *(float *)(iVar5 + 0x20) =
           (*(float *)(iVar5 + 4) * (float)_DAT_10009218 + (float)_DAT_10009210) *
           *(float *)(param_1 + 0xcc0);
    } while (iVar6 < (int)(uint)*(ushort *)(this + 0xca));
  }
  uStack_14 = (uint)*(ushort *)(this + 0xca);
  if (uStack_14 != 0) {
    pfVar4 = (float *)(iVar2 + 8);
    pfVar7 = *(float **)(param_1 + 0xcbc);
    do {
      __ftol();
      __ftol();
      lVar10 = __ftol();
      fVar8 = (extraout_ST0 - (float10)(int)(uint)lVar10) + (float10)((uint)lVar10 & 0xff);
      lVar10 = __ftol();
      fVar1 = (float)(((extraout_ST0_00 - (float10)(int)(uint)lVar10) +
                      (float10)((uint)lVar10 & 0xff)) - (float10)_DAT_100091ec);
      fVar9 = (float10)_DAT_100091c0 -
              SQRT((float10)fVar1 * (float10)fVar1 +
                   (extraout_ST1 - (float10)_DAT_100091ec) * (extraout_ST1 - (float10)_DAT_100091ec)
                  ) * (float10)_DAT_100091d0 * (float10)_DAT_100091c8;
      if (fVar9 < (float10)_DAT_100091e8) {
        fVar9 = (float10)_DAT_100091e8;
      }
      uStack_14 = uStack_14 - 1;
      fVar8 = fVar8 + fVar9 * (float10)_DAT_100091e0 * (float10)_DAT_100091d8;
      pfVar4[-2] = (float)(fVar8 * (float10)*pfVar7);
      pfVar4[-1] = (float)(fVar8 * (float10)pfVar7[1]);
      *pfVar4 = (float)(fVar8 * (float10)pfVar7[2]);
      pfVar4 = pfVar4 + 0xb;
      pfVar7 = pfVar7 + 0xb;
    } while (uStack_14 != 0);
  }
  c3dObject::CalcNormals((c3dObject *)this);
  return;
}


// ==== FUN_10001fc0 @ 10001fc0 ====

void __fastcall FUN_10001fc0(int param_1)

{
  int iVar1;
  int iVar2;
  int iVar3;
  short sVar4;
  short sVar5;
  short sVar6;
  short sVar7;
  void *pvVar8;
  int iVar9;
  short *psVar10;
  short sVar11;
  uint uVar12;
  int iVar13;
  int iVar14;
  int iVar15;
  int local_24;
  int local_20;
  int local_1c;
  int local_18;
  
  *(undefined4 *)(param_1 + 0xcd4) = 0x12;
  pvVar8 = operator_new(0x360);
  *(void **)(param_1 + 0xcd8) = pvVar8;
  iVar14 = 0;
  local_18 = 0;
  if (0 < *(int *)(param_1 + 0xcd4)) {
    do {
      *(undefined4 *)(iVar14 + *(int *)(param_1 + 0xcd8)) = 0x44160000;
      *(undefined4 *)(iVar14 + 4 + *(int *)(param_1 + 0xcd8)) = 0x41200000;
      *(undefined4 *)(iVar14 + 0x18 + *(int *)(param_1 + 0xcd8)) = 0x28;
      *(undefined4 *)(iVar14 + 0x1c + *(int *)(param_1 + 0xcd8)) = 3;
      iVar9 = iVar14 + *(int *)(param_1 + 0xcd8);
      *(int *)(iVar9 + 0x20) =
           (*(int *)(iVar14 + 0x18 + *(int *)(param_1 + 0xcd8)) + 1) * *(int *)(iVar9 + 0x1c);
      iVar9 = *(int *)(param_1 + 0xcd8) + iVar14;
      *(int *)(iVar9 + 0x24) = *(int *)(iVar9 + 0x1c) * *(int *)(iVar9 + 0x18) * 2;
      pvVar8 = operator_new(*(int *)(iVar14 + 0x20 + *(int *)(param_1 + 0xcd8)) * 0x2c);
      *(void **)(iVar14 + 0x28 + *(int *)(param_1 + 0xcd8)) = pvVar8;
      pvVar8 = operator_new(*(int *)(iVar14 + 0x24 + *(int *)(param_1 + 0xcd8)) * 6);
      *(void **)(iVar14 + 0x2c + *(int *)(param_1 + 0xcd8)) = pvVar8;
      *(undefined4 *)(iVar14 + 0xc + *(int *)(param_1 + 0xcd8)) = 0x43c80000;
      iVar9 = 0;
      *(undefined4 *)(iVar14 + 8 + *(int *)(param_1 + 0xcd8)) = 0xc2c80000;
      *(undefined4 *)(iVar14 + 0x10 + *(int *)(param_1 + 0xcd8)) = 0x42700000;
      *(undefined4 *)(iVar14 + 0x14 + *(int *)(param_1 + 0xcd8)) = 0;
      iVar15 = *(int *)(param_1 + 0xcd8);
      iVar2 = *(int *)(iVar14 + 0x1c + iVar15);
      iVar3 = *(int *)(iVar14 + 0x18 + iVar15);
      iVar15 = *(int *)(iVar14 + iVar15 + 0x2c);
      local_1c = 0;
      if (0 < iVar3) {
        do {
          iVar13 = 0;
          if (0 < iVar2) {
            sVar5 = (short)local_1c * (short)iVar2;
            sVar4 = ((short)local_1c + 1) * (short)iVar2;
            iVar1 = iVar9 * 2;
            iVar9 = iVar9 + iVar2 * 6;
            psVar10 = (short *)(iVar15 + 4 + iVar1);
            do {
              sVar6 = (short)(iVar13 % iVar2);
              sVar7 = sVar5 + sVar6;
              iVar13 = iVar13 + 1;
              psVar10[-2] = sVar7;
              sVar11 = (short)(iVar13 % iVar2);
              psVar10[-1] = sVar5 + sVar11;
              sVar11 = sVar11 + sVar4;
              *psVar10 = sVar11;
              psVar10[1] = sVar7;
              psVar10[2] = sVar11;
              psVar10[3] = sVar4 + sVar6;
              psVar10 = psVar10 + 6;
            } while (iVar13 < iVar2);
          }
          local_1c = local_1c + 1;
        } while (local_1c < iVar3);
      }
      local_18 = local_18 + 1;
      iVar14 = iVar14 + 0x30;
    } while (local_18 < *(int *)(param_1 + 0xcd4));
  }
  local_20 = -0x1e0;
  local_24 = 10;
  *(undefined4 *)(*(int *)(param_1 + 0xcd8) + 0xc) = 0x43c80000;
  local_18 = 0x177;
  *(undefined4 *)(*(int *)(param_1 + 0xcd8) + 8) = 0xc2c80000;
  *(undefined4 *)(*(int *)(param_1 + 0xcd8) + 0x10) = 0x42200000;
  *(undefined4 *)(*(int *)(param_1 + 0xcd8) + 0x40) = 0x41200000;
  *(undefined4 *)(*(int *)(param_1 + 0xcd8) + 0x3c) = 0x43480000;
  uVar12 = 0;
  *(undefined4 *)(*(int *)(param_1 + 0xcd8) + 0x38) = 0xc3020000;
  iVar14 = 0;
  do {
    iVar15 = local_18 + -0xf;
    *(float *)(iVar14 + 0x70 + *(int *)(param_1 + 0xcd8)) = (float)local_24;
    local_24 = local_24 + 2;
    *(float *)(iVar14 + 0x60 + *(int *)(param_1 + 0xcd8)) = (float)local_18;
    *(float *)(iVar14 + 0x6c + *(int *)(param_1 + 0xcd8)) = (float)(int)(uVar12 + 0x14);
    *(float *)(iVar14 + 0x68 + *(int *)(param_1 + 0xcd8)) = (float)local_20;
    iVar9 = uVar12 + (uVar12 & 10) * 0x28;
    uVar12 = uVar12 + 1;
    *(float *)(iVar14 + 0x74 + *(int *)(param_1 + 0xcd8)) = (float)(iVar9 * 2);
    iVar14 = iVar14 + 0x30;
    local_20 = local_20 + 0x2d;
    local_18 = iVar15;
  } while (0x96 < iVar15);
  return;
}


// ==== FUN_100022b0 @ 100022b0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_100022b0(int param_1)

{
  float *pfVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  int iVar6;
  float fVar7;
  int iVar8;
  int iVar9;
  int iVar10;
  float10 fVar11;
  float10 fVar12;
  float10 fVar13;
  float10 fVar14;
  float10 fVar15;
  int iVar16;
  int iVar17;
  int iVar18;
  undefined4 uStack_88;
  int *piStack_84;
  undefined4 uStack_80;
  undefined4 uStack_7c;
  int *piStack_78;
  undefined4 uStack_74;
  undefined4 uStack_70;
  int *piStack_6c;
  undefined4 uStack_68;
  undefined4 uStack_64;
  
  uStack_64 = 1;
  piStack_6c = *(int **)d3ddev_exref;
  uStack_68 = 0x16;
  uStack_70 = 0x100022c7;
  (**(code **)(*piStack_6c + 0x50))();
  uStack_70 = 1;
  uStack_74 = 0x1b;
  piStack_78 = *(int **)d3ddev_exref;
  uStack_7c = 0x100022d9;
  (**(code **)(*piStack_78 + 0x50))();
  uStack_7c = 2;
  uStack_80 = 0x13;
  piStack_84 = *(int **)d3ddev_exref;
  uStack_88 = 0x100022eb;
  (**(code **)(*piStack_84 + 0x50))();
  uStack_88 = 2;
  (**(code **)(**(int **)d3ddev_exref + 0x50))(*(int **)d3ddev_exref,0x14);
  (**(code **)(**(int **)d3ddev_exref + 0x8c))(*(int **)d3ddev_exref,0,0);
  (**(code **)(**(int **)d3ddev_exref + 0x8c))(*(int **)d3ddev_exref,1,0);
  uStack_64 = 0;
  uStack_68 = 0;
  piStack_6c = (int *)0x0;
  uStack_70 = 0;
  piStack_78 = (int *)0x0;
  uStack_7c = 0;
  uStack_80 = 0;
  piStack_84 = (int *)0x0;
  uStack_74 = 0x3f800000;
  uStack_88 = 0x3f800000;
  (**(code **)(**(int **)d3ddev_exref + 0x2c))(*(int **)d3ddev_exref,1,&uStack_88);
  iVar18 = 0;
  if (0 < *(int *)(param_1 + 0xcd4)) {
    iVar10 = 0;
    do {
      iVar8 = *(int *)(param_1 + 0xcd8);
      iVar16 = 0;
      fVar2 = *(float *)(iVar10 + 4 + iVar8);
      iVar6 = *(int *)(iVar10 + 0x28 + iVar8);
      fVar3 = *(float *)(iVar10 + iVar8);
      fVar7 = (*(float *)(iVar10 + 0x14 + iVar8) + *(float *)(param_1 + 0x2c)) /
              *(float *)(iVar10 + 0x10 + iVar8);
      if (-1 < *(int *)(iVar10 + 0x18 + iVar8)) {
        do {
          iVar8 = iVar10 + iVar8;
          iVar17 = 0;
          iVar9 = *(int *)(iVar8 + 0x1c);
          if (0 < iVar9) {
            fVar11 = (float10)iVar16;
            do {
              fVar12 = ((float10)_DAT_10009178 / (float10)iVar9) * (float10)_DAT_10009240 *
                       (float10)iVar17;
              fVar13 = ((float10)_DAT_10009238 - (float10)iVar16 / (float10)*(int *)(iVar8 + 0x18))
                       * (float10)fVar2;
              fVar14 = (float10)fcos(fVar12);
              fVar15 = (float10)fsin(((float10)_DAT_10009178 / (float10)*(int *)(iVar8 + 0x18)) *
                                     fVar11 - (float10)fVar7);
              fVar4 = *(float *)(iVar8 + 0xc);
              fVar12 = (float10)fsin(fVar12);
              fVar5 = *(float *)(iVar8 + 8);
              *(undefined4 *)(iVar6 + 0x18 + (iVar9 * iVar16 + iVar17) * 0x2c) = 0xffffffff;
              *(float *)(iVar6 + (*(int *)(iVar10 + 0x1c + *(int *)(param_1 + 0xcd8)) * iVar16 +
                                 iVar17) * 0x2c) = (float)(fVar13 * fVar14);
              *(float *)(iVar6 + 4 +
                        (*(int *)(iVar10 + 0x1c + *(int *)(param_1 + 0xcd8)) * iVar16 + iVar17) *
                        0x2c) = (float)(fVar13 * fVar12 + fVar15 * (float10)fVar4 + (float10)fVar5);
              *(undefined4 *)
               (iVar6 + 8 +
               (*(int *)(iVar10 + 0x1c + *(int *)(param_1 + 0xcd8)) * iVar16 + iVar17) * 0x2c) = 0;
              iVar8 = *(int *)(param_1 + 0xcd8) + iVar10;
              pfVar1 = (float *)(iVar6 + (*(int *)(iVar8 + 0x1c) * iVar16 + iVar17) * 0x2c);
              fVar12 = (float10)fsin(((float10)_DAT_10009230 / (float10)*(int *)(iVar8 + 0x18)) *
                                     fVar11 - (float10)fVar7);
              *pfVar1 = (float)(fVar12 * (float10)fVar3 + (float10)*pfVar1);
              iVar8 = *(int *)(param_1 + 0xcd8) + iVar10;
              iVar9 = *(int *)(iVar8 + 0x1c) * iVar16 + iVar17;
              iVar17 = iVar17 + 1;
              pfVar1 = (float *)(iVar6 + 8 + iVar9 * 0x2c);
              fVar12 = (float10)fcos(((float10)_DAT_10009230 / (float10)*(int *)(iVar8 + 0x18)) *
                                     fVar11 - (float10)fVar7);
              *pfVar1 = (float)(fVar12 * (float10)fVar3 + (float10)*pfVar1);
              iVar8 = iVar10 + *(int *)(param_1 + 0xcd8);
              iVar9 = *(int *)(iVar10 + 0x1c + *(int *)(param_1 + 0xcd8));
            } while (iVar17 < iVar9);
          }
          iVar8 = *(int *)(param_1 + 0xcd8);
          iVar16 = iVar16 + 1;
        } while (iVar16 <= *(int *)(iVar10 + 0x18 + iVar8));
      }
      iVar8 = *(int *)(param_1 + 0xcd8) + iVar10;
      (**(code **)(**(int **)d3ddev_exref + 0x68))
                (*(int **)d3ddev_exref,4,0x252,*(undefined4 *)(iVar8 + 0x28),
                 *(undefined4 *)(iVar8 + 0x20),*(undefined4 *)(iVar8 + 0x2c),
                 *(int *)(iVar8 + 0x24) * 3,0);
      iVar18 = iVar18 + 1;
      iVar10 = iVar10 + 0x30;
    } while (iVar18 < *(int *)(param_1 + 0xcd4));
  }
  return;
}


// ==== FUN_10002600 @ 10002600 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_10002600(int param_1)

{
  int iVar1;
  cSceneObject *pcVar2;
  int iVar3;
  float *pfVar4;
  float unaff_EBX;
  float unaff_EBP;
  float unaff_ESI;
  float unaff_EDI;
  undefined4 uStack_1c;
  
  uStack_1c = 0x10002617;
  __ftol();
  cAxStr::cAxStr((cAxStr *)&uStack_1c,&DAT_1000b218);
  pcVar2 = cScene::GetObjectA(*(cScene **)(param_1 + 0xcb8));
  iVar3 = 0;
  if ((short)(*(int **)(pcVar2 + 0xc4))[1] != 0) {
    pfVar4 = (float *)(**(int **)(pcVar2 + 0xc4) + 0x1c);
    do {
      iVar1 = iVar3 * 4;
      iVar3 = iVar3 + 1;
      *pfVar4 = unaff_EBX + *(float *)(*(int *)(param_1 + 0xce0) + iVar1);
      pfVar4 = pfVar4 + 0xb;
    } while (iVar3 < (int)(uint)*(ushort *)(*(int *)(pcVar2 + 0xc4) + 4));
  }
  cAxStr::cAxStr((cAxStr *)&stack0xffffffe0,&DAT_1000b2e0);
  pcVar2 = cScene::GetObjectA(*(cScene **)(param_1 + 0xcb8));
  iVar3 = 0;
  if ((short)(*(int **)(pcVar2 + 0xc4))[1] != 0) {
    pfVar4 = (float *)(**(int **)(pcVar2 + 0xc4) + 0x1c);
    do {
      iVar1 = iVar3 * 4;
      iVar3 = iVar3 + 1;
      *pfVar4 = unaff_EBP + *(float *)(*(int *)(param_1 + 0xce0) + iVar1);
      pfVar4 = pfVar4 + 0xb;
    } while (iVar3 < (int)(uint)*(ushort *)(*(int *)(pcVar2 + 0xc4) + 4));
  }
  cAxStr::cAxStr((cAxStr *)&stack0xffffffdc,&DAT_1000b2d8);
  pcVar2 = cScene::GetObjectA(*(cScene **)(param_1 + 0xcb8));
  iVar3 = 0;
  if ((short)(*(int **)(pcVar2 + 0xc4))[1] != 0) {
    pfVar4 = (float *)(**(int **)(pcVar2 + 0xc4) + 0x1c);
    do {
      iVar1 = iVar3 * 4;
      iVar3 = iVar3 + 1;
      *pfVar4 = unaff_ESI + *(float *)(*(int *)(param_1 + 0xce0) + iVar1);
      pfVar4 = pfVar4 + 0xb;
    } while (iVar3 < (int)(uint)*(ushort *)(*(int *)(pcVar2 + 0xc4) + 4));
  }
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd8,&DAT_1000b2d0);
  pcVar2 = cScene::GetObjectA(*(cScene **)(param_1 + 0xcb8));
  iVar3 = 0;
  if ((short)(*(int **)(pcVar2 + 0xc4))[1] != 0) {
    pfVar4 = (float *)(**(int **)(pcVar2 + 0xc4) + 0x1c);
    do {
      iVar1 = iVar3 * 4;
      iVar3 = iVar3 + 1;
      *pfVar4 = unaff_EDI + *(float *)(*(int *)(param_1 + 0xce0) + iVar1);
      pfVar4 = pfVar4 + 0xb;
    } while (iVar3 < (int)(uint)*(ushort *)(*(int *)(pcVar2 + 0xc4) + 4));
  }
  return;
}


// ==== GetEffectInterface @ 10002780 ====

undefined4 __cdecl GetEffectInterface(int *param_1)

{
  uint in_EAX;
  undefined4 *puVar1;
  
                    /* 0x2780  2  GetEffectInterface */
  if (*param_1 != 0) {
    return in_EAX & 0xffffff00;
  }
  puVar1 = operator_new(0xd00);
  if (puVar1 != (undefined4 *)0x0) {
    puVar1 = FUN_10001000(puVar1);
    *param_1 = (int)puVar1;
    return CONCAT31((int3)((uint)puVar1 >> 8),1);
  }
  *param_1 = 0;
  return 1;
}


// ==== FreeEffectInterface @ 100027c0 ====

uint __cdecl FreeEffectInterface(int *param_1)

{
  uint in_EAX;
  undefined4 uVar1;
  
                    /* 0x27c0  1  FreeEffectInterface */
  if ((int *)*param_1 == (int *)0x0) {
    return in_EAX & 0xffffff00;
  }
  uVar1 = (**(code **)(*(int *)*param_1 + 0x30))(1);
  *param_1 = 0;
  return CONCAT31((int3)((uint)uVar1 >> 8),1);
}


// ==== GetName @ 100027e0 ====

void __cdecl GetName(undefined4 *param_1)

{
  char cVar1;
  uint uVar2;
  uint uVar3;
  undefined4 *puVar4;
  char *pcVar5;
  
                    /* 0x27e0  3  GetName */
  uVar2 = 0xffffffff;
  pcVar5 = (char *)&DAT_1000b1d8;
  do {
    if (uVar2 == 0) break;
    uVar2 = uVar2 - 1;
    cVar1 = *pcVar5;
    pcVar5 = pcVar5 + 1;
  } while (cVar1 != '\0');
  puVar4 = &DAT_1000b1d8;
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


// ==== FUN_10002810 @ 10002810 ====

undefined4 * __fastcall FUN_10002810(undefined4 *param_1)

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
  undefined1 *puStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  puStack_8 = &LAB_100089dd;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 1));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 2));
  local_4._0_1_ = 1;
  cAxStr::cAxStr((cAxStr *)(param_1 + 3));
  local_4._0_1_ = 2;
  FUN_10003435(param_1 + 0xc,0x14,100,FUN_10002a40);
  local_4 = CONCAT31(local_4._1_3_,3);
  FUN_10003435(param_1 + 0x200,0xc,100,FUN_10002ae0);
  local_4 = 4;
  *param_1 = &PTR_LAB_1000924c;
  cAxStr::operator=((cAxStr *)(param_1 + 1),s_NONE_DEFINED_1000b3e0);
  cAxStr::operator=((cAxStr *)(param_1 + 2),s_NONE_DEFINED_1000b3e0);
  cAxStr::operator=((cAxStr *)(param_1 + 3),s_No_help_available_1000b3cc);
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
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Speed_of_the_effect__normal_spee_1000b378);
  local_4._0_1_ = 5;
  uVar1 = extraout_ECX;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_SPEED_1000b370);
  local_4._0_1_ = 4;
  FUN_10002b80(param_1,uVar1,uVar2,uVar3,puVar4);
  uVar3 = 3;
  uVar2 = extraout_ECX_00;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Show_the_effect_on_the_screen__t_1000b340);
  local_4._0_1_ = 6;
  uVar1 = extraout_ECX_01;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,&DAT_1000b33c);
  local_4._0_1_ = 4;
  FUN_10002b80(param_1,uVar1,uVar2,uVar3,puVar5);
  uVar3 = 1;
  uVar2 = extraout_ECX_02;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Which_layer_does_the_effect_run__1000b2f0);
  local_4._0_1_ = 7;
  uVar1 = extraout_ECX_03;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_LAYER_1000b2e8);
  local_4 = CONCAT31(local_4._1_3_,4);
  FUN_10002b80(param_1,uVar1,uVar2,uVar3,puVar6);
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10002990 @ 10002990 ====

undefined4 * __thiscall FUN_10002990(void *this,byte param_1)

{
  FUN_10002de0(this);
  if ((param_1 & 1) != 0) {
    FUN_10003316(this);
  }
  return this;
}


// ==== FUN_100029b0 @ 100029b0 ====

void __fastcall FUN_100029b0(int param_1)

{
  void *local_c;
  undefined1 *puStack_8;
  int local_4;
  
  puStack_8 = &LAB_10008a2a;
  local_c = ExceptionList;
  local_4 = 3;
  ExceptionList = &local_c;
  FUN_10003357(param_1 + 0x800,0xc,100,FUN_10002b30);
  local_4._0_1_ = 2;
  FUN_10003357(param_1 + 0x30,0x14,100,FUN_10002a90);
  local_4._0_1_ = 1;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 0xc));
  local_4 = (uint)local_4._1_3_ << 8;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002a40 @ 10002a40 ====

int __fastcall FUN_10002a40(int param_1)

{
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  puStack_8 = &LAB_10008a4c;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 4));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 8));
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10002a90 @ 10002a90 ====

void __fastcall FUN_10002a90(int param_1)

{
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
  puStack_8 = &LAB_10008a6c;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002ae0 @ 10002ae0 ====

int __fastcall FUN_10002ae0(int param_1)

{
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  puStack_8 = &LAB_10008a8c;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 4));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 8));
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10002b30 @ 10002b30 ====

void __fastcall FUN_10002b30(int param_1)

{
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
  puStack_8 = &LAB_10008aac;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002b80 @ 10002b80 ====

void __thiscall
FUN_10002b80(void *this,undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4)

{
  void *local_c;
  undefined1 *puStack_8;
  uint local_4;
  
  puStack_8 = &LAB_10008ad2;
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


// ==== FUN_10002c30 @ 10002c30 ====

void __fastcall FUN_10002c30(int param_1)

{
  void *local_c;
  undefined1 *puStack_8;
  uint local_4;
  
  puStack_8 = &LAB_10008af2;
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


// ==== FUN_10002de0 @ 10002de0 ====

void __fastcall FUN_10002de0(undefined4 *param_1)

{
  void *local_c;
  undefined1 *puStack_8;
  int local_4;
  
  puStack_8 = &LAB_10008b5a;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *param_1 = &PTR_LAB_1000924c;
  local_4 = 3;
  FUN_10003357(param_1 + 0x200,0xc,100,FUN_10002b30);
  local_4._0_1_ = 2;
  FUN_10003357(param_1 + 0xc,0x14,100,FUN_10002a90);
  local_4._0_1_ = 1;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 3));
  local_4 = (uint)local_4._1_3_ << 8;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 2));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 1));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002ef0 @ 10002ef0 ====

void FUN_10002ef0(undefined *UNRECOVERED_JUMPTABLE)

{
  ExceptionList = *(void **)ExceptionList;
                    /* WARNING: Could not recover jumptable at 0x10002f1b. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10002f24 @ 10002f24 ====

void FUN_10002f24(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x10002f29. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10002f2b @ 10002f2b ====

void FUN_10002f2b(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x10002f30. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10002f32 @ 10002f32 ====

void FUN_10002f32(PVOID param_1,PEXCEPTION_RECORD param_2)

{
  void *pvVar1;
  
  pvVar1 = ExceptionList;
  RtlUnwind(param_1,(PVOID)0x10002f5a,param_2,(PVOID)0x0);
  param_2->ExceptionFlags = param_2->ExceptionFlags & 0xfffffffd;
  *(void **)pvVar1 = ExceptionList;
  ExceptionList = pvVar1;
  return;
}


// ==== FUN_10002f81 @ 10002f81 ====

undefined4 __cdecl
FUN_10002f81(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  int *in_EAX;
  undefined4 uVar1;
  
  uVar1 = FUN_10003660(param_1,param_2,param_3,param_4,in_EAX,0,(PVOID)0x0,'\0');
  return uVar1;
}


// ==== FUN_10002fb7 @ 10002fb7 ====

undefined4 __cdecl
FUN_10002fb7(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4,int param_5)

{
  undefined4 uVar1;
  void *local_18;
  code *local_14;
  undefined4 local_10;
  undefined4 local_c;
  int local_8;
  
  local_10 = param_2;
  local_14 = FUN_1000300b;
  local_8 = param_4 + 1;
  local_c = param_1;
  local_18 = ExceptionList;
  ExceptionList = &local_18;
  uVar1 = __CallSettingFrame_12(param_3,param_1,param_5);
  ExceptionList = local_18;
  return uVar1;
}


// ==== FUN_1000300b @ 1000300b ====

void __cdecl FUN_1000300b(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3)

{
  FUN_10003660(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),param_2,'\0');
  return;
}


// ==== FUN_10003030 @ 10003030 ====

undefined4 __cdecl
FUN_10003030(undefined4 *param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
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
  local_28 = FUN_100030e6;
  local_24 = param_5;
  local_20 = param_2;
  local_1c = param_6;
  local_18 = param_7;
  local_8 = 0;
  local_14 = 0x100030b8;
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


// ==== FUN_100030e6 @ 100030e6 ====

undefined4 __cdecl FUN_100030e6(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3)

{
  undefined4 uVar1;
  
  if ((param_1->ExceptionFlags & 0x66) != 0) {
    *(undefined4 *)((int)param_2 + 0x24) = 1;
    return 1;
  }
  FUN_10003660(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),*(PVOID *)((int)param_2 + 0x14),'\x01');
  if (*(int *)((int)param_2 + 0x24) == 0) {
    FUN_10002f32(param_2,param_1);
  }
                    /* WARNING: Could not recover jumptable at 0x10003150. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  uVar1 = (**(code **)((int)param_2 + 0x18))();
  return uVar1;
}


// ==== FUN_1000315b @ 1000315b ====

int __cdecl FUN_1000315b(int param_1,int param_2,int param_3,uint *param_4,uint *param_5)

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


// ==== FUN_100031d6 @ 100031d6 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_100031d6(void)

{
  void *extraout_ECX;
  
  FUN_100031ee();
  _DAT_1000c0f4 = FUN_1000415f();
  FUN_1000410f(extraout_ECX);
  return;
}


// ==== FUN_100031ee @ 100031ee ====

void FUN_100031ee(void)

{
  PTR_LAB_1000b42c = &LAB_100041e2;
  PTR_LAB_1000b428 = __cfltcvt;
  PTR_LAB_1000b430 = __fassign;
  PTR_LAB_1000b434 = FUN_10004188;
  PTR_LAB_1000b438 = &LAB_10004230;
  PTR_LAB_1000b43c = __cfltcvt;
  return;
}


// ==== __global_unwind2 @ 10003228 ====

/* Library Function - Single Match
    __global_unwind2
   
   Library: Visual Studio */

void __cdecl __global_unwind2(PVOID param_1)

{
  RtlUnwind(param_1,(PVOID)0x10003240,(PEXCEPTION_RECORD)0x0,(PVOID)0x0);
  return;
}


// ==== __local_unwind2 @ 1000326a ====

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
  puStack_18 = &LAB_10003248;
  pvStack_1c = ExceptionList;
  ExceptionList = &pvStack_1c;
  while( true ) {
    iVar1 = *(int *)(param_1 + 8);
    iVar2 = *(int *)(param_1 + 0xc);
    if ((iVar2 == -1) || (iVar2 == param_2)) break;
    local_14 = *(undefined4 *)(iVar1 + iVar2 * 0xc);
    *(undefined4 *)(param_1 + 0xc) = local_14;
    if (*(int *)(iVar1 + 4 + iVar2 * 0xc) == 0) {
      FUN_100032fe();
      (**(code **)(iVar1 + 8 + iVar2 * 0xc))();
    }
  }
  ExceptionList = pvStack_1c;
  return;
}


// ==== __abnormal_termination @ 100032d2 ====

/* Library Function - Single Match
    __abnormal_termination
   
   Library: Visual Studio */

int __cdecl __abnormal_termination(void)

{
  int iVar1;
  
  iVar1 = 0;
  if ((*(undefined1 **)((int)ExceptionList + 4) == &LAB_10003248) &&
     (*(int *)((int)ExceptionList + 8) == *(int *)(*(int *)((int)ExceptionList + 0xc) + 0xc))) {
    iVar1 = 1;
  }
  return iVar1;
}


// ==== __NLG_Notify1 @ 100032f5 ====

/* Library Function - Single Match
    __NLG_Notify1
   
   Libraries: Visual Studio 2017 Debug, Visual Studio 2017 Release, Visual Studio 2019 Debug, Visual
   Studio 2019 Release */

void __fastcall __NLG_Notify1(undefined4 param_1)

{
  undefined4 in_EAX;
  undefined4 unaff_EBP;
  
  DAT_1000b40c = param_1;
  DAT_1000b408 = in_EAX;
  DAT_1000b410 = unaff_EBP;
  return;
}


// ==== FUN_100032fe @ 100032fe ====

void FUN_100032fe(void)

{
  undefined4 in_EAX;
  int unaff_EBP;
  
  DAT_1000b40c = *(undefined4 *)(unaff_EBP + 8);
  DAT_1000b408 = in_EAX;
  DAT_1000b410 = unaff_EBP;
  return;
}


// ==== FUN_10003316 @ 10003316 ====

void __cdecl FUN_10003316(LPVOID param_1)

{
  FUN_100045ae(param_1);
  return;
}


// ==== operator_new @ 10003321 ====

/* Library Function - Single Match
    void * __cdecl operator new(unsigned int)
   
   Library: Visual Studio 2003 Release */

void * __cdecl operator_new(uint param_1)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(param_1,1);
  return pvVar1;
}


// ==== __ftol @ 10003330 ====

/* Library Function - Single Match
    __ftol
   
   Library: Visual Studio */

longlong __ftol(void)

{
  float10 in_ST0;
  
  return (longlong)ROUND(in_ST0);
}


// ==== FUN_10003357 @ 10003357 ====

void FUN_10003357(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009280;
  puStack_10 = &LAB_1000468c;
  local_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &local_14;
  while( true ) {
    param_3 = param_3 + -1;
    if (param_3 < 0) break;
    (*(code *)param_4)();
  }
  local_8 = 0xffffffff;
  FUN_100033bf();
  ExceptionList = local_14;
  return;
}


// ==== FUN_100033bf @ 100033bf ====

void FUN_100033bf(void)

{
  int unaff_EBP;
  
  if (*(int *)(unaff_EBP + -0x1c) == 0) {
    FUN_100033d7(*(undefined4 *)(unaff_EBP + 8),*(undefined4 *)(unaff_EBP + 0xc),
                 *(int *)(unaff_EBP + 0x10),*(undefined **)(unaff_EBP + 0x14));
  }
  return;
}


// ==== FUN_100033d7 @ 100033d7 ====

void FUN_100033d7(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009290;
  puStack_10 = &LAB_1000468c;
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


// ==== FUN_10003435 @ 10003435 ====

void FUN_10003435(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  int local_20;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100092a0;
  puStack_10 = &LAB_1000468c;
  local_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &local_14;
  for (local_20 = 0; local_20 < param_3; local_20 = local_20 + 1) {
    (*(code *)param_4)();
  }
  local_8 = 0xffffffff;
  FUN_1000349f();
  ExceptionList = local_14;
  return;
}


// ==== FUN_1000349f @ 1000349f ====

void FUN_1000349f(void)

{
  int unaff_EBP;
  
  if (*(int *)(unaff_EBP + -0x20) == 0) {
    FUN_100033d7(*(undefined4 *)(unaff_EBP + 8),*(undefined4 *)(unaff_EBP + 0xc),
                 *(int *)(unaff_EBP + -0x1c),*(undefined **)(unaff_EBP + 0x18));
  }
  return;
}


// ==== FUN_100034b7 @ 100034b7 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_100034b7(undefined4 param_1,int param_2)

{
  int iVar1;
  undefined4 uVar2;
  
  if (param_2 == 1) {
    DAT_1000c110 = GetVersion();
    iVar1 = FUN_10004eca(1);
    if (iVar1 != 0) {
      _DAT_1000c11c = DAT_1000c110 >> 8 & 0xff;
      _DAT_1000c118 = DAT_1000c110 & 0xff;
      DAT_1000c110 = DAT_1000c110 >> 0x10;
      _DAT_1000c114 = _DAT_1000c118 * 0x100 + _DAT_1000c11c;
      iVar1 = FUN_10003ecc();
      if (iVar1 != 0) {
        DAT_1000c7d4 = GetCommandLineA();
        DAT_1000c0fc = FUN_10004d98();
        FUN_10004882();
        FUN_10004b4b();
        FUN_10004a92();
        FUN_10004764();
        DAT_1000c0f8 = DAT_1000c0f8 + 1;
        goto LAB_1000358a;
      }
      FUN_10004f06();
    }
LAB_10003517:
    uVar2 = 0;
  }
  else {
    if (param_2 == 0) {
      if (DAT_1000c0f8 < 1) goto LAB_10003517;
      DAT_1000c0f8 = DAT_1000c0f8 + -1;
      if (DAT_1000c148 == 0) {
        FUN_100047a2();
      }
      FUN_10004a3e();
      FUN_10003f20();
      FUN_10004f06();
    }
    else if (param_2 == 3) {
      FUN_10003fb8((LPVOID)0x0);
    }
LAB_1000358a:
    uVar2 = 1;
  }
  return uVar2;
}


// ==== entry @ 10003590 ====

int entry(undefined4 param_1,int param_2,undefined4 param_3)

{
  int iVar1;
  int iVar2;
  int iVar3;
  
  iVar1 = param_2;
  iVar2 = DAT_1000c0f8;
  if (param_2 != 0) {
    if ((param_2 != 1) && (param_2 != 2)) goto LAB_100035d8;
    if ((DAT_1000c7d8 != (code *)0x0) &&
       (iVar2 = (*DAT_1000c7d8)(param_1,param_2,param_3), iVar2 == 0)) {
      return 0;
    }
    iVar2 = FUN_100034b7(param_1,param_2);
  }
  if (iVar2 == 0) {
    return 0;
  }
LAB_100035d8:
  iVar2 = FUN_10004f7b();
  if (param_2 == 1) {
    if (iVar2 != 0) {
      return iVar2;
    }
    FUN_100034b7(param_1,0);
  }
  if ((param_2 != 0) && (param_2 != 3)) {
    return iVar2;
  }
  iVar3 = FUN_100034b7(param_1,param_2);
  param_2 = iVar2;
  if (iVar3 == 0) {
    param_2 = 0;
  }
  if (param_2 != 0) {
    if (DAT_1000c7d8 != (code *)0x0) {
      iVar2 = (*DAT_1000c7d8)(param_1,iVar1,param_3);
      return iVar2;
    }
    return param_2;
  }
  return 0;
}


// ==== __amsg_exit @ 1000362d ====

/* Library Function - Single Match
    __amsg_exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __amsg_exit(int param_1)

{
  if ((DAT_1000c104 == 1) || ((DAT_1000c104 == 0 && (DAT_1000c108 == 1)))) {
    FUN_10004f81();
  }
  FUN_10004fba(param_1);
  (*(code *)PTR___exit_1000b414)(0xff);
  return;
}


// ==== FUN_10003660 @ 10003660 ====

undefined4 __cdecl
FUN_10003660(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int *param_5,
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
      FUN_100036fb(param_1,param_2,param_3,param_4,(int)param_5,param_8,param_6,param_7);
    }
  }
  else if ((param_5[1] != 0) && (param_6 == 0)) {
    FUN_100039b5((int)param_2,param_4,(int)param_5,-1);
  }
  return 1;
}


// ==== FUN_100036fb @ 100036fb ====

void __cdecl
FUN_100036fb(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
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
      bVar2 = FUN_10005171(param_1,1);
      if (CONCAT31(extraout_var,bVar2) == 0) {
        FUN_100040b9();
      }
      if (param_1->ExceptionCode != 0xe06d7363) goto LAB_10003883;
      if (((param_1->NumberParameters == 3) && (param_1->ExceptionInformation[0] == 0x19930520)) &&
         (param_1->ExceptionInformation[2] == 0)) {
        FUN_100040b9();
      }
    }
    iVar5 = local_14;
    if (((param_1->ExceptionCode == 0xe06d7363) && (param_1->NumberParameters == 3)) &&
       (param_1->ExceptionInformation[0] == 0x19930520)) {
      piVar4 = (int *)FUN_1000315b(param_5,param_7,local_14,&local_8,&local_1c);
      do {
        if (local_1c <= local_8) {
          if (param_6 == '\0') {
            return;
          }
          FUN_10003ded((int)param_1);
          return;
        }
        if ((*piVar4 <= iVar5) && (iVar5 <= piVar4[1])) {
          pbVar1 = (byte *)piVar4[4];
          for (local_10 = piVar4[3]; iVar5 = local_14, 0 < local_10; local_10 = local_10 + -1) {
            piVar6 = *(int **)(param_1->ExceptionInformation[2] + 0xc);
            for (local_c = *piVar6; 0 < local_c; local_c = local_c + -1) {
              piVar6 = piVar6 + 1;
              iVar5 = FUN_10003958(pbVar1,(byte *)*piVar6,(uint *)param_1->ExceptionInformation[2]);
              if (iVar5 != 0) {
                FUN_10003a69(param_1,param_2,param_3,param_4,param_5,pbVar1,(byte *)*piVar6,piVar4,
                             param_7,param_8);
                iVar5 = local_14;
                goto LAB_10003863;
              }
            }
            pbVar1 = pbVar1 + 0x10;
          }
        }
LAB_10003863:
        local_8 = local_8 + 1;
        piVar4 = piVar4 + 5;
      } while( true );
    }
  }
LAB_10003883:
  if (param_6 == '\0') {
    FUN_100038ae(param_1,param_2,param_3,param_4,param_5,local_14,param_7,param_8);
    return;
  }
  FUN_10004058();
  return;
}


// ==== FUN_100038ae @ 100038ae ====

void __cdecl
FUN_100038ae(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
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
     (iVar2 = FUN_10003030(&param_1->ExceptionCode,param_2,param_3,param_4,param_5,param_7,param_8),
     iVar2 != 0)) {
    return;
  }
  piVar3 = (int *)FUN_1000315b(param_5,param_7,param_6,&local_8,&local_c);
  for (; local_8 < local_c; local_8 = local_8 + 1) {
    if ((*piVar3 <= param_6) && (param_6 <= piVar3[1])) {
      iVar4 = piVar3[3] * 0x10 + piVar3[4];
      iVar2 = *(int *)(iVar4 + -0xc);
      if ((iVar2 == 0) || (*(char *)(iVar2 + 8) == '\0')) {
        FUN_10003a69(param_1,param_2,param_3,param_4,param_5,(byte *)(iVar4 + -0x10),(byte *)0x0,
                     piVar3,param_7,param_8);
      }
    }
    piVar3 = piVar3 + 5;
  }
  return;
}


// ==== FUN_10003958 @ 10003958 ====

undefined4 __cdecl FUN_10003958(byte *param_1,byte *param_2,uint *param_3)

{
  int iVar1;
  undefined4 uVar2;
  
  iVar1 = *(int *)(param_1 + 4);
  if ((iVar1 == 0) || (*(char *)(iVar1 + 8) == '\0')) {
LAB_100039af:
    uVar2 = 1;
  }
  else {
    if (iVar1 == *(int *)(param_2 + 4)) {
LAB_10003989:
      if (((((*param_2 & 2) == 0) || ((*param_1 & 8) != 0)) &&
          (((*param_3 & 1) == 0 || ((*param_1 & 1) != 0)))) &&
         (((*param_3 & 2) == 0 || ((*param_1 & 2) != 0)))) goto LAB_100039af;
    }
    else {
      iVar1 = _strcmp((char *)(iVar1 + 8),(char *)(*(int *)(param_2 + 4) + 8));
      if (iVar1 == 0) goto LAB_10003989;
    }
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_100039b5 @ 100039b5 ====

void __cdecl FUN_100039b5(int param_1,undefined4 param_2,int param_3,int param_4)

{
  int iVar1;
  int iVar2;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100092b0;
  puStack_10 = &LAB_1000468c;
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


// ==== FUN_10003a53 @ 10003a53 ====

undefined4 __cdecl FUN_10003a53(undefined4 *param_1)

{
  undefined4 uVar1;
  
  if (*(int *)*param_1 != -0x1f928c9d) {
    return 0;
  }
  uVar1 = FUN_10004058();
  return uVar1;
}


// ==== FUN_10003a69 @ 10003a69 ====

void __cdecl
FUN_10003a69(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
            byte *param_6,byte *param_7,int *param_8,int param_9,PVOID param_10)

{
  undefined *UNRECOVERED_JUMPTABLE;
  
  if (param_7 != (byte *)0x0) {
    FUN_10003c29((int)param_1,(int)param_2,param_6,param_7);
  }
  if (param_10 == (PVOID)0x0) {
    param_10 = param_2;
  }
  FUN_10002f32(param_10,param_1);
  FUN_100039b5((int)param_2,param_4,param_5,*param_8);
  *(int *)((int)param_2 + 8) = param_8[1] + 1;
  UNRECOVERED_JUMPTABLE =
       (undefined *)
       FUN_10003ae4((DWORD)param_1,param_2,param_3,param_5,*(undefined4 *)(param_6 + 0xc),param_9,
                    0x100);
  if (UNRECOVERED_JUMPTABLE != (undefined *)0x0) {
    FUN_10002ef0(UNRECOVERED_JUMPTABLE);
  }
  return;
}


// ==== FUN_10003ae4 @ 10003ae4 ====

undefined4 __cdecl
FUN_10003ae4(DWORD param_1,undefined4 param_2,DWORD param_3,undefined4 param_4,undefined4 param_5,
            int param_6,int param_7)

{
  DWORD *pDVar1;
  undefined4 uVar2;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_100092c0;
  puStack_10 = &LAB_1000468c;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  FUN_10003f51();
  FUN_10003f51();
  pDVar1 = FUN_10003f51();
  pDVar1[0x1b] = param_1;
  pDVar1 = FUN_10003f51();
  pDVar1[0x1c] = param_3;
  local_8 = 1;
  uVar2 = FUN_10002fb7(param_2,param_4,param_5,param_6,param_7);
  local_8 = 0xffffffff;
  FUN_10003bb1();
  ExceptionList = local_14;
  return uVar2;
}


// ==== FUN_10003bb1 @ 10003bb1 ====

void FUN_10003bb1(void)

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
    FUN_10003ded((int)unaff_EDI);
  }
  return;
}


// ==== FUN_10003bff @ 10003bff ====

undefined4 __cdecl FUN_10003bff(int *param_1)

{
  int *piVar1;
  
  piVar1 = (int *)*param_1;
  if ((((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) &&
     (piVar1[7] == 0)) {
    return 1;
  }
  return 0;
}


// ==== FUN_10003c29 @ 10003c29 ====

void __cdecl FUN_10003c29(int param_1,int param_2,byte *param_3,byte *param_4)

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
  
  puStack_c = &DAT_100092d8;
  puStack_10 = &LAB_1000468c;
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
        bVar2 = FUN_10005171(*(void **)(param_1 + 0x18),1);
        if ((CONCAT31(extraout_var_03,bVar2) != 0) &&
           (bVar2 = FUN_1000518d(piVar1,1), CONCAT31(extraout_var_04,bVar2) != 0)) {
          uVar5 = *(uint *)(param_4 + 0x14);
          puVar4 = (undefined4 *)FUN_10003e54(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_10005260(piVar1,puVar4,uVar5);
          ExceptionList = local_14;
          return;
        }
      }
      else {
        ExceptionList = &local_14;
        bVar2 = FUN_10005171(*(void **)(param_1 + 0x18),1);
        if (((CONCAT31(extraout_var_05,bVar2) != 0) &&
            (bVar2 = FUN_1000518d(piVar1,1), CONCAT31(extraout_var_06,bVar2) != 0)) &&
           (bVar2 = FUN_100051a9(*(FARPROC *)(param_4 + 0x18)), CONCAT31(extraout_var_07,bVar2) != 0
           )) {
          if ((*param_4 & 4) != 0) {
            FUN_10003e54(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
            FUN_10002f2b(piVar1,*(undefined **)(param_4 + 0x18));
            ExceptionList = local_14;
            return;
          }
          FUN_10003e54(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_10002f24(piVar1,*(undefined **)(param_4 + 0x18));
          ExceptionList = local_14;
          return;
        }
      }
    }
    else {
      ExceptionList = &local_14;
      bVar2 = FUN_10005171(*(void **)(param_1 + 0x18),1);
      if ((CONCAT31(extraout_var_01,bVar2) != 0) &&
         (bVar2 = FUN_1000518d(piVar1,1), CONCAT31(extraout_var_02,bVar2) != 0)) {
        FUN_10005260(piVar1,*(undefined4 **)(param_1 + 0x18),*(uint *)(param_4 + 0x14));
        if (*(int *)(param_4 + 0x14) != 4) {
          ExceptionList = local_14;
          return;
        }
        iVar3 = *piVar1;
        if (iVar3 == 0) {
          ExceptionList = local_14;
          return;
        }
        goto LAB_10003cb7;
      }
    }
  }
  else {
    ExceptionList = &local_14;
    bVar2 = FUN_10005171(*(void **)(param_1 + 0x18),1);
    if ((CONCAT31(extraout_var,bVar2) != 0) &&
       (bVar2 = FUN_1000518d(piVar1,1), CONCAT31(extraout_var_00,bVar2) != 0)) {
      iVar3 = *(int *)(param_1 + 0x18);
      *piVar1 = iVar3;
LAB_10003cb7:
      iVar3 = FUN_10003e54(iVar3,(int *)(param_4 + 8));
      *piVar1 = iVar3;
      ExceptionList = local_14;
      return;
    }
  }
  FUN_100040b9();
  ExceptionList = local_14;
  return;
}


// ==== FUN_10003ded @ 10003ded ====

void __cdecl FUN_10003ded(int param_1)

{
  undefined *UNRECOVERED_JUMPTABLE;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100092e8;
  puStack_10 = &LAB_1000468c;
  local_14 = ExceptionList;
  if ((param_1 != 0) &&
     (UNRECOVERED_JUMPTABLE = *(undefined **)(*(int *)(param_1 + 0x1c) + 4),
     UNRECOVERED_JUMPTABLE != (undefined *)0x0)) {
    local_8 = 0;
    ExceptionList = &local_14;
    FUN_10002f24(*(undefined4 *)(param_1 + 0x18),UNRECOVERED_JUMPTABLE);
  }
  ExceptionList = local_14;
  return;
}


// ==== FUN_10003e54 @ 10003e54 ====

int __cdecl FUN_10003e54(int param_1,int *param_2)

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
  
  FUN_10005622();
  DAT_1000b420 = TlsAlloc();
  if (DAT_1000b420 != 0xffffffff) {
    lpTlsValue = (DWORD *)FUN_10005595(1,0x74);
    if (lpTlsValue != (DWORD *)0x0) {
      BVar1 = TlsSetValue(DAT_1000b420,lpTlsValue);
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
  FUN_1000564b();
  if (DAT_1000b420 != 0xffffffff) {
    TlsFree(DAT_1000b420);
    DAT_1000b420 = 0xffffffff;
  }
  return;
}


// ==== FUN_10003f3e @ 10003f3e ====

void __cdecl FUN_10003f3e(int param_1)

{
  *(undefined **)(param_1 + 0x50) = &DAT_1000b5c0;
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
  lpTlsValue = TlsGetValue(DAT_1000b420);
  if (lpTlsValue == (DWORD *)0x0) {
    lpTlsValue = (DWORD *)FUN_10005595(1,0x74);
    if (lpTlsValue != (DWORD *)0x0) {
      BVar1 = TlsSetValue(DAT_1000b420,lpTlsValue);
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
  if (DAT_1000b420 != 0xffffffff) {
    if ((param_1 != (LPVOID)0x0) || (param_1 = TlsGetValue(DAT_1000b420), param_1 != (LPVOID)0x0)) {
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
      if (*(undefined **)((int)param_1 + 0x50) != &DAT_1000b5c0) {
        FUN_100045ae(*(undefined **)((int)param_1 + 0x50));
      }
      FUN_100045ae(param_1);
    }
    TlsSetValue(DAT_1000b420,(LPVOID)0x0);
    return;
  }
  return;
}


// ==== FUN_10004058 @ 10004058 ====

void FUN_10004058(void)

{
  DWORD *pDVar1;
  void *pvStack_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100092f8;
  puStack_10 = &LAB_1000468c;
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
  FUN_1000572d();
  return;
}


// ==== FUN_100040b9 @ 100040b9 ====

void FUN_100040b9(void)

{
  void *pvStack_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009310;
  puStack_10 = &LAB_1000468c;
  pvStack_14 = ExceptionList;
  ExceptionList = &pvStack_14;
  if (PTR_FUN_1000b424 != (undefined *)0x0) {
    local_8 = 1;
    ExceptionList = &pvStack_14;
    (*(code *)PTR_FUN_1000b424)();
  }
  local_8 = 0xffffffff;
  FUN_10004058();
  return;
}


// ==== FUN_1000410f @ 1000410f ====

void __fastcall FUN_1000410f(void *param_1)

{
  FUN_10005779(param_1,0x10000,0x30000);
  return;
}


// ==== FUN_10004121 @ 10004121 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_10004121(void)

{
  if (_DAT_10009328 < _DAT_10009330 - (_DAT_10009330 / _DAT_10009338) * _DAT_10009338) {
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
  uVar3 = FUN_1000591f((uint)this);
  if (uVar3 != 0x65) {
    do {
      param_1 = param_1 + 1;
      if (DAT_1000b648 < 2) {
        uVar3 = (byte)PTR_DAT_1000b654[*param_1 * 2] & 4;
        this = PTR_DAT_1000b654;
      }
      else {
        puVar4 = (undefined *)0x4;
        uVar3 = FUN_100058aa(this,(int)*param_1,4);
        this = puVar4;
      }
    } while (uVar3 != 0);
  }
  cVar2 = *param_1;
  *param_1 = DAT_1000b64c;
  do {
    param_1 = param_1 + 1;
    cVar1 = *param_1;
    *param_1 = cVar2;
    cVar2 = cVar1;
  } while (*param_1 != '\0');
  return;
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
    FUN_10005deb(in_ECX,(uint *)&local_c,(byte *)number);
    *(void **)argument = local_c;
    *(void **)(argument + 4) = local_8;
    return;
  }
  FUN_10005e18(in_ECX,(uint *)&number,(byte *)number);
  *(char **)argument = number;
  return;
}


// ==== FUN_10004286 @ 10004286 ====

undefined1 * __cdecl FUN_10004286(undefined8 *param_1,undefined1 *param_2,int param_3,int param_4)

{
  uint local_2c [6];
  int local_14 [4];
  
  FUN_10005ebc((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),local_14,local_2c);
  FUN_10005e45(param_2 + (uint)(0 < param_3) + (uint)(local_14[0] == 0x2d),param_3 + 1,(int)local_14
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
    *puVar2 = DAT_1000b64c;
  }
  puVar3 = FUN_10005fd0((uint *)(puVar2 + param_2 + (uint)(param_5 == '\0')),(uint *)"e+000");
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
  
  FUN_10005ebc((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),&local_14,local_2c);
  FUN_10005e45(param_2 + (local_14 == 0x2d),local_10 + param_3,(int)&local_14);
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
    *pcVar3 = DAT_1000b64c;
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
  
  FUN_10005ebc((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),&local_14,local_2c);
  iVar1 = local_10 + -1;
  FUN_10005e45(param_2 + (local_14 == 0x2d),param_3,(int)&local_14);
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
    FUN_10005260((undefined4 *)(param_1 + param_2),(undefined4 *)param_1,sVar1 + 1);
  }
  return;
}


// ==== FUN_100045ae @ 100045ae ====

void __cdecl FUN_100045ae(LPVOID param_1)

{
  uint *puVar1;
  
  if (param_1 != (LPVOID)0x0) {
    FUN_100056b7(9);
    puVar1 = (uint *)FUN_100061e2((int)param_1);
    if (puVar1 != (uint *)0x0) {
      FUN_1000620d(puVar1,(uint)param_1);
      FUN_10005718(9);
      return;
    }
    FUN_10005718(9);
    HeapFree(DAT_1000c6a0,0,param_1);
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
  
  pvVar1 = __nh_malloc(_Size,DAT_1000c2c0);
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
      iVar2 = FUN_100069ed(_Size);
    } while (iVar2 != 0);
  }
  return (void *)0x0;
}


// ==== FUN_10004634 @ 10004634 ====

int * __cdecl FUN_10004634(uint *param_1)

{
  int *piVar1;
  
  if (param_1 <= DAT_1000b890) {
    FUN_100056b7(9);
    piVar1 = FUN_10006538(param_1);
    FUN_10005718(9);
    if (piVar1 != (int *)0x0) {
      return piVar1;
    }
  }
  if (param_1 == (uint *)0x0) {
    param_1 = (uint *)0x1;
  }
  piVar1 = HeapAlloc(DAT_1000c6a0,0,(int)param_1 + 0xfU & 0xfffffff0);
  return piVar1;
}


// ==== FUN_10004749 @ 10004749 ====

void FUN_10004749(int param_1)

{
  __local_unwind2(*(int *)(param_1 + 0x18),*(int *)(param_1 + 0x1c));
  return;
}


// ==== FUN_10004764 @ 10004764 ====

void FUN_10004764(void)

{
  if (PTR_FUN_1000b3f8 != (undefined *)0x0) {
    (*(code *)PTR_FUN_1000b3f8)();
  }
  FUN_10004868((undefined4 *)&DAT_1000b008,(undefined4 *)&DAT_1000b014);
  FUN_10004868((undefined4 *)&DAT_1000b000,(undefined4 *)&DAT_1000b004);
  return;
}


// ==== __exit @ 10004791 ====

/* Library Function - Single Match
    __exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __exit(int _Code)

{
  FUN_100047b1(_Code,1,0);
  return;
}


// ==== FUN_100047a2 @ 100047a2 ====

void FUN_100047a2(void)

{
  FUN_100047b1(0,0,1);
  return;
}


// ==== FUN_100047b1 @ 100047b1 ====

void __cdecl FUN_100047b1(UINT param_1,int param_2,int param_3)

{
  HANDLE hProcess;
  undefined4 *puVar1;
  UINT uExitCode;
  
  FUN_10004856();
  if (DAT_1000c14c == 1) {
    uExitCode = param_1;
    hProcess = GetCurrentProcess();
    TerminateProcess(hProcess,uExitCode);
  }
  DAT_1000c148 = 1;
  DAT_1000c144 = (undefined1)param_3;
  if (param_2 == 0) {
    if ((DAT_1000c7d0 != (undefined4 *)0x0) &&
       (puVar1 = (undefined4 *)(DAT_1000c7cc - 4), DAT_1000c7d0 <= puVar1)) {
      do {
        if ((code *)*puVar1 != (code *)0x0) {
          (*(code *)*puVar1)();
        }
        puVar1 = puVar1 + -1;
      } while (DAT_1000c7d0 <= puVar1);
    }
    FUN_10004868((undefined4 *)&DAT_1000b018,(undefined4 *)&DAT_1000b01c);
  }
  FUN_10004868((undefined4 *)&DAT_1000b020,(undefined4 *)&DAT_1000b028);
  if (param_3 == 0) {
    DAT_1000c14c = 1;
                    /* WARNING: Subroutine does not return */
    ExitProcess(param_1);
  }
  FUN_1000485f();
  return;
}


// ==== FUN_10004856 @ 10004856 ====

void FUN_10004856(void)

{
  FUN_100056b7(0xd);
  return;
}


// ==== FUN_1000485f @ 1000485f ====

void FUN_1000485f(void)

{
  FUN_10005718(0xd);
  return;
}


// ==== FUN_10004868 @ 10004868 ====

void __cdecl FUN_10004868(undefined4 *param_1,undefined4 *param_2)

{
  for (; param_1 < param_2; param_1 = param_1 + 1) {
    if ((code *)*param_1 != (code *)0x0) {
      (*(code *)*param_1)();
    }
  }
  return;
}


// ==== FUN_10004882 @ 10004882 ====

void FUN_10004882(void)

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
  DAT_1000c7c0 = 0x20;
  DAT_1000c6c0 = puVar2;
  for (; puVar2 < DAT_1000c6c0 + 0x120; puVar2 = puVar2 + 9) {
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
    if ((int)DAT_1000c7c0 < (int)UVar8) {
      puVar2 = &DAT_1000c6c4;
      do {
        puVar3 = _malloc(0x480);
        UVar9 = DAT_1000c7c0;
        if (puVar3 == (undefined4 *)0x0) break;
        DAT_1000c7c0 = DAT_1000c7c0 + 0x20;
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
      } while ((int)DAT_1000c7c0 < (int)UVar8);
    }
    uVar7 = 0;
    if (0 < (int)UVar9) {
      do {
        if (((*(HANDLE *)local_8 != (HANDLE)0xffffffff) && ((*pUVar5 & 1) != 0)) &&
           (((*pUVar5 & 8) != 0 || (DVar4 = GetFileType(*(HANDLE *)local_8), DVar4 != 0)))) {
          puVar2 = (undefined4 *)((int)(&DAT_1000c6c0)[(int)uVar7 >> 5] + (uVar7 & 0x1f) * 0x24);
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
    puVar2 = DAT_1000c6c0 + iVar6 * 9;
    if (DAT_1000c6c0[iVar6 * 9] == -1) {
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
          goto LAB_10004a27;
        }
      }
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x40;
    }
    else {
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x80;
    }
LAB_10004a27:
    iVar6 = iVar6 + 1;
    if (2 < iVar6) {
      SetHandleCount(DAT_1000c7c0);
      return;
    }
  } while( true );
}


// ==== FUN_10004a3e @ 10004a3e ====

void FUN_10004a3e(void)

{
  LPCRITICAL_SECTION lpCriticalSection;
  uint *puVar1;
  uint uVar2;
  
  puVar1 = &DAT_1000c6c0;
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
  } while ((int)puVar1 < 0x1000c7c0);
  return;
}


// ==== FUN_10004a92 @ 10004a92 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10004a92(void)

{
  char cVar1;
  size_t sVar2;
  undefined4 *puVar3;
  void *pvVar4;
  int iVar5;
  uint *puVar6;
  
  if (DAT_1000c7c8 == 0) {
    FUN_10006de0();
  }
  iVar5 = 0;
  for (puVar6 = DAT_1000c0fc; (char)*puVar6 != '\0'; puVar6 = (uint *)((int)puVar6 + sVar2 + 1)) {
    if ((char)*puVar6 != '=') {
      iVar5 = iVar5 + 1;
    }
    sVar2 = _strlen((char *)puVar6);
  }
  puVar3 = _malloc(iVar5 * 4 + 4);
  _DAT_1000c12c = puVar3;
  if (puVar3 == (undefined4 *)0x0) {
    __amsg_exit(9);
  }
  cVar1 = (char)*DAT_1000c0fc;
  puVar6 = DAT_1000c0fc;
  while (cVar1 != '\0') {
    sVar2 = _strlen((char *)puVar6);
    if ((char)*puVar6 != '=') {
      pvVar4 = _malloc(sVar2 + 1);
      *puVar3 = pvVar4;
      if (pvVar4 == (void *)0x0) {
        __amsg_exit(9);
      }
      FUN_10005fd0((uint *)*puVar3,puVar6);
      puVar3 = puVar3 + 1;
    }
    puVar6 = (uint *)((int)puVar6 + sVar2 + 1);
    cVar1 = (char)*puVar6;
  }
  FUN_100045ae(DAT_1000c0fc);
  DAT_1000c0fc = (uint *)0x0;
  *puVar3 = 0;
  _DAT_1000c7c4 = 1;
  return;
}


// ==== FUN_10004b4b @ 10004b4b ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10004b4b(void)

{
  undefined4 *puVar1;
  byte *pbVar2;
  int local_c;
  int local_8;
  
  if (DAT_1000c7c8 == 0) {
    FUN_10006de0();
  }
  GetModuleFileNameA((HMODULE)0x0,&DAT_1000c150,0x104);
  _DAT_1000c13c = &DAT_1000c150;
  pbVar2 = &DAT_1000c150;
  if (*DAT_1000c7d4 != 0) {
    pbVar2 = DAT_1000c7d4;
  }
  FUN_10004be4(pbVar2,(undefined4 *)0x0,(byte *)0x0,&local_8,&local_c);
  puVar1 = _malloc(local_c + local_8 * 4);
  if (puVar1 == (undefined4 *)0x0) {
    __amsg_exit(8);
  }
  FUN_10004be4(pbVar2,puVar1,(byte *)(puVar1 + local_8),&local_8,&local_c);
  _DAT_1000c124 = puVar1;
  _DAT_1000c120 = local_8 + -1;
  return;
}


// ==== FUN_10004be4 @ 10004be4 ====

void __cdecl FUN_10004be4(byte *param_1,undefined4 *param_2,byte *param_3,int *param_4,int *param_5)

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
      if (((*(byte *)((int)&DAT_1000c580 + bVar1 + 1) & 4) != 0) &&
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
      if ((*(byte *)((int)&DAT_1000c580 + bVar1 + 1) & 4) != 0) {
        *param_5 = *param_5 + 1;
        if (param_3 != (byte *)0x0) {
          *param_3 = *pbVar4;
          param_3 = param_3 + 1;
        }
        pbVar4 = param_1 + 2;
      }
      if (bVar1 == 0x20) break;
      if (bVar1 == 0) goto LAB_10004c8f;
      param_1 = pbVar4;
    } while (bVar1 != 9);
    if (bVar1 == 0) {
LAB_10004c8f:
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
          if ((*(byte *)((int)&DAT_1000c580 + bVar1 + 1) & 4) != 0) {
            pbVar4 = pbVar4 + 1;
            *param_5 = *param_5 + 1;
          }
        }
        else {
          if ((*(byte *)((int)&DAT_1000c580 + bVar1 + 1) & 4) != 0) {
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


// ==== FUN_10004d98 @ 10004d98 ====

LPSTR FUN_10004d98(void)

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
  if (DAT_1000c254 == 0) {
    lpWideCharStr = GetEnvironmentStringsW();
    if (lpWideCharStr != (LPWCH)0x0) {
      DAT_1000c254 = 1;
LAB_10004def:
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
    DAT_1000c254 = 2;
  }
  else {
    if (DAT_1000c254 == 1) goto LAB_10004def;
    if (DAT_1000c254 != 2) {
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
    FUN_10006e00((undefined4 *)pCVar6,(undefined4 *)pCVar9,(uint)(pcVar7 + (1 - (int)pCVar9)));
  }
  FreeEnvironmentStringsA(pCVar9);
  return pCVar6;
}


// ==== FUN_10004eca @ 10004eca ====

undefined4 __cdecl FUN_10004eca(int param_1)

{
  int iVar1;
  
  DAT_1000c6a0 = HeapCreate((uint)(param_1 == 0),0x1000,0);
  if (DAT_1000c6a0 != (HANDLE)0x0) {
    iVar1 = FUN_100061a4();
    if (iVar1 != 0) {
      return 1;
    }
    HeapDestroy(DAT_1000c6a0);
  }
  return 0;
}


// ==== FUN_10004f06 @ 10004f06 ====

void FUN_10004f06(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  iVar1 = 0;
  if (0 < DAT_1000c698) {
    puVar2 = (undefined4 *)((int)DAT_1000c69c + 0xc);
    do {
      VirtualFree((LPVOID)*puVar2,0x100000,0x4000);
      VirtualFree((LPVOID)*puVar2,0,0x8000);
      HeapFree(DAT_1000c6a0,0,(LPVOID)puVar2[1]);
      puVar2 = puVar2 + 5;
      iVar1 = iVar1 + 1;
    } while (iVar1 < DAT_1000c698);
  }
  HeapFree(DAT_1000c6a0,0,DAT_1000c69c);
  HeapDestroy(DAT_1000c6a0);
  return;
}


// ==== FUN_10004f7b @ 10004f7b ====

undefined4 FUN_10004f7b(void)

{
  return 1;
}


// ==== FUN_10004f81 @ 10004f81 ====

void FUN_10004f81(void)

{
  if ((DAT_1000c104 == 1) || ((DAT_1000c104 == 0 && (DAT_1000c108 == 1)))) {
    FUN_10004fba(0xfc);
    if (DAT_1000c258 != (code *)0x0) {
      (*DAT_1000c258)();
    }
    FUN_10004fba(0xff);
  }
  return;
}


// ==== FUN_10004fba @ 10004fba ====

void __cdecl FUN_10004fba(DWORD param_1)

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
  pDVar2 = &DAT_1000b468;
  do {
    if (param_1 == *pDVar2) break;
    pDVar2 = pDVar2 + 2;
    iVar5 = iVar5 + 1;
  } while ((int)pDVar2 < 0x1000b4f8);
  if (param_1 == (&DAT_1000b468)[iVar5 * 2]) {
    if ((DAT_1000c104 == 1) || ((DAT_1000c104 == 0 && (DAT_1000c108 == 1)))) {
      pDVar2 = &param_1;
      puVar1 = (undefined4 *)(iVar5 * 8 + 0x1000b46c);
      lpOverlapped = (LPOVERLAPPED)0x0;
      sVar4 = _strlen((char *)*puVar1);
      lpBuffer = (LPCVOID)*puVar1;
      hFile = GetStdHandle(0xfffffff4);
      WriteFile(hFile,lpBuffer,sVar4,pDVar2,lpOverlapped);
    }
    else if (param_1 != 0xfc) {
      DVar3 = GetModuleFileNameA((HMODULE)0x0,(LPSTR)local_1a8,0x104);
      if (DVar3 == 0) {
        FUN_10005fd0(local_1a8,(uint *)"<program name unknown>");
      }
      _Dest = local_1a8;
      sVar4 = _strlen((char *)local_1a8);
      if (0x3c < sVar4 + 1) {
        sVar4 = _strlen((char *)local_1a8);
        _Dest = (uint *)(auStackY_1e3 + sVar4);
        _strncpy((char *)_Dest,"...",3);
      }
      FUN_10005fd0(local_a4,(uint *)"Runtime Error!\n\nProgram: ");
      FUN_10005fe0(local_a4,_Dest);
      FUN_10005fe0(local_a4,(uint *)&DAT_1000962c);
      FUN_10005fe0(local_a4,*(uint **)(iVar5 * 8 + 0x1000b46c));
      auStackY_1e3._3_4_ = 0x100050de;
      FUN_10007135(local_a4,"Microsoft Visual C++ Runtime Library",0x12010);
    }
  }
  return;
}


// ==== FUN_1000510d @ 1000510d ====

int FUN_1000510d(int *param_1)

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
  if ((DAT_1000c25c != (FARPROC)0x0) &&
     (bVar2 = FUN_100051a9(DAT_1000c25c), CONCAT31(extraout_var,bVar2) != 0)) {
    iVar3 = (*DAT_1000c25c)(param_1);
    return iVar3;
  }
  return 0;
}


// ==== FUN_10005171 @ 10005171 ====

bool __cdecl FUN_10005171(void *param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadReadPtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_1000518d @ 1000518d ====

bool __cdecl FUN_1000518d(LPVOID param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadWritePtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_100051a9 @ 100051a9 ====

bool __cdecl FUN_100051a9(FARPROC param_1)

{
  BOOL BVar1;
  
  BVar1 = IsBadCodePtr(param_1);
  return BVar1 == 0;
}


// ==== _strcmp @ 100051d0 ====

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
      if (bVar4 != *_Str2) goto LAB_10005214;
      _Str2 = _Str2 + 1;
      if (bVar4 == 0) {
        return 0;
      }
      if (((uint)_Str1 & 2) == 0) goto LAB_100051e0;
    }
    uVar1 = *(undefined2 *)_Str1;
    _Str1 = _Str1 + 2;
    bVar4 = (byte)uVar1;
    bVar5 = bVar4 < (byte)*_Str2;
    if (bVar4 != *_Str2) goto LAB_10005214;
    if (bVar4 == 0) {
      return 0;
    }
    bVar4 = (byte)((ushort)uVar1 >> 8);
    bVar5 = bVar4 < (byte)_Str2[1];
    if (bVar4 != _Str2[1]) goto LAB_10005214;
    if (bVar4 == 0) {
      return 0;
    }
    _Str2 = _Str2 + 2;
  }
LAB_100051e0:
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
LAB_10005214:
  return (uint)bVar5 * -2 + 1;
}


// ==== FUN_10005260 @ 10005260 ====

undefined4 * __cdecl FUN_10005260(undefined4 *param_1,undefined4 *param_2,uint param_3)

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
          goto switchD_10005417_caseD_2;
        case 3:
          goto switchD_10005417_caseD_3;
        }
        goto switchD_10005417_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_10005417_caseD_0;
      case 1:
        goto switchD_10005417_caseD_1;
      case 2:
        goto switchD_10005417_caseD_2;
      case 3:
        goto switchD_10005417_caseD_3;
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
              goto switchD_10005417_caseD_2;
            case 3:
              goto switchD_10005417_caseD_3;
            }
            goto switchD_10005417_caseD_1;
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
              goto switchD_10005417_caseD_2;
            case 3:
              goto switchD_10005417_caseD_3;
            }
            goto switchD_10005417_caseD_1;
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
              goto switchD_10005417_caseD_2;
            case 3:
              goto switchD_10005417_caseD_3;
            }
            goto switchD_10005417_caseD_1;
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
switchD_10005417_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_10005417_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_10005417_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_10005417_caseD_0:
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
        goto switchD_10005295_caseD_2;
      case 3:
        goto switchD_10005295_caseD_3;
      }
      goto switchD_10005295_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_10005295_caseD_0;
    case 1:
      goto switchD_10005295_caseD_1;
    case 2:
      goto switchD_10005295_caseD_2;
    case 3:
      goto switchD_10005295_caseD_3;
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
            goto switchD_10005295_caseD_2;
          case 3:
            goto switchD_10005295_caseD_3;
          }
          goto switchD_10005295_caseD_1;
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
            goto switchD_10005295_caseD_2;
          case 3:
            goto switchD_10005295_caseD_3;
          }
          goto switchD_10005295_caseD_1;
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
            goto switchD_10005295_caseD_2;
          case 3:
            goto switchD_10005295_caseD_3;
          }
          goto switchD_10005295_caseD_1;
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
switchD_10005295_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_10005295_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_10005295_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_10005295_caseD_0:
  return param_1;
}


// ==== FUN_10005595 @ 10005595 ====

int * __cdecl FUN_10005595(int param_1,int param_2)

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
      if (_Size < DAT_1000b890 || (int)_Size - (int)DAT_1000b890 == 0) {
        FUN_100056b7(9);
        piVar1 = FUN_10006538(_Size);
        FUN_10005718(9);
        if (piVar1 != (int *)0x0) {
          _memset(piVar1,0,(size_t)_Size);
          return piVar1;
        }
      }
      piVar1 = HeapAlloc(DAT_1000c6a0,8,(SIZE_T)puVar3);
      if (piVar1 != (int *)0x0) {
        return piVar1;
      }
    }
    if (DAT_1000c2c0 == 0) {
      return (int *)0x0;
    }
    iVar2 = FUN_100069ed(puVar3);
  } while (iVar2 != 0);
  return (int *)0x0;
}


// ==== FUN_10005622 @ 10005622 ====

void FUN_10005622(void)

{
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b544);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b534);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b524);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b504);
  return;
}


// ==== FUN_1000564b @ 1000564b ====

void FUN_1000564b(void)

{
  undefined **ppuVar1;
  
  ppuVar1 = (undefined **)&DAT_1000b500;
  do {
    if (((((LPCRITICAL_SECTION)*ppuVar1 != (LPCRITICAL_SECTION)0x0) &&
         (ppuVar1 != &PTR_DAT_1000b544)) && (ppuVar1 != &PTR_DAT_1000b534)) &&
       ((ppuVar1 != &PTR_DAT_1000b524 && (ppuVar1 != &PTR_DAT_1000b504)))) {
      DeleteCriticalSection((LPCRITICAL_SECTION)*ppuVar1);
      FUN_100045ae(*ppuVar1);
    }
    ppuVar1 = ppuVar1 + 1;
  } while ((int)ppuVar1 < 0x1000b5c0);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b524);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b534);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b544);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b504);
  return;
}


// ==== FUN_100056b7 @ 100056b7 ====

void __cdecl FUN_100056b7(int param_1)

{
  int *piVar1;
  LPCRITICAL_SECTION lpCriticalSection;
  
  piVar1 = &DAT_1000b500 + param_1;
  if ((&DAT_1000b500)[param_1] == 0) {
    lpCriticalSection = _malloc(0x18);
    if (lpCriticalSection == (LPCRITICAL_SECTION)0x0) {
      __amsg_exit(0x11);
    }
    FUN_100056b7(0x11);
    if (*piVar1 == 0) {
      InitializeCriticalSection(lpCriticalSection);
      *piVar1 = (int)lpCriticalSection;
    }
    else {
      FUN_100045ae(lpCriticalSection);
    }
    FUN_10005718(0x11);
  }
  EnterCriticalSection((LPCRITICAL_SECTION)*piVar1);
  return;
}


// ==== FUN_10005718 @ 10005718 ====

void __cdecl FUN_10005718(int param_1)

{
  LeaveCriticalSection((LPCRITICAL_SECTION)(&DAT_1000b500)[param_1]);
  return;
}


// ==== FUN_1000572d @ 1000572d ====

void FUN_1000572d(void)

{
  FUN_10004fba(10);
  FUN_100072be((DWORD *)0x16);
                    /* WARNING: Subroutine does not return */
  __exit(3);
}


// ==== FUN_10005744 @ 10005744 ====

uint __thiscall FUN_10005744(void *this,uint param_1,uint param_2)

{
  uint uVar1;
  undefined2 in_FPUControlWord;
  undefined4 local_8;
  
  local_8 = CONCAT22((short)((uint)this >> 0x10),in_FPUControlWord);
  uVar1 = FUN_1000578f(local_8);
  uVar1 = uVar1 & ~param_2 | param_1 & param_2;
  FUN_10005821(uVar1);
  return uVar1;
}


// ==== FUN_10005779 @ 10005779 ====

void __thiscall FUN_10005779(void *this,uint param_1,uint param_2)

{
  FUN_10005744(this,param_1,param_2 & 0xfff7ffff);
  return;
}


// ==== FUN_1000578f @ 1000578f ====

uint __cdecl FUN_1000578f(uint param_1)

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


// ==== FUN_10005821 @ 10005821 ====

uint __cdecl FUN_10005821(uint param_1)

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


// ==== FUN_100058aa @ 100058aa ====

uint __thiscall FUN_100058aa(void *this,int param_1,uint param_2)

{
  BOOL BVar1;
  int iVar2;
  undefined4 local_8;
  
  if (param_1 + 1U < 0x101) {
    param_1._2_2_ = *(ushort *)(PTR_DAT_1000b654 + param_1 * 2);
  }
  else {
    if ((PTR_DAT_1000b654[(param_1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      local_8 = CONCAT31((int3)((uint)this >> 8),(char)param_1) & 0xffff00ff;
      iVar2 = 1;
    }
    else {
      local_8._0_2_ = CONCAT11((char)param_1,(char)((uint)param_1 >> 8));
      local_8 = CONCAT22((short)((uint)this >> 0x10),(undefined2)local_8) & 0xff00ffff;
      iVar2 = 2;
    }
    BVar1 = FUN_1000747d(1,(LPCSTR)&local_8,iVar2,(LPWORD)((int)&param_1 + 2),0,0,1);
    if (BVar1 == 0) {
      return 0;
    }
  }
  return param_1._2_2_ & param_2;
}


// ==== FUN_1000591f @ 1000591f ====

uint __cdecl FUN_1000591f(uint param_1)

{
  void *extraout_ECX;
  bool bVar1;
  void *this;
  
  if (DAT_1000c304 == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      return param_1 + 0x20;
    }
  }
  else {
    InterlockedIncrement((LONG *)&DAT_1000c464);
    bVar1 = DAT_1000c460 != 0;
    this = extraout_ECX;
    if (bVar1) {
      InterlockedDecrement((LONG *)&DAT_1000c464);
      this = (void *)0x13;
      FUN_100056b7(0x13);
    }
    param_1 = FUN_1000598e(this,param_1);
    if (bVar1) {
      FUN_10005718(0x13);
    }
    else {
      InterlockedDecrement((LONG *)&DAT_1000c464);
    }
  }
  return param_1;
}


// ==== FUN_1000598e @ 1000598e ====

uint __thiscall FUN_1000598e(void *this,uint param_1)

{
  uint uVar1;
  uint uVar2;
  int iVar3;
  void *local_8;
  
  uVar1 = param_1;
  if (DAT_1000c304 == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      uVar1 = param_1 + 0x20;
    }
  }
  else {
    iVar3 = 1;
    local_8 = this;
    if ((int)param_1 < 0x100) {
      if (DAT_1000b648 < 2) {
        uVar2 = (byte)PTR_DAT_1000b654[param_1 * 2] & 1;
      }
      else {
        uVar2 = FUN_100058aa(this,param_1,1);
      }
      if (uVar2 == 0) {
        return uVar1;
      }
    }
    if ((PTR_DAT_1000b654[((int)uVar1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      param_1 = CONCAT31((int3)(param_1 >> 8),(char)uVar1) & 0xffff00ff;
    }
    else {
      uVar2 = param_1 >> 0x10;
      param_1._0_2_ = CONCAT11((char)uVar1,(char)(uVar1 >> 8));
      param_1 = CONCAT22((short)uVar2,(undefined2)param_1) & 0xff00ffff;
      iVar3 = 2;
    }
    iVar3 = FUN_100075c6(DAT_1000c304,0x100,(char *)&param_1,iVar3,(LPWSTR)&local_8,3,0,1);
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


// ==== FUN_10005a59 @ 10005a59 ====

undefined4 __cdecl FUN_10005a59(int param_1,int param_2)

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


// ==== FUN_10005aa2 @ 10005aa2 ====

void __cdecl FUN_10005aa2(int param_1,int param_2)

{
  int iVar1;
  int iVar2;
  uint *puVar3;
  
  puVar3 = (uint *)(param_1 + (param_2 / 0x20) * 4);
  iVar1 = FUN_10007815(*puVar3,1 << (0x1fU - (char)(param_2 % 0x20) & 0x1f),puVar3);
  iVar2 = param_2 / 0x20 + -1;
  if (-1 < iVar2) {
    puVar3 = (uint *)(param_1 + iVar2 * 4);
    do {
      if (iVar1 == 0) {
        return;
      }
      iVar1 = FUN_10007815(*puVar3,1,puVar3);
      iVar2 = iVar2 + -1;
      puVar3 = puVar3 + -1;
    } while (-1 < iVar2);
  }
  return;
}


// ==== FUN_10005af8 @ 10005af8 ====

undefined4 __cdecl FUN_10005af8(int param_1,int param_2)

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
     (iVar2 = FUN_10005a59(param_1,param_2 + 1), iVar2 == 0)) {
    local_8 = FUN_10005aa2(param_1,param_2 + -1);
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


// ==== FUN_10005b84 @ 10005b84 ====

void __cdecl FUN_10005b84(int param_1,undefined4 *param_2)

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


// ==== FUN_10005b9f @ 10005b9f ====

void __cdecl FUN_10005b9f(undefined4 *param_1)

{
  *param_1 = 0;
  param_1[1] = 0;
  param_1[2] = 0;
  return;
}


// ==== FUN_10005bab @ 10005bab ====

undefined4 __cdecl FUN_10005bab(int *param_1)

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


// ==== FUN_10005bc6 @ 10005bc6 ====

void __cdecl FUN_10005bc6(uint *param_1,uint param_2)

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


// ==== FUN_10005c53 @ 10005c53 ====

undefined4 __cdecl FUN_10005c53(ushort *param_1,uint *param_2,int *param_3)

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
    iVar2 = FUN_10005bab((int *)&local_10);
    if (iVar2 != 0) {
LAB_10005d7f:
      uVar5 = 0;
      goto LAB_10005d81;
    }
    FUN_10005b9f(&local_10);
  }
  else {
    FUN_10005b84((int)local_1c,&local_10);
    iVar2 = FUN_10005af8((int)&local_10,param_3[2]);
    if (iVar2 != 0) {
      iVar4 = uVar3 - 0x3ffe;
    }
    iVar2 = param_3[1];
    if (iVar4 < iVar2 - param_3[2]) {
      FUN_10005b9f(&local_10);
    }
    else {
      if (iVar2 < iVar4) {
        if (*param_3 <= iVar4) {
          FUN_10005b9f(&local_10);
          local_10 = local_10 | 0x80000000;
          FUN_10005bc6(&local_10,param_3[3]);
          iVar4 = param_3[5] + *param_3;
          uVar5 = 1;
          goto LAB_10005d81;
        }
        local_10 = local_10 & 0x7fffffff;
        iVar4 = param_3[5] + iVar4;
        FUN_10005bc6(&local_10,param_3[3]);
        goto LAB_10005d7f;
      }
      FUN_10005b84((int)&local_10,local_1c);
      FUN_10005bc6(&local_10,iVar2 - iVar4);
      FUN_10005af8((int)&local_10,param_3[2]);
      FUN_10005bc6(&local_10,param_3[3] + 1);
    }
  }
  iVar4 = 0;
  uVar5 = 2;
LAB_10005d81:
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


// ==== FUN_10005dbf @ 10005dbf ====

void __cdecl FUN_10005dbf(ushort *param_1,uint *param_2)

{
  FUN_10005c53(param_1,param_2,(int *)&DAT_1000b860);
  return;
}


// ==== FUN_10005dd5 @ 10005dd5 ====

void __cdecl FUN_10005dd5(ushort *param_1,uint *param_2)

{
  FUN_10005c53(param_1,param_2,(int *)&DAT_1000b878);
  return;
}


// ==== FUN_10005deb @ 10005deb ====

void __thiscall FUN_10005deb(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_100079b6(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_10005dbf(local_10,param_1);
  return;
}


// ==== FUN_10005e18 @ 10005e18 ====

void __thiscall FUN_10005e18(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_100079b6(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_10005dd5(local_10,param_1);
  return;
}


// ==== FUN_10005e45 @ 10005e45 ====

void __cdecl FUN_10005e45(char *param_1,int param_2,int param_3)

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
    FUN_10005260((undefined4 *)pcVar1,(undefined4 *)_Str,sVar3 + 1);
  }
  return;
}


// ==== FUN_10005ebc @ 10005ebc ====

int * __cdecl FUN_10005ebc(undefined4 param_1,undefined4 param_2,int *param_3,uint *param_4)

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
  FUN_10005f18(&local_10,&param_1);
  iVar3 = FUN_10007e87(local_10,uStack_c,CONCAT22(uVar4,uStack_8),0x11,0,&local_2c);
  puVar2 = param_4;
  piVar1 = param_3;
  param_3[2] = iVar3;
  *param_3 = (int)local_2a;
  param_3[1] = (int)local_2c;
  FUN_10005fd0(param_4,local_28);
  piVar1[3] = (int)puVar2;
  return piVar1;
}


// ==== FUN_10005f18 @ 10005f18 ====

void __cdecl FUN_10005f18(uint *param_1,uint *param_2)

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


// ==== FUN_10005fd0 @ 10005fd0 ====

uint * __cdecl FUN_10005fd0(uint *param_1,uint *param_2)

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
    if (bVar1 == 0) goto LAB_100060b8;
    *(byte *)puVar4 = bVar1;
    puVar4 = (uint *)((int)puVar4 + 1);
  }
  do {
    uVar2 = *param_2;
    uVar3 = *param_2;
    param_2 = param_2 + 1;
    if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
      if ((char)uVar3 == '\0') {
LAB_100060b8:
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


// ==== FUN_10005fe0 @ 10005fe0 ====

uint * __cdecl FUN_10005fe0(uint *param_1,uint *param_2)

{
  byte bVar1;
  uint uVar2;
  uint *puVar3;
  uint uVar4;
  uint *puVar5;
  
  puVar3 = param_1;
  do {
    if (((uint)puVar3 & 3) == 0) goto LAB_10005ffc;
    uVar4 = *puVar3;
    puVar3 = (uint *)((int)puVar3 + 1);
  } while ((byte)uVar4 != 0);
  goto LAB_1000602f;
  while( true ) {
    if ((uVar4 & 0xff0000) == 0) {
      puVar5 = (uint *)((int)puVar5 + 2);
      goto joined_r0x1000604b;
    }
    if ((uVar4 & 0xff000000) == 0) break;
LAB_10005ffc:
    do {
      puVar5 = puVar3;
      puVar3 = puVar5 + 1;
    } while (((*puVar5 ^ 0xffffffff ^ *puVar5 + 0x7efefeff) & 0x81010100) == 0);
    uVar4 = *puVar5;
    if ((char)uVar4 == '\0') goto joined_r0x1000604b;
    if ((char)(uVar4 >> 8) == '\0') {
      puVar5 = (uint *)((int)puVar5 + 1);
      goto joined_r0x1000604b;
    }
  }
LAB_1000602f:
  puVar5 = (uint *)((int)puVar3 + -1);
joined_r0x1000604b:
  do {
    if (((uint)param_2 & 3) == 0) {
      do {
        uVar2 = *param_2;
        uVar4 = *param_2;
        param_2 = param_2 + 1;
        if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
          if ((char)uVar4 == '\0') {
LAB_100060b8:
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
    if (bVar1 == 0) goto LAB_100060b8;
    *(byte *)puVar5 = bVar1;
    puVar5 = (uint *)((int)puVar5 + 1);
  } while( true );
}


// ==== _memset @ 100060c0 ====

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


// ==== _strlen @ 10006120 ====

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
    if (((uint)puVar2 & 3) == 0) goto LAB_10006140;
    uVar1 = *puVar2;
    puVar2 = (uint *)((int)puVar2 + 1);
  } while ((char)uVar1 != '\0');
LAB_10006173:
  return (size_t)((int)puVar2 + (-1 - (int)_Str));
LAB_10006140:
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
  goto LAB_10006173;
}


// ==== FUN_100061a4 @ 100061a4 ====

undefined4 FUN_100061a4(void)

{
  DAT_1000c69c = HeapAlloc(DAT_1000c6a0,0,0x140);
  if (DAT_1000c69c == (LPVOID)0x0) {
    return 0;
  }
  DAT_1000c694 = 0;
  DAT_1000c698 = 0;
  DAT_1000c690 = DAT_1000c69c;
  DAT_1000c688 = 0x10;
  return 1;
}


// ==== FUN_100061e2 @ 100061e2 ====

uint __cdecl FUN_100061e2(int param_1)

{
  uint uVar1;
  
  uVar1 = DAT_1000c69c;
  while( true ) {
    if (DAT_1000c69c + DAT_1000c698 * 0x14 <= uVar1) {
      return 0;
    }
    if ((uint)(param_1 - *(int *)(uVar1 + 0xc)) < 0x100000) break;
    uVar1 = uVar1 + 0x14;
  }
  return uVar1;
}


// ==== FUN_1000620d @ 1000620d ====

void __cdecl FUN_1000620d(uint *param_1,uint param_2)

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
  uVar5 = DAT_1000c68c;
  puVar2 = DAT_1000c694;
  if ((*piVar3 == 0) && (uVar5 = uVar10, puVar2 = param_1, DAT_1000c694 != (uint *)0x0)) {
    VirtualFree((LPVOID)(DAT_1000c68c * 0x8000 + DAT_1000c694[3]),0x8000,0x4000);
    DAT_1000c694[2] = DAT_1000c694[2] | 0x80000000U >> ((byte)DAT_1000c68c & 0x1f);
    *(undefined4 *)(DAT_1000c694[4] + 0xc4 + DAT_1000c68c * 4) = 0;
    *(char *)(DAT_1000c694[4] + 0x43) = *(char *)(DAT_1000c694[4] + 0x43) + -1;
    if (*(char *)(DAT_1000c694[4] + 0x43) == '\0') {
      DAT_1000c694[1] = DAT_1000c694[1] & 0xfffffffe;
    }
    puVar2 = param_1;
    if (DAT_1000c694[2] == 0xffffffff) {
      VirtualFree((LPVOID)DAT_1000c694[3],0,0x8000);
      HeapFree(DAT_1000c6a0,0,(LPVOID)DAT_1000c694[4]);
      FUN_10005260(DAT_1000c694,DAT_1000c694 + 5,
                   (DAT_1000c698 * 0x14 - (int)DAT_1000c694) + -0x14 + DAT_1000c69c);
      DAT_1000c698 = DAT_1000c698 + -1;
      if (DAT_1000c694 < param_1) {
        param_1 = param_1 + -5;
      }
      DAT_1000c690 = DAT_1000c69c;
      puVar2 = param_1;
    }
  }
  DAT_1000c694 = puVar2;
  DAT_1000c68c = uVar5;
  return;
}


// ==== FUN_10006538 @ 10006538 ====

int * __cdecl FUN_10006538(uint *param_1)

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
  
  puVar8 = DAT_1000c69c + DAT_1000c698 * 5;
  uVar6 = (int)param_1 + 0x17U & 0xfffffff0;
  iVar7 = ((int)((int)param_1 + 0x17U) >> 4) + -1;
  bVar5 = (byte)iVar7;
  param_1 = DAT_1000c690;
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
  puVar11 = DAT_1000c69c;
  if (param_1 == puVar8) {
    for (; (puVar11 < DAT_1000c690 && ((puVar11[1] & local_c) == 0 && (*puVar11 & local_10) == 0));
        puVar11 = puVar11 + 5) {
    }
    param_1 = puVar11;
    if (puVar11 == DAT_1000c690) {
      for (; (puVar11 < puVar8 && (puVar11[2] == 0)); puVar11 = puVar11 + 5) {
      }
      puVar12 = DAT_1000c69c;
      param_1 = puVar11;
      if (puVar11 == puVar8) {
        for (; (puVar12 < DAT_1000c690 && (puVar12[2] == 0)); puVar12 = puVar12 + 5) {
        }
        param_1 = puVar12;
        if ((puVar12 == DAT_1000c690) && (param_1 = FUN_10006841(), param_1 == (uint *)0x0)) {
          return (int *)0x0;
        }
      }
      iVar7 = FUN_100068f2((int)param_1);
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
  DAT_1000c690 = param_1;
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
    if (iVar9 == 0) goto LAB_100067fe;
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
LAB_100067fe:
  piVar10 = (int *)((int)piVar10 + iVar9);
  *piVar10 = uVar6 + 1;
  *(uint *)((int)piVar10 + (uVar6 - 4)) = uVar6 + 1;
  iVar7 = *piVar2;
  *piVar2 = iVar7 + 1;
  if (((iVar7 == 0) && (param_1 == DAT_1000c694)) && (local_8 == DAT_1000c68c)) {
    DAT_1000c694 = (uint *)0x0;
  }
  *piVar4 = local_8;
  return piVar10 + 1;
}


// ==== FUN_10006841 @ 10006841 ====

undefined4 * FUN_10006841(void)

{
  undefined4 *puVar1;
  LPVOID pvVar2;
  
  if (DAT_1000c698 == DAT_1000c688) {
    pvVar2 = HeapReAlloc(DAT_1000c6a0,0,DAT_1000c69c,(DAT_1000c688 * 5 + 0x50) * 4);
    if (pvVar2 == (LPVOID)0x0) {
      return (undefined4 *)0x0;
    }
    DAT_1000c688 = DAT_1000c688 + 0x10;
    DAT_1000c69c = pvVar2;
  }
  puVar1 = (undefined4 *)((int)DAT_1000c69c + DAT_1000c698 * 0x14);
  pvVar2 = HeapAlloc(DAT_1000c6a0,8,0x41c4);
  puVar1[4] = pvVar2;
  if (pvVar2 != (LPVOID)0x0) {
    pvVar2 = VirtualAlloc((LPVOID)0x0,0x100000,0x2000,4);
    puVar1[3] = pvVar2;
    if (pvVar2 != (LPVOID)0x0) {
      puVar1[2] = 0xffffffff;
      *puVar1 = 0;
      puVar1[1] = 0;
      DAT_1000c698 = DAT_1000c698 + 1;
      *(undefined4 *)puVar1[4] = 0xffffffff;
      return puVar1;
    }
    HeapFree(DAT_1000c6a0,0,(LPVOID)puVar1[4]);
  }
  return (undefined4 *)0x0;
}


// ==== FUN_100068f2 @ 100068f2 ====

int __cdecl FUN_100068f2(int param_1)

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


// ==== FUN_100069ed @ 100069ed ====

undefined4 __cdecl FUN_100069ed(undefined4 param_1)

{
  int iVar1;
  
  if (DAT_1000c2c4 != (code *)0x0) {
    iVar1 = (*DAT_1000c2c4)(param_1);
    if (iVar1 != 0) {
      return 1;
    }
  }
  return 0;
}


// ==== FUN_10006a08 @ 10006a08 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_10006a08(int param_1)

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
  
  FUN_100056b7(0x19);
  CodePage = FUN_10006bb5(param_1);
  if (CodePage != DAT_1000c468) {
    if (CodePage != 0) {
      iVar12 = 0;
      pUVar5 = &DAT_1000b8a0;
LAB_10006a45:
      if (*pUVar5 != CodePage) goto code_r0x10006a49;
      local_8 = 0;
      puVar15 = &DAT_1000c580;
      for (iVar10 = 0x40; iVar10 != 0; iVar10 = iVar10 + -1) {
        *puVar15 = 0;
        puVar15 = puVar15 + 1;
      }
      iVar12 = iVar12 * 0x30;
      *(undefined1 *)puVar15 = 0;
      pbVar13 = (byte *)(iVar12 + 0x1000b8b0);
      do {
        bVar3 = *pbVar13;
        pbVar11 = pbVar13;
        while ((bVar3 != 0 && (bVar3 = pbVar11[1], bVar3 != 0))) {
          uVar8 = (uint)*pbVar11;
          if (uVar8 <= bVar3) {
            bVar4 = (&DAT_1000b898)[local_8];
            do {
              pbVar2 = (byte *)((int)&DAT_1000c580 + uVar8 + 1);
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
      _DAT_1000c47c = 1;
      DAT_1000c468 = CodePage;
      DAT_1000c684 = FUN_10006bff(CodePage);
      DAT_1000c470 = *(undefined4 *)(iVar12 + 0x1000b8a4);
      DAT_1000c474 = *(undefined4 *)(iVar12 + 0x1000b8a8);
      DAT_1000c478 = *(undefined4 *)(iVar12 + 0x1000b8ac);
      goto LAB_10006b99;
    }
    goto LAB_10006b94;
  }
  goto LAB_10006a2f;
code_r0x10006a49:
  pUVar5 = pUVar5 + 0xc;
  iVar12 = iVar12 + 1;
  if (0x1000b98f < (int)pUVar5) goto code_r0x10006a54;
  goto LAB_10006a45;
code_r0x10006a54:
  BVar6 = GetCPInfo(CodePage,&local_1c);
  uVar8 = 1;
  if (BVar6 == 1) {
    DAT_1000c684 = 0;
    puVar15 = &DAT_1000c580;
    for (iVar12 = 0x40; iVar12 != 0; iVar12 = iVar12 + -1) {
      *puVar15 = 0;
      puVar15 = puVar15 + 1;
    }
    *(undefined1 *)puVar15 = 0;
    if (local_1c.MaxCharSize < 2) {
      _DAT_1000c47c = 0;
      DAT_1000c468 = CodePage;
    }
    else {
      DAT_1000c468 = CodePage;
      if (local_1c.LeadByte[0] != '\0') {
        pBVar9 = local_1c.LeadByte + 1;
        do {
          bVar3 = *pBVar9;
          if (bVar3 == 0) break;
          for (uVar7 = (uint)pBVar9[-1]; uVar7 <= bVar3; uVar7 = uVar7 + 1) {
            pbVar13 = (byte *)((int)&DAT_1000c580 + uVar7 + 1);
            *pbVar13 = *pbVar13 | 4;
          }
          pBVar1 = pBVar9 + 1;
          pBVar9 = pBVar9 + 2;
        } while (*pBVar1 != 0);
      }
      do {
        pbVar13 = (byte *)((int)&DAT_1000c580 + uVar8 + 1);
        *pbVar13 = *pbVar13 | 8;
        uVar8 = uVar8 + 1;
      } while (uVar8 < 0xff);
      DAT_1000c684 = FUN_10006bff(CodePage);
      _DAT_1000c47c = 1;
    }
    DAT_1000c470 = 0;
    DAT_1000c474 = 0;
    DAT_1000c478 = 0;
  }
  else {
    if (DAT_1000c2c8 == 0) {
      uVar14 = 0xffffffff;
      goto LAB_10006ba6;
    }
LAB_10006b94:
    FUN_10006c32();
  }
LAB_10006b99:
  FUN_10006c5b();
LAB_10006a2f:
  uVar14 = 0;
LAB_10006ba6:
  FUN_10005718(0x19);
  return uVar14;
}


// ==== FUN_10006bb5 @ 10006bb5 ====

int __cdecl FUN_10006bb5(int param_1)

{
  int iVar1;
  bool bVar2;
  
  if (param_1 == -2) {
    DAT_1000c2c8 = 1;
                    /* WARNING: Could not recover jumptable at 0x10006bcf. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetOEMCP();
    return iVar1;
  }
  if (param_1 == -3) {
    DAT_1000c2c8 = 1;
                    /* WARNING: Could not recover jumptable at 0x10006be4. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetACP();
    return iVar1;
  }
  bVar2 = param_1 == -4;
  if (bVar2) {
    param_1 = DAT_1000c314;
  }
  DAT_1000c2c8 = (uint)bVar2;
  return param_1;
}


// ==== FUN_10006bff @ 10006bff ====

undefined4 __cdecl FUN_10006bff(int param_1)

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


// ==== FUN_10006c32 @ 10006c32 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10006c32(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  puVar2 = &DAT_1000c580;
  for (iVar1 = 0x40; iVar1 != 0; iVar1 = iVar1 + -1) {
    *puVar2 = 0;
    puVar2 = puVar2 + 1;
  }
  *(undefined1 *)puVar2 = 0;
  DAT_1000c468 = 0;
  _DAT_1000c47c = 0;
  DAT_1000c684 = 0;
  DAT_1000c470 = 0;
  DAT_1000c474 = 0;
  DAT_1000c478 = 0;
  return;
}


// ==== FUN_10006c5b @ 10006c5b ====

void FUN_10006c5b(void)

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
  
  BVar2 = GetCPInfo(DAT_1000c468,&local_18);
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
    FUN_1000747d(1,local_118,0x100,local_518,DAT_1000c468,DAT_1000c684,0);
    FUN_100075c6(DAT_1000c684,0x100,local_118,0x100,local_218,0x100,DAT_1000c468,0);
    FUN_100075c6(DAT_1000c684,0x200,local_118,0x100,local_318,0x100,DAT_1000c468,0);
    uVar3 = 0;
    puVar7 = local_518;
    do {
      if ((*puVar7 & 1) == 0) {
        if ((*puVar7 & 2) != 0) {
          pbVar1 = (byte *)((int)&DAT_1000c580 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          uVar8 = *(undefined1 *)((int)local_318 + uVar3);
          goto LAB_10006d67;
        }
        (&DAT_1000c480)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_1000c580 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        uVar8 = *(undefined1 *)((int)local_218 + uVar3);
LAB_10006d67:
        (&DAT_1000c480)[uVar3] = uVar8;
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
          pbVar1 = (byte *)((int)&DAT_1000c580 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          cVar4 = (char)uVar3 + -0x20;
          goto LAB_10006db1;
        }
        (&DAT_1000c480)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_1000c580 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        cVar4 = (char)uVar3 + ' ';
LAB_10006db1:
        (&DAT_1000c480)[uVar3] = cVar4;
      }
      uVar3 = uVar3 + 1;
    } while (uVar3 < 0x100);
  }
  return;
}


// ==== FUN_10006de0 @ 10006de0 ====

void FUN_10006de0(void)

{
  if (DAT_1000c7c8 == 0) {
    FUN_10006a08(-3);
    DAT_1000c7c8 = 1;
  }
  return;
}


// ==== FUN_10006e00 @ 10006e00 ====

undefined4 * __cdecl FUN_10006e00(undefined4 *param_1,undefined4 *param_2,uint param_3)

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
          goto switchD_10006fb7_caseD_2;
        case 3:
          goto switchD_10006fb7_caseD_3;
        }
        goto switchD_10006fb7_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_10006fb7_caseD_0;
      case 1:
        goto switchD_10006fb7_caseD_1;
      case 2:
        goto switchD_10006fb7_caseD_2;
      case 3:
        goto switchD_10006fb7_caseD_3;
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
              goto switchD_10006fb7_caseD_2;
            case 3:
              goto switchD_10006fb7_caseD_3;
            }
            goto switchD_10006fb7_caseD_1;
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
              goto switchD_10006fb7_caseD_2;
            case 3:
              goto switchD_10006fb7_caseD_3;
            }
            goto switchD_10006fb7_caseD_1;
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
              goto switchD_10006fb7_caseD_2;
            case 3:
              goto switchD_10006fb7_caseD_3;
            }
            goto switchD_10006fb7_caseD_1;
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
switchD_10006fb7_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_10006fb7_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_10006fb7_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_10006fb7_caseD_0:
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
        goto switchD_10006e35_caseD_2;
      case 3:
        goto switchD_10006e35_caseD_3;
      }
      goto switchD_10006e35_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_10006e35_caseD_0;
    case 1:
      goto switchD_10006e35_caseD_1;
    case 2:
      goto switchD_10006e35_caseD_2;
    case 3:
      goto switchD_10006e35_caseD_3;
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
            goto switchD_10006e35_caseD_2;
          case 3:
            goto switchD_10006e35_caseD_3;
          }
          goto switchD_10006e35_caseD_1;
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
            goto switchD_10006e35_caseD_2;
          case 3:
            goto switchD_10006e35_caseD_3;
          }
          goto switchD_10006e35_caseD_1;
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
            goto switchD_10006e35_caseD_2;
          case 3:
            goto switchD_10006e35_caseD_3;
          }
          goto switchD_10006e35_caseD_1;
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
switchD_10006e35_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_10006e35_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_10006e35_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_10006e35_caseD_0:
  return param_1;
}


// ==== FUN_10007135 @ 10007135 ====

int __cdecl FUN_10007135(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  HMODULE hModule;
  int iVar1;
  
  iVar1 = 0;
  if (DAT_1000c2cc == (FARPROC)0x0) {
    hModule = LoadLibraryA("user32.dll");
    if (hModule != (HMODULE)0x0) {
      DAT_1000c2cc = GetProcAddress(hModule,"MessageBoxA");
      if (DAT_1000c2cc != (FARPROC)0x0) {
        DAT_1000c2d0 = GetProcAddress(hModule,"GetActiveWindow");
        DAT_1000c2d4 = GetProcAddress(hModule,"GetLastActivePopup");
        goto LAB_10007184;
      }
    }
    iVar1 = 0;
  }
  else {
LAB_10007184:
    if (DAT_1000c2d0 != (FARPROC)0x0) {
      iVar1 = (*DAT_1000c2d0)();
      if ((iVar1 != 0) && (DAT_1000c2d4 != (FARPROC)0x0)) {
        iVar1 = (*DAT_1000c2d4)(iVar1);
      }
    }
    iVar1 = (*DAT_1000c2cc)(iVar1,param_1,param_2,param_3);
  }
  return iVar1;
}


// ==== _strncpy @ 100071c0 ====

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
        goto joined_r0x100071fe;
      }
    }
    do {
      if (((uint)puVar5 & 3) == 0) {
        uVar4 = _Count >> 2;
        cVar3 = '\0';
        if (uVar4 == 0) goto LAB_1000723b;
        goto LAB_100072a9;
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
joined_r0x100072a5:
          while( true ) {
            uVar4 = uVar4 - 1;
            puVar5 = puVar5 + 1;
            if (uVar4 == 0) break;
LAB_100072a9:
            *puVar5 = 0;
          }
          cVar3 = '\0';
          _Count = _Count & 3;
          if (_Count != 0) goto LAB_1000723b;
          return _Dest;
        }
        if ((char)(uVar2 >> 8) == '\0') {
          *puVar5 = uVar2 & 0xff;
          goto joined_r0x100072a5;
        }
        if ((uVar2 & 0xff0000) == 0) {
          *puVar5 = uVar2 & 0xffff;
          goto joined_r0x100072a5;
        }
        if ((uVar2 & 0xff000000) == 0) {
          *puVar5 = uVar2;
          goto joined_r0x100072a5;
        }
      }
      *puVar5 = uVar2;
      puVar5 = puVar5 + 1;
      uVar4 = uVar4 - 1;
joined_r0x100071fe:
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
LAB_1000723b:
        *(char *)puVar5 = cVar3;
        puVar5 = (uint *)((int)puVar5 + 1);
      }
      return _Dest;
    }
    _Count = _Count - 1;
  } while (_Count != 0);
  return _Dest;
}


// ==== FUN_100072be @ 100072be ====

undefined4 __cdecl FUN_100072be(DWORD *param_1)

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
    puVar7 = &DAT_1000c2d8;
    pcVar6 = DAT_1000c2d8;
LAB_10007344:
    bVar1 = true;
    FUN_100056b7(1);
    pDVar2 = param_1;
  }
  else {
    if (((param_1 != (DWORD *)0x4) && (param_1 != (DWORD *)0x8)) && (param_1 != (DWORD *)0xb)) {
      if (param_1 == (DWORD *)0xf) {
        puVar7 = &DAT_1000c2e4;
        pcVar6 = DAT_1000c2e4;
      }
      else if (param_1 == (DWORD *)0x15) {
        puVar7 = &DAT_1000c2dc;
        pcVar6 = DAT_1000c2dc;
      }
      else {
        if (param_1 != (DWORD *)0x16) {
          return 0xffffffff;
        }
        puVar7 = &DAT_1000c2e0;
        pcVar6 = DAT_1000c2e0;
      }
      goto LAB_10007344;
    }
    pDVar2 = FUN_10003f51();
    uVar3 = FUN_10007440((int)param_1,pDVar2[0x14]);
    puVar7 = (undefined4 *)(uVar3 + 8);
    pcVar6 = (code *)*puVar7;
  }
  if (pcVar6 == (code *)0x1) {
    if (!bVar1) {
      return 0;
    }
    FUN_10005718(1);
    return 0;
  }
  if (pcVar6 == (code *)0x0) {
    if (bVar1) {
      FUN_10005718(1);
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
      goto LAB_100073b8;
    }
  }
  else {
LAB_100073b8:
    if (param_1 == (DWORD *)0x8) {
      if (DAT_1000b638 < DAT_1000b63c + DAT_1000b638) {
        iVar4 = DAT_1000b638 * 0xc;
        iVar5 = DAT_1000b638;
        do {
          iVar4 = iVar4 + 0xc;
          *(undefined4 *)((pDVar2[0x14] - 4) + iVar4) = 0;
          iVar5 = iVar5 + 1;
        } while (iVar5 < DAT_1000b63c + DAT_1000b638);
      }
      goto LAB_100073f6;
    }
  }
  *puVar7 = 0;
LAB_100073f6:
  if (bVar1) {
    FUN_10005718(1);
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


// ==== FUN_10007440 @ 10007440 ====

uint __cdecl FUN_10007440(int param_1,uint param_2)

{
  int *piVar1;
  uint uVar2;
  uint uVar3;
  
  uVar2 = param_2;
  if (*(int *)(param_2 + 4) != param_1) {
    uVar3 = param_2;
    do {
      uVar2 = uVar3 + 0xc;
      if (param_2 + DAT_1000b644 * 0xc <= uVar2) break;
      piVar1 = (int *)(uVar3 + 0x10);
      uVar3 = uVar2;
    } while (*piVar1 != param_1);
  }
  if ((param_2 + DAT_1000b644 * 0xc <= uVar2) || (*(int *)(uVar2 + 4) != param_1)) {
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_1000747d @ 1000747d ====

BOOL __cdecl
FUN_1000747d(DWORD param_1,LPCSTR param_2,int param_3,LPWORD param_4,UINT param_5,LCID param_6,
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
  puStack_c = &DAT_100096b0;
  puStack_10 = &LAB_1000468c;
  local_14 = ExceptionList;
  local_1c = &stack0xffffffc8;
  iVar3 = DAT_1000c2ec;
  ExceptionList = &local_14;
  puVar1 = &stack0xffffffc8;
  if (DAT_1000c2ec == 0) {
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
  DAT_1000c2ec = iVar3;
  if (DAT_1000c2ec != 2) {
    if (DAT_1000c2ec == 1) {
      if (param_5 == 0) {
        param_5 = DAT_1000c314;
      }
      iVar3 = MultiByteToWideChar(param_5,(-(uint)(param_7 != 0) & 8) + 1,param_2,param_3,
                                  (LPWSTR)0x0,0);
      if (iVar3 != 0) {
        local_8 = 0;
        FUN_10008120();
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
    param_6 = DAT_1000c304;
  }
  BVar2 = GetStringTypeA(param_6,param_1,param_2,param_3,param_4);
  ExceptionList = local_14;
  return BVar2;
}


// ==== FUN_100075c6 @ 100075c6 ====

int __cdecl
FUN_100075c6(LCID param_1,uint param_2,char *param_3,int param_4,LPWSTR param_5,int param_6,
            UINT param_7,int param_8)

{
  int iVar1;
  int iVar2;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_100096c0;
  puStack_10 = &LAB_1000468c;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  if (DAT_1000c31c == 0) {
    ExceptionList = &local_14;
    iVar1 = LCMapStringW(0,0x100,L"",1,(LPWSTR)0x0,0);
    if (iVar1 == 0) {
      iVar1 = LCMapStringA(0,0x100,"",1,(LPSTR)0x0,0);
      if (iVar1 == 0) {
        ExceptionList = local_14;
        return 0;
      }
      DAT_1000c31c = 2;
    }
    else {
      DAT_1000c31c = 1;
    }
  }
  if (0 < param_4) {
    param_4 = FUN_100077ea(param_3,param_4);
  }
  if (DAT_1000c31c == 2) {
    iVar1 = LCMapStringA(param_1,param_2,param_3,param_4,(LPSTR)param_5,param_6);
    ExceptionList = local_14;
    return iVar1;
  }
  if (DAT_1000c31c == 1) {
    if (param_7 == 0) {
      param_7 = DAT_1000c314;
    }
    iVar1 = MultiByteToWideChar(param_7,(-(uint)(param_8 != 0) & 8) + 1,param_3,param_4,(LPWSTR)0x0,
                                0);
    if (iVar1 != 0) {
      local_8 = 0;
      FUN_10008120();
      local_8 = 0xffffffff;
      if ((&stack0x00000000 != (undefined1 *)0x3c) &&
         (iVar2 = MultiByteToWideChar(param_7,1,param_3,param_4,(LPWSTR)&stack0xffffffc4,iVar1),
         iVar2 != 0)) {
        iVar2 = LCMapStringW(param_1,param_2,(LPCWSTR)&stack0xffffffc4,iVar1,(LPWSTR)0x0,0);
        if (iVar2 != 0) {
          if ((param_2 & 0x400) == 0) {
            local_8 = 1;
            FUN_10008120();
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


// ==== FUN_100077ea @ 100077ea ====

int __cdecl FUN_100077ea(char *param_1,int param_2)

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


// ==== FUN_10007815 @ 10007815 ====

undefined4 __cdecl FUN_10007815(uint param_1,uint param_2,uint *param_3)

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


// ==== ___add_12 @ 10007836 ====

/* Library Function - Single Match
    ___add_12
   
   Library: Visual Studio 2003 Release */

void __cdecl ___add_12(uint *param_1,uint *param_2)

{
  int iVar1;
  
  iVar1 = FUN_10007815(*param_1,*param_2,param_1);
  if (iVar1 != 0) {
    iVar1 = FUN_10007815(param_1[1],1,param_1 + 1);
    if (iVar1 != 0) {
      param_1[2] = param_1[2] + 1;
    }
  }
  iVar1 = FUN_10007815(param_1[1],param_2[1],param_1 + 1);
  if (iVar1 != 0) {
    param_1[2] = param_1[2] + 1;
  }
  FUN_10007815(param_1[2],param_2[2],param_1 + 2);
  return;
}


// ==== FUN_10007894 @ 10007894 ====

void __cdecl FUN_10007894(uint *param_1)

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


// ==== FUN_100078c2 @ 100078c2 ====

void __cdecl FUN_100078c2(uint *param_1)

{
  uint uVar1;
  
  uVar1 = param_1[1];
  param_1[1] = uVar1 >> 1 | param_1[2] << 0x1f;
  param_1[2] = param_1[2] >> 1;
  *param_1 = *param_1 >> 1 | uVar1 << 0x1f;
  return;
}


// ==== FUN_100078ef @ 100078ef ====

void __cdecl FUN_100078ef(char *param_1,int param_2,uint *param_3)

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
      FUN_10007894(puVar1);
      FUN_10007894(puVar1);
      ___add_12(puVar1,&local_14);
      FUN_10007894(puVar1);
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
    FUN_10007894(puVar1);
    local_8 = local_8 + 0xffff;
  }
  *(undefined2 *)((int)puVar1 + 10) = (undefined2)local_8;
  return;
}


// ==== FUN_100079b6 @ 100079b6 ====

undefined4 __thiscall
FUN_100079b6(void *this,ushort *param_1,int *param_2,byte *param_3,int param_4,int param_5,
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
LAB_10007a0d:
  local_14 = iVar5;
  pbVar7 = pbVar8;
  iVar5 = 1;
  bVar6 = *pbVar7;
  pbVar8 = pbVar7 + 1;
  iVar2 = local_14;
  switch(iVar9) {
  case 0:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) {
LAB_10007a2a:
      local_14 = iVar2;
      iVar9 = 3;
      goto LAB_10007c4f;
    }
    if (bVar6 == DAT_1000b64c) goto LAB_10007a39;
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
      if (bVar6 != 0x30) goto LAB_10007d29;
    }
    goto LAB_10007a0d;
  case 1:
    local_14 = 1;
    if (('0' < (char)bVar6) && (iVar2 = iVar5, (char)bVar6 < ':')) goto LAB_10007a2a;
    iVar9 = iVar1;
    if (bVar6 != DAT_1000b64c) {
      iVar9 = iVar5;
      if ((bVar6 == 0x2b) || (iVar9 = local_14, bVar6 == 0x2d)) goto LAB_10007abe;
      iVar9 = iVar5;
      local_14 = iVar5;
      if (bVar6 != 0x30) goto LAB_10007a97;
    }
    goto LAB_10007a0d;
  case 2:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) goto LAB_10007a2a;
    if (bVar6 == DAT_1000b64c) {
LAB_10007a39:
      iVar9 = 5;
      iVar5 = local_14;
    }
    else {
      iVar9 = iVar5;
      pbVar7 = param_3;
      iVar5 = local_14;
      if (bVar6 != 0x30) goto LAB_10007d2e;
    }
    goto LAB_10007a0d;
  case 3:
    local_14 = iVar5;
    while( true ) {
      if (DAT_1000b648 < 2) {
        uVar3 = (byte)PTR_DAT_1000b654[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_1000b654;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_100058aa(this,(uint)bVar6,4);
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
    if (bVar6 != DAT_1000b64c) goto LAB_10007bab;
    goto LAB_10007a0d;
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
      if (DAT_1000b648 < 2) {
        uVar3 = (byte)PTR_DAT_1000b654[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_1000b654;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_100058aa(this,(uint)bVar6,4);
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
LAB_10007bab:
    iVar9 = local_14;
    if ((bVar6 == 0x2b) || (bVar6 == 0x2d)) {
LAB_10007abe:
      local_14 = iVar9;
      iVar9 = 0xb;
      pbVar8 = pbVar8 + -1;
      iVar5 = local_14;
    }
    else {
LAB_10007a97:
      if (((char)bVar6 < 'D') ||
         (('E' < (char)bVar6 && (((char)bVar6 < 'd' || ('e' < (char)bVar6)))))) goto LAB_10007d29;
      iVar9 = 6;
      iVar5 = local_14;
    }
    goto LAB_10007a0d;
  case 5:
    local_28 = iVar5;
    if (DAT_1000b648 < 2) {
      uVar3 = (byte)PTR_DAT_1000b654[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_1000b654;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_100058aa(this,(uint)bVar6,4);
      this = pbVar7;
    }
    iVar9 = iVar1;
    pbVar7 = param_3;
    if (uVar3 != 0) goto LAB_10007c4f;
    goto LAB_10007d2e;
  case 6:
    pbVar7 = pbVar7 + -1;
    this = pbVar7;
    param_3 = pbVar7;
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      if (bVar6 == 0x2b) goto LAB_10007c84;
      if (bVar6 == 0x2d) goto LAB_10007c78;
      if (bVar6 != 0x30) goto LAB_10007d2e;
LAB_10007c1d:
      iVar9 = 8;
      iVar5 = local_14;
      goto LAB_10007a0d;
    }
    break;
  case 7:
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      pbVar7 = param_3;
      if (bVar6 == 0x30) goto LAB_10007c1d;
      goto LAB_10007d2e;
    }
    break;
  case 8:
    local_24 = 1;
    while (bVar6 == 0x30) {
      bVar6 = *pbVar8;
      pbVar8 = pbVar8 + 1;
    }
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) goto LAB_10007d29;
    break;
  case 9:
    local_24 = 1;
    pbVar7 = (byte *)0x0;
    goto LAB_10007caf;
  default:
    goto switchD_10007a19_caseD_a;
  case 0xb:
    if (param_7 != 0) {
      if (bVar6 == 0x2b) {
LAB_10007c84:
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      else {
        param_3 = pbVar7;
        if (bVar6 != 0x2d) goto LAB_10007d2e;
LAB_10007c78:
        local_1c = -1;
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      goto LAB_10007a0d;
    }
    iVar9 = 10;
    pbVar8 = pbVar7;
switchD_10007a19_caseD_a:
    pbVar7 = pbVar8;
    iVar5 = local_14;
    if (iVar9 != 10) goto LAB_10007a0d;
    goto LAB_10007d2e;
  }
  iVar9 = 9;
LAB_10007c4f:
  pbVar8 = pbVar8 + -1;
  iVar5 = local_14;
  goto LAB_10007a0d;
LAB_10007caf:
  if (DAT_1000b648 < 2) {
    uVar3 = (byte)PTR_DAT_1000b654[(uint)bVar6 * 2] & 4;
    this = PTR_DAT_1000b654;
  }
  else {
    pbVar10 = (byte *)0x4;
    uVar3 = FUN_100058aa(this,(uint)bVar6,4);
    this = pbVar10;
  }
  if (uVar3 == 0) goto LAB_10007cf9;
  this = (void *)(int)(char)bVar6;
  pbVar7 = (byte *)((int)this + (int)pbVar7 * 10 + -0x30);
  if (0x1450 < (int)pbVar7) goto LAB_10007cf1;
  bVar6 = *pbVar8;
  pbVar8 = pbVar8 + 1;
  goto LAB_10007caf;
LAB_10007cf1:
  pbVar7 = (byte *)0x1451;
LAB_10007cf9:
  while( true ) {
    local_20 = pbVar7;
    if (DAT_1000b648 < 2) {
      uVar3 = (byte)PTR_DAT_1000b654[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_1000b654;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_100058aa(this,(uint)bVar6,4);
      this = pbVar7;
    }
    if (uVar3 == 0) break;
    bVar6 = *pbVar8;
    pbVar8 = pbVar8 + 1;
    pbVar7 = local_20;
  }
LAB_10007d29:
  pbVar7 = pbVar8 + -1;
LAB_10007d2e:
  *param_2 = (int)pbVar7;
  if (local_14 == 0) {
    local_44 = 0;
    local_3a = 0;
    local_3e = (byte *)0x0;
    param_3 = (byte *)0x0;
    local_18 = 4;
    goto LAB_10007e3c;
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
    FUN_100078ef(local_60,local_8,(uint *)&local_44);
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
        FUN_1000842a((int *)&local_44,(uint)pbVar8,param_4);
        param_3 = (byte *)CONCAT22(uStack_40,uStack_42);
        goto LAB_10007dc1;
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
LAB_10007dc1:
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
LAB_10007e3c:
  *(byte **)(param_1 + 3) = local_3e;
  *(byte **)(param_1 + 1) = param_3;
  param_1[5] = local_3a | (ushort)local_2c;
  *param_1 = local_44;
  return local_18;
}


// ==== FUN_10007e87 @ 10007e87 ====

undefined4 __cdecl
FUN_10007e87(uint param_1,uint param_2,uint param_3,int param_4,byte param_5,short *param_6)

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
          if ((param_2 != 0x80000000) || (param_1 != 0)) goto LAB_10007f7c;
          pcVar11 = "1#INF";
        }
        else {
          if (param_1 != 0) {
LAB_10007f7c:
            pcVar11 = "1#QNAN";
            goto LAB_10007f81;
          }
          pcVar11 = "1#IND";
        }
        FUN_10005fd0((uint *)(param_6 + 2),(uint *)pcVar11);
        *(undefined1 *)((int)psVar3 + 3) = 5;
      }
      else {
        pcVar11 = "1#SNAN";
LAB_10007f81:
        FUN_10005fd0((uint *)(param_6 + 2),(uint *)pcVar11);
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
    FUN_1000842a((int *)&local_14,-(int)sVar8,1);
    if (0x3ffe < CONCAT11(cStack_9,local_a)) {
      sVar8 = sVar8 + 1;
      FUN_1000820a((int *)&local_14,(int *)&local_20);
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
        FUN_10007894((uint *)&local_14);
        param_6 = (short *)((int)param_6 + -1);
      } while (param_6 != (short *)0x0);
      if (iVar9 < 0) {
        param_6 = (short *)0x0;
        for (uVar5 = -iVar9 & 0xff; uVar5 != 0; uVar5 = uVar5 - 1) {
          FUN_100078c2((uint *)&local_14);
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
          FUN_10007894((uint *)&local_14);
          FUN_10007894((uint *)&local_14);
          ___add_12((uint *)&local_14,&param_1);
          FUN_10007894((uint *)&local_14);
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
            if (psVar1 <= psVar7) goto LAB_100080d9;
            break;
          }
          *(char *)psVar7 = '0';
        }
        psVar7 = (short *)((int)psVar7 + 1);
        *psVar3 = *psVar3 + 1;
LAB_100080d9:
        *(char *)psVar7 = (char)*psVar7 + '\x01';
LAB_100080db:
        cVar4 = ((char)psVar7 - (char)psVar3) + -3;
        *(char *)((int)psVar3 + 3) = cVar4;
        *(undefined1 *)(cVar4 + 4 + (int)psVar3) = 0;
        return local_8;
      }
      for (; psVar1 <= psVar7; psVar7 = (short *)((int)psVar7 + -1)) {
        if ((char)*psVar7 != '0') {
          if (psVar1 <= psVar7) goto LAB_100080db;
          break;
        }
      }
      *psVar3 = 0;
      *(undefined1 *)(psVar3 + 1) = 0x20;
      *(undefined1 *)((int)psVar3 + 3) = 1;
      *(char *)psVar1 = '0';
      goto LAB_10008111;
    }
  }
  *psVar3 = 0;
  *(undefined1 *)(psVar3 + 1) = 0x20;
  *(undefined1 *)((int)psVar3 + 3) = 1;
  *(undefined1 *)(psVar3 + 2) = 0x30;
LAB_10008111:
  *(undefined1 *)((int)psVar3 + 5) = 0;
  return 1;
}


// ==== FUN_10008120 @ 10008120 ====

/* WARNING: Unable to track spacebase fully for stack */

void FUN_10008120(void)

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


// ==== FUN_10008150 @ 10008150 ====

int __cdecl FUN_10008150(byte *param_1,byte *param_2)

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


// ==== _strncmp @ 10008190 ====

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


// ==== FUN_100081d0 @ 100081d0 ====

byte * __cdecl FUN_100081d0(byte *param_1,byte *param_2)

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


// ==== FUN_1000820a @ 1000820a ====

void __cdecl FUN_1000820a(int *param_1,int *param_2)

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
LAB_100082ad:
      piVar4[2] = 0;
      piVar4[1] = 0;
      *piVar4 = 0;
      return;
    }
    if (((uVar6 != 0) || (piVar1 = (int *)((int)piVar1 + 1), (param_1[2] & 0x7fffffffU) != 0)) ||
       ((uVar6 = 0, param_1[1] != 0 || (*param_1 != 0)))) {
      param_1 = piVar1;
      if (((uVar9 == 0) && (param_1 = (int *)((int)param_1 + 1), (param_2[2] & 0x7fffffffU) == 0))
         && ((param_2[1] == 0 && (*param_2 == 0)))) goto LAB_100082ad;
      local_14 = 0;
      local_8 = &local_24;
      param_2 = (int *)0x5;
      do {
        if (0 < (int)param_2) {
          local_c = (ushort *)(local_14 * 2 + (int)piVar4);
          local_10 = (ushort *)(piVar5 + 2);
          local_1c = param_2;
          do {
            iVar8 = FUN_10007815(*(uint *)(local_8 + -2),(uint)*local_c * (uint)*local_10,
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
LAB_10008361:
        param_1._0_2_ = (ushort)param_1 - 1;
        if ((short)(ushort)param_1 < 0) {
          iVar8 = -(int)(short)(ushort)param_1;
          param_1._0_2_ = (ushort)param_1 + (short)iVar8;
          do {
            if ((local_28 & 1) != 0) {
              local_18 = local_18 + 1;
            }
            FUN_100078c2((uint *)&local_28);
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
          FUN_10007894((uint *)&local_28);
          param_1 = (int *)((int)param_1 + 0xffff);
        } while (0 < (short)(ushort)param_1);
        if ((short)(ushort)param_1 < 1) goto LAB_10008361;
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
      if (0x7ffe < (ushort)param_1) goto LAB_1000840a;
      uVar6 = (ushort)param_1 | uVar11;
      *(undefined2 *)piVar4 = uStack_26;
      *(uint *)((int)piVar4 + 2) = CONCAT22(uStack_22,local_24);
      *(uint *)((int)piVar4 + 6) = CONCAT13(bStack_1d,CONCAT12(uStack_1e,local_20));
    }
    *(ushort *)((int)piVar4 + 10) = uVar6;
  }
  else {
LAB_1000840a:
    piVar4[1] = 0;
    *piVar4 = 0;
    piVar4[2] = (-(uint)(uVar11 != 0) & 0x80000000) + 0x7fff8000;
  }
  return;
}


// ==== FUN_1000842a @ 1000842a ====

void __cdecl FUN_1000842a(int *param_1,uint param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  undefined **ppuVar3;
  undefined **ppuVar4;
  undefined2 local_10;
  undefined4 local_e;
  undefined2 uStack_a;
  undefined *puStack_8;
  
  ppuVar3 = &PTR_DAT_1000bcb0;
  if (param_2 != 0) {
    if ((int)param_2 < 0) {
      param_2 = -param_2;
      ppuVar3 = (undefined **)0x1000be10;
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
        FUN_1000820a(param_1,(int *)ppuVar4);
      }
    }
  }
  return;
}


// ==== FUN_100084b0 @ 100084b0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

uint __thiscall FUN_100084b0(void *this,byte *param_1,byte *param_2)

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
  
  iVar2 = _DAT_1000c464;
  if (DAT_1000c304 == 0) {
    bVar5 = 0xff;
    do {
      do {
        cVar6 = '\0';
        if (bVar5 == 0) goto LAB_100084fe;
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
LAB_100084fe:
    uVar7 = (uint)cVar6;
  }
  else {
    LOCK();
    _DAT_1000c464 = _DAT_1000c464 + 1;
    UNLOCK();
    bVar1 = 0 < DAT_1000c460;
    if (bVar1) {
      LOCK();
      UNLOCK();
      _DAT_1000c464 = iVar2;
      FUN_100056b7(0x13);
      this = extraout_ECX;
    }
    uVar9 = (uint)bVar1;
    uVar7 = 0xff;
    uVar8 = 0;
    do {
      do {
        if ((char)uVar7 == '\0') goto LAB_1000855f;
        bVar5 = *param_2;
        uVar7 = CONCAT31((int3)(uVar7 >> 8),bVar5);
        param_2 = param_2 + 1;
        bVar4 = *param_1;
        uVar8 = CONCAT31((int3)(uVar8 >> 8),bVar4);
        param_1 = param_1 + 1;
      } while (bVar5 == bVar4);
      uVar8 = FUN_1000598e(this,uVar8);
      uVar7 = FUN_1000598e(this_00,uVar7);
      this = extraout_ECX_00;
    } while ((byte)uVar8 == (byte)uVar7);
    uVar8 = (uint)((byte)uVar8 < (byte)uVar7);
    uVar7 = (1 - uVar8) - (uint)(uVar8 != 0);
LAB_1000855f:
    if (uVar9 == 0) {
      LOCK();
      _DAT_1000c464 = _DAT_1000c464 + -1;
      UNLOCK();
    }
    else {
      FUN_10005718(0x13);
    }
  }
  return uVar7;
}


// ==== FUN_10008580 @ 10008580 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_10008580(byte *param_1,char *param_2,void *param_3)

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
  
  iVar2 = _DAT_1000c464;
  uVar6 = 0;
  if (param_3 != (void *)0x0) {
    if (DAT_1000c304 == 0) {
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
        if (bVar3 != (byte)uVar4) goto LAB_100085df;
        param_3 = (void *)((int)param_3 + -1);
      } while (param_3 != (void *)0x0);
      uVar6 = 0;
      bVar3 = (byte)(uVar4 >> 8);
      bVar8 = bVar3 < (byte)uVar4;
      if (bVar3 != (byte)uVar4) {
LAB_100085df:
        uVar6 = 0xffffffff;
        if (!bVar8) {
          uVar6 = 1;
        }
      }
    }
    else {
      LOCK();
      _DAT_1000c464 = _DAT_1000c464 + 1;
      UNLOCK();
      bVar8 = 0 < DAT_1000c460;
      if (bVar8) {
        LOCK();
        UNLOCK();
        _DAT_1000c464 = iVar2;
        FUN_100056b7(0x13);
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
        uVar7 = FUN_1000598e(param_3,uVar7);
        uVar5 = FUN_1000598e(this,uVar5);
        bVar8 = uVar5 < uVar7;
        if (uVar5 != uVar7) goto LAB_10008655;
        param_3 = (void *)((int)param_3 + -1);
      } while (param_3 != (void *)0x0);
      uVar6 = 0;
      bVar8 = uVar5 < uVar7;
      if (uVar5 != uVar7) {
LAB_10008655:
        uVar6 = 0xffffffff;
        if (!bVar8) {
          uVar6 = 1;
        }
      }
      if (uVar9 == 0) {
        LOCK();
        _DAT_1000c464 = _DAT_1000c464 + -1;
        UNLOCK();
      }
      else {
        FUN_10005718(0x13);
      }
    }
  }
  return uVar6;
}


// ==== Unwind@100088a0 @ 100088a0 ====

void Unwind_100088a0(void)

{
  int unaff_EBP;
  
  FUN_10002de0(*(undefined4 **)(unaff_EBP + -0x18));
  return;
}


// ==== Unwind@100088a8 @ 100088a8 ====

void Unwind_100088a8(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100088b1. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 0xcb4));
  return;
}


// ==== Unwind@100088b7 @ 100088b7 ====

void Unwind_100088b7(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100088ba. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@100088c0 @ 100088c0 ====

void Unwind_100088c0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100088c3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100088c9 @ 100088c9 ====

void Unwind_100088c9(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100088cc. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100088d2 @ 100088d2 ====

void Unwind_100088d2(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100088d5. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100088db @ 100088db ====

void Unwind_100088db(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100088de. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100088e4 @ 100088e4 ====

void Unwind_100088e4(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100088e7. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100088ed @ 100088ed ====

void Unwind_100088ed(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100088f0. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100088f6 @ 100088f6 ====

void Unwind_100088f6(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100088f9. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100088ff @ 100088ff ====

void Unwind_100088ff(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008902. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10008920 @ 10008920 ====

void Unwind_10008920(void)

{
  int unaff_EBP;
  
  FUN_10002de0(*(undefined4 **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10008940 @ 10008940 ====

void Unwind_10008940(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008943. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@10008960 @ 10008960 ====

void Unwind_10008960(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008963. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@10008980 @ 10008980 ====

void Unwind_10008980(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008986. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 4));
  return;
}


// ==== Unwind@1000898c @ 1000898c ====

void Unwind_1000898c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008992. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 8));
  return;
}


// ==== Unwind@10008998 @ 10008998 ====

void Unwind_10008998(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000899e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 0xc));
  return;
}


// ==== Unwind@100089a4 @ 100089a4 ====

void Unwind_100089a4(void)

{
  int unaff_EBP;
  
  FUN_10003357(*(int *)(unaff_EBP + -0x18) + 0x30,0x14,100,FUN_10002a90);
  return;
}


// ==== Unwind@100089ba @ 100089ba ====

void Unwind_100089ba(void)

{
  int unaff_EBP;
  
  FUN_100029b0(*(int *)(unaff_EBP + -0x18));
  return;
}


// ==== Unwind@100089c2 @ 100089c2 ====

void Unwind_100089c2(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100089c5. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@100089cb @ 100089cb ====

void Unwind_100089cb(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100089ce. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100089d4 @ 100089d4 ====

void Unwind_100089d4(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100089d7. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100089f0 @ 100089f0 ====

void Unwind_100089f0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100089f6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@100089fc @ 100089fc ====

void Unwind_100089fc(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008a02. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@10008a08 @ 10008a08 ====

void Unwind_10008a08(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008a0e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 0xc));
  return;
}


// ==== Unwind@10008a14 @ 10008a14 ====

void Unwind_10008a14(void)

{
  int unaff_EBP;
  
  FUN_10003357(*(int *)(unaff_EBP + -0x10) + 0x30,0x14,100,FUN_10002a90);
  return;
}


// ==== Unwind@10008a40 @ 10008a40 ====

void Unwind_10008a40(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008a46. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@10008a60 @ 10008a60 ====

void Unwind_10008a60(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008a66. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@10008a80 @ 10008a80 ====

void Unwind_10008a80(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008a86. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@10008aa0 @ 10008aa0 ====

void Unwind_10008aa0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008aa6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@10008ac0 @ 10008ac0 ====

void Unwind_10008ac0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008ac3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 8));
  return;
}


// ==== Unwind@10008ac9 @ 10008ac9 ====

void Unwind_10008ac9(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008acc. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@10008ae0 @ 10008ae0 ====

void Unwind_10008ae0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008ae3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 8));
  return;
}


// ==== Unwind@10008ae9 @ 10008ae9 ====

void Unwind_10008ae9(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008aec. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@10008b00 @ 10008b00 ====

void Unwind_10008b00(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008b03. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@10008b20 @ 10008b20 ====

void Unwind_10008b20(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008b26. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@10008b2c @ 10008b2c ====

void Unwind_10008b2c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008b32. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@10008b38 @ 10008b38 ====

void Unwind_10008b38(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008b3e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 0xc));
  return;
}


// ==== Unwind@10008b44 @ 10008b44 ====

void Unwind_10008b44(void)

{
  int unaff_EBP;
  
  FUN_10003357(*(int *)(unaff_EBP + -0x10) + 0x30,0x14,100,FUN_10002a90);
  return;
}


// ==== Unwind@10008b70 @ 10008b70 ====

void Unwind_10008b70(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008b73. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


