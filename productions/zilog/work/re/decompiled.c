// ==== FUN_00401040 @ 00401040 ====

float10 __cdecl FUN_00401040(float param_1,float param_2,float param_3,float param_4,float param_5)

{
  if (param_1 < param_2) {
    return (float10)param_4;
  }
  if (param_3 < param_1) {
    return (float10)param_5;
  }
  return (((float10)param_5 - (float10)param_4) * ((float10)param_1 - (float10)param_2)) /
         ((float10)param_3 - (float10)param_2) + (float10)param_4;
}


// ==== FUN_004010a0 @ 004010a0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_004010a0(void)

{
  int iVar1;
  undefined1 uVar2;
  undefined3 extraout_var;
  undefined3 extraout_var_00;
  uint uVar3;
  
  uVar2 = FUN_00407441(DAT_0041f1b4);
  DAT_0041f1d4 = CONCAT31(extraout_var,uVar2);
  uVar2 = FUN_0040745e(DAT_0041f1b4);
  DAT_0041f200 = CONCAT31(extraout_var_00,uVar2);
  uVar3 = FUN_0040747c(DAT_0041f1b4);
  _DAT_0041f1e8 = (double)uVar3 * _DAT_0041d0f8;
  DAT_0041f1d0 = DAT_0041f1d4 * 0x40 + DAT_0041f200;
  iVar1 = DAT_0041f200 + DAT_0041f1d4 * 100;
  DAT_0041f1a0 = (uint)*(byte *)(DAT_0041f214 + iVar1);
  _DAT_0041f190 = _DAT_0041e000 * _DAT_0041f1e8 - _DAT_0041f1f8;
  _DAT_0041e00c = (float)*(byte *)(DAT_0041f218 + iVar1);
  _DAT_0041f220 = _DAT_0041f1e8;
  return;
}


// ==== FUN_00401160 @ 00401160 ====

void FUN_00401160(void)

{
  FUN_00405c30();
  return;
}


// ==== FUN_00401170 @ 00401170 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_00401170(void)

{
  float fVar1;
  float fVar2;
  float fVar3;
  int *piVar4;
  char cVar5;
  ushort uVar6;
  short sVar7;
  ushort uVar8;
  undefined2 uVar9;
  short sVar10;
  INT_PTR IVar11;
  int *piVar12;
  uint *puVar13;
  uint *puVar14;
  void *pvVar15;
  int *piVar16;
  uint *puVar17;
  DWORD DVar18;
  int iVar19;
  undefined4 uVar20;
  undefined4 extraout_ECX;
  int iVar21;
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
  undefined4 extraout_ECX_13;
  undefined4 extraout_ECX_14;
  undefined4 extraout_ECX_15;
  undefined4 extraout_ECX_16;
  undefined4 extraout_ECX_17;
  undefined4 extraout_ECX_18;
  undefined4 extraout_ECX_19;
  undefined4 extraout_ECX_20;
  undefined4 extraout_ECX_21;
  undefined4 extraout_ECX_22;
  undefined4 extraout_ECX_23;
  undefined4 extraout_ECX_24;
  undefined4 extraout_ECX_25;
  undefined4 extraout_ECX_26;
  undefined4 extraout_ECX_27;
  undefined4 extraout_ECX_28;
  undefined4 extraout_ECX_29;
  undefined4 extraout_ECX_30;
  undefined4 extraout_ECX_31;
  undefined4 extraout_ECX_32;
  undefined4 extraout_ECX_33;
  undefined4 extraout_ECX_34;
  undefined4 extraout_ECX_35;
  undefined4 extraout_ECX_36;
  undefined4 extraout_ECX_37;
  undefined4 extraout_ECX_38;
  undefined4 extraout_ECX_39;
  undefined4 extraout_ECX_40;
  undefined4 extraout_ECX_41;
  undefined4 extraout_ECX_42;
  undefined4 extraout_ECX_43;
  undefined4 extraout_ECX_44;
  undefined4 extraout_ECX_45;
  undefined4 extraout_EDX;
  undefined4 extraout_EDX_00;
  undefined4 extraout_EDX_01;
  undefined4 extraout_EDX_02;
  undefined4 extraout_EDX_03;
  undefined4 extraout_EDX_04;
  undefined4 extraout_EDX_05;
  undefined4 extraout_EDX_06;
  int iVar22;
  undefined4 *puVar23;
  uint *puVar24;
  undefined4 *puVar25;
  float10 fVar26;
  float10 fVar27;
  float10 fVar28;
  float10 fVar29;
  float10 fVar30;
  float10 fVar31;
  float10 extraout_ST0;
  float10 extraout_ST0_00;
  float10 fVar32;
  float10 extraout_ST0_01;
  float10 extraout_ST0_02;
  float10 extraout_ST0_03;
  float10 extraout_ST0_04;
  float10 extraout_ST0_05;
  float10 extraout_ST0_06;
  float10 extraout_ST1;
  undefined8 uVar33;
  ushort uVar34;
  int iVar35;
  uint uVar36;
  uint uVar37;
  float local_318;
  float local_314;
  uint *local_310;
  float local_30c;
  float local_308;
  undefined4 local_304;
  undefined4 local_300;
  uint *local_2fc;
  undefined4 local_2f4;
  undefined4 local_2f0;
  uint *local_2ec;
  double local_2e8;
  float local_2e0;
  undefined4 *local_2dc;
  int local_2d8;
  uint *local_2d4;
  void *local_2d0;
  double local_2cc;
  int *local_2c4;
  void *local_2c0;
  uint *local_2bc;
  ushort *local_2b8;
  double local_2b4;
  double local_2ac;
  uint *local_2a4;
  int *local_2a0;
  int *local_29c;
  uint *local_298;
  uint *local_294;
  float local_290;
  float local_28c;
  undefined4 local_288;
  undefined4 local_284;
  uint *local_280;
  undefined4 local_278;
  undefined4 local_274;
  uint *local_270;
  uint *local_26c;
  int *local_268;
  double local_264;
  float local_25c;
  undefined4 uStack_258;
  uint *local_254;
  float local_250;
  float local_24c;
  undefined4 local_248;
  undefined4 local_244;
  undefined4 local_238;
  undefined4 local_234;
  int *local_230;
  double local_22c;
  int *local_224;
  int *local_220;
  int *local_21c;
  int *local_218;
  uint *local_214;
  double local_210;
  int *local_208;
  ushort *local_204;
  int *local_200;
  undefined4 *local_1fc;
  int *local_1f8;
  double local_1f4;
  double local_1ec;
  double local_1e4;
  double local_1dc;
  uint *local_1d4;
  uint *local_1d0;
  uint *local_1cc;
  int *local_1c8;
  double local_1c4;
  int *local_1bc;
  int *local_1b8;
  int *local_1b4;
  int *local_1b0;
  int *local_1ac;
  uint *local_1a8;
  int *local_1a4 [4];
  int *local_194 [4];
  int *local_184;
  int *local_180;
  int *local_17c;
  int *local_178 [4];
  int *local_168;
  int *local_164;
  int *local_160;
  int *local_15c;
  int *local_158;
  double local_154;
  undefined4 local_14c;
  undefined4 local_148;
  uint local_140;
  undefined4 local_13c;
  char local_134;
  undefined1 local_133;
  char local_9c;
  undefined1 local_9b;
  char local_68;
  undefined1 local_67;
  char local_34;
  undefined1 local_33;
  
  IVar11 = DialogBoxParamA((HINSTANCE)0x0,&DAT_00000065,(HWND)0x0,FUN_00404a90,0);
  if (IVar11 == 0) {
    return;
  }
  _DAT_0041f360 = &DAT_0041e018;
  DAT_0041f214 = FUN_00409e04(s_other_synchros_0041e01c);
  DAT_0041f218 = FUN_00409e04(s_other_nbvbls_0041e02c);
  piVar12 = FUN_00409e04(s_3d_cones3_mob_0041e03c);
  puVar13 = FUN_0040d3ec(piVar12);
  local_2ac = (double)CONCAT44(local_2ac._4_4_,puVar13);
  piVar12 = FUN_00409e04(s_3d_3b_2_mob_0041e04c);
  puVar14 = FUN_0040d3ec(piVar12);
  piVar12 = FUN_00409e04(s_3d_sph1024_mob_0041e058);
  local_1a8 = FUN_0040d3ec(piVar12);
  piVar12 = FUN_00409e04(s_3d_b2_mob_0041e068);
  local_1d4 = FUN_0040d3ec(piVar12);
  piVar12 = FUN_00409e04(s_3d_kph2_mob_0041e074);
  puVar13 = FUN_0040d3ec(piVar12);
  local_1ec = (double)CONCAT44(local_1ec._4_4_,puVar13);
  piVar12 = FUN_00409e04(s_3d_q1__mob_0041e080);
  puVar13 = FUN_0040d3ec(piVar12);
  local_1f4 = (double)CONCAT44(local_1f4._4_4_,puVar13);
  piVar12 = FUN_00409e04(s_3d_k_1_mob_0041e08c);
  local_214 = FUN_0040d3ec(piVar12);
  piVar12 = FUN_00409e04(s_3d_hexp_on2_mob_0041e098);
  local_2a4 = FUN_0040d3ec(piVar12);
  piVar12 = FUN_00409e04(s_3d_cyl_mob_0041e0a8);
  puVar13 = FUN_0040d3ec(piVar12);
  local_2cc = (double)CONCAT44(local_2cc._4_4_,puVar13);
  piVar12 = FUN_00409e04(s_3d_cub_tun2_mob_0041e0b4);
  local_2d4 = FUN_0040d3ec(piVar12);
  piVar12 = FUN_00409e04(s_3d_zilog1_mob_0041e0c4);
  local_1d0 = FUN_0040d3ec(piVar12);
  piVar12 = FUN_00409e04(s_3d_zilog1_o_mob_0041e0d4);
  local_1cc = FUN_0040d3ec(piVar12);
  DAT_0041e804 = operator_new(0x10000);
  DAT_0041e810 = operator_new(600000);
  FUN_00411827(extraout_ECX,extraout_EDX);
  pvVar15 = operator_new(0x100000);
  DAT_0041f1a4 = (int)pvVar15 + 0x3ffffU & 0xfffc0000;
  DAT_0041f1ac = DAT_0041f1a4 + 0x10000;
  iVar21 = DAT_0041f1a4 + 0x20000;
  local_2dc = (undefined4 *)(DAT_0041f1a4 + 0x30000);
  puVar13 = (uint *)(DAT_0041f1a4 + 0x40000);
  local_270 = (uint *)(DAT_0041f1a4 + 0x80000);
  local_2d8 = iVar21;
  local_26c = puVar13;
  local_204 = operator_new(0x20000);
  DAT_0041f1f0 = &local_14c;
  local_14c = 0x140;
  local_148 = 200;
  local_140 = DAT_0041f1a4;
  local_13c = 0;
  FUN_00404b80(iVar21);
  FUN_00404cc0();
  local_268 = FUN_00409e04(s_other_dummy_gfx_0041e0e4);
  FUN_00409e04(s_other_dummy32_gfx_0041e0f4);
  local_2bc = operator_new(0x31f8);
  local_2d0 = operator_new(0x2400);
  FUN_00404d20((int)local_2d0);
  local_1fc = operator_new(800);
  operator_new(0x500);
  local_2ec = operator_new(0x10000);
  FUN_00404ee0((int)local_2ec);
  uVar37 = 0x5e;
  uVar36 = 0x21;
  piVar12 = FUN_00409e04(s_fonts_sysf_gfx_0041e108);
  _DAT_0041f17c = FUN_0041038a((int)piVar12,uVar36,uVar37);
  uVar37 = 0x5e;
  uVar36 = 0x21;
  piVar12 = FUN_00409e04(s_fonts_verdana_gfx_0041e118);
  local_1f8 = FUN_0041038a((int)piVar12,uVar36,uVar37);
  uVar37 = 0x5e;
  uVar36 = 0x21;
  piVar12 = FUN_00409e04(s_fonts_verd_sm_gfx_0041e12c);
  local_298 = (uint *)FUN_0041038a((int)piVar12,uVar36,uVar37);
  uVar37 = 0x5e;
  uVar36 = 0x21;
  piVar12 = FUN_00409e04(s_fonts_cupertin_gfx_0041e140);
  local_218 = FUN_0041038a((int)piVar12,uVar36,uVar37);
  piVar12 = FUN_00409e04(s_textures_env1_gfx_0041e154);
  local_1dc = (double)CONCAT44(local_1dc._4_4_,piVar12);
  local_1b4 = FUN_00409e04(s_textures_max_t2_gfx_0041e168);
  local_208 = FUN_00409e04(s_textures_zilog2_gfx_0041e17c);
  piVar12 = FUN_00409e04(s_textures_silh_kol_gfx_0041e190);
  local_1b0 = FUN_00409e04(s_fullpics_simulcra_gfx_0041e1a8);
  local_1c8 = FUN_00409e04(s_fullpics_mask5_gfx_0041e1c0);
  local_200 = FUN_00409e04(s_fullpics_circles_gfx_0041e1d4);
  piVar16 = FUN_00409e04(s_textures_cone_kol_gfx_0041e1ec);
  local_22c = (double)CONCAT44(local_22c._4_4_,piVar16);
  piVar16 = FUN_00409e04(s_fullpics_truesimu_gfx_0041e204);
  local_210 = (double)CONCAT44(local_210._4_4_,piVar16);
  piVar16 = FUN_00409e04(s_fullpics_mask7_gfx_0041e21c);
  local_264 = (double)CONCAT44(local_264._4_4_,piVar16);
  FUN_00409e04(s_textures_env2_gfx_0041e230);
  local_21c = FUN_00409e04(s_textures_cityscap_gfx_0041e244);
  local_2c4 = FUN_00409e04(s_textures_plzm_gfx_0041e25c);
  local_1ac = FUN_00409e04(s_fullpics_spot_gfx_0041e270);
  piVar16 = FUN_00409e04(s_fullpics_mask2_gfx_0041e284);
  local_1e4 = (double)CONCAT44(local_1e4._4_4_,piVar16);
  local_1b8 = FUN_00409e04(s_smalpics_jp09_gfx_0041e298);
  piVar16 = FUN_00409e04(s_textures_pipesd_gfx_0041e2ac);
  local_2b4 = (double)CONCAT44(local_2b4._4_4_,piVar16);
  local_230 = FUN_00409e04(s_textures_pip_h_gfx_0041e2c0);
  local_224 = FUN_00409e04(s_textures_lites2_gfx_0041e2d4);
  local_194[0] = FUN_00409e04(s_smalpics_jp01_gfx_0041e2e8);
  local_194[1] = FUN_00409e04(s_smalpics_jp02_gfx_0041e2fc);
  local_194[2] = FUN_00409e04(s_smalpics_jp03_gfx_0041e310);
  local_194[3] = FUN_00409e04(s_smalpics_jp05_gfx_0041e324);
  local_184 = FUN_00409e04(s_smalpics_jp08_gfx_0041e338);
  local_180 = FUN_00409e04(s_smalpics_jp10_gfx_0041e34c);
  local_17c = FUN_00409e04(s_smalpics_jp11_gfx_0041e360);
  local_178[0] = FUN_00409e04(s_smalpics_jp13_gfx_0041e374);
  local_178[1] = FUN_00409e04(s_smalpics_jp14_gfx_0041e388);
  local_178[2] = FUN_00409e04(s_smalpics_jp15_gfx_0041e39c);
  local_178[3] = FUN_00409e04(s_smalpics_jp16_gfx_0041e3b0);
  local_168 = FUN_00409e04(s_smalpics_jp17_gfx_0041e3c4);
  local_164 = FUN_00409e04(s_smalpics_jp18_gfx_0041e3d8);
  local_160 = FUN_00409e04(s_smalpics_jp19_gfx_0041e3ec);
  local_15c = FUN_00409e04(s_smalpics_jp20_gfx_0041e400);
  local_158 = FUN_00409e04(s_smalpics_kielon_gfx_0041e414);
  local_29c = FUN_00409e04(s_fullpics_handdraw_gfx_0041e428);
  local_2a0 = FUN_00409e04(s_fullpics_hmask2_gfx_0041e440);
  local_1a4[0] = FUN_00409e04(s_smalpics_aph1_gfx_0041e454);
  local_1a4[1] = FUN_00409e04(s_smalpics_aph2_gfx_0041e468);
  local_1a4[2] = FUN_00409e04(s_smalpics_aph3_gfx_0041e47c);
  local_1a4[3] = FUN_00409e04(s_smalpics_aph4_gfx_0041e490);
  local_220 = FUN_00409e04(s_fullpics_stripe_gfx_0041e4a4);
  local_1bc = FUN_00409e04(s_textures_cityligh_gfx_0041e4b8);
  DAT_0041f1c4 = operator_new(0x3e800);
  puVar17 = operator_new(0x3e800);
  DAT_0041f1f0[2] = DAT_0041f1c4;
  local_2b8 = operator_new(0x2f000);
  DAT_0041f1bc = operator_new(80000);
  DAT_0041f1a8 = FUN_00404f60(local_2b8,DAT_0041f1bc,DAT_0041f1c4);
  local_2c0 = operator_new(0x40000);
  FUN_00409e04(s_pal_sc_0041e4d0);
  FUN_004051f0((int)local_2c0);
  FUN_004053b0(&DAT_0041e4d8,(undefined4 *)0x140,200);
  FUN_00407837(0x4052a0,0x4052e0,0x405310,0x405350,0x405390);
  FUN_00407499(0xac44);
  DAT_0041f1b4 = FUN_004070bb(0,0);
  FUN_004071ec((DWORD)DAT_0041f1b4,0);
  DVar18 = GetTickCount();
  uStack_258 = 0;
  DAT_0041f208 = (int)piVar12 + 0x16;
  _DAT_0041f1f8 = 0.0;
  local_30c = 160.0;
  local_308 = 100.0;
  local_304 = 0x40d00000;
  _DAT_0041f198 = (double)((float)DVar18 * _DAT_0041d348);
  local_300 = 0x430c0000;
  local_2fc = (uint *)local_2d8;
  local_2f4 = 5;
  local_2f0 = 3;
  uVar36 = *puVar14;
  local_25c = 0.0;
  local_310 = puVar14;
  FUN_0040af6b((int *)&local_310);
  FUN_0040b075((int *)local_310);
  _DAT_0041f1f8 = _DAT_0041f1e8 * _DAT_0041e000;
  while (DAT_0041f1d4 < 5) {
    FUN_004010a0();
    iVar21 = 64000;
    fVar26 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d340);
    fVar27 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d338 + fVar26);
    fVar26 = (float10)_DAT_0041d330;
    local_2e8 = (double)CONCAT44(local_2e8._4_4_,(float)(fVar27 * fVar26));
    fVar28 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d328);
    fVar29 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d320 + fVar28);
    fVar28 = (float10)_DAT_0041d330;
    fVar30 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d318);
    fVar31 = (float10)_DAT_0041f190;
    fVar32 = (float10)_DAT_0041d310;
    puVar14 = DAT_0041f1c4;
    for (; iVar21 != 0; iVar21 = iVar21 + -1) {
      *puVar14 = 0;
      puVar14 = puVar14 + 1;
    }
    fVar30 = (float10)fsin(fVar31 * fVar32 + fVar30);
    fVar32 = (float10)_DAT_0041d330;
    FUN_0040ab71((int *)&local_310,(float)(fVar27 * fVar26),(float)(fVar29 * fVar28),
                 (float)(fVar30 * fVar32));
    FUN_0040ad6a((int *)local_310,local_2e8._0_4_,(float)(fVar29 * fVar28),(float)(fVar30 * fVar32))
    ;
    fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),0.0,86.0,240.0,
                          0.0);
    local_2e0 = (float)fVar26;
    if (0x120 < DAT_0041f1d0) {
      fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),272.0,303.0,0.0
                            ,110.0);
      local_25c = (float)fVar26;
    }
    fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d300);
    fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d308 - fVar26);
    local_30c = (float)(fVar26 * (float10)_DAT_0041d2fc + (float10)local_25c +
                       (float10)_DAT_0041d2f8);
    fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d2e8);
    fVar26 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d2f0 - fVar26);
    local_308 = (float)(fVar26 * (float10)_DAT_0041d2fc + (float10)local_2e0 +
                       (float10)_DAT_0041d2e0);
    FUN_0040b148((int *)&local_310);
    local_2f4 = 5;
    FUN_0040b44b((int *)&local_310);
    uVar37 = DAT_0041f1d4 * 0x40 + DAT_0041f200;
    if ((int)uVar36 < (int)uVar37) {
      uVar37 = uVar36;
    }
    *local_310 = uVar37;
    local_2f4 = 9;
    FUN_0040b44b((int *)&local_310);
    *local_310 = uVar36;
    if (DAT_0041f1a0 == 1) {
      FUN_00410434(s_ugly__discrete_jumps_0041e524,10,0xaf,local_218);
    }
    fVar26 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d2d8);
    fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d2d0 + fVar26);
    uVar37 = ftol();
    FUN_004119d5(extraout_ECX_00,DAT_0041f1c4,(int)puVar17,(int)DAT_0041f1c4,uVar37);
    if (DAT_0041f1a0 == 2) {
      _DAT_0041f1cc = 50.0;
LAB_00401b75:
      uVar33 = ftol();
      FUN_00411851(extraout_ECX_01,(int)((ulonglong)uVar33 >> 0x20),(int)DAT_0041f1c4,(int)puVar17,
                   (uint)uVar33);
      FUN_00401160();
    }
    else {
      if (DAT_0041f1a0 == 3) {
        _DAT_0041f1cc = _DAT_0041f1cc - _DAT_0041e00c * _DAT_0041d330;
      }
      if (_DAT_0041f1cc < _DAT_0041d330) {
        _DAT_0041f1cc = 3.0;
      }
      if (DAT_0041f1a0 == 3) goto LAB_00401b75;
      FUN_00401160();
    }
  }
  puVar23 = local_2ec;
  puVar25 = local_2dc;
  for (iVar21 = 0x4000; iVar21 != 0; iVar21 = iVar21 + -1) {
    *puVar25 = *puVar23;
    puVar23 = puVar23 + 1;
    puVar25 = puVar25 + 1;
  }
  _DAT_0041f1f8 = _DAT_0041f1e8 * _DAT_0041e000;
  _DAT_0041f1b8 = -32.0;
  _DAT_0041f170 = 255.0;
  _DAT_0041f174 = 270.0;
  _DAT_0041f1cc = 0.0;
  DAT_0041f204 = 0.0;
  while (DAT_0041f1d4 < 0xe) {
    FUN_004010a0();
    fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),303.0,848.0,-32.0
                          ,1492.0);
    _DAT_0041f1b8 = (float)fVar26;
    uVar20 = extraout_ECX_02;
    if (DAT_0041f1d4 < 7) {
      fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),303.0,424.0,0.0
                            ,9.66);
      _DAT_0041f1cc = (float)fVar26;
      uVar20 = extraout_ECX_03;
    }
    if (8 < DAT_0041f1d4) {
      fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),545.0,787.0,
                            9.66,0.0);
      _DAT_0041f1cc = (float)fVar26;
      uVar20 = extraout_ECX_04;
    }
    FUN_004106a4(uVar20,local_1b0,DAT_0041f1c4,(int)local_1b0);
    puVar13 = local_2bc;
    if (_DAT_0041f1b8 < _DAT_0041d2c4) {
      FUN_004161ab(local_2bc);
      FUN_00412cba(local_2dc,extraout_EDX_00,(byte *)puVar17,local_2dc,(int *)puVar13);
      iVar21 = ftol();
      FUN_004110e0(extraout_ECX_05,DAT_0041f1c4,(int)DAT_0041f1c4,(int)puVar17,iVar21);
    }
    if (_DAT_0041d2c0 < _DAT_0041f1cc) {
      local_314 = 1.0;
      local_2ec = (undefined4 *)0x1400;
      do {
        iVar21 = local_2d8;
        puVar13 = local_2ec;
        local_318 = 0.0;
        local_2e8 = (double)(int)local_2ec;
        local_154 = (double)(int)local_2ec * _DAT_0041d2b8;
        local_1c4 = (double)(int)local_2ec * _DAT_0041d2b0;
        do {
          uVar6 = ftol();
          local_2ec = (uint *)((float)uVar6 * (float)_DAT_0041d2a0);
          fsin((float10)local_314 * (float10)_DAT_0041f190 * (float10)_DAT_0041d298 +
               (float10)local_318 + extraout_ST0);
          iVar22 = iVar21;
          puVar14 = DAT_0041f1c4;
          cVar5 = ftol();
          uVar36 = ftol();
          fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d278 + (float10)local_154);
          fsin((float10)local_318);
          uVar37 = ftol();
          fVar26 = (float10)fcos(extraout_ST0_00 - (float10)_DAT_0041f190 * (float10)_DAT_0041d300);
          fsin(((float10)_DAT_0041f190 * (float10)_DAT_0041d2e8 + (float10)local_1c4) - fVar26);
          fcos((float10)local_318);
          uVar33 = ftol();
          FUN_00414ec2(extraout_ECX_06,(int)((ulonglong)uVar33 >> 0x20),(uint)uVar33,uVar37,uVar36,
                       cVar5,iVar22,(int)puVar14);
          local_318 = local_318 + (float)_DAT_0041d268;
        } while (local_318 < (float)_DAT_0041d260);
        local_2ec = puVar13 + 0x3c0;
        local_314 = -local_314;
      } while ((int)local_2ec < 0x10000);
    }
    if (DAT_0041f1a0 == 1) {
      sprintf(&local_134,&DAT_0041e53c);
      DAT_0041f204 = 255.0;
    }
    if (DAT_0041f1a0 == 2) {
      sprintf(&local_134,&DAT_0041e550);
      DAT_0041f204 = 255.0;
    }
    DAT_0041f204 = DAT_0041f204 - _DAT_0041e00c * _DAT_0041d330;
    if (_DAT_0041d2c0 < DAT_0041f204) {
      local_133 = ftol();
      FUN_00410434(&local_134,2,10,local_218);
    }
    if (9 < DAT_0041f1d4) {
      fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),606.0,848.0,
                            255.0,-616.0);
      puVar13 = local_2bc;
      _DAT_0041f170 = (float)fVar26;
      FUN_00416322(local_2bc);
      uVar20 = extraout_ECX_07;
      if (_DAT_0041d2c0 < _DAT_0041f170) {
        puVar14 = puVar13 + 2;
        iVar21 = 0x1a;
        do {
          iVar22 = 0x29;
          do {
            uVar36 = ftol();
            *puVar14 = uVar36;
            puVar14 = puVar14 + 3;
            iVar22 = iVar22 + -1;
          } while (iVar22 != 0);
          iVar21 = iVar21 + -1;
          uVar20 = extraout_ECX_08;
          puVar13 = local_2bc;
        } while (iVar21 != 0);
      }
      uVar33 = FUN_00412cba(uVar20,local_2dc,(byte *)puVar17,local_2dc,(int *)puVar13);
      FUN_00411392(extraout_ECX_09,(int)((ulonglong)uVar33 >> 0x20),(int)DAT_0041f1c4,(int)puVar17);
    }
    if (0x33f < DAT_0041f1d0) {
      fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),787.0,848.0,
                            270.0,-26.0);
      _DAT_0041f174 = (float)fVar26;
      iVar21 = ftol();
      FUN_004110e0((int)local_1c8 + 0x16,DAT_0041f1c4,(int)DAT_0041f1c4,(int)local_1c8 + 0x16,iVar21
                  );
    }
    FUN_00401160();
    puVar13 = local_26c;
  }
  puVar14 = (uint *)((int)local_1b4 + 0x16);
  puVar24 = puVar13;
  for (iVar21 = 0x10000; iVar21 != 0; iVar21 = iVar21 + -1) {
    *puVar24 = *puVar14;
    puVar14 = puVar14 + 1;
    puVar24 = puVar24 + 1;
  }
  local_254 = (uint *)FUN_0040cc9c(0x1a,(int *)0x5,800.0);
  _DAT_0041f1f8 = _DAT_0041f1e8 * _DAT_0041e000;
  local_2f4 = 0;
  local_2f0 = 0;
  local_30c = 220.0;
  local_308 = 100.0;
  local_300 = 0x430c0000;
  local_304 = 0x40c00000;
  local_290 = 220.0;
  local_28c = 100.0;
  local_284 = 0x42c80000;
  local_288 = 0x40c00000;
  local_278 = 9;
  local_274 = 6;
  local_250 = 220.0;
  local_24c = 100.0;
  local_244 = 0x42c80000;
  local_248 = 0x40c00000;
  local_238 = 7;
  _DAT_0041f1cc = 10.0;
  _DAT_0041f1b8 = -32.0;
  local_2fc = puVar13;
  local_310 = local_1d4;
  local_294 = local_1a8;
  local_280 = (uint *)local_2d8;
  while (DAT_0041f1d4 < 0x13) {
    FUN_004010a0();
    FUN_004106a4(extraout_ECX_10,local_1ac,DAT_0041f1c4,(int)local_1ac);
    fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),848.0,1181.0,32.0
                          ,1298.0);
    _DAT_0041f1b8 = (float)fVar26;
    fVar26 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d340);
    fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d338 + fVar26);
    local_2e8 = (double)CONCAT44(local_2e8._4_4_,(float)(fVar26 * (float10)_DAT_0041d330));
    fVar26 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d328);
    fVar32 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d320 + fVar26);
    fVar26 = (float10)_DAT_0041d330;
    fVar28 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d318);
    fVar27 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d310 + fVar28);
    fVar28 = (float10)_DAT_0041d330;
    FUN_0040a298((int *)local_310);
    FUN_0040ab71((int *)&local_310,local_2e8._0_4_,(float)(fVar32 * fVar26),(float)(fVar27 * fVar28)
                );
    FUN_0040af6b((int *)&local_310);
    FUN_0040b075((int *)local_310);
    fVar29 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d250);
    fVar29 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d2f0 - fVar29);
    local_30c = (float)(fVar29 * (float10)_DAT_0041d2fc + (float10)_DAT_0041d270);
    fVar29 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d240);
    fVar29 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d248 - fVar29);
    local_308 = (float)(fVar29 * (float10)_DAT_0041d2fc + (float10)_DAT_0041d2e0);
    FUN_0040a298((int *)local_294);
    FUN_0040ab71((int *)&local_294,local_2e8._0_4_,(float)(fVar32 * fVar26),(float)(fVar27 * fVar28)
                );
    local_290 = local_30c;
    local_28c = local_308;
    local_250 = local_30c;
    local_24c = local_308;
    FUN_0040b148((int *)&local_310);
    FUN_0040b148((int *)&local_294);
    FUN_0040a298((int *)local_254);
    FUN_0040b148((int *)&local_254);
    FUN_0040bec7((int *)&local_294,17.0);
    FUN_0040c2a6((int *)&local_310);
    uVar37 = 0x4600;
    iVar21 = local_2d8;
    puVar14 = DAT_0041f1c4;
    uVar36 = ftol();
    uVar33 = ftol();
    FUN_0041479c(extraout_ECX_11,(int)((ulonglong)uVar33 >> 0x20),(uint)uVar33,uVar36,uVar37,iVar21,
                 (int)puVar14);
    FUN_0040b44b((int *)&local_254);
    iVar22 = ftol();
    uVar36 = 0xff00;
    iVar21 = iVar22;
    uVar33 = ftol();
    FUN_00413fdb(extraout_ECX_12,(int)((ulonglong)uVar33 >> 0x20),0,iVar22,(int)uVar33,iVar21,uVar36
                );
    iVar22 = ftol();
    uVar36 = 0xff;
    iVar35 = 0x13f0000;
    iVar21 = iVar22;
    uVar33 = ftol();
    FUN_00413fdb(extraout_ECX_13,(int)((ulonglong)uVar33 >> 0x20),(int)uVar33,iVar22,iVar35,iVar21,
                 uVar36);
    iVar21 = ftol();
    uVar36 = 0xff00;
    uVar33 = ftol();
    FUN_00413fdb(extraout_ECX_14,(int)((ulonglong)uVar33 >> 0x20),iVar21,0,iVar21,(int)uVar33,uVar36
                );
    iVar22 = ftol();
    uVar36 = 0xff;
    iVar35 = 0xc70000;
    iVar21 = iVar22;
    uVar33 = ftol();
    FUN_00413fdb(extraout_ECX_15,(int)((ulonglong)uVar33 >> 0x20),iVar22,(int)uVar33,iVar21,iVar35,
                 uVar36);
    FUN_0040c40c((int *)&local_310);
    FUN_0040c14f((int *)&local_294,17.0);
    if (DAT_0041f1a0 == 1) {
      FUN_004106f2(DAT_0041f1c4,extraout_EDX_01,DAT_0041f1c4,(int)local_1b8);
    }
    if (_DAT_0041f1b8 < _DAT_0041d2c4) {
      iVar21 = ftol();
      FUN_004110e0(extraout_ECX_16,local_1e4._0_4_ + 0x16,(int)DAT_0041f1c4,local_1e4._0_4_ + 0x16,
                   iVar21);
    }
    FUN_00401160();
  }
  local_2ec = (uint *)(local_1dc._0_4_ + 0x16);
  puVar14 = local_2ec;
  puVar24 = local_270;
  for (iVar21 = 0x10000; iVar21 != 0; iVar21 = iVar21 + -1) {
    *puVar24 = *puVar14;
    puVar14 = puVar14 + 1;
    puVar24 = puVar24 + 1;
  }
  local_2f4 = 0;
  local_2f0 = 0;
  local_310 = local_1ec._0_4_;
  local_30c = 30.0;
  local_308 = 100.0;
  local_300 = 0x430c0000;
  local_304 = 0x40800000;
  local_2fc = local_270;
  FUN_00404e00(local_204,(int)local_230 + 0x16);
  _DAT_0041f1f8 = _DAT_0041f1e8 * _DAT_0041e000;
  _DAT_0041f1b8 = -10.0;
  _DAT_0041f1cc = 0.0;
  if (DAT_0041f1d4 < 0x17) {
    local_224 = (int *)((int)local_224 + 0x16);
    local_230 = (int *)(local_2b4._0_4_ + 0x16);
    do {
      piVar12 = local_208;
      FUN_004010a0();
      fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d230);
      iVar21 = ftol();
      local_2b4 = (double)CONCAT44(local_2b4._4_4_,iVar21 << 8);
      fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d220);
      sVar7 = ftol();
      FUN_004116b0(local_224,local_230,(int)puVar13,local_230,local_224,local_204,sVar7);
      puVar14 = local_2bc;
      FUN_00415f2d(local_2bc);
      FUN_004120bc(extraout_ECX_17,extraout_EDX_02,DAT_0041f1c4,(int)puVar13,(int *)puVar14);
      iVar21 = -10;
      local_318 = -NAN;
      local_2e8 = (double)CONCAT44(local_2e8._4_4_,0xfffffff6);
      do {
        local_1ec = (double)(int)local_318;
        local_314 = 0.0;
        do {
          uVar36 = ftol();
          uVar36 = (uint)*(byte *)((int)local_314 + (uVar36 & 0x7f) * 0x14 + 0x16 + (int)piVar12);
          local_2b4 = (double)CONCAT44(local_2b4._4_4_,uVar36);
          if (uVar36 != 0xff) {
            local_1e4 = (double)(int)local_314;
            local_1dc = (double)(int)local_314 * _DAT_0041d2d0;
            iVar22 = local_2d8;
            puVar13 = DAT_0041f1c4;
            uVar37 = ftol();
            cVar5 = (char)uVar36;
            fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d208 + extraout_ST0_01
                                  );
            fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d268 + fVar26 + (float10)local_1dc);
            uVar36 = ftol();
            fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d1f8 + extraout_ST0_02
                                  );
            fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d250 + fVar26 + (float10)local_1dc);
            uVar33 = ftol();
            FUN_004152e2(extraout_ECX_18,(int)((ulonglong)uVar33 >> 0x20),(uint)uVar33,uVar36,uVar37
                         ,cVar5,iVar22,(int)puVar13);
          }
          local_314 = (float)((int)local_314 + 3);
        } while ((int)local_314 < 0x14);
        iVar21 = iVar21 + 10;
        local_318 = (float)((int)local_318 + 2);
        local_2e8 = (double)CONCAT44(local_2e8._4_4_,iVar21);
      } while (iVar21 < 0xd2);
      fVar26 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d268);
      fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d300 + fVar26);
      local_2e8 = (double)CONCAT44(local_2e8._4_4_,(float)(fVar26 * (float10)_DAT_0041d2b0));
      fVar27 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d318);
      fVar28 = (float10)_DAT_0041d2b8;
      fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d250);
      fVar29 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d1e0 + fVar26);
      fVar32 = (float10)_DAT_0041d2b0;
      fVar26 = (float10)_DAT_0041d1d8;
      FUN_0040a4be((int *)local_310,60.0);
      FUN_0040ab71((int *)&local_310,local_2e8._0_4_,(float)(fVar27 * fVar28),
                   (float)(fVar29 * fVar32 + fVar26));
      FUN_0040af6b((int *)&local_310);
      FUN_0040b075((int *)local_310);
      FUN_0040b148((int *)&local_310);
      FUN_0040b44b((int *)&local_310);
      FUN_0040c7f1((int *)local_310,0.1);
      local_2f4 = 6;
      local_2f0 = 5;
      FUN_0040b44b((int *)&local_310);
      local_2f4 = 0;
      local_2f0 = 0;
      if ((DAT_0041f1a0 & 0xf) != 0) {
        FUN_004106f2(extraout_ECX_19,local_194[DAT_0041f1a0 & 7],DAT_0041f1c4,
                     (int)local_194[DAT_0041f1a0 & 7]);
      }
      fsin((float10)_DAT_0041f190 + (float10)_DAT_0041f190);
      fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d1d0);
      if ((DAT_0041f1a0 & 0x10) != 0) {
        pvVar15 = local_2d0;
        iVar22 = ftol();
        iVar21 = DAT_0041f1d4;
        local_2b4._0_4_ = (DAT_0041f1d4 * 5 + 0x1e) * 2;
        iVar35 = ftol();
        iVar19 = ftol();
        local_2b4 = (double)CONCAT44(local_2b4._4_4_,iVar21 * 10);
        uVar33 = ftol();
        FUN_004114b4(DAT_0041f1c4,(int)((ulonglong)uVar33 >> 0x20),(int)DAT_0041f1c4,(int)uVar33,
                     iVar19,iVar35,iVar22,(int)pvVar15);
      }
      if (DAT_0041f1d4 < 0x15) {
        FUN_00401160();
      }
      else {
        fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),1303.0,1328.0
                              ,0.0,1.0);
        _DAT_0041f1cc = (float)fVar26;
        if ((float10)_DAT_0041d1c8 < fVar26) {
          _DAT_0041f1cc = 1.0;
        }
        local_318 = 0.0;
        puVar23 = local_1fc;
        do {
          fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d1b8);
          fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d1c0 - fVar26);
          fcos((float10)(int)local_318 * (float10)_DAT_0041d1a8);
          uVar20 = ftol();
          *puVar23 = uVar20;
          local_318 = (float)((int)local_318 + 1);
          puVar23 = puVar23 + 1;
        } while ((int)local_318 < 200);
        FUN_00411b87(extraout_ECX_20,(uint)local_1fc,(int)puVar17,DAT_0041f1c4,local_1fc);
        FUN_00401160();
      }
      puVar13 = local_26c;
    } while (DAT_0041f1d4 < 0x17);
  }
  puVar14 = local_2ec;
  puVar24 = puVar13;
  for (iVar21 = 0x10000; iVar21 != 0; iVar21 = iVar21 + -1) {
    *puVar24 = *puVar14;
    puVar14 = puVar14 + 1;
    puVar24 = puVar24 + 1;
  }
  local_310 = local_1f4._0_4_;
  local_30c = 160.0;
  local_308 = 130.0;
  local_300 = 0x430c0000;
  local_304 = 0x40c00000;
  local_2f4 = 1;
  local_2f0 = 0;
  local_2fc = puVar13;
  FUN_0040c615((int *)local_1f4._0_4_,0x100,0x100);
  FUN_0040af6b((int *)&local_310);
  FUN_0040b075((int *)local_310);
  _DAT_0041f1f8 = _DAT_0041f1e8 * _DAT_0041e000;
  _DAT_0041f1cc = 0.0;
  if (DAT_0041f1d4 < 0x1b) {
    local_264 = (double)CONCAT44(local_264._4_4_,local_264._0_4_ + 0x16);
    do {
      FUN_004010a0();
      iVar21 = local_210._0_4_;
      uVar33 = FUN_004106a4(extraout_ECX_21,DAT_0041f1c4,DAT_0041f1c4,local_210._0_4_);
      FUN_004106a4(extraout_ECX_22,(int)((ulonglong)uVar33 >> 0x20),puVar17,iVar21);
      local_2f4 = 1;
      fVar26 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d340);
      fVar32 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d338 + fVar26);
      local_2e8 = (double)CONCAT44(local_2e8._4_4_,(float)(fVar32 * (float10)_DAT_0041d330));
      fVar26 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d328);
      fVar27 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d320 + fVar26);
      fVar26 = (float10)_DAT_0041d330;
      fVar28 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d318);
      fVar29 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d310 + fVar28);
      fVar28 = (float10)_DAT_0041d330;
      FUN_0040ab71((int *)&local_310,(float)(fVar32 * (float10)_DAT_0041d330),
                   (float)(fVar27 * fVar26),(float)(fVar29 * fVar28));
      FUN_0040ad6a((int *)local_310,local_2e8._0_4_,(float)(fVar27 * fVar26),
                   (float)(fVar29 * fVar28));
      local_30c = (float)((float10)_DAT_0041d198 - (float10)_DAT_0041f190);
      FUN_0040b148((int *)&local_310);
      FUN_0040b44b((int *)&local_310);
      puVar14 = DAT_0041f1c4;
      local_2f4 = 5;
      DAT_0041f1c4 = puVar17;
      FUN_0040b44b((int *)&local_310);
      DAT_0041f1c4 = puVar14;
      sprintf(&local_134,&DAT_0041e564,DAT_0041f200 * DAT_0041f1d4,DAT_0041f1d4 - DAT_0041f200,
              DAT_0041f200 + DAT_0041f1d4);
      fsin((float10)_DAT_0041f190);
      local_133 = ftol();
      FUN_00410434(&local_134,2,10,local_218);
      FUN_00411312(DAT_0041f1c4,extraout_EDX_03,(int)DAT_0041f1c4,(int)puVar17,local_264._0_4_);
      uVar20 = extraout_ECX_23;
      if (0x6a0 < DAT_0041f1d0) {
        fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),1636.0,1658.0
                              ,0.0,90.0);
        _DAT_0041f1cc = (float)fVar26;
        uVar20 = extraout_ECX_24;
      }
      if (_DAT_0041d18c < _DAT_0041f1cc) {
        _DAT_0041f1cc = 90.0;
      }
      if ((DAT_0041f1a0 & 0xf) != 0) {
        FUN_004109ba(uVar20,local_178[DAT_0041f1a0 & 7],DAT_0041f1c4,
                     (int)local_178[DAT_0041f1a0 & 7]);
      }
      fsin((float10)_DAT_0041f190 + (float10)_DAT_0041f190);
      fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d1d0);
      if ((DAT_0041f1a0 & 0x10) != 0) {
        pvVar15 = local_2d0;
        iVar21 = ftol();
        iVar22 = ftol();
        iVar35 = ftol();
        iVar19 = ftol();
        FUN_004114b4(extraout_ECX_25,DAT_0041f1c4,(int)DAT_0041f1c4,iVar19,iVar35,iVar22,iVar21,
                     (int)pvVar15);
      }
      if (_DAT_0041f1cc <= _DAT_0041d330) {
        FUN_00401160();
      }
      else {
        uVar33 = ftol();
        FUN_004119d5(extraout_ECX_26,(int)((ulonglong)uVar33 >> 0x20),(int)puVar17,(int)DAT_0041f1c4
                     ,(uint)uVar33);
        FUN_00401160();
      }
    } while (DAT_0041f1d4 < 0x1b);
  }
  DAT_0041f208 = local_22c._0_4_ + 0x16;
  puVar14 = local_2ec;
  puVar24 = puVar13;
  for (iVar21 = 0x10000; iVar21 != 0; iVar21 = iVar21 + -1) {
    *puVar24 = *puVar14;
    puVar14 = puVar14 + 1;
    puVar24 = puVar24 + 1;
  }
  _DAT_0041f1f8 = _DAT_0041f1e8 * _DAT_0041e000;
  local_30c = 160.0;
  local_308 = 100.0;
  local_300 = 0x430c0000;
  local_304 = 0x40400000;
  local_2f4 = 9;
  local_2f0 = 3;
  local_2e0 = 0.0;
  DAT_0041f204 = 255.0;
  local_310 = local_2ac._0_4_;
  local_2fc = (uint *)local_2d8;
  while (DAT_0041f1d4 < 0x1f) {
    FUN_004010a0();
    uVar20 = extraout_ECX_27;
    if (0x7b0 < DAT_0041f1d0) {
      fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),1893.0,1908.0,
                            0.0,30.0);
      local_2e0 = (float)fVar26;
      DAT_0041f204 = DAT_0041f204 - _DAT_0041e00c * _DAT_0041d294;
      uVar20 = extraout_ECX_28;
      if (DAT_0041f204 < _DAT_0041d2c0) {
        DAT_0041f204 = 0.0;
      }
    }
    FUN_004106a4(uVar20,local_200,DAT_0041f1c4,(int)local_200);
    local_308 = _DAT_0041d2e0 - local_2e0 * local_2e0;
    fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d300);
    local_2e8 = (double)CONCAT44(local_2e8._4_4_,(float)(fVar26 * (float10)_DAT_0041d2d8));
    fVar32 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d2e8);
    fVar26 = (float10)_DAT_0041d2d8;
    fVar27 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d1e0);
    fVar28 = (float10)_DAT_0041d2d8;
    FUN_0040a6e5((int *)local_310);
    local_2f4 = 0;
    FUN_0040ab71((int *)&local_310,local_2e8._0_4_,(float)(fVar32 * fVar26),(float)(fVar27 * fVar28)
                );
    local_2f4 = 9;
    FUN_0040b148((int *)&local_310);
    FUN_0040b44b((int *)&local_310);
    FUN_0040d0f3((int *)local_310);
    uVar8 = ftol();
    uVar34 = uVar8 << 8;
    iVar22 = ftol();
    local_2ac._0_4_ = (uint *)iVar22;
    uVar6 = uVar34;
    iVar35 = ftol();
    iVar21 = (int)local_2ac._0_4_;
    uVar33 = ftol();
    FUN_00413d11(extraout_ECX_29,(int)((ulonglong)uVar33 >> 0x20),(int)uVar33,iVar21,iVar35,iVar22,
                 uVar6);
    iVar22 = ftol();
    local_2ac = (double)CONCAT44(local_2ac._4_4_,iVar22);
    uVar6 = uVar8;
    iVar35 = ftol();
    iVar21 = (int)local_2ac._0_4_;
    uVar33 = ftol();
    FUN_00413d11(extraout_ECX_30,(int)((ulonglong)uVar33 >> 0x20),(int)uVar33,iVar21,iVar35,iVar22,
                 uVar6);
    local_2d0 = (void *)ftol();
    uVar6 = uVar34;
    iVar21 = ftol();
    pvVar15 = local_2d0;
    uVar33 = ftol();
    FUN_00413d11(extraout_ECX_31,(int)((ulonglong)uVar33 >> 0x20),(int)local_2d0,(int)uVar33,
                 (int)pvVar15,iVar21,uVar6);
    local_2d0 = (void *)ftol();
    uVar6 = uVar8;
    iVar21 = ftol();
    pvVar15 = local_2d0;
    iVar22 = ftol();
    FUN_00413d11(extraout_ECX_32,local_2d0,(int)local_2d0,iVar22,(int)pvVar15,iVar21,uVar6);
    uVar6 = uVar8;
    iVar21 = ftol();
    iVar22 = ftol();
    iVar35 = ftol();
    uVar33 = ftol();
    FUN_00413d11(extraout_ECX_33,(int)((ulonglong)uVar33 >> 0x20),(int)uVar33,iVar35,iVar22,iVar21,
                 uVar6);
    uVar6 = uVar34;
    iVar21 = ftol();
    iVar22 = ftol();
    iVar35 = ftol();
    uVar33 = ftol();
    FUN_00413d11(extraout_ECX_34,(int)((ulonglong)uVar33 >> 0x20),(int)uVar33,iVar35,iVar22,iVar21,
                 uVar6);
    iVar21 = ftol();
    iVar22 = ftol();
    iVar35 = ftol();
    uVar33 = ftol();
    FUN_00413d11(extraout_ECX_35,(int)((ulonglong)uVar33 >> 0x20),(int)uVar33,iVar35,iVar22,iVar21,
                 uVar8);
    iVar21 = ftol();
    iVar22 = ftol();
    iVar35 = ftol();
    uVar33 = ftol();
    FUN_00413d11(extraout_ECX_36,(int)((ulonglong)uVar33 >> 0x20),(int)uVar33,iVar35,iVar22,iVar21,
                 uVar34);
    FUN_00401160();
  }
  puVar14 = local_2ec;
  puVar24 = puVar13;
  for (iVar21 = 0x10000; iVar21 != 0; iVar21 = iVar21 + -1) {
    *puVar24 = *puVar14;
    puVar14 = puVar14 + 1;
    puVar24 = puVar24 + 1;
  }
  puVar14 = (uint *)((int)local_21c + 0x16);
  puVar24 = local_270;
  for (iVar21 = 0x10000; iVar21 != 0; iVar21 = iVar21 + -1) {
    *puVar24 = *puVar14;
    puVar14 = puVar14 + 1;
    puVar24 = puVar24 + 1;
  }
  FUN_00404c80(puVar13);
  FUN_00404c80(local_270);
  local_310 = local_214;
  local_30c = 220.0;
  local_308 = 100.0;
  local_300 = 0x430c0000;
  local_304 = 0x40c00000;
  local_2f4 = 2;
  local_2f0 = 0;
  local_2fc = puVar13;
  FUN_0040c615((int *)local_214,0x100,0x100);
  _DAT_0041f1f8 = _DAT_0041f1e8 * _DAT_0041e000;
  DAT_0041f204 = 0.0;
  while (DAT_0041f1d4 < 0x23) {
    FUN_004010a0();
    DAT_0041f204 = _DAT_0041e00c * (float)_DAT_0041d0f8 + DAT_0041f204;
    if (_DAT_0041d1c8 < DAT_0041f204) {
      DAT_0041f204 = 1.0;
    }
    fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),1908.0,1934.0,
                          -200.0,0.0);
    local_2e0 = (float)fVar26;
    if ((float10)_DAT_0041d2c0 < fVar26) {
      local_2e0 = 0.0;
    }
    FUN_004106a4(local_200,DAT_0041f1c4,DAT_0041f1c4,(int)local_200);
    uVar36 = ftol();
    puVar14 = local_2bc;
    puVar23 = (undefined4 *)((uVar36 & 0xff) * 0x100 + 0x16 + (int)local_2c4);
    puVar25 = local_2dc;
    for (iVar21 = 0x40; iVar21 != 0; iVar21 = iVar21 + -1) {
      *puVar25 = *puVar23;
      puVar23 = puVar23 + 1;
      puVar25 = puVar25 + 1;
    }
    FUN_004136e6(local_2bc);
    FUN_004133bd(local_268,extraout_EDX_04,(byte *)((int)local_268 + 0x16),local_2dc,(int *)puVar14)
    ;
    FUN_00410b3e(extraout_ECX_37,local_268,DAT_0041f1c4,(int)local_268);
    fVar26 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d340);
    fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d338 + fVar26);
    local_2e8 = (double)CONCAT44(local_2e8._4_4_,(float)(fVar26 * (float10)_DAT_0041d330));
    fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d300);
    fVar26 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d328 + fVar26);
    fVar32 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d178 + fVar26);
    fVar26 = (float10)_DAT_0041d330;
    fVar28 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d318);
    fVar27 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d170 + fVar28);
    fVar28 = (float10)_DAT_0041d330;
    fVar29 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d2d0);
    fVar29 = (float10)fsin(fVar29 + (float10)_DAT_0041f190 * (float10)_DAT_0041d300);
    FUN_0040a4be((int *)local_310,
                 (float)((fVar29 * fVar29 + (float10)_DAT_0041d1c8) * (float10)_DAT_0041d168));
    FUN_0040ab71((int *)&local_310,local_2e8._0_4_,(float)(fVar32 * fVar26),(float)(fVar27 * fVar28)
                );
    FUN_0040af6b((int *)&local_310);
    FUN_0040b075((int *)local_310);
    local_304 = 0x40c00000;
    fVar26 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d160);
    fVar26 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d1e0 - fVar26);
    fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d158 + fVar26);
    local_30c = (float)((fVar26 * (float10)_DAT_0041d204 + (float10)_DAT_0041d150) *
                       (float10)_DAT_0041d148);
    fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d140);
    fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d218 - fVar26);
    fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d138 + fVar26);
    local_308 = (float)((fVar26 * (float10)_DAT_0041d204 + (float10)_DAT_0041d130) *
                        (float10)_DAT_0041d128 + (float10)local_2e0);
    FUN_0040b148((int *)&local_310);
    FUN_0040b44b((int *)&local_310);
    local_2f4 = 5;
    local_304 = 0x40a66666;
    FUN_0040b148((int *)&local_310);
    FUN_0040b44b((int *)&local_310);
    local_2f4 = 2;
    FUN_00401160();
  }
  local_310 = (uint *)FUN_0040cde3(10,10,6,50.0);
  local_30c = 160.0;
  local_308 = 100.0;
  local_300 = 0x430c0000;
  local_304 = 0x40600000;
  local_2f4 = 8;
  DAT_0041f204 = 0.6;
  puVar14 = puVar17 + 16000;
  for (iVar21 = 16000; iVar21 != 0; iVar21 = iVar21 + -1) {
    *puVar14 = 0;
    puVar14 = puVar14 + 1;
  }
  _DAT_0041f1f8 = _DAT_0041f1e8 * _DAT_0041e000;
  while (DAT_0041f1d4 < 0x29) {
    FUN_004010a0();
    uVar36 = ftol();
    puVar14 = local_2bc;
    puVar23 = (undefined4 *)((uVar36 & 0xff) * 0x100 + 0x16 + (int)local_2c4);
    puVar25 = local_2dc;
    for (iVar21 = 0x40; iVar21 != 0; iVar21 = iVar21 + -1) {
      *puVar25 = *puVar23;
      puVar23 = puVar23 + 1;
      puVar25 = puVar25 + 1;
    }
    FUN_00413827(local_2bc);
    uVar33 = FUN_00413096(extraout_ECX_38,local_2dc,puVar17,local_2dc,(int *)puVar14);
    iVar21 = (int)local_268 + 0x16;
    FUN_00411fe4(local_268,(int)((ulonglong)uVar33 >> 0x20),iVar21,(int)puVar17,local_2b8,6);
    FUN_0041171f(extraout_ECX_39,local_2c0,(int)DAT_0041f1c4,iVar21,(int)puVar17,(int)local_2c0);
    FUN_00410434(&DAT_0041e580,10,10,(int *)local_298);
    fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d300);
    local_2e8 = (double)CONCAT44(local_2e8._4_4_,(float)(fVar26 * (float10)_DAT_0041d2d8));
    fVar32 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d2e8);
    fVar26 = (float10)_DAT_0041d2d8;
    fVar27 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d1e0);
    fVar28 = (float10)_DAT_0041d2d8;
    FUN_0040a3a2((int *)local_310);
    if (0xa30 < DAT_0041f1d0) {
      DAT_0041f204 = _DAT_0041e00c * (float)_DAT_0041d300 + DAT_0041f204;
    }
    FUN_0040c877((int *)local_310,DAT_0041f204);
    local_2f4 = 0;
    FUN_0040ab71((int *)&local_310,local_2e8._0_4_,(float)(fVar32 * fVar26),(float)(fVar27 * fVar28)
                );
    local_2f4 = 8;
    FUN_0040b148((int *)&local_310);
    FUN_0040b44b((int *)&local_310);
    FUN_00401160();
  }
  puVar14 = (uint *)((int)local_29c + 0x16);
  puVar24 = puVar13;
  for (iVar21 = 64000; iVar21 != 0; iVar21 = iVar21 + -1) {
    *puVar24 = *puVar14;
    puVar14 = puVar14 + 1;
    puVar24 = puVar24 + 1;
  }
  FUN_0040c959((int *)local_2a4);
  local_2f4 = 4;
  local_2f0 = 4;
  local_310 = local_2a4;
  local_30c = 160.0;
  local_308 = 99.0;
  local_300 = 0x43340000;
  local_304 = 0x3f2a7efa;
  local_294 = local_2cc._0_4_;
  local_290 = 90.0;
  local_28c = 100.0;
  local_288 = 0x40900000;
  local_284 = 0x43340000;
  local_280 = (uint *)local_2d8;
  local_278 = 9;
  local_274 = 0;
  local_2fc = puVar13;
  FUN_0040c615((int *)local_2a4,0x140,200);
  local_250 = 90.0;
  local_254 = local_2d4;
  local_24c = 100.0;
  local_244 = 0x430c0000;
  local_248 = 0x40600000;
  local_238 = 6;
  local_234 = 5;
  FUN_0040c6ee((int *)local_2d4);
  _DAT_0041f1b8 = 260.0;
  _DAT_0041f1cc = 20.0;
  _DAT_0041f1c0 = 2.0;
  DAT_0041f204 = 0.0;
  piVar12 = local_2a0;
  do {
    if (0x30 < DAT_0041f1d4) {
      puVar14 = local_2ec;
      puVar17 = puVar13;
      for (iVar21 = 64000; iVar21 != 0; iVar21 = iVar21 + -1) {
        *puVar17 = *puVar14;
        puVar14 = puVar14 + 1;
        puVar17 = puVar17 + 1;
      }
      local_30c = 90.0;
      local_308 = 100.0;
      local_300 = 0x430c0000;
      local_304 = 0x40600000;
      local_2f4 = 6;
      local_2f0 = 5;
      local_310 = local_2d4;
      local_2fc = puVar13;
      FUN_0040c6ee((int *)local_2d4);
      local_25c = 0.0;
      DAT_0041f204 = 0.0;
      while (DAT_0041f1d4 < 0x33) {
        FUN_004010a0();
        FUN_004106a4(extraout_ECX_42,local_220,DAT_0041f1c4,(int)local_220);
        if (0xc80 < DAT_0041f1d0) {
          fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),3059.0,
                                3120.0,0.0,-218.0);
          local_25c = (float)fVar26;
        }
        local_30c = local_25c + _DAT_0041d18c;
        if ((DAT_0041f1d0 < 0xc61) &&
           (DAT_0041f204 = DAT_0041f204 + (float)_DAT_0041d250, _DAT_0041d1c8 < DAT_0041f204)) {
          DAT_0041f204 = 1.0;
        }
        if ((0xc9f < DAT_0041f1d0) &&
           (DAT_0041f204 = DAT_0041f204 - (float)_DAT_0041d250, DAT_0041f204 < _DAT_0041d2c0)) {
          DAT_0041f204 = 0.0;
        }
        fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d300);
        local_2e8 = (double)CONCAT44(local_2e8._4_4_,(float)(fVar26 * (float10)_DAT_0041d2b8));
        fVar27 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d2e8);
        fVar28 = (float10)_DAT_0041d2b8;
        fVar29 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d1e0);
        fVar32 = (float10)_DAT_0041d2b8;
        fVar26 = (float10)_DAT_0041d1d8;
        FUN_0040a5e7((int *)local_310);
        local_2f4 = 0;
        FUN_0040ab71((int *)&local_310,local_2e8._0_4_,(float)(fVar27 * fVar28),
                     (float)(fVar29 * fVar32 + fVar26));
        local_2f4 = 6;
        FUN_0040b148((int *)&local_310);
        FUN_0040c572((int *)&local_310);
        FUN_0040b44b((int *)&local_310);
        local_2d4 = (uint *)0xfffffffe;
        local_2c4 = (int *)0xfffffff6;
        do {
          local_2cc = (double)CONCAT44(local_2cc._4_4_,(int)local_2c4 + 5);
          local_298 = (uint *)((int)local_2d4 + 1);
          local_1f4 = (double)(int)local_2d4;
          local_1c4 = (double)(int)local_2d4 + _DAT_0041d1b0;
          local_29c = (int *)0x0;
          local_2a0 = (int *)0x0;
          local_21c = (int *)(float)((int)local_2c4 + 5);
          local_2b4 = (double)(int)local_298 * _DAT_0041d2d0;
          local_2c0 = (void *)(float)(int)local_2c4;
          local_264 = local_1f4 * _DAT_0041d2d0;
          do {
            piVar16 = local_29c;
            piVar12 = local_2a0;
            uVar36 = ftol();
            piVar4 = local_208;
            iVar21 = (int)(piVar16 + (uVar36 & 0x7f) * 5) + (int)local_208;
            local_2cc._0_4_ =
                 (uint *)(uint)*(byte *)((int)(piVar16 + (uVar36 & 0x7f) * 5) + 0x16 +
                                        (int)local_208);
            local_214 = (uint *)ftol();
            uVar36 = ftol();
            local_2cc._0_4_ =
                 (uint *)(uint)*(byte *)((int)piVar16 + (uVar36 & 0x7f) * 0x14 + 0x16 + (int)piVar4)
            ;
            sVar7 = ftol();
            local_2cc._0_4_ = (uint *)(uint)*(byte *)(iVar21 + 0x17);
            fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d208 + (float10)local_264);
            local_22c = _DAT_0041f190 * _DAT_0041d268;
            fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d1f8 +
                                   (float10)local_264);
            local_2d4 = (uint *)(float)fVar26;
            local_210 = _DAT_0041f190 * _DAT_0041d250;
            local_2ac = (double)(int)local_29c * _DAT_0041d2d0;
            local_2b8 = (ushort *)(float)(int)local_2a0;
            sVar10 = ftol();
            uVar6 = (ushort)local_214;
            uVar8 = sVar10 << 8 | uVar6;
            fsin(extraout_ST1 + extraout_ST0_03 + (float10)local_22c);
            iVar21 = ftol();
            local_2cc = (double)CONCAT44(local_2cc._4_4_,(int)piVar12 + 5);
            fsin(extraout_ST0_04 + (float10)(float)local_2d4 + (float10)local_210);
            iVar22 = ftol();
            fsin(extraout_ST0_05 + (float10)local_2ac + (float10)local_22c);
            iVar35 = ftol();
            fsin((float10)(float)local_2d4 + (float10)local_2ac + (float10)local_210);
            uVar33 = ftol();
            FUN_00413d11(extraout_ECX_43,(int)((ulonglong)uVar33 >> 0x20),(int)uVar33,iVar35,iVar22,
                         iVar21,uVar8);
            local_22c = _DAT_0041f190 * _DAT_0041d268;
            uVar6 = sVar7 << 8 | uVar6;
            local_2cc = _DAT_0041f190 * _DAT_0041d1f8;
            local_210 = _DAT_0041f190 * _DAT_0041d250;
            fVar26 = (float10)fsin((float10)local_2b4 +
                                   (float10)_DAT_0041f190 * (float10)_DAT_0041d208);
            fsin(fVar26 + (float10)local_2ac + (float10)local_22c);
            iVar21 = ftol();
            fVar26 = (float10)fsin((float10)local_2b4 + (float10)local_2cc);
            fsin(fVar26 + (float10)local_2ac + (float10)local_210);
            iVar22 = ftol();
            fVar26 = (float10)fsin(extraout_ST0_06 + (float10)local_264);
            fsin(fVar26 + (float10)local_2ac + (float10)local_22c);
            iVar35 = ftol();
            fVar26 = (float10)fsin((float10)local_264 + (float10)local_2cc);
            fsin(fVar26 + (float10)local_2ac + (float10)local_210);
            uVar33 = ftol();
            FUN_00413d11(extraout_ECX_44,(int)((ulonglong)uVar33 >> 0x20),(int)uVar33,iVar35,iVar22,
                         iVar21,uVar6);
            local_2a0 = (int *)((int)piVar12 + 5);
            local_29c = (int *)((int)piVar16 + 1);
          } while ((int)local_2a0 < 0x5f);
          local_2d4 = local_298;
          local_2c4 = (int *)((int)local_2c4 + 5);
        } while ((int)local_2c4 < 0xd2);
        FUN_00401160();
        puVar13 = local_26c;
      }
      puVar14 = (uint *)((int)local_1bc + 0x16);
      puVar17 = puVar13;
      for (iVar21 = 0x10000; iVar21 != 0; iVar21 = iVar21 + -1) {
        *puVar17 = *puVar14;
        puVar14 = puVar14 + 1;
        puVar17 = puVar17 + 1;
      }
      puVar14 = (uint *)((int)local_1bc + 0x16);
      puVar17 = local_270;
      for (iVar21 = 0x10000; iVar21 != 0; iVar21 = iVar21 + -1) {
        *puVar17 = *puVar14;
        puVar14 = puVar14 + 1;
        puVar17 = puVar17 + 1;
      }
      FUN_00404ca0(local_270);
      puVar14 = local_1d0;
      FUN_0040ca09((int)local_1d0);
      local_310 = puVar14;
      local_30c = 160.0;
      local_308 = 100.0;
      local_300 = 0x430c0000;
      local_304 = 0x40600000;
      local_2f4 = 6;
      local_294 = local_1cc;
      local_290 = 160.0;
      local_28c = 100.0;
      local_284 = 0x430c0000;
      local_288 = 0x40600000;
      local_278 = 4;
      local_2fc = puVar13;
      local_280 = puVar13;
      local_254 = (uint *)FUN_0040cad8(0x14,(int *)0x14,50.0);
      local_250 = 160.0;
      local_24c = 100.0;
      local_244 = 0x430c0000;
      local_248 = 0x40600000;
      local_238 = 8;
      FUN_0040c780((int *)local_254);
      FUN_0040c615((int *)local_294,0x100,0x100);
      FUN_0040af6b((int *)&local_294);
      FUN_0040b075((int *)local_294);
      FUN_0040c6ee((int *)local_310);
      piVar12 = FUN_0040ca2a((int *)local_310);
      sprintf(&local_134,&DAT_0041e628);
      sprintf(&local_68,&DAT_0041e634);
      sprintf(&local_9c,&DAT_0041e640);
      sprintf(&local_34,&DAT_0041e650);
      DAT_0041f204 = 255.0;
      _DAT_0041f1f8 = _DAT_0041f1e8 * _DAT_0041e000;
      _DAT_0041f188 = 255.0;
      _DAT_0041f18c = 255.0;
      _DAT_0041f184 = 255.0;
      _DAT_0041f1cc = 0.0;
      while ((DAT_0041f1d4 < 0x3c && (2 < DAT_0041f1d4))) {
        FUN_004010a0();
        FUN_004106a4(extraout_ECX_45,local_220,DAT_0041f1c4,(int)local_220);
        fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d300);
        fVar1 = (float)(fVar26 * (float10)_DAT_0041d2d8);
        local_2e8 = (double)CONCAT44(local_2e8._4_4_,fVar1);
        fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d2e8);
        fVar2 = (float)(fVar26 * (float10)_DAT_0041d2d8);
        fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d1e0);
        fVar3 = (float)(fVar26 * (float10)_DAT_0041d2d8);
        FUN_0040ab71((int *)&local_294,fVar1,fVar2,fVar3);
        FUN_0040ad6a((int *)local_294,fVar1,fVar2,fVar3);
        local_288 = 0x40600000;
        local_278 = 4;
        FUN_0040b148((int *)&local_294);
        FUN_0040b44b((int *)&local_294);
        local_288 = 0x404ccccd;
        local_278 = 5;
        FUN_0040b148((int *)&local_294);
        FUN_0040b44b((int *)&local_294);
        if (DAT_0041f1a0 == 1) {
          _DAT_0041f1cc = _DAT_0041d2fc;
        }
        _DAT_0041f1cc = _DAT_0041f1cc - _DAT_0041e00c;
        if (_DAT_0041f1cc < _DAT_0041d2c0) {
          _DAT_0041f1cc = 0.0;
        }
        fVar26 = (float10)fcos((float10)_DAT_0041f190 * (float10)_DAT_0041d250);
        fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d2d0 + fVar26);
        FUN_0040aa4b((int *)local_310,piVar12,
                     (float)(fVar26 * (float10)_DAT_0041d2e0 + (float10)_DAT_0041f1cc +
                            (float10)_DAT_0041d108));
        local_2f4 = 0;
        FUN_0040ab71((int *)&local_310,fVar1,fVar2,fVar3);
        local_2f4 = 6;
        local_2f0 = 0;
        FUN_0040b148((int *)&local_310);
        FUN_0040c572((int *)&local_310);
        FUN_0040b44b((int *)&local_310);
        FUN_0040a298((int *)local_254);
        local_238 = 0;
        FUN_0040ab71((int *)&local_254,fVar1,fVar2,fVar3);
        local_238 = 8;
        FUN_0040b148((int *)&local_254);
        FUN_0040b44b((int *)&local_254);
        piVar16 = local_1f8;
        if (0xe18 < DAT_0041f1d0) {
          FUN_00410434(&local_134,10,10,local_1f8);
          DAT_0041f204 = DAT_0041f204 - _DAT_0041e00c * (float)_DAT_0041d100;
          if (DAT_0041f204 < _DAT_0041d2c0) {
            DAT_0041f204 = 0.0;
          }
          local_133 = ftol();
        }
        if (0xe1e < DAT_0041f1d0) {
          FUN_00410434(&local_68,10,0x1e,piVar16);
          _DAT_0041f188 = _DAT_0041f188 - _DAT_0041e00c * (float)_DAT_0041d100;
          if (_DAT_0041f188 < _DAT_0041d2c0) {
            _DAT_0041f188 = 0.0;
          }
          local_67 = ftol();
        }
        if (0xe24 < DAT_0041f1d0) {
          FUN_00410434(&local_9c,10,0x32,piVar16);
          _DAT_0041f18c = _DAT_0041f18c - _DAT_0041e00c * (float)_DAT_0041d100;
          if (_DAT_0041f18c < _DAT_0041d2c0) {
            _DAT_0041f18c = 0.0;
          }
          local_9b = ftol();
        }
        if (0xe2a < DAT_0041f1d0) {
          FUN_00410434(&local_34,10,0x46,piVar16);
          _DAT_0041f184 = _DAT_0041f184 - _DAT_0041e00c * (float)_DAT_0041d100;
          if (_DAT_0041f184 < _DAT_0041d2c0) {
            _DAT_0041f184 = 0.0;
          }
          local_33 = ftol();
        }
        FUN_00401160();
      }
      FUN_00407114(DAT_0041f1b4);
      FUN_004075cd();
      FUN_00405d90();
                    /* WARNING: Subroutine does not return */
      ExitProcess(0);
    }
    FUN_004010a0();
    fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),2514.0,2577.0,
                          20.0,0.0);
    _DAT_0041f1cc = (float)fVar26;
    if ((float10)_DAT_0041d2c0 <= fVar26) {
      if (_DAT_0041f1cc < _DAT_0041d200) goto LAB_00403ad9;
LAB_00403cc6:
      if (_DAT_0041f1c0 <= _DAT_0041d2c0) goto LAB_00403b0e;
      uVar36 = ftol();
      puVar14 = local_2bc;
      puVar23 = (undefined4 *)((uVar36 & 0xff) * 0x100 + 0x16 + (int)local_2c4);
      puVar25 = local_2dc;
      for (iVar21 = 0x40; iVar21 != 0; iVar21 = iVar21 + -1) {
        *puVar25 = *puVar23;
        puVar23 = puVar23 + 1;
        puVar25 = puVar25 + 1;
      }
      FUN_00413827(local_2bc);
      FUN_00413096(extraout_ECX_41,extraout_EDX_06,puVar17,local_2dc,(int *)puVar14);
      iVar21 = (int)local_268 + 0x16;
      uVar33 = FUN_00411fe4(local_268,local_2b8,iVar21,(int)puVar17,local_2b8,6);
      FUN_0041171f(DAT_0041f1c4,(int)((ulonglong)uVar33 >> 0x20),(int)DAT_0041f1c4,iVar21,
                   (int)puVar17,(int)local_2c0);
      FUN_00410434(&DAT_0041e5d4,10,10,(int *)local_298);
      _DAT_0041f190 = _DAT_0041f190 - _DAT_0041d118;
      fVar26 = (float10)fcos((float10)_DAT_0041f1c0);
      local_2a4 = (uint *)(float)((float10)_DAT_0041d1c8 - fVar26);
      fVar26 = (float10)fcos((float10)_DAT_0041f1cc * (float10)_DAT_0041d110);
      FUN_0040a84d((int *)local_310,(float)local_2a4 + (float)local_2a4,local_2a4,
                   (float)((float10)_DAT_0041d28c - fVar26 * (float10)_DAT_0041d10c));
      _DAT_0041f190 = _DAT_0041f190 + _DAT_0041d118;
      FUN_0040b148((int *)&local_310);
      local_2fc = (uint *)local_2d8;
      local_2f4 = 9;
      local_2f0 = 0;
      FUN_0040bd06((int *)&local_310,_DAT_0041f1c0 * _DAT_0041d330);
      local_2f4 = 4;
      local_2f0 = 4;
      local_2fc = puVar13;
      FUN_0040b44b((int *)&local_310);
      piVar12 = local_2a0;
    }
    else {
      _DAT_0041f1cc = 0.0;
LAB_00403ad9:
      _DAT_0041f1c0 = _DAT_0041f1c0 - _DAT_0041e00c * (float)_DAT_0041d318;
      if (_DAT_0041d2c0 <= _DAT_0041f1c0) goto LAB_00403cc6;
      _DAT_0041f1c0 = 0.0;
LAB_00403b0e:
      FUN_004106a4(DAT_0041f1c4,extraout_EDX_05,DAT_0041f1c4,(int)local_29c);
      if (0x2e < DAT_0041f1d4) {
        FUN_004106a4(extraout_ECX_40,local_220,puVar17,(int)local_220);
        fVar26 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d300);
        local_2e8 = (double)CONCAT44(local_2e8._4_4_,(float)(fVar26 * (float10)_DAT_0041d2b8));
        fVar27 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d2e8);
        fVar28 = (float10)_DAT_0041d2b8;
        fVar29 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d1e0);
        fVar32 = (float10)_DAT_0041d2b8;
        fVar26 = (float10)_DAT_0041d1d8;
        FUN_0040a5e7((int *)local_254);
        local_238 = 0;
        FUN_0040ab71((int *)&local_254,local_2e8._0_4_,(float)(fVar27 * fVar28),
                     (float)(fVar29 * fVar32 + fVar26));
        local_238 = 6;
        FUN_0040b148((int *)&local_254);
        puVar14 = DAT_0041f1c4;
        DAT_0041f1f0[2] = puVar17;
        DAT_0041f1c4 = puVar17;
        FUN_0040c572((int *)&local_254);
        FUN_0040b44b((int *)&local_254);
        DAT_0041f1f0[2] = puVar14;
        DAT_0041f1c4 = puVar14;
        fVar26 = FUN_00401040((float)((float10)_DAT_0041f1e8 * (float10)_DAT_0041e000),2877.0,2999.0
                              ,260.0,-176.0);
        _DAT_0041f1b8 = (float)fVar26;
        uVar9 = ftol();
        FUN_00411142((int)piVar12 + 0x16,DAT_0041f1c4,(int)DAT_0041f1c4,(int)puVar17,
                     (int)piVar12 + 0x16,uVar9);
      }
      FUN_0040a3a2((int *)local_294);
      FUN_0040b148((int *)&local_294);
      if (DAT_0041f1d4 < 0x2f) {
        DAT_0041f204 = _DAT_0041e00c * (float)_DAT_0041d2d0 + DAT_0041f204;
        if (_DAT_0041d120 < DAT_0041f204) {
          DAT_0041f204 = 26.0;
        }
      }
      else {
        DAT_0041f204 = DAT_0041f204 - _DAT_0041e00c * (float)_DAT_0041d2d0;
        if (DAT_0041f204 < _DAT_0041d2c0) {
          DAT_0041f204 = 0.0;
        }
      }
      FUN_0040c01b((int *)&local_294,(int)piVar12 + 0x16,DAT_0041f204);
      FUN_0040c14f((int *)&local_294,DAT_0041f204);
    }
    if ((0xac4 < DAT_0041f1d0) && (DAT_0041f1d0 < 0xac9)) {
      uVar36 = DAT_0041f200 - 1U & 3;
      FUN_004106f2(uVar36,local_1a4[uVar36],DAT_0041f1c4,(int)local_1a4[uVar36]);
    }
    FUN_00401160();
  } while( true );
}


// ==== FUN_00404a90 @ 00404a90 ====

undefined4 FUN_00404a90(HWND param_1,int param_2,short param_3)

{
  HWND hWnd;
  HWND hWnd_00;
  HWND hWnd_01;
  LRESULT LVar1;
  
  hWnd = GetDlgItem(param_1,1000);
  hWnd_00 = GetDlgItem(param_1,0x3e9);
  hWnd_01 = GetDlgItem(param_1,0x3ef);
  if (param_2 != 0x10) {
    if (param_2 == 0x110) {
      SendMessageA(hWnd,0xf1,1,0);
      SendMessageA(hWnd_01,0xf1,1,0);
      return 1;
    }
    if (param_2 != 0x111) {
      return 0;
    }
    if (param_3 == 0x3ea) {
      LVar1 = SendMessageA(hWnd_00,0xf0,0,0);
      DAT_0041e010 = (uint)(LVar1 == 1);
      LVar1 = SendMessageA(hWnd_01,0xf0,0,0);
      DAT_0041e014 = (uint)(LVar1 == 1);
      EndDialog(param_1,1);
      return 1;
    }
    if (param_3 != 0x3eb) {
      return 0;
    }
  }
  EndDialog(param_1,0);
  return 1;
}


// ==== FUN_00404b80 @ 00404b80 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00404b80(int param_1)

{
  undefined1 uVar1;
  int iVar2;
  int iVar3;
  float10 extraout_ST0;
  float10 fVar4;
  undefined4 local_4;
  
  iVar3 = 0;
  local_4 = -0x80;
  do {
    iVar2 = -0x80;
    fVar4 = (float10)local_4 * (float10)_DAT_0041d368 * (float10)local_4 * (float10)_DAT_0041d368;
    do {
      fVar4 = SQRT((float10)(iVar2 * iVar2) + fVar4);
      if ((float10)_DAT_0041d360 < fVar4) {
        fVar4 = (float10)_DAT_0041d360;
      }
      fcos(fVar4 * (float10)_DAT_0041d358);
      uVar1 = ftol();
      *(undefined1 *)(iVar3 + param_1) = uVar1;
      iVar3 = iVar3 + 1;
      iVar2 = iVar2 + 1;
      fVar4 = extraout_ST0;
    } while (iVar2 < 0x80);
    local_4 = local_4 + 1;
  } while (local_4 < 0x80);
  return;
}


// ==== FUN_00404c80 @ 00404c80 ====

void __cdecl FUN_00404c80(uint *param_1)

{
  int iVar1;
  
  iVar1 = 0x10000;
  do {
    iVar1 = iVar1 + -1;
    *param_1 = (int)*param_1 >> 1 & 0x7f7f7f;
    param_1 = param_1 + 1;
  } while (iVar1 != 0);
  return;
}


// ==== FUN_00404ca0 @ 00404ca0 ====

void __cdecl FUN_00404ca0(uint *param_1)

{
  int iVar1;
  
  iVar1 = 0x10000;
  do {
    iVar1 = iVar1 + -1;
    *param_1 = ~*param_1 & 0xffffff;
    param_1 = param_1 + 1;
  } while (iVar1 != 0);
  return;
}


// ==== FUN_00404cc0 @ 00404cc0 ====

void FUN_00404cc0(void)

{
  byte *pbVar1;
  uint uVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  int iVar6;
  int iVar7;
  
  iVar3 = 0;
  iVar4 = 0xfe01;
  iVar7 = -0xff;
  do {
    iVar5 = 0x100;
    iVar6 = iVar4;
    do {
      uVar2 = (uint)iVar6 >> 8;
      iVar6 = iVar6 + iVar7;
      *(char *)(DAT_0041f1a4 + iVar3) = -1 - (char)uVar2;
      pbVar1 = (byte *)(DAT_0041f1a4 + iVar3);
      iVar3 = iVar3 + 1;
      *(byte *)(DAT_0041f1ac + -1 + iVar3) = ~*pbVar1;
      iVar5 = iVar5 + -1;
    } while (iVar5 != 0);
    iVar7 = iVar7 + 1;
    iVar4 = iVar4 + -0xff;
  } while (iVar7 < 1);
  return;
}


// ==== FUN_00404d20 @ 00404d20 ====

void __cdecl FUN_00404d20(int param_1)

{
  undefined4 uVar1;
  undefined4 *puVar2;
  int iVar3;
  
  iVar3 = 0;
  puVar2 = (undefined4 *)(param_1 + 0x800);
  do {
    uVar1 = ftol();
    puVar2[-0x200] = uVar1;
    uVar1 = ftol();
    puVar2[-0x100] = uVar1;
    uVar1 = ftol();
    *puVar2 = uVar1;
    uVar1 = ftol();
    puVar2[0x100] = uVar1;
    uVar1 = ftol();
    puVar2[0x200] = uVar1;
    uVar1 = ftol();
    puVar2[0x300] = uVar1;
    uVar1 = ftol();
    puVar2[0x400] = uVar1;
    uVar1 = ftol();
    puVar2[0x500] = uVar1;
    uVar1 = ftol();
    puVar2[0x600] = uVar1;
    iVar3 = iVar3 + 1;
    puVar2 = puVar2 + 1;
  } while (iVar3 < 0x100);
  return;
}


// ==== FUN_00404e00 @ 00404e00 ====

void __cdecl FUN_00404e00(ushort *param_1,int param_2)

{
  uint uVar1;
  uint uVar2;
  char cVar3;
  uint uVar4;
  uint uVar5;
  int iVar6;
  uint local_c;
  uint local_8;
  
  local_c = 0;
  local_8 = 0xffffff00;
  do {
    uVar4 = 0;
    iVar6 = (local_c & 0xff) * 0x100;
    do {
      uVar1 = uVar4 - 1;
      uVar5 = uVar4 & 0xff;
      uVar2 = uVar4 + 2;
      cVar3 = (char)uVar4;
      uVar4 = uVar4 + 1;
      *param_1 = (ushort)(byte)((*(char *)((uVar1 & 0xff) + iVar6 + param_2) -
                                *(char *)((uVar2 & 0xff) + iVar6 + param_2)) + cVar3) ^
                 (((ushort)*(byte *)(uVar5 + (local_8 & 0xff00) + param_2) -
                  (ushort)*(byte *)((local_8 + 0x300 & 0xff00) + uVar5 + param_2)) + (short)local_c)
                 * 0x100;
      param_1 = param_1 + 1;
    } while ((int)uVar4 < 0x100);
    local_c = local_c + 1;
    local_8 = local_8 + 0x100;
  } while ((int)local_8 < 0xff00);
  return;
}


// ==== FUN_00404ee0 @ 00404ee0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00404ee0(int param_1)

{
  int iVar1;
  undefined1 uVar2;
  int iVar3;
  undefined4 local_4;
  
  iVar1 = param_1;
  iVar3 = 0;
  local_4 = 0;
  do {
    param_1 = 0;
    fcos((float10)local_4 * (float10)_DAT_0041d3d0 + (float10)_DAT_0041d3c8);
    do {
      fcos((float10)param_1 * (float10)_DAT_0041d3d0 + (float10)_DAT_0041d3c8);
      uVar2 = ftol();
      *(undefined1 *)(iVar3 + iVar1) = uVar2;
      iVar3 = iVar3 + 1;
      param_1 = param_1 + 1;
    } while (param_1 < 0x100);
    local_4 = local_4 + 1;
  } while (local_4 < 0x100);
  return;
}


// ==== FUN_00404f60 @ 00404f60 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

int __cdecl FUN_00404f60(ushort *param_1,short *param_2,undefined4 *param_3)

{
  ushort uVar1;
  int iVar2;
  int iVar3;
  short sVar4;
  ushort *puVar5;
  ushort *puVar6;
  undefined4 *puVar7;
  unkbyte10 extraout_ST0;
  int local_8;
  int local_4;
  
  local_8 = 0;
  puVar6 = param_1;
  do {
    local_4 = 0;
    puVar5 = puVar6;
    do {
      fsin((float10)local_4 * (float10)_DAT_0041d3e8);
      iVar2 = ftol();
      fcos(extraout_ST0);
      iVar3 = ftol();
      if (iVar3 < 0) {
        iVar3 = 0;
      }
      else if (199 < iVar3) {
        iVar3 = 199;
      }
      if (iVar2 < 0) {
        iVar2 = 0;
      }
      else if (0x13f < iVar2) {
        iVar2 = 0x13f;
      }
      local_4 = local_4 + 1;
      *puVar5 = (short)iVar3 * 0x140 + (short)iVar2;
      puVar5 = puVar5 + 0xbc;
    } while (local_4 < 0x200);
    puVar6 = puVar6 + 1;
    local_8 = local_8 + 1;
  } while (local_8 < 0xbc);
  puVar7 = param_3;
  for (iVar2 = 16000; iVar2 != 0; iVar2 = iVar2 + -1) {
    *puVar7 = 0;
    puVar7 = puVar7 + 1;
  }
  iVar2 = 0x17800;
  do {
    uVar1 = *param_1;
    param_1 = param_1 + 1;
    iVar2 = iVar2 + -1;
    *(undefined1 *)((uint)uVar1 + (int)param_3) = 0xff;
  } while (iVar2 != 0);
  iVar2 = 0;
  iVar3 = 0x140;
  do {
    if (*(char *)(iVar3 + (int)param_3) == '\0') {
      sVar4 = (short)iVar3;
      if (*(char *)(iVar3 + -0x140 + (int)param_3) != '\0') {
        *param_2 = sVar4 + -0x140;
        param_2[1] = sVar4;
      }
      if (*(char *)(iVar3 + 0x140 + (int)param_3) != '\0') {
        *param_2 = sVar4 + 0x140;
        param_2[1] = sVar4;
      }
      if (*(char *)(iVar3 + -1 + (int)param_3) != '\0') {
        *param_2 = sVar4 + -1;
        param_2[1] = sVar4;
      }
      if (*(char *)(iVar3 + 1 + (int)param_3) != '\0') {
        *param_2 = sVar4 + 1;
        param_2[1] = sVar4;
      }
      iVar2 = iVar2 + 2;
      param_2 = param_2 + 2;
    }
    iVar3 = iVar3 + 1;
  } while (iVar3 < 0xf8c0);
  return iVar2 >> 1;
}


// ==== FUN_004051f0 @ 004051f0 ====

void __cdecl FUN_004051f0(int param_1)

{
  undefined1 uVar1;
  undefined1 *puVar2;
  int iVar3;
  int iStack00000008;
  
  puVar2 = (undefined1 *)(param_1 + 2);
  iStack00000008 = 0x100;
  do {
    iVar3 = 0;
    do {
      uVar1 = ftol();
      puVar2[-2] = uVar1;
      uVar1 = ftol();
      puVar2[-1] = uVar1;
      uVar1 = ftol();
      *puVar2 = uVar1;
      puVar2[1] = 0;
      iVar3 = iVar3 + 1;
      puVar2 = puVar2 + 4;
    } while (iVar3 < 0x100);
    iStack00000008 = iStack00000008 + -1;
  } while (iStack00000008 != 0);
  return;
}


// ==== entry @ 004053a0 ====

void entry(void)

{
  FUN_00401170();
  return;
}


// ==== FUN_004053b0 @ 004053b0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_004053b0(undefined4 param_1,undefined4 *param_2,int param_3)

{
  FARPROC pFVar1;
  int iVar2;
  undefined4 *puVar3;
  int iVar4;
  int *piVar5;
  HWND pHVar6;
  int iVar7;
  undefined4 uStack_94;
  undefined4 uStack_90;
  undefined4 uStack_8c;
  undefined4 uStack_88;
  undefined4 uStack_84;
  undefined4 uStack_80;
  undefined4 uStack_3c;
  undefined4 uStack_2c;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  LPCSTR pCStack_8;
  
  DAT_0041f23c = param_2;
  DAT_0041f240 = param_3;
  DAT_0041f280 = LoadLibraryA(s_ddraw_dll_0041e66c);
  if (DAT_0041f280 == (HMODULE)0x0) {
    return 0;
  }
  pFVar1 = GetProcAddress(DAT_0041f280,s_DirectDrawCreate_0041e678);
  if (pFVar1 == (FARPROC)0x0) {
    return 0;
  }
  iVar2 = (*pFVar1)();
  if (iVar2 < 0) {
    return 0;
  }
  if (DAT_0041e010 == 0) {
    _DAT_0041f248 = 0;
    _DAT_0041f24c = &LAB_004058f0;
    _DAT_0041f250 = 0;
    _DAT_0041f254 = 0;
    _DAT_0041f258 = GetModuleHandleA((LPCSTR)0x0);
    _DAT_0041f25c = LoadIconA(_DAT_0041f258,(LPCSTR)0x66);
    _DAT_0041f260 = (HCURSOR)0x0;
    _DAT_0041f264 = 0;
    _DAT_0041f268 = 0;
    _DAT_0041f26c = pCStack_8;
    RegisterClassA((WNDCLASSA *)&DAT_0041f248);
    DAT_0041f234 = CreateWindowExA(0,pCStack_8,pCStack_8,0x80080000,0,0,0,0,(HWND)0x0,(HMENU)0x0,
                                   (HINSTANCE)0x0,(LPVOID)0x0);
    iVar7 = 0x11;
    pHVar6 = DAT_0041f234;
    iVar2 = (**(code **)(*DAT_0041f284 + 0x50))();
    if (iVar2 < 0) {
      return 0;
    }
    iVar4 = 0x20;
    puVar3 = param_2;
    iVar2 = (**(code **)(*DAT_0041f284 + 0x54))(DAT_0041f284);
    if (iVar2 < 0) {
      iVar2 = (**(code **)(*DAT_0041f284 + 0x54))(DAT_0041f284,param_2,param_3,0x18);
      if (iVar2 < 0) {
        iVar2 = (**(code **)(*DAT_0041f284 + 0x54))(DAT_0041f284,param_2,param_3,0x10);
        if (iVar2 < 0) {
          return 0;
        }
      }
    }
    uStack_94 = 0x6c;
    uStack_90 = 0x21;
    uStack_80 = 2;
    uStack_2c = 0x4218;
    iVar2 = (**(code **)(*DAT_0041f284 + 0x18))(DAT_0041f284,&uStack_94,&DAT_0041f288,0);
    if (iVar2 < 0) {
      uStack_90 = 1;
      iVar2 = (**(code **)(*DAT_0041f284 + 0x18))(DAT_0041f284,&stack0xffffff5c,&DAT_0041f288,0);
      if (iVar2 < 0) {
        uStack_3c = 0x4200;
        iVar2 = (**(code **)(*DAT_0041f284 + 0x18))(DAT_0041f284,&stack0xffffff5c,&DAT_0041f288,0);
        if (iVar2 < 0) {
          return 0;
        }
      }
    }
    piVar5 = (int *)0x4;
    iVar2 = (**(code **)(*DAT_0041f288 + 0x30))(DAT_0041f288,&stack0xffffff38,&DAT_0041f274);
    if (iVar2 < 0) {
      return 0;
    }
  }
  else {
    _DAT_0041f248 = 3;
    _DAT_0041f24c = &LAB_004058f0;
    _DAT_0041f250 = 0;
    _DAT_0041f254 = 0;
    _DAT_0041f258 = GetModuleHandleA((LPCSTR)0x0);
    _DAT_0041f25c = LoadIconA(_DAT_0041f258,(LPCSTR)0x66);
    _DAT_0041f260 = LoadCursorA((HINSTANCE)0x0,(LPCSTR)0x7f00);
    _DAT_0041f264 = 0;
    _DAT_0041f268 = 0;
    _DAT_0041f26c = pCStack_8;
    RegisterClassA((WNDCLASSA *)&DAT_0041f248);
    AdjustWindowRect((LPRECT)&stack0xffffff54,0xcf0000,0);
    iVar2 = GetSystemMetrics(0);
    iVar7 = GetSystemMetrics(1);
    DAT_0041f234 = CreateWindowExA(0,pCStack_8,pCStack_8,0xcf0000,iVar2 - (int)param_2 >> 1,
                                   iVar7 - param_3 >> 1,(int)param_2,param_3,(HWND)0x0,(HMENU)0x0,
                                   (HINSTANCE)0x0,(LPVOID)0x0);
    ShowWindow(DAT_0041f234,1);
    DAT_0041f230 = GetSystemMenu(DAT_0041f234,0);
    AppendMenuA(DAT_0041f230,0,0x401,s_Zoom_1_x_1_0041e68c);
    AppendMenuA(DAT_0041f230,0,0x402,s_Zoom_2_x_2_0041e698);
    AppendMenuA(DAT_0041f230,0,0x404,s_Zoom_4_x_4_0041e6a4);
    iVar7 = 8;
    DAT_0041f270 = param_3;
    DAT_0041f27c = param_2;
    piVar5 = DAT_0041f284;
    pHVar6 = DAT_0041f234;
    iVar2 = (**(code **)(*DAT_0041f284 + 0x50))();
    if (iVar2 < 0) {
      return 0;
    }
    iVar4 = 0;
    puVar3 = &uStack_84;
    uStack_84 = 0x6c;
    uStack_80 = 1;
    uStack_1c = 0x4200;
    iVar2 = (**(code **)(*DAT_0041f284 + 0x18))(DAT_0041f284);
    if (iVar2 < 0) {
      return 0;
    }
    uStack_8c = uStack_1c;
    uStack_88 = uStack_20;
    uStack_90 = 7;
    uStack_2c = 0x40;
    iVar2 = (**(code **)(*DAT_0041f284 + 0x18))(DAT_0041f284,&uStack_94,&DAT_0041f290,0);
    if (iVar2 < 0) {
      return 0;
    }
    iVar2 = (**(code **)(*DAT_0041f284 + 0x10))(DAT_0041f284,0,&DAT_0041f28c,0);
    if (iVar2 < 0) {
      return 0;
    }
    iVar2 = (**(code **)(*DAT_0041f28c + 0x20))(DAT_0041f28c,0,DAT_0041f234);
    if (iVar2 < 0) {
      return 0;
    }
    iVar2 = (**(code **)(*DAT_0041f288 + 0x70))(DAT_0041f288,DAT_0041f28c);
    if (iVar2 < 0) {
      return 0;
    }
    DAT_0041f274 = DAT_0041f290;
  }
  iVar2 = (**(code **)(*DAT_0041f288 + 0x54))(DAT_0041f288,&stack0xffffff30);
  if (iVar2 < 0) {
    return 0;
  }
  if (((uint)puVar3 & 0x40) == 0) {
    return 0;
  }
  DAT_0041f238 = FUN_00406120(iVar4,(int)piVar5,(int)pHVar6,iVar7);
  if (DAT_0041f238 == (undefined1 *)0x0) {
    return 0;
  }
  SystemParametersInfoA(0x11,0,(PVOID)0x0,0);
  return 1;
}


// ==== FUN_00405b80 @ 00405b80 ====

void FUN_00405b80(void)

{
  tagPOINT local_28;
  tagRECT local_20;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  undefined4 local_4;
  
  if (DAT_0041f288 != (int *)0x0) {
    local_8 = DAT_0041f23c;
    local_10 = 0;
    local_c = 0;
    local_4 = DAT_0041f240;
    local_28.x = 0;
    local_28.y = 0;
    ClientToScreen(DAT_0041f234,&local_28);
    GetClientRect(DAT_0041f234,&local_20);
    local_20.left = local_20.left + local_28.x;
    local_20.top = local_20.top + local_28.y;
    local_20.right = local_20.right + local_28.x;
    local_20.bottom = local_20.bottom + local_28.y;
    (**(code **)(*DAT_0041f288 + 0x14))(DAT_0041f288,&local_20,DAT_0041f290,&local_10,0x1000000,0);
  }
  return;
}


// ==== FUN_00405c30 @ 00405c30 ====

undefined4 FUN_00405c30(void)

{
  int iVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  LONG LVar5;
  DWORD dwMilliseconds;
  tagMSG local_88;
  int iStack_60;
  int iStack_14;
  
  iVar1 = PeekMessageA(&local_88,DAT_0041f234,0,0,1);
  while (iVar1 != 0) {
    TranslateMessage(&local_88);
    DispatchMessageA(&local_88);
    iVar1 = PeekMessageA(&local_88,DAT_0041f234,0,0,1);
  }
  if ((DAT_0041f278 == 0) && (DAT_0041e010 == 0)) {
    dwMilliseconds = 1;
  }
  else {
    (**(code **)(*DAT_0041f288 + 0x6c))(DAT_0041f288);
    if (DAT_0041e010 != 0) {
      (**(code **)(*DAT_0041f290 + 0x6c))(DAT_0041f290);
    }
    local_88.pt.y = 0x6c;
    iVar1 = (**(code **)(*DAT_0041f274 + 100))(DAT_0041f274,0,&local_88.pt.y,1,0);
    if (iVar1 < 0) {
      return 0;
    }
    iVar1 = DAT_0041f23c * 4;
    iVar2 = 0;
    iVar3 = iStack_14;
    iVar4 = iStack_60;
    LVar5 = local_88.pt.x;
    if (0 < DAT_0041f240) {
      do {
        (*DAT_0041f238)(iVar3,iVar4,DAT_0041f23c);
        iVar3 = iVar3 + iVar1;
        iVar4 = iVar4 + LVar5;
        iVar2 = iVar2 + 1;
      } while (iVar2 < DAT_0041f240);
    }
    (**(code **)(*DAT_0041f274 + 0x80))(DAT_0041f274,iStack_60);
    if (DAT_0041e010 == 0) {
      (**(code **)(*DAT_0041f288 + 0x2c))(DAT_0041f288,0,1);
      dwMilliseconds = 0;
    }
    else {
      FUN_00405b80();
      dwMilliseconds = 0;
    }
  }
  Sleep(dwMilliseconds);
  return 1;
}


// ==== FUN_00405d90 @ 00405d90 ====

void FUN_00405d90(void)

{
  if ((DAT_0041e010 != 0) && (DAT_0041f290 != (int *)0x0)) {
    (**(code **)(*DAT_0041f290 + 8))(DAT_0041f290);
    DAT_0041f290 = (int *)0x0;
  }
  if (DAT_0041f288 != (int *)0x0) {
    (**(code **)(*DAT_0041f288 + 8))(DAT_0041f288);
    DAT_0041f288 = (int *)0x0;
  }
  if (DAT_0041f284 != (int *)0x0) {
    (**(code **)(*DAT_0041f284 + 0x4c))(DAT_0041f284);
    (**(code **)(*DAT_0041f284 + 0x50))(DAT_0041f284,DAT_0041f234,8);
    (**(code **)(*DAT_0041f284 + 8))(DAT_0041f284);
    DAT_0041f284 = (int *)0x0;
  }
  DestroyWindow(DAT_0041f234);
  if (DAT_0041f280 != (HMODULE)0x0) {
    FreeLibrary(DAT_0041f280);
    DAT_0041f280 = (HMODULE)0x0;
  }
  SystemParametersInfoA(0x11,1,(PVOID)0x0,0);
  return;
}


// ==== FUN_00406120 @ 00406120 ====

undefined1 * __cdecl FUN_00406120(int param_1,int param_2,int param_3,int param_4)

{
  if (param_1 == 0x20) {
    if (param_2 == 0xff0000) {
      if ((param_3 == 0xff00) && (param_4 == 0xff)) {
        return &LAB_00405e30;
      }
    }
    else if (((param_2 == 0xff) && (param_3 == 0xff00)) && (param_4 == 0xff0000)) {
      return &LAB_00405e70;
    }
  }
  else if (param_1 == 0x18) {
    if (param_2 == 0xff0000) {
      if ((param_3 == 0xff00) && (param_4 == 0xff)) {
        return &LAB_00405ec0;
      }
    }
    else if (((param_2 == 0xff) && (param_3 == 0xff00)) && (param_4 == 0xff0000)) {
      return &LAB_00405f20;
    }
  }
  else if (param_1 == 0x10) {
    if (param_2 == 0xf800) {
      if ((param_3 == 0x7e0) && (param_4 == 0x1f)) {
        return &LAB_00405f60;
      }
    }
    else if (param_2 == 0x1f) {
      if (param_3 == 0x7e0) {
        if (param_4 == 0xf800) {
          return &LAB_00405fd0;
        }
      }
      else if ((param_3 == 0x3e0) && (param_4 == 0x7c00)) {
        return &LAB_004060b0;
      }
    }
    else if (((param_2 == 0x7c00) && (param_3 == 0x3e0)) && (param_4 == 0x1f)) {
      return &LAB_00406040;
    }
  }
  return (undefined1 *)0x0;
}


// ==== FUN_00406270 @ 00406270 ====

undefined8 __fastcall
FUN_00406270(undefined4 param_1,undefined4 param_2,undefined8 *param_3,undefined8 *param_4,
            uint param_5)

{
  undefined8 uVar1;
  undefined8 uVar2;
  undefined8 uVar3;
  undefined8 uVar4;
  undefined8 uVar5;
  undefined8 uVar6;
  undefined8 uVar7;
  undefined4 in_EAX;
  int iVar8;
  uint uVar9;
  
  uVar9 = param_5 >> 6;
  iVar8 = param_5 + uVar9 * -0x40;
  do {
    uVar1 = param_4[1];
    uVar2 = param_4[2];
    uVar3 = param_4[3];
    uVar4 = param_4[4];
    uVar5 = param_4[5];
    uVar6 = param_4[6];
    uVar7 = param_4[7];
    *param_3 = *param_4;
    param_3[1] = uVar1;
    param_3[2] = uVar2;
    param_3[3] = uVar3;
    param_3[4] = uVar4;
    param_3[5] = uVar5;
    param_3[6] = uVar6;
    param_3[7] = uVar7;
    param_4 = param_4 + 8;
    param_3 = param_3 + 8;
    uVar9 = uVar9 - 1;
  } while (uVar9 != 0);
  for (; iVar8 != 0; iVar8 = iVar8 + -1) {
    *(undefined1 *)param_3 = *(undefined1 *)param_4;
    param_4 = (undefined8 *)((int)param_4 + 1);
    param_3 = (undefined8 *)((int)param_3 + 1);
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00406300 @ 00406300 ====

undefined8 __fastcall
FUN_00406300(undefined4 param_1,undefined4 param_2,ulonglong *param_3,ulonglong *param_4,
            uint param_5)

{
  undefined1 uVar1;
  undefined1 uVar2;
  ulonglong uVar3;
  undefined4 in_EAX;
  uint uVar4;
  ulonglong uVar5;
  ulonglong uVar6;
  
  uVar3 = DAT_0041e6b0;
  for (uVar4 = param_5 & 0xfffffffc; uVar4 != 0; uVar4 = uVar4 - 4) {
    uVar5 = *param_4 & uVar3;
    uVar6 = param_4[1] & uVar3;
    *param_3 = uVar5 & 0xffffffff | (uVar5 >> 0x20) << 0x18 | uVar6 << 0x30;
    param_4 = param_4 + 2;
    *(uint *)(param_3 + 1) = (uint)(uVar6 >> 0x10) & 0xffff | (int)(uVar6 >> 0x20) << 8;
    param_3 = (ulonglong *)((int)param_3 + 0xc);
  }
  for (uVar4 = param_5 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
    uVar1 = *(undefined1 *)((int)param_4 + 1);
    uVar2 = *(undefined1 *)((int)param_4 + 2);
    *(char *)param_3 = (char)*param_4;
    *(undefined1 *)((int)param_3 + 1) = uVar1;
    *(undefined1 *)((int)param_3 + 2) = uVar2;
    param_4 = (ulonglong *)((int)param_4 + 4);
    param_3 = (ulonglong *)((int)param_3 + 3);
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_004063b0 @ 004063b0 ====

undefined8 __fastcall
FUN_004063b0(undefined4 param_1,undefined4 param_2,ulonglong *param_3,ulonglong *param_4,
            uint param_5)

{
  short sVar1;
  short sVar2;
  short sVar3;
  short sVar4;
  short sVar5;
  short sVar6;
  short sVar7;
  short sVar8;
  ulonglong uVar9;
  ulonglong uVar10;
  ulonglong uVar11;
  undefined4 in_EAX;
  int iVar12;
  uint uVar13;
  ulonglong uVar14;
  ulonglong uVar15;
  ulonglong uVar16;
  ulonglong uVar17;
  ulonglong uVar18;
  
  uVar11 = DAT_0041e6c8;
  uVar10 = DAT_0041e6c0;
  uVar9 = DAT_0041e6b8;
  for (uVar13 = param_5 >> 2; uVar13 != 0; uVar13 = uVar13 - 1) {
    uVar18 = *param_4;
    uVar14 = uVar18 & uVar9;
    uVar17 = uVar18 & uVar11;
    uVar14 = uVar18 & uVar10 | CONCAT44((int)(uVar14 >> 0x20) << 2,(int)uVar14 << 2);
    uVar18 = param_4[1];
    uVar16 = uVar18 & uVar9;
    uVar15 = uVar18 & uVar11;
    uVar18 = uVar18 & uVar10 | CONCAT44((int)(uVar16 >> 0x20) << 2,(int)uVar16 << 2);
    sVar1 = (short)uVar17;
    sVar2 = (short)(uVar17 >> 0x10);
    sVar3 = (short)(uVar17 >> 0x20);
    sVar4 = (short)(uVar17 >> 0x30);
    sVar5 = (short)uVar15;
    sVar6 = (short)(uVar15 >> 0x10);
    sVar7 = (short)(uVar15 >> 0x20);
    sVar8 = (short)(uVar15 >> 0x30);
    uVar18 = packssdw(CONCAT44((uint)(uVar14 >> 0x25),(uint)uVar14 >> 5),
                      CONCAT44((uint)(uVar18 >> 0x25),(uint)uVar18 >> 5));
    *param_3 = uVar18 | CONCAT17((0 < sVar8) * (sVar8 < 0x100) * (char)(uVar15 >> 0x30) -
                                 (0xff < sVar8),
                                 CONCAT16((0 < sVar7) * (sVar7 < 0x100) * (char)(uVar15 >> 0x20) -
                                          (0xff < sVar7),
                                          CONCAT15((0 < sVar6) * (sVar6 < 0x100) *
                                                   (char)(uVar15 >> 0x10) - (0xff < sVar6),
                                                   CONCAT14((0 < sVar5) * (sVar5 < 0x100) *
                                                            (char)uVar15 - (0xff < sVar5),
                                                            CONCAT13((0 < sVar4) * (sVar4 < 0x100) *
                                                                     (char)(uVar17 >> 0x30) -
                                                                     (0xff < sVar4),
                                                                     CONCAT12((0 < sVar3) *
                                                                              (sVar3 < 0x100) *
                                                                              (char)(uVar17 >> 0x20)
                                                                              - (0xff < sVar3),
                                                                              CONCAT11((0 < sVar2) *
                                                                                       (sVar2 < 
                                                  0x100) * (char)(uVar17 >> 0x10) - (0xff < sVar2),
                                                  (0 < sVar1) * (sVar1 < 0x100) * (char)uVar17 -
                                                  (0xff < sVar1))))))));
    param_4 = param_4 + 2;
    param_3 = param_3 + 1;
  }
  for (uVar13 = param_5 & 3; uVar13 != 0; uVar13 = uVar13 - 1) {
    iVar12 = (CONCAT11(*(undefined1 *)((int)param_4 + 2),(byte)*param_4 >> 3) & 0xf81f) +
             (*(byte *)((int)param_4 + 1) & 0xfc) * 8;
    *(char *)param_3 = (char)iVar12;
    *(char *)((int)param_3 + 1) = (char)((uint)iVar12 >> 8);
    param_4 = (ulonglong *)((int)param_4 + 4);
    param_3 = (ulonglong *)((int)param_3 + 2);
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00406470 @ 00406470 ====

undefined8 __fastcall
FUN_00406470(undefined4 param_1,undefined4 param_2,ulonglong *param_3,ulonglong *param_4,
            uint param_5)

{
  short sVar1;
  short sVar2;
  short sVar3;
  short sVar4;
  short sVar5;
  short sVar6;
  ulonglong uVar7;
  ulonglong uVar8;
  ulonglong uVar9;
  undefined4 in_EAX;
  int iVar10;
  uint uVar11;
  ulonglong uVar12;
  ulonglong uVar13;
  ulonglong uVar14;
  ulonglong uVar15;
  ulonglong uVar16;
  
  uVar9 = DAT_0041e6c8;
  uVar8 = DAT_0041e6c0;
  uVar7 = DAT_0041e6b8;
  for (uVar11 = param_5 >> 2; uVar11 != 0; uVar11 = uVar11 - 1) {
    uVar16 = *param_4;
    uVar12 = uVar16 & uVar9;
    uVar15 = uVar16 & uVar7;
    uVar12 = uVar16 & uVar8 | CONCAT44((uint)(uVar12 >> 0x2e),(uint)uVar12 >> 0xe);
    uVar16 = param_4[1];
    uVar14 = uVar16 & uVar9;
    uVar13 = uVar16 & uVar7;
    uVar16 = uVar16 & uVar8 | CONCAT44((uint)(uVar14 >> 0x2e),(uint)uVar14 >> 0xe);
    sVar1 = (short)uVar15;
    sVar2 = (short)(uVar15 >> 0x10);
    sVar3 = (short)(uVar15 >> 0x20);
    sVar4 = (short)uVar13;
    sVar5 = (short)(uVar13 >> 0x10);
    sVar6 = (short)(uVar13 >> 0x20);
    uVar16 = packssdw(CONCAT44((uint)(uVar12 >> 0x25),(uint)uVar12 >> 5),
                      CONCAT44((uint)(uVar16 >> 0x25),(uint)uVar16 >> 5));
    *param_3 = uVar16 | CONCAT17((0 < sVar6) * (sVar6 < 0x100) * (char)(uVar13 >> 0x20) -
                                 (0xff < sVar6),
                                 CONCAT16((0 < sVar5) * (sVar5 < 0x100) * (char)(uVar13 >> 0x10) -
                                          (0xff < sVar5),
                                          CONCAT15((0 < sVar4) * (sVar4 < 0x100) * (char)uVar13 -
                                                   (0xff < sVar4),
                                                   (uint5)CONCAT12((0 < sVar3) * (sVar3 < 0x100) *
                                                                   (char)(uVar15 >> 0x20) -
                                                                   (0xff < sVar3),
                                                                   CONCAT11((0 < sVar2) *
                                                                            (sVar2 < 0x100) *
                                                                            (char)(uVar15 >> 0x10) -
                                                                            (0xff < sVar2),
                                                                            (0 < sVar1) *
                                                                            (sVar1 < 0x100) *
                                                                            (char)uVar15 -
                                                                            (0xff < sVar1))) << 8)))
    ;
    param_4 = param_4 + 2;
    param_3 = param_3 + 1;
  }
  for (uVar11 = param_5 & 3; uVar11 != 0; uVar11 = uVar11 - 1) {
    iVar10 = (CONCAT11((char)*param_4,*(byte *)((int)param_4 + 2) >> 3) & 0xf81f) +
             (*(byte *)((int)param_4 + 1) & 0xfc) * 8;
    *(char *)param_3 = (char)iVar10;
    *(char *)((int)param_3 + 1) = (char)((uint)iVar10 >> 8);
    param_4 = (ulonglong *)((int)param_4 + 4);
    param_3 = (ulonglong *)((int)param_3 + 2);
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00406540 @ 00406540 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_00406540(undefined4 param_1,undefined4 param_2,ushort *param_3,ulonglong *param_4,uint param_5)

{
  ulonglong uVar1;
  uint uVar2;
  ulonglong uVar3;
  undefined8 uVar4;
  undefined4 in_EAX;
  uint uVar5;
  ulonglong *puVar6;
  ulonglong uVar7;
  ulonglong uVar8;
  undefined8 uVar9;
  ulonglong uVar10;
  ulonglong uVar11;
  ulonglong uVar12;
  
  uVar4 = DAT_0041e6e0;
  uVar3 = DAT_0041e6d8;
  uVar5 = param_5 & 0xfffffff8;
  if (uVar5 != 0) {
    uVar11 = param_4[1];
    uVar7 = *param_4;
    uVar10 = pmaddwd(uVar11 & _DAT_0041e6d0,DAT_0041e6e0);
    uVar8 = pmaddwd(uVar7 & _DAT_0041e6d0,DAT_0041e6e0);
    puVar6 = param_4;
    do {
      uVar12 = puVar6[3];
      uVar1 = puVar6[2];
      uVar10 = uVar10 | uVar11 & uVar3;
      uVar8 = uVar8 | uVar7 & uVar3;
      uVar9 = packssdw(CONCAT44((uint)(uVar8 >> 0x26),(uint)uVar8 >> 6),
                       CONCAT44((uint)(uVar10 >> 0x26),(uint)uVar10 >> 6));
      uVar8 = pmaddwd(uVar12 & _DAT_0041e6d0,uVar4);
      uVar11 = uVar1 & _DAT_0041e6d0;
      *(undefined8 *)param_3 = uVar9;
      uVar10 = pmaddwd(uVar11,uVar4);
      param_4 = puVar6 + 4;
      uVar8 = uVar12 & uVar3 | uVar8;
      uVar11 = puVar6[5];
      uVar10 = uVar1 & uVar3 | uVar10;
      uVar7 = *param_4;
      uVar12 = uVar11 & _DAT_0041e6d0;
      uVar9 = packssdw(CONCAT44((uint)(uVar10 >> 0x26),(uint)uVar10 >> 6),
                       CONCAT44((uint)(uVar8 >> 0x26),(uint)uVar8 >> 6));
      uVar8 = uVar7 & _DAT_0041e6d0;
      *(undefined8 *)(param_3 + 4) = uVar9;
      uVar10 = pmaddwd(uVar12,uVar4);
      uVar8 = pmaddwd(uVar8,uVar4);
      param_3 = param_3 + 8;
      uVar5 = uVar5 - 8;
      puVar6 = param_4;
    } while (uVar5 != 0);
  }
  for (uVar5 = param_5 & 7; uVar5 != 0; uVar5 = uVar5 - 1) {
    uVar2 = (uint)*param_4;
    param_4 = (ulonglong *)((int)param_4 + 4);
    *param_3 = (ushort)(uVar2 >> 3) & 0x1f | (ushort)(uVar2 >> 6) & 0x3e0 |
               (ushort)(uVar2 >> 9) & 0x7c00;
    param_3 = param_3 + 1;
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00406660 @ 00406660 ====

void FUN_00406660(void)

{
  FUN_004066a0(&DAT_0041f298);
  return;
}


// ==== FUN_00406670 @ 00406670 ====

void FUN_00406670(void)

{
  FUN_0040706e((_onexit_t)&LAB_00406680);
  return;
}


// ==== FUN_004066a0 @ 004066a0 ====

char * __fastcall FUN_004066a0(char *param_1)

{
  char cVar1;
  uint uVar2;
  uint uVar3;
  char *pcVar4;
  char *pcVar5;
  
  uVar2 = 0xffffffff;
  pcVar4 = s_data_dat_0041e6f0;
  do {
    pcVar5 = pcVar4;
    if (uVar2 == 0) break;
    uVar2 = uVar2 - 1;
    pcVar5 = pcVar4 + 1;
    cVar1 = *pcVar4;
    pcVar4 = pcVar5;
  } while (cVar1 != '\0');
  uVar2 = ~uVar2;
  pcVar4 = pcVar5 + -uVar2;
  pcVar5 = param_1;
  for (uVar3 = uVar2 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
    *(undefined4 *)pcVar5 = *(undefined4 *)pcVar4;
    pcVar4 = pcVar4 + 4;
    pcVar5 = pcVar5 + 4;
  }
  for (uVar2 = uVar2 & 3; uVar2 != 0; uVar2 = uVar2 - 1) {
    *pcVar5 = *pcVar4;
    pcVar4 = pcVar4 + 1;
    pcVar5 = pcVar5 + 1;
  }
  param_1[0x34] = '\0';
  param_1[0x35] = '\0';
  param_1[0x36] = '\0';
  param_1[0x37] = '\0';
  param_1[0x38] = '\0';
  param_1[0x39] = '\0';
  param_1[0x3a] = '\0';
  param_1[0x3b] = '\0';
  param_1[0x3c] = '\0';
  param_1[0x3d] = '\0';
  param_1[0x3e] = '\0';
  param_1[0x3f] = '\0';
  return param_1;
}


// ==== FUN_004066f0 @ 004066f0 ====

undefined4 __fastcall FUN_004066f0(char *param_1)

{
  char cVar1;
  FILE *_File;
  char *pcVar2;
  char *pcVar3;
  void *pvVar4;
  uint uVar5;
  uint uVar6;
  int iVar7;
  char *pcVar8;
  char *pcVar9;
  int local_18;
  uint local_c;
  char local_8;
  char local_7;
  uint local_6;
  
  uVar5 = 0xffffffff;
  pcVar2 = s_data_dat_0041e6fc;
  do {
    pcVar3 = pcVar2;
    if (uVar5 == 0) break;
    uVar5 = uVar5 - 1;
    pcVar3 = pcVar2 + 1;
    cVar1 = *pcVar2;
    pcVar2 = pcVar3;
  } while (cVar1 != '\0');
  uVar5 = ~uVar5;
  pcVar2 = pcVar3 + -uVar5;
  pcVar3 = param_1;
  for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
    *pcVar3 = *pcVar2;
    pcVar2 = pcVar2 + 1;
    pcVar3 = pcVar3 + 1;
  }
  param_1[0x34] = '\0';
  param_1[0x35] = '\0';
  param_1[0x36] = '\0';
  param_1[0x37] = '\0';
  param_1[0x38] = '\0';
  param_1[0x39] = '\0';
  param_1[0x3a] = '\0';
  param_1[0x3b] = '\0';
  param_1[0x3c] = '\0';
  param_1[0x3d] = '\0';
  param_1[0x3e] = '\0';
  param_1[0x3f] = '\0';
  _File = fopen(param_1,&DAT_0041e708);
  if (_File != (FILE *)0x0) {
    fread(&local_8,1,6,_File);
    if ((local_8 == 'm') && (local_7 == 'f')) {
      *(uint *)(param_1 + 0x3c) = local_6 + 6;
      pcVar2 = operator_new(local_6);
      if (pcVar2 != (char *)0x0) {
        fread(pcVar2,1,local_6,_File);
        fclose(_File);
        FUN_00406fe0();
        pcVar3 = FUN_00406f80(pcVar2,&local_c);
        operator_delete(pcVar2);
        param_1[0x38] = '\0';
        param_1[0x39] = '\0';
        param_1[0x3a] = '\0';
        param_1[0x3b] = '\0';
        cVar1 = *pcVar3;
        pcVar2 = pcVar3;
        while (cVar1 != '\0') {
          *(int *)(param_1 + 0x38) = *(int *)(param_1 + 0x38) + 1;
          uVar5 = 0xffffffff;
          pcVar8 = pcVar2;
          do {
            if (uVar5 == 0) break;
            uVar5 = uVar5 - 1;
            cVar1 = *pcVar8;
            pcVar8 = pcVar8 + 1;
          } while (cVar1 != '\0');
          pcVar8 = pcVar2 + ~uVar5 + 8;
          pcVar2 = pcVar2 + ~uVar5 + 8;
          cVar1 = *pcVar8;
        }
        pvVar4 = operator_new(*(int *)(param_1 + 0x38) * 0x3c);
        *(void **)(param_1 + 0x34) = pvVar4;
        local_18 = 0;
        if (0 < *(int *)(param_1 + 0x38)) {
          pcVar2 = pcVar3;
          iVar7 = 0;
          do {
            uVar5 = 0xffffffff;
            pcVar8 = pcVar2;
            do {
              pcVar9 = pcVar8;
              if (uVar5 == 0) break;
              uVar5 = uVar5 - 1;
              pcVar9 = pcVar8 + 1;
              cVar1 = *pcVar8;
              pcVar8 = pcVar9;
            } while (cVar1 != '\0');
            uVar5 = ~uVar5;
            pcVar8 = pcVar9 + -uVar5;
            pcVar9 = (char *)(iVar7 + *(int *)(param_1 + 0x34));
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
            uVar5 = 0xffffffff;
            pcVar8 = pcVar2;
            do {
              if (uVar5 == 0) break;
              uVar5 = uVar5 - 1;
              cVar1 = *pcVar8;
              pcVar8 = pcVar8 + 1;
            } while (cVar1 != '\0');
            uVar5 = ~uVar5;
            *(undefined4 *)(iVar7 + 0x34 + *(int *)(param_1 + 0x34)) =
                 *(undefined4 *)(pcVar2 + uVar5);
            *(undefined4 *)(iVar7 + 0x38 + *(int *)(param_1 + 0x34)) =
                 *(undefined4 *)(pcVar2 + uVar5 + 4);
            local_18 = local_18 + 1;
            pcVar2 = pcVar2 + uVar5 + 8;
            iVar7 = iVar7 + 0x3c;
          } while (local_18 < *(int *)(param_1 + 0x38));
        }
        operator_delete(pcVar3);
        return 1;
      }
    }
    fclose(_File);
  }
  return 0;
}


// ==== FUN_004068b0 @ 004068b0 ====

int __thiscall FUN_004068b0(void *this,char *param_1)

{
  int iVar1;
  int iVar2;
  int iVar3;
  
  if (*(int *)((int)this + 0x34) == 0) {
    FUN_004066f0(this);
  }
  iVar2 = 0;
  if (0 < *(int *)((int)this + 0x38)) {
    iVar3 = 0;
    do {
      iVar1 = _stricmp(param_1,(char *)(iVar3 + *(int *)((int)this + 0x34)));
      if (iVar1 == 0) {
        return iVar2;
      }
      iVar2 = iVar2 + 1;
      iVar3 = iVar3 + 0x3c;
    } while (iVar2 < *(int *)((int)this + 0x38));
  }
  return -1;
}


// ==== FUN_00406910 @ 00406910 ====

void * __thiscall FUN_00406910(void *this,char *param_1,uint *param_2)

{
  uint uVar1;
  int iVar2;
  FILE *_File;
  void *_DstBuf;
  
  if (*(int *)((int)this + 0x34) == 0) {
    FUN_004066f0(this);
  }
  iVar2 = FUN_004068b0(this,param_1);
  if (iVar2 == -1) {
    return (void *)0x0;
  }
  _File = fopen(this,&DAT_0041e70c);
  fseek(_File,*(int *)(iVar2 * 0x3c + 0x38 + *(int *)((int)this + 0x34)) +
              *(int *)((int)this + 0x3c),0);
  uVar1 = *(uint *)(iVar2 * 0x3c + 0x34 + *(int *)((int)this + 0x34));
  *param_2 = uVar1;
  _DstBuf = operator_new(uVar1);
  if (_DstBuf == (void *)0x0) {
    fclose(_File);
    return (void *)0x0;
  }
  fread(_DstBuf,1,*param_2,_File);
  fclose(_File);
  FUN_00406fe0();
  return _DstBuf;
}


// ==== FUN_00406d90 @ 00406d90 ====

void * __cdecl FUN_00406d90(char *param_1,uint *param_2)

{
  FILE *_File;
  uint _Count;
  void *_DstBuf;
  size_t sVar1;
  
  *param_2 = 0;
  _File = fopen(param_1,&DAT_0041e74c);
  if (_File == (FILE *)0x0) {
    return (void *)0x0;
  }
  fseek(_File,0,2);
  _Count = ftell(_File);
  fseek(_File,0,0);
  _DstBuf = operator_new(_Count);
  sVar1 = fread(_DstBuf,1,_Count,_File);
  *param_2 = sVar1;
  fclose(_File);
  if (*param_2 != _Count) {
    operator_delete(_DstBuf);
    return (void *)0x0;
  }
  return _DstBuf;
}


// ==== FUN_00406e20 @ 00406e20 ====

char * __cdecl FUN_00406e20(char *param_1,uint *param_2)

{
  uint *puVar1;
  int iVar2;
  char *pcVar3;
  char *pcVar4;
  
  puVar1 = param_2;
  *param_2 = 0;
  iVar2 = FUN_004068b0(&DAT_0041f298,param_1);
  if (iVar2 == -1) {
    pcVar3 = FUN_00406d90(param_1,puVar1);
  }
  else {
    pcVar3 = FUN_00406910(&DAT_0041f298,param_1,puVar1);
  }
  if (pcVar3 == (char *)0x0) {
    return (char *)0x0;
  }
  pcVar4 = pcVar3;
  if ((*pcVar3 == 'z') && (pcVar3[1] == 'l')) {
    pcVar4 = FUN_00406f80(pcVar3,(uint *)&param_2);
    operator_delete(pcVar3);
    *puVar1 = (uint)param_2;
  }
  return pcVar4;
}


// ==== FUN_00406f80 @ 00406f80 ====

void * __cdecl FUN_00406f80(char *param_1,uint *param_2)

{
  uint *puVar1;
  undefined4 uVar2;
  char *pcVar3;
  void *pvVar4;
  int iVar5;
  
  pcVar3 = param_1;
  if ((*param_1 == 'z') && (param_1[1] == 'l')) {
    puVar1 = (uint *)(param_1 + 6);
    uVar2 = *(undefined4 *)(param_1 + 2);
    param_1 = (char *)*puVar1;
    pvVar4 = operator_new(*puVar1);
    iVar5 = FUN_00416610(pvVar4,&param_1,(int)(pcVar3 + 10),uVar2);
    if (iVar5 == 0) {
      *param_2 = (uint)param_1;
      return pvVar4;
    }
    operator_delete(pvVar4);
  }
  return (void *)0x0;
}


// ==== FUN_00406fe0 @ 00406fe0 ====

void FUN_00406fe0(void)

{
  return;
}


// ==== FUN_00407042 @ 00407042 ====

void __cdecl FUN_00407042(_onexit_t param_1)

{
  if (DAT_00421a90 == -1) {
    _onexit(param_1);
    return;
  }
  __dllonexit(param_1,&DAT_00421a90,&DAT_00421a8c);
  return;
}


// ==== FUN_0040706e @ 0040706e ====

int __cdecl FUN_0040706e(_onexit_t param_1)

{
  int iVar1;
  
  iVar1 = FUN_00407042(param_1);
  return (iVar1 != 0) - 1;
}


// ==== FUN_00407086 @ 00407086 ====

void __cdecl FUN_00407086(int param_1,undefined4 param_2)

{
  undefined4 uVar1;
  
  *(undefined4 *)(param_1 + 0x13c) = param_2;
  uVar1 = ftol();
  *(undefined4 *)(param_1 + 0xc) = uVar1;
  return;
}


// ==== FUN_004070bb @ 004070bb ====

int * __cdecl FUN_004070bb(undefined4 param_1,int param_2)

{
  int *piVar1;
  undefined1 *puVar2;
  uint uVar3;
  
  piVar1 = calloc(0x168,1);
  puVar2 = FUN_004078a4(param_1,0,0);
  if (puVar2 != (undefined1 *)0x0) {
    piVar1[0x59] = param_2;
    uVar3 = FUN_004090e9(piVar1,(int)puVar2);
    FUN_004078e2(puVar2);
    if ((char)uVar3 != '\0') {
      return piVar1;
    }
    FUN_00407114(piVar1);
  }
  return (int *)0x0;
}


// ==== FUN_00407114 @ 00407114 ====

uint __cdecl FUN_00407114(int *param_1)

{
  undefined4 *_Memory;
  void *_Memory_00;
  int *_Memory_01;
  uint in_EAX;
  uint uVar1;
  undefined4 extraout_EAX;
  int *piVar2;
  int iVar3;
  int local_10;
  int local_c;
  int local_8;
  
  _Memory_01 = param_1;
  if (param_1 == (int *)0x0) {
    uVar1 = in_EAX & 0xffffff00;
  }
  else {
    do {
    } while (DAT_0041f2e1 != '\0');
    FUN_004073b7((int)param_1);
    if ((param_1[1] != 0) && (local_10 = 0, 0 < (short)param_1[8])) {
      local_c = 0;
      do {
        local_8 = 0;
        piVar2 = (int *)(local_c + _Memory_01[1]);
        param_1 = piVar2;
        if (0 < *piVar2) {
          do {
            param_1 = param_1 + 1;
            _Memory = (undefined4 *)*param_1;
            if (_Memory != (undefined4 *)0x0) {
              free((void *)*_Memory);
              free(_Memory);
            }
            local_8 = local_8 + 1;
          } while (local_8 < *piVar2);
        }
        local_10 = local_10 + 1;
        local_c = local_c + 0x154;
      } while (local_10 < (short)_Memory_01[8]);
    }
    iVar3 = 0;
    if ((void *)_Memory_01[1] != (void *)0x0) {
      free((void *)_Memory_01[1]);
    }
    if (*_Memory_01 != 0) {
      if (0 < _Memory_01[7]) {
        do {
          _Memory_00 = *(void **)(*_Memory_01 + 4 + iVar3 * 8);
          if (_Memory_00 != (void *)0x0) {
            free(_Memory_00);
          }
          iVar3 = iVar3 + 1;
        } while (iVar3 < _Memory_01[7]);
      }
      if ((void *)*_Memory_01 != (void *)0x0) {
        free((void *)*_Memory_01);
      }
    }
    free(_Memory_01);
    uVar1 = CONCAT31((int3)((uint)extraout_EAX >> 8),1);
  }
  return uVar1;
}


// ==== FUN_004071ec @ 004071ec ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

uint __cdecl FUN_004071ec(DWORD param_1,int param_2)

{
  DWORD DVar1;
  uint uVar2;
  undefined4 *puVar3;
  BOOL BVar4;
  uint uVar5;
  int iVar6;
  undefined4 *puVar7;
  int iVar8;
  size_t _Count;
  
  DVar1 = param_1;
  uVar2 = DAT_004272e8 / DAT_004272e4;
  if (param_1 == 0) {
    uVar2 = uVar2 & 0xffffff00;
  }
  else {
    FUN_004073b7(param_1);
    *(uint *)(DVar1 + 300) = (uint)*(byte *)(DVar1 + 0x128);
    *(int *)(DVar1 + 0x138) = (int)*(short *)(DVar1 + 0x24);
    *(undefined4 *)(DVar1 + 0x140) = 0;
    if (param_2 == 0) {
      *(undefined4 *)(DVar1 + 0x150) = 0xffffffff;
      *(undefined4 *)(DVar1 + 0x144) = 0;
    }
    else {
      *(int *)(DVar1 + 0x144) = param_2;
      *(int *)(DVar1 + 0x150) = param_2 + 1;
    }
    *(undefined4 *)(DVar1 + 0x14c) = 0xffffffff;
    *(undefined4 *)(DVar1 + 8) = 0;
    *(undefined4 *)(DVar1 + 0x134) = 0;
    *(undefined4 *)(DVar1 + 0x148) = 0;
    *(undefined4 *)(DVar1 + 0x154) = 0;
    if (*(code **)(DVar1 + 0x15c) != (code *)0x0) {
      (**(code **)(DVar1 + 0x15c))(DVar1);
    }
    FUN_00407086(DVar1,(int)*(short *)(DVar1 + 0x26));
    puVar3 = &DAT_00427300;
    for (uVar5 = (uint)(*(short *)(DVar1 + 0x14) * 0xac) >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
      *puVar3 = 0;
      puVar3 = puVar3 + 1;
    }
    iVar8 = 0;
    for (iVar6 = 0; iVar6 != 0; iVar6 = iVar6 + -1) {
      *(undefined1 *)puVar3 = 0;
      puVar3 = (undefined4 *)((int)puVar3 + 1);
    }
    if (0 < *(short *)(DVar1 + 0x14)) {
      puVar7 = &DAT_00427304;
      puVar3 = &DAT_00421aa0;
      do {
        *puVar7 = puVar3;
        iVar8 = iVar8 + 1;
        puVar3 = puVar3 + 0x16;
        puVar7 = puVar7 + 0x2b;
      } while (iVar8 < *(short *)(DVar1 + 0x14));
    }
    DAT_0041f2dc = DVar1;
    DAT_004289f4 = calloc(uVar2 * 7,1);
    _Count = DAT_004272e8 << 2;
    DAT_004272c0 = calloc(_Count,1);
    _DAT_004272d4 = 0xffffffff;
    _DAT_004272d0 = 0xc;
    _DAT_004272c8 = 0;
    _DAT_004272cc = 0;
    _DAT_004272c4 = _Count;
    DAT_004272e0 = DAT_004272c0;
    waveOutPrepareHeader(DAT_004289f8,(LPWAVEHDR)&DAT_004272c0,0x20);
    DAT_00428880 = (int)calloc(DAT_004272e8 * 8 + 0x100,1);
    DAT_004272a0 = DAT_00428880 + 0xfU & 0xfffffff0;
    DAT_0041f2e8 = 0;
    do {
      FUN_004075e6();
    } while (DAT_0041f2e8 != 0);
    waveOutWrite(DAT_004289f8,(LPWAVEHDR)&DAT_004272c0,0x20);
    DAT_0041f2e0 = 0;
    DAT_0041f2e4 = CreateThread((LPSECURITY_ATTRIBUTES)0x0,0,FUN_0040778b,(LPVOID)0x0,0,&param_1);
    BVar4 = SetThreadPriority(DAT_0041f2e4,0xf);
    uVar2 = CONCAT31((int3)((uint)BVar4 >> 8),1);
  }
  return uVar2;
}


// ==== FUN_004073b7 @ 004073b7 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

uint __cdecl FUN_004073b7(int param_1)

{
  uint in_EAX;
  undefined4 extraout_EAX;
  undefined4 uVar1;
  
  if (param_1 == 0) {
    return in_EAX & 0xffffff00;
  }
  DAT_0041f2e0 = 1;
  do {
  } while (DAT_0041f2e1 != '\0');
  if (DAT_0041f2e4 != 0) {
    while (DAT_0041e764 == '\0') {
      Sleep(0x32);
    }
    DAT_0041f2e4 = 0;
  }
  if (DAT_00428880 != 0) {
    free((void *)DAT_00428880);
  }
  if (DAT_004272c0 != 0) {
    waveOutUnprepareHeader(DAT_004289f8,(LPWAVEHDR)&DAT_004272c0,0x20);
    _DAT_004272d0 = _DAT_004272d0 & 0xfffffffd;
  }
  DAT_0041f2dc = 0;
  uVar1 = 0;
  if (DAT_004289f4 != 0) {
    free((void *)DAT_004289f4);
    uVar1 = extraout_EAX;
  }
  return CONCAT31((int3)((uint)uVar1 >> 8),1);
}


// ==== FUN_00407441 @ 00407441 ====

undefined1 __cdecl FUN_00407441(int param_1)

{
  if (param_1 == 0) {
    return 0;
  }
  return *(undefined1 *)(DAT_0041f2ec * 7 + DAT_004289f4);
}


// ==== FUN_0040745e @ 0040745e ====

undefined1 __cdecl FUN_0040745e(int param_1)

{
  if (param_1 == 0) {
    return 0;
  }
  return *(undefined1 *)(DAT_0041f2ec * 7 + 1 + DAT_004289f4);
}


// ==== FUN_0040747c @ 0040747c ====

undefined4 __cdecl FUN_0040747c(int param_1)

{
  if (param_1 == 0) {
    return 0;
  }
  return *(undefined4 *)(DAT_0041f2ec * 7 + 2 + DAT_004289f4);
}


// ==== FUN_00407499 @ 00407499 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

uint __cdecl FUN_00407499(DWORD param_1)

{
  ulonglong uVar1;
  float fVar2;
  uint in_EAX;
  undefined4 *puVar3;
  int iVar4;
  int iVar5;
  WAVEFORMATEX local_20;
  
  iVar5 = 0;
  if ((((DAT_0041f2f0 != 0) && (DAT_0041f2f4 != 0)) && (DAT_0041f2f8 != 0)) &&
     ((DAT_0041f2fc != 0 && (DAT_0041f300 != 0)))) {
    FUN_004075cd();
    DAT_004272ec = param_1;
    local_20.nSamplesPerSec = param_1;
    local_20.nAvgBytesPerSec = param_1 << 2;
    local_20.wFormatTag = 1;
    local_20.nChannels = 2;
    local_20.wBitsPerSample = 0x10;
    local_20.nBlockAlign = 4;
    local_20.cbSize = 0;
    in_EAX = waveOutOpen((LPHWAVEOUT)&DAT_004289f8,0xffffffff,&local_20,0,0,0);
    fVar2 = _DAT_0041d1c8;
    if (in_EAX == 0) {
      _DAT_00428a30 = _DAT_0041d1c8 / (float)(int)param_1;
      DAT_004272e4 = (int)(DAT_004272ec * 0x14) / 1000 + 3U & 0xfffffffc;
      DAT_004272e8 = (DAT_0041e760 / 0x14) * DAT_004272e4 * 2;
      DAT_0041f354 = (int)(DAT_004272ec << 7) / 0xac44;
      uVar1 = (ulonglong)DAT_0041f354;
      puVar3 = &DAT_00421aa0;
      for (iVar4 = 0x1600; iVar4 != 0; iVar4 = iVar4 + -1) {
        *puVar3 = 0;
        puVar3 = puVar3 + 1;
      }
      _DAT_0041f358 = fVar2 / (float)uVar1;
      puVar3 = &DAT_00421ad4;
      do {
        puVar3[-0xd] = iVar5;
        *puVar3 = 1;
        puVar3 = puVar3 + 0x16;
        iVar5 = iVar5 + 1;
      } while ((int)puVar3 < 0x4272d4);
      return CONCAT31((int3)((uint)puVar3 >> 8),1);
    }
  }
  return in_EAX & 0xffffff00;
}


// ==== FUN_004075cd @ 004075cd ====

void FUN_004075cd(void)

{
  waveOutReset(DAT_004289f8);
  waveOutClose(DAT_004289f8);
  return;
}


// ==== FUN_004075e6 @ 004075e6 ====

void FUN_004075e6(void)

{
  float *pfVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  uint uVar5;
  uint uVar6;
  int iVar7;
  float *pfVar8;
  float *local_c;
  int local_8;
  
  iVar7 = DAT_0041f2e8 * DAT_004272e4;
  iVar2 = DAT_004272e8 / (int)DAT_004272e4;
  local_8 = 0;
  pfVar1 = (float *)(DAT_004272a0 + iVar7 * 8);
  pfVar8 = pfVar1;
  for (iVar4 = (DAT_004272e4 & 0x1fffffff) << 1; iVar4 != 0; iVar4 = iVar4 + -1) {
    *pfVar8 = 0.0;
    pfVar8 = pfVar8 + 1;
  }
  for (iVar4 = 0; iVar4 != 0; iVar4 = iVar4 + -1) {
    *(undefined1 *)pfVar8 = 0;
    pfVar8 = (float *)((int)pfVar8 + 1);
  }
  uVar6 = *(uint *)(DAT_0041f2dc + 8);
  local_c = pfVar1;
  if (0 < (int)DAT_004272e4) {
    do {
      if (uVar6 == 0) {
        (**(code **)(DAT_0041f2dc + 0x160))(DAT_0041f2dc);
        uVar6 = *(uint *)(DAT_0041f2dc + 0xc);
      }
      uVar5 = uVar6;
      if ((int)DAT_004272e4 < (int)(uVar6 + local_8)) {
        uVar5 = DAT_004272e4 - local_8;
      }
      FUN_0040974a(local_c,uVar5);
      iVar4 = DAT_0041f2dc;
      local_8 = local_8 + uVar5;
      uVar6 = uVar6 - uVar5;
      local_c = local_c + uVar5 * 2;
      iVar3 = ftol();
      *(int *)(iVar4 + 0x154) = *(int *)(iVar4 + 0x154) + iVar3;
    } while (local_8 < (int)DAT_004272e4);
  }
  *(undefined4 *)(DAT_0041f2e8 * 7 + 2 + DAT_004289f4) = *(undefined4 *)(DAT_0041f2dc + 0x154);
  *(undefined1 *)(DAT_0041f2e8 * 7 + 1 + DAT_004289f4) = *(undefined1 *)(DAT_0041f2dc + 0x140);
  *(undefined1 *)(DAT_0041f2e8 * 7 + DAT_004289f4) = *(undefined1 *)(DAT_0041f2dc + 0x144);
  *(undefined1 *)(DAT_0041f2e8 * 7 + 6 + DAT_004289f4) = *(undefined1 *)(DAT_0041f2dc + 0x158);
  *(uint *)(DAT_0041f2dc + 8) = uVar6;
  FUN_00409dab((float *)(DAT_004272e0 + iVar7 * 4),pfVar1,DAT_004272e4 & 0x3fffffff);
  DAT_0041f2e8 = DAT_0041f2e8 + 1;
  if (iVar2 <= DAT_0041f2e8) {
    DAT_0041f2e8 = 0;
  }
  return;
}


// ==== FUN_0040778b @ 0040778b ====

undefined4 FUN_0040778b(void)

{
  int iVar1;
  int iVar2;
  mmtime_tag local_10;
  
  DAT_0041e764 = 0;
  iVar1 = DAT_004272e8 / DAT_004272e4;
  while (DAT_0041f2e0 == '\0') {
    local_10.wType = 4;
    waveOutGetPosition(DAT_004289f8,&local_10,0xc);
    local_10.u.ms = local_10.u.ms >> 2;
    iVar2 = ((int)local_10.u.ms % DAT_004272e8) / DAT_004272e4;
    while (DAT_0041f2e8 != iVar2) {
      DAT_0041f2e1 = 1;
      FUN_004075e6();
      DAT_0041f2ec = DAT_0041f2ec + 1;
      if (iVar1 <= DAT_0041f2ec) {
        DAT_0041f2ec = 0;
      }
      DAT_0041f2e1 = 0;
    }
    Sleep(5);
  }
  DAT_0041e764 = 1;
  return 0;
}


// ==== FUN_00407837 @ 00407837 ====

void __cdecl FUN_00407837(int param_1,int param_2,int param_3,int param_4,int param_5)

{
  if ((((param_1 == 0) || (param_2 == 0)) || (param_3 == 0)) || ((param_4 == 0 || (param_5 == 0))))
  {
    DAT_0041f2f0 = 0;
    DAT_0041f2f4 = 0;
    DAT_0041f2f8 = 0;
    DAT_0041f2fc = 0;
    DAT_0041f300 = 0;
  }
  else {
    DAT_0041f2f0 = param_1;
    DAT_0041f2f4 = param_2;
    DAT_0041f2f8 = param_3;
    DAT_0041f2fc = param_4;
    DAT_0041f300 = param_5;
  }
  return;
}


// ==== FUN_004078a4 @ 004078a4 ====

undefined1 * __cdecl FUN_004078a4(undefined4 param_1,undefined1 param_2,undefined4 param_3)

{
  undefined1 *_Memory;
  int iVar1;
  
  _Memory = calloc(0x18,1);
  *_Memory = param_2;
  *(undefined4 *)(_Memory + 0x14) = param_3;
  iVar1 = (*DAT_0041f2f0)(param_1);
  *(int *)(_Memory + 0x10) = iVar1;
  if (iVar1 == 0) {
    free(_Memory);
    return (undefined1 *)0x0;
  }
  return _Memory;
}


// ==== FUN_004078e2 @ 004078e2 ====

void __cdecl FUN_004078e2(void *param_1)

{
  if (param_1 != (void *)0x0) {
    (*DAT_0041f2f4)(*(undefined4 *)((int)param_1 + 0x10));
    free(param_1);
  }
  return;
}


// ==== FUN_004078ff @ 004078ff ====

void __cdecl FUN_004078ff(undefined4 param_1,undefined4 param_2,int param_3)

{
  if (param_3 == 0) {
    return;
  }
  (*DAT_0041f2f8)(param_1,param_2,*(undefined4 *)(param_3 + 0x10));
  return;
}


// ==== FUN_0040791d @ 0040791d ====

void __cdecl FUN_0040791d(int param_1,undefined4 param_2,undefined4 param_3)

{
  if (param_1 != 0) {
    (*DAT_0041f2fc)(*(undefined4 *)(param_1 + 0x10),param_2,param_3);
  }
  return;
}


// ==== FUN_0040793a @ 0040793a ====

void __cdecl FUN_0040793a(int param_1)

{
  if (param_1 == 0) {
    return;
  }
  (*DAT_0041f300)(*(undefined4 *)(param_1 + 0x10));
  return;
}


// ==== FUN_0040794e @ 0040794e ====

void __cdecl FUN_0040794e(int param_1)

{
  int iVar1;
  int iVar2;
  
  iVar2 = *(int *)(param_1 + 0xc);
  iVar1 = *(int *)(param_1 + 0x80);
  if (iVar2 < iVar1) {
    iVar2 = iVar2 + (uint)*(byte *)(param_1 + 0x84) * 4;
    *(int *)(param_1 + 0xc) = iVar2;
    if (iVar2 <= iVar1) goto LAB_0040798b;
  }
  else if ((iVar2 <= iVar1) ||
          (iVar2 = iVar2 + (uint)*(byte *)(param_1 + 0x84) * -4, *(int *)(param_1 + 0xc) = iVar2,
          iVar1 <= iVar2)) goto LAB_0040798b;
  *(int *)(param_1 + 0xc) = iVar1;
LAB_0040798b:
  *(byte *)(param_1 + 2) = *(byte *)(param_1 + 2) | 1;
  return;
}


// ==== FUN_00407991 @ 00407991 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00407991(uint param_1)

{
  char cVar1;
  byte bVar2;
  uint uVar3;
  
  bVar2 = *(byte *)(param_1 + 0xa2);
  if ((bVar2 & 3) == 0) {
    fsin(((float10)(int)*(char *)(param_1 + 0x85) + (float10)(int)*(char *)(param_1 + 0x85)) *
         (float10)_DAT_0041d418);
    uVar3 = ftol();
  }
  else if ((bVar2 & 3) == 1) {
    cVar1 = *(char *)(param_1 + 0x85);
    bVar2 = cVar1 * '\b';
    if (cVar1 < '\0') {
      bVar2 = cVar1 * -8 - 1;
    }
    uVar3 = (uint)bVar2;
  }
  else {
    uVar3 = param_1;
    if (((bVar2 & 3) != 0) && ((bVar2 & 3) < 4)) {
      uVar3 = 0xff;
    }
  }
  uVar3 = (int)(*(byte *)(param_1 + 0x87) * uVar3) >> 5 & 0xfffffffc;
  if (-1 < *(char *)(param_1 + 0x85)) {
    uVar3 = -uVar3;
  }
  *(byte *)(param_1 + 2) = *(byte *)(param_1 + 2) | 1;
  *(uint *)(param_1 + 0x1c) = uVar3;
  return;
}


// ==== FUN_00407a1f @ 00407a1f ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00407a1f(int param_1,int param_2)

{
  char cVar1;
  int iVar2;
  
  cVar1 = *(char *)(param_2 + 0x14e);
  if (cVar1 == '\0') {
    fsin((float10)*(int *)(param_1 + 0x5c) * (float10)_DAT_0041d428);
    iVar2 = ftol();
  }
  else if (cVar1 == '\x01') {
    iVar2 = ((0x7f < *(int *)(param_1 + 0x5c)) - 1 & 0x80) - 0x40;
  }
  else if (cVar1 == '\x02') {
    iVar2 = 0x80 - (*(int *)(param_1 + 0x5c) + 0x80) % 0x100 >> 1;
  }
  else {
    iVar2 = param_2;
    if (cVar1 == '\x03') {
      iVar2 = 0x80 - (0x180 - *(int *)(param_1 + 0x5c)) % 0x100 >> 1;
    }
  }
  iVar2 = (uint)*(byte *)(param_2 + 0x150) * iVar2;
  if (*(byte *)(param_2 + 0x14f) != 0) {
    iVar2 = (*(int *)(param_1 + 0x60) * iVar2) / (int)(uint)*(byte *)(param_2 + 0x14f);
  }
  *(int *)(param_1 + 0x1c) = *(int *)(param_1 + 0x1c) + (iVar2 >> 6);
  *(int *)(param_1 + 0x60) = *(int *)(param_1 + 0x60) + 1;
  if ((int)(uint)*(byte *)(param_2 + 0x14f) < *(int *)(param_1 + 0x60)) {
    *(uint *)(param_1 + 0x60) = (uint)*(byte *)(param_2 + 0x14f);
  }
  *(int *)(param_1 + 0x5c) = *(int *)(param_1 + 0x5c) + (uint)*(byte *)(param_2 + 0x151);
  if (0xff < *(int *)(param_1 + 0x5c)) {
    *(int *)(param_1 + 0x5c) = *(int *)(param_1 + 0x5c) + -0x100;
  }
  *(byte *)(param_1 + 2) = *(byte *)(param_1 + 2) | 1;
  return;
}


// ==== FUN_00407b06 @ 00407b06 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00407b06(int param_1)

{
  byte bVar1;
  char cVar2;
  uint uVar3;
  int iVar4;
  
  uVar3 = (*(byte *)(param_1 + 0xa2) & 0x30) >> 4;
  if (uVar3 == 0) {
    cVar2 = *(char *)(param_1 + 0x85);
LAB_00407b67:
    fsin(((float10)(int)cVar2 + (float10)(int)cVar2) * (float10)_DAT_0041d418);
    uVar3 = ftol();
LAB_00407b7e:
    *(uint *)(param_1 + 0x18) = uVar3;
  }
  else {
    if (uVar3 == 1) {
      cVar2 = *(char *)(param_1 + 0x89);
      bVar1 = cVar2 * '\b';
      if (cVar2 < '\0') {
        bVar1 = cVar2 * -8 - 1;
      }
      uVar3 = (uint)bVar1;
      goto LAB_00407b7e;
    }
    if (uVar3 == 2) {
      *(undefined4 *)(param_1 + 0x18) = 0xff;
    }
    else if (uVar3 == 3) {
      cVar2 = *(char *)(param_1 + 0x85);
      goto LAB_00407b67;
    }
  }
  iVar4 = (int)((uint)*(byte *)(param_1 + 0x8b) * *(int *)(param_1 + 0x18)) >> 6;
  *(int *)(param_1 + 0x18) = iVar4;
  if (*(char *)(param_1 + 0x89) < '\0') {
    if ((short)(*(short *)(param_1 + 0x10) - *(short *)(param_1 + 0x18)) < 0) {
      *(undefined4 *)(param_1 + 0x18) = *(undefined4 *)(param_1 + 0x10);
    }
    iVar4 = -*(int *)(param_1 + 0x18);
  }
  else {
    if (iVar4 + *(int *)(param_1 + 0x10) < 0x41) goto LAB_00407bc5;
    iVar4 = 0x40 - *(int *)(param_1 + 0x10);
  }
  *(int *)(param_1 + 0x18) = iVar4;
LAB_00407bc5:
  cVar2 = *(char *)(param_1 + 0x8a) + *(char *)(param_1 + 0x89);
  *(char *)(param_1 + 0x89) = cVar2;
  if ('\x1f' < cVar2) {
    *(char *)(param_1 + 0x89) = cVar2 + -0x40;
  }
  *(byte *)(param_1 + 2) = *(byte *)(param_1 + 2) | 2;
  return;
}


// ==== FUN_00407be6 @ 00407be6 ====

void __cdecl
FUN_00407be6(int param_1,uint *param_2,uint *param_3,byte param_4,int param_5,int param_6,
            byte param_7,byte param_8,byte param_9,uint *param_10,int *param_11,undefined1 *param_12
            ,int *param_13,byte param_14)

{
  ushort *puVar1;
  uint uVar2;
  int iVar3;
  uint uVar4;
  
  uVar2 = *param_2;
  if ((int)uVar2 < param_5) {
    if (*param_3 == (uint)*(ushort *)(param_6 + uVar2 * 4)) {
      if (((param_4 & 4) != 0) && (uVar2 == param_7)) {
        *param_2 = (uint)param_8;
        *param_3 = (uint)*(ushort *)(param_6 + (uint)param_8 * 4);
      }
      uVar2 = *param_2;
      puVar1 = (ushort *)(param_6 + 4 + uVar2 * 4);
      uVar4 = (uint)*(ushort *)(param_6 + uVar2 * 4 + 2);
      if (uVar2 == param_5 - 1U) {
        *param_10 = uVar4;
        *param_12 = 1;
        *(byte *)(param_1 + 2) = *(byte *)(param_1 + 2) | param_14;
        return;
      }
      if ((((param_4 & 2) != 0) && (uVar2 == param_9)) && (*(char *)(param_1 + 0x65) == '\0')) {
        *param_10 = uVar4;
        goto LAB_00407cd4;
      }
      iVar3 = (uint)*puVar1 - (uint)*(ushort *)(param_6 + uVar2 * 4);
      if (iVar3 == 0) {
        *param_13 = 0;
      }
      else {
        *param_13 = (int)((uint)puVar1[1] * 0x10000 + uVar4 * -0x10000) / iVar3;
      }
      *param_11 = uVar4 * 0x10000;
      *param_2 = *param_2 + 1;
    }
    else {
      *param_11 = *param_11 + *param_13;
    }
  }
  *param_10 = *param_11 >> 0x10;
  *param_3 = *param_3 + 1;
LAB_00407cd4:
  *(byte *)(param_1 + 2) = *(byte *)(param_1 + 2) | param_14;
  return;
}


// ==== FUN_00407cdf @ 00407cdf ====

void __cdecl FUN_00407cdf(int param_1,byte param_2)

{
  int *piVar1;
  uint uVar2;
  
  if ((0xf < param_2) && (param_2 < 0x51)) {
    *(byte *)(param_1 + 2) = *(byte *)(param_1 + 2) | 2;
    *(uint *)(param_1 + 0x10) = param_2 - 0x10;
    return;
  }
  uVar2 = (uint)param_2;
  switch(param_2 >> 4) {
  case 6:
  case 8:
    piVar1 = (int *)(param_1 + 0x10);
    *piVar1 = *piVar1 - (uVar2 & 0xf);
    if (*piVar1 < 0) {
      *(undefined4 *)(param_1 + 0x10) = 0;
    }
    goto LAB_00407d43;
  case 7:
  case 9:
    *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + (uVar2 & 0xf);
    if (0x40 < *(int *)(param_1 + 0x10)) {
      *(undefined4 *)(param_1 + 0x10) = 0x40;
    }
LAB_00407d43:
    *(byte *)(param_1 + 2) = *(byte *)(param_1 + 2) | 2;
    return;
  case 10:
    *(byte *)(param_1 + 0x86) = param_2 & 0xf;
    return;
  case 0xb:
    *(byte *)(param_1 + 0x87) = param_2 & 0xf;
    return;
  case 0xc:
    *(uint *)(param_1 + 0x14) = (uVar2 & 0xf) << 4;
    break;
  case 0xd:
    *(int *)(param_1 + 0x14) = *(int *)(param_1 + 0x14) - (uVar2 & 0xf);
    break;
  case 0xe:
    *(int *)(param_1 + 0x14) = *(int *)(param_1 + 0x14) + (uVar2 & 0xf);
    break;
  case 0xf:
    if ((param_2 & 0xf) != 0) {
      *(byte *)(param_1 + 0x84) = param_2 << 4;
    }
    *(byte *)(param_1 + 2) = *(byte *)(param_1 + 2) & 0xf7;
    *(undefined4 *)(param_1 + 0x80) = *(undefined4 *)(param_1 + 0x68);
  default:
    return;
  }
  *(byte *)(param_1 + 2) = *(byte *)(param_1 + 2) | 4;
  return;
}


// ==== FUN_00407dd5 @ 00407dd5 ====

int __cdecl FUN_00407dd5(int param_1,uint param_2)

{
  int iVar1;
  int iVar2;
  
  _CIpow();
  iVar1 = ftol();
  if (((int)param_2 < 0) && (param_1 != 0)) {
    _CIpow();
    iVar2 = ftol();
    iVar2 = ((param_2 ^ (int)param_2 >> 0x1f) - ((int)param_2 >> 0x1f)) * (iVar1 - iVar2);
  }
  else {
    _CIpow();
    iVar2 = ftol();
    iVar2 = (iVar1 - iVar2) * param_2;
  }
  return iVar1 + iVar2 / -0x80;
}


// ==== FUN_00407e8d @ 00407e8d ====

void __cdecl FUN_00407e8d(int param_1)

{
  byte bVar1;
  
  if (*(byte *)(param_1 + 0x93) <= *(byte *)(param_1 + 0x92)) {
    *(int *)(param_1 + 0x18) = -*(int *)(param_1 + 0x10);
  }
  bVar1 = *(byte *)(param_1 + 0x92) + 1;
  *(byte *)(param_1 + 0x92) = bVar1;
  if ((uint)*(byte *)(param_1 + 0x94) + (uint)*(byte *)(param_1 + 0x93) <= (uint)bVar1) {
    *(undefined1 *)(param_1 + 0x92) = 0;
  }
  *(byte *)(param_1 + 2) = *(byte *)(param_1 + 2) | 2;
  return;
}


// ==== FUN_00407ed2 @ 00407ed2 ====

void __thiscall FUN_00407ed2(void *this,int param_1,int param_2,uint param_3)

{
  uint *puVar1;
  ulonglong uVar2;
  ulonglong uVar3;
  void *pvVar4;
  int iVar5;
  int iVar6;
  uint uVar7;
  int iVar8;
  uint uVar9;
  int *piVar10;
  int *piVar11;
  int *local_c;
  void *local_8;
  
  local_c = *(int **)(param_1 + 4);
  local_8 = this;
  if (local_c != (int *)0x0) {
    local_8 = (void *)*local_c;
  }
  pvVar4 = local_8;
  if (*(int *)(param_1 + 0xc) + *(int *)(param_1 + 0x1c) == 0) {
    *(byte *)(param_1 + 2) = *(byte *)(param_1 + 2) & 0xfe;
  }
  if ((*(byte *)(param_1 + 2) & 8) != 0) {
    iVar5 = (int)local_8 * 0x58;
    iVar6 = (int)local_8 * 0x16;
    local_c = &DAT_00421aa0 + iVar6;
    if (*(int *)(&DAT_00421abc + iVar5) != 0) {
      if ((int)local_8 < 0x20) {
        local_8 = (void *)((int)local_8 + 0x20);
      }
      else {
        local_8 = (void *)((int)local_8 + -0x20);
      }
      local_c = &DAT_00421aa0 + (int)local_8 * 0x16;
      piVar10 = &DAT_00421aa0 + iVar6;
      piVar11 = local_c;
      for (iVar8 = 0x16; iVar8 != 0; iVar8 = iVar8 + -1) {
        *piVar11 = *piVar10;
        piVar10 = piVar10 + 1;
        piVar11 = piVar11 + 1;
      }
      *local_c = (int)local_8;
      *(undefined4 *)(&DAT_00421ab0 + iVar5) = 0;
      (&DAT_00421aa4)[(int)pvVar4 * 0x16] = 0;
      *(undefined4 *)(&DAT_00421ac0 + iVar5) = 0;
      *(undefined4 *)(&DAT_00421ac4 + iVar5) = 0;
      *(int **)(param_1 + 4) = local_c;
    }
    puVar1 = (uint *)(local_c + 6);
    local_c[7] = param_2;
    if ((uint)(*(int *)(param_2 + 0xc) + *(int *)(param_2 + 8)) <= *puVar1) {
      *puVar1 = 0;
    }
    local_c[0xb] = 0;
    local_c[10] = *puVar1;
    local_c[0xe] = 1;
    *puVar1 = 0;
    local_c[0x11] = 0;
    local_c[0x12] = 0;
    local_c[0x15] = 0;
  }
  if (((*(byte *)(param_1 + 2) & 2) != 0) && (iVar6 = ftol(), local_c != (int *)0x0)) {
    local_c[4] = iVar6;
    local_c[1] = iVar6;
    local_c[8] = (local_c[5] * iVar6) / 0xff;
    local_c[9] = ((0xff - local_c[5]) * iVar6) / 0xff;
  }
  if ((*(byte *)(param_1 + 2) & 4) != 0) {
    uVar7 = *(int *)(param_1 + 0x14) - 0x80;
    uVar9 = (int)uVar7 >> 0x1f;
    iVar6 = ((int)(0x80 - ((uVar7 ^ uVar9) - uVar9)) / 0x20) * (*(int *)(param_1 + 0x4c) + -0x20) +
            *(int *)(param_1 + 0x14);
    if (iVar6 < 0) {
      iVar6 = 0;
    }
    if (0xff < iVar6) {
      iVar6 = 0xff;
    }
    if (local_c != (int *)0x0) {
      local_c[5] = iVar6;
      local_c[3] = iVar6;
      local_c[9] = (local_c[4] * iVar6) / 0xff;
      local_c[8] = ((0xff - iVar6) * local_c[4]) / 0xff;
    }
  }
  if ((*(byte *)(param_1 + 2) & 1) != 0) {
    if ((*(byte *)(param_3 + 0x22) & 1) == 0) {
      param_3 = (uint)(0xda7600 / (longlong)(*(int *)(param_1 + 0xc) + *(int *)(param_1 + 0x1c)));
    }
    else {
      _CIpow();
      param_3 = ftol();
    }
    local_c[2] = param_3;
    uVar7 = DAT_004272ec;
    if ((int)param_3 < 100) {
      param_3 = 100;
    }
    uVar2 = (ulonglong)DAT_004272ec;
    uVar3 = param_3 / uVar2;
    local_c[0xd] = (int)uVar3;
    local_c[0xc] = (int)(((ulonglong)param_3 % uVar2 << 0x20 | uVar3) / (ulonglong)uVar7);
  }
  if ((*(byte *)(param_1 + 2) & 0x20) != 0) {
    local_c[0xb] = 0;
    local_c[10] = 0;
    local_c[6] = 0;
  }
  return;
}


// ==== FUN_004080de @ 004080de ====

void __cdecl FUN_004080de(int param_1,int param_2)

{
  *(uint *)(param_1 + 0x10) = (uint)*(byte *)(param_2 + 0x10);
  *(undefined4 *)(param_1 + 0x14) = *(undefined4 *)(param_2 + 0x18);
  *(undefined4 *)(param_1 + 0x34) = 0x40;
  *(undefined4 *)(param_1 + 0x2c) = 0;
  *(undefined4 *)(param_1 + 0x28) = 0;
  *(undefined4 *)(param_1 + 0x38) = 0;
  *(undefined4 *)(param_1 + 0x4c) = 0x20;
  *(undefined4 *)(param_1 + 0x44) = 0;
  *(undefined4 *)(param_1 + 0x40) = 0;
  *(undefined4 *)(param_1 + 0x50) = 0;
  *(undefined1 *)(param_1 + 0x65) = 0;
  *(undefined4 *)(param_1 + 0x58) = 0x10000;
  *(undefined1 *)(param_1 + 0x3c) = 0;
  *(undefined1 *)(param_1 + 0x54) = 0;
  *(undefined4 *)(param_1 + 0x60) = 0;
  *(undefined4 *)(param_1 + 0x5c) = 0;
  if ((*(byte *)(param_1 + 0xa2) & 0xf) < 4) {
    *(undefined1 *)(param_1 + 0x85) = 0;
  }
  if ((*(byte *)(param_1 + 0xa2) & 0xf0) < 0x40) {
    *(undefined1 *)(param_1 + 0x89) = 0;
  }
  *(byte *)(param_1 + 2) = *(byte *)(param_1 + 2) | 6;
  *(undefined1 *)(param_1 + 0x92) = 0;
  return;
}


// ==== FUN_0040815f @ 0040815f ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040815f(int *param_1)

{
  byte *pbVar1;
  int *piVar2;
  uint *puVar3;
  byte bVar4;
  char cVar5;
  ushort uVar6;
  ushort uVar7;
  undefined4 uVar8;
  undefined4 uVar9;
  bool bVar10;
  bool bVar11;
  byte bVar12;
  int iVar13;
  int iVar14;
  uint uVar15;
  byte bVar16;
  char *pcVar17;
  void *this;
  byte bVar18;
  int iVar19;
  byte *pbVar20;
  undefined *puVar21;
  ushort *local_1c;
  int local_18;
  undefined *local_10;
  
  bVar11 = false;
  param_1[0x54] = -1;
  param_1[0x53] = -1;
  pcVar17 = (char *)(*(int *)(*param_1 + 4 +
                             (uint)*(byte *)(param_1[0x51] + 0x28 + (int)param_1) * 8) +
                    (int)(short)param_1[5] * param_1[0x50] * 5);
  if ((pcVar17 != (char *)0x0) && (local_18 = 0, 0 < (short)param_1[5])) {
    do {
      bVar4 = pcVar17[4];
      iVar19 = local_18 * 0xac;
      bVar12 = bVar4 & 0xf;
      bVar18 = bVar4 >> 4;
      pbVar20 = (byte *)(&DAT_00427300 + local_18 * 0x2b);
      if ((pcVar17[3] == '\x03') || (pcVar17[3] == '\x05')) {
        bVar10 = true;
      }
      else {
        bVar10 = false;
      }
      if ((pcVar17[1] != '\0') && (!bVar10)) {
        (&DAT_00427366)[iVar19] = pcVar17[1] + -1;
      }
      cVar5 = *pcVar17;
      if (((cVar5 != '\0') && (cVar5 != -1)) && (!bVar10)) {
        *pbVar20 = cVar5 - 1;
      }
      if ((short)(ushort)(byte)(&DAT_00427366)[iVar19] < (short)param_1[8]) {
        puVar21 = (undefined *)((uint)(byte)(&DAT_00427366)[iVar19] * 0x154 + param_1[1]);
        if ((byte)puVar21[*pbVar20 + 0x44] < 0x10) {
          local_10 = *(undefined **)(puVar21 + (uint)(byte)puVar21[*pbVar20 + 0x44] * 4 + 4);
        }
        else {
          local_10 = &DAT_00428a00;
        }
        if (!bVar10) {
          *(undefined **)(&DAT_00427308 + iVar19) = local_10;
        }
      }
      else {
        _DAT_00428a00 = 0;
        puVar21 = &DAT_004288a0;
        local_10 = &DAT_00428a00;
      }
      iVar14 = *(int *)(&DAT_00427310 + iVar19);
      uVar8 = *(undefined4 *)(&DAT_0042730c + iVar19);
      uVar9 = *(undefined4 *)(&DAT_00427314 + iVar19);
      if (((&DAT_0042736c)[iVar19] == '\a') && (pcVar17[3] != '\a')) {
        *(int *)(&DAT_00427310 + iVar19) = *(int *)(&DAT_00427318 + iVar19) + iVar14;
      }
      (&DAT_0042736c)[iVar19] = pcVar17[3];
      *(undefined4 *)(&DAT_00427318 + iVar19) = 0;
      *(undefined1 *)((int)&DAT_00427300 + iVar19 + 2) = 0;
      cVar5 = *pcVar17;
      if ((cVar5 != '\0') && (cVar5 != -1)) {
        bVar16 = (local_10[0x1f] + cVar5) - 1;
        (&DAT_00427367)[iVar19] = bVar16;
        if ((*(byte *)((int)param_1 + 0x22) & 1) == 0) {
          iVar13 = FUN_00407dd5((uint)bVar16,(int)(char)local_10[0x11]);
          *(int *)(&DAT_00427368 + iVar19) = iVar13;
        }
        else {
          *(uint *)(&DAT_00427368 + iVar19) =
               ((uint)bVar16 * -0x40 - (int)(char)local_10[0x11] / 2) + 0x1e00;
        }
        if (!bVar10) {
          *(undefined4 *)(&DAT_0042730c + iVar19) = *(undefined4 *)(&DAT_00427368 + iVar19);
        }
        *(undefined1 *)((int)&DAT_00427300 + iVar19 + 2) = 8;
      }
      *(undefined4 *)(&DAT_0042731c + iVar19) = 0;
      pbVar1 = (byte *)((int)&DAT_00427300 + iVar19 + 2);
      *pbVar1 = *pbVar1 | 3;
      if (pcVar17[1] != '\0') {
        FUN_004080de((int)pbVar20,(int)local_10);
      }
      if (pcVar17[2] != 0) {
        FUN_00407cdf((int)pbVar20,pcVar17[2]);
      }
      if ((*pcVar17 == -1) || (pcVar17[3] == '\x14')) {
        (&DAT_00427365)[iVar19] = 1;
      }
      if ((puVar21[0x14c] & 1) == 0) {
        if ((&DAT_00427365)[iVar19] != '\0') {
          *(undefined4 *)(&DAT_00427334 + iVar19) = 0;
        }
      }
      else if ((&DAT_0042733c)[iVar19] == '\0') {
        FUN_00407be6((int)pbVar20,(uint *)(&DAT_0042732c + iVar19),(uint *)(&DAT_00427328 + iVar19),
                     puVar21[0x14c],(uint)(byte)puVar21[0x144],(int)(puVar21 + 0xa4),puVar21[0x148],
                     puVar21[0x147],puVar21[0x146],(uint *)(&DAT_00427334 + iVar19),
                     (int *)(&DAT_00427330 + iVar19),&DAT_0042733c + iVar19,
                     (int *)(&DAT_00427338 + iVar19),2);
      }
      if (((puVar21[0x14d] & 1) != 0) && ((&DAT_00427354)[iVar19] == '\0')) {
        FUN_00407be6((int)pbVar20,(uint *)(iVar19 + 0x427344),(uint *)(iVar19 + 0x427340),
                     puVar21[0x14d],(uint)(byte)puVar21[0x145],(int)(puVar21 + 0xf4),puVar21[0x14b],
                     puVar21[0x14a],puVar21[0x149],(uint *)(iVar19 + 0x42734c),
                     (int *)(iVar19 + 0x427348),&DAT_00427354 + iVar19,(int *)(iVar19 + 0x427350),4)
        ;
      }
      if ((&DAT_00427365)[iVar19] != '\0') {
        piVar2 = (int *)(&DAT_00427358 + iVar19);
        *piVar2 = *piVar2 - (uint)*(ushort *)(puVar21 + 0x152);
        if (*piVar2 < 0) {
          *(undefined4 *)(&DAT_00427358 + iVar19) = 0;
        }
        pbVar1 = (byte *)((int)&DAT_00427300 + iVar19 + 2);
        *pbVar1 = *pbVar1 | 2;
      }
      bVar16 = pcVar17[3];
      if (0x15 < bVar16) {
        if (bVar16 == 0x19) {
          if (pcVar17[4] != '\0') {
            (&DAT_0042737d)[iVar19] = pcVar17[4];
            goto LAB_004088e5;
          }
        }
        else if (bVar16 == 0x1b) {
          if (pcVar17[4] != '\0') {
            (&DAT_0042737f)[iVar19] = bVar12;
            (&DAT_0042737e)[iVar19] = bVar18;
          }
        }
        else if (bVar16 == 0x1d) {
          if (pcVar17[4] != '\0') {
            (&DAT_00427393)[iVar19] = bVar18 + 1;
            (&DAT_00427394)[iVar19] = bVar12 + 1;
          }
          FUN_00407e8d((int)pbVar20);
        }
        else if (bVar16 == 0x21) {
          if (bVar18 == 1) {
            if (bVar12 != 0) {
              (&DAT_0042737b)[iVar19] = bVar12;
            }
            uVar15 = (uint)(byte)(&DAT_0042737b)[iVar19];
            goto LAB_0040888d;
          }
          if (bVar18 == 2) {
            if (bVar12 != 0) {
              (&DAT_0042737a)[iVar19] = bVar12;
            }
            uVar15 = (uint)(byte)(&DAT_0042737a)[iVar19];
            goto LAB_00408633;
          }
        }
        goto switchD_0040845e_default;
      }
      if (bVar16 == 0x15) {
        if ((puVar21[0x14c] & 1) != 0) {
          local_1c = (ushort *)(puVar21 + 0xa8);
          iVar14 = 0;
          if (*local_1c < (ushort)(byte)pcVar17[4]) {
            do {
              if ((int)(uint)(byte)puVar21[0x144] <= iVar14) break;
              local_1c = local_1c + 2;
              iVar14 = iVar14 + 1;
            } while (*local_1c < (ushort)(byte)pcVar17[4]);
          }
          *(int *)(&DAT_0042732c + iVar19) = iVar14;
          if (iVar14 < (int)((byte)puVar21[0x144] - 1)) {
            (&DAT_0042733c)[iVar19] = 0;
            iVar13 = iVar14 + 1;
            *(uint *)(&DAT_00427328 + iVar19) = (uint)(byte)pcVar17[4];
            uVar6 = *(ushort *)(puVar21 + iVar14 * 4 + 0xa4);
            uVar7 = *(ushort *)(puVar21 + iVar14 * 4 + 0xa6);
            iVar14 = (uint)*(ushort *)(puVar21 + iVar13 * 4 + 0xa4) - (uint)uVar6;
            if (iVar14 == 0) {
              *(undefined4 *)(&DAT_00427338 + iVar19) = 0;
            }
            else {
              *(int *)(&DAT_00427338 + iVar19) =
                   (int)((uint)*(ushort *)(puVar21 + iVar13 * 4 + 0xa6) * 0x10000 +
                        (uint)uVar7 * -0x10000) / iVar14;
            }
            *(int *)(&DAT_0042732c + iVar19) = iVar13;
            iVar14 = (uint)uVar7 * 0x10000 +
                     (*(int *)(&DAT_00427328 + iVar19) - (uint)uVar6) *
                     *(int *)(&DAT_00427338 + iVar19);
            *(int *)(&DAT_00427330 + iVar19) = iVar14;
            *(int *)(&DAT_00427334 + iVar19) = iVar14 >> 0x10;
          }
          else {
            *(uint *)(&DAT_00427334 + iVar19) =
                 (uint)*(ushort *)(puVar21 + (uint)(byte)puVar21[0x144] * 4 + 0xa2);
            (&DAT_0042733c)[iVar19] = 1;
          }
        }
        goto switchD_0040845e_default;
      }
      switch(bVar16) {
      case 1:
        if (pcVar17[4] != '\0') {
          (&DAT_00427379)[iVar19] = pcVar17[4];
        }
        break;
      case 2:
        if (pcVar17[4] != '\0') {
          (&DAT_00427378)[iVar19] = pcVar17[4];
        }
        break;
      case 3:
        if (pcVar17[4] != '\0') {
          (&DAT_00427384)[iVar19] = pcVar17[4];
        }
        *(undefined4 *)(&DAT_00427380 + iVar19) = *(undefined4 *)(&DAT_00427368 + iVar19);
        goto LAB_004084b6;
      case 4:
        if (bVar18 != 0) {
          (&DAT_00427386)[iVar19] = bVar18;
        }
        if (bVar12 != 0) {
          (&DAT_00427387)[iVar19] = bVar12;
        }
        goto LAB_004084d6;
      case 5:
        *(undefined4 *)(&DAT_00427380 + iVar19) = *(undefined4 *)(&DAT_00427368 + iVar19);
        if (pcVar17[4] != '\0') {
          (&DAT_0042737c)[iVar19] = pcVar17[4];
        }
LAB_004084b6:
        pbVar1 = (byte *)((int)&DAT_00427300 + iVar19 + 2);
        *pbVar1 = *pbVar1 & 0xf6;
        break;
      case 6:
        if (pcVar17[4] != '\0') {
          (&DAT_0042737c)[iVar19] = pcVar17[4];
        }
LAB_004084d6:
        FUN_00407991((uint)pbVar20);
        break;
      case 7:
        if (bVar18 != 0) {
          (&DAT_0042738a)[iVar19] = bVar18;
        }
        if (bVar12 != 0) {
          (&DAT_0042738b)[iVar19] = bVar12;
        }
        break;
      case 8:
        uVar15 = (uint)(byte)pcVar17[4];
LAB_004086c9:
        *(uint *)(&DAT_00427314 + iVar19) = uVar15;
LAB_004088e5:
        pbVar1 = (byte *)((int)&DAT_00427300 + iVar19 + 2);
        *pbVar1 = *pbVar1 | 4;
        break;
      case 9:
        if (pcVar17[4] != 0) {
          *(uint *)(&DAT_00427370 + iVar19) = (uint)(byte)pcVar17[4];
        }
        if ((&DAT_00427304)[local_18 * 0x2b] != 0) {
          if ((uint)(*(int *)(&DAT_00427370 + iVar19) << 8) <
              (uint)(*(int *)(local_10 + 0xc) + *(int *)(local_10 + 8))) {
            *(int *)((&DAT_00427304)[local_18 * 0x2b] + 0x18) =
                 *(int *)(&DAT_00427370 + iVar19) << 8;
          }
          else {
            *(byte *)((int)&DAT_00427300 + iVar19 + 2) =
                 *(byte *)((int)&DAT_00427300 + iVar19 + 2) & 0xf7 | 0x20;
          }
        }
        break;
      case 10:
        if (pcVar17[4] != '\0') {
          (&DAT_0042737c)[iVar19] = pcVar17[4];
        }
        break;
      case 0xb:
        bVar4 = pcVar17[4];
        param_1[0x53] = 0;
        param_1[0x54] = (uint)bVar4;
        if ((int)(short)param_1[4] <= param_1[0x54]) {
          param_1[0x54] = 0;
        }
        bVar11 = true;
        break;
      case 0xc:
        uVar15 = (uint)(byte)pcVar17[4];
LAB_004086ed:
        *(uint *)(&DAT_00427310 + iVar19) = uVar15;
        goto LAB_004086f0;
      case 0xd:
        uVar15 = (uint)bVar12 + (uint)bVar18 * 10;
        param_1[0x53] = uVar15;
        if (0x3f < uVar15) {
          param_1[0x53] = 0;
        }
        if (!bVar11) {
          param_1[0x54] = param_1[0x51] + 1;
        }
        if ((int)(short)param_1[4] <= param_1[0x54]) {
          param_1[0x54] = 0;
        }
        break;
      case 0xe:
        switch(bVar18) {
        case 1:
          if (bVar12 != 0) {
            (&DAT_004273a8)[iVar19] = bVar12;
          }
          uVar15 = (uint)(byte)(&DAT_004273a8)[iVar19] << 2;
LAB_0040888d:
          *(uint *)(&DAT_0042730c + iVar19) = *(int *)(&DAT_0042730c + iVar19) - uVar15;
          break;
        case 2:
          if (bVar12 != 0) {
            (&DAT_004273a9)[iVar19] = bVar12;
          }
          uVar15 = (uint)(byte)(&DAT_004273a9)[iVar19] << 2;
LAB_00408633:
          *(uint *)(&DAT_0042730c + iVar19) = *(int *)(&DAT_0042730c + iVar19) + uVar15;
          break;
        case 4:
          (&DAT_004273a2)[iVar19] = (&DAT_004273a2)[iVar19] & 0xf0 | bVar12;
          break;
        case 5:
          local_10[0x11] = bVar12;
          break;
        case 6:
          if (bVar12 == 0) {
            *(int *)(&DAT_00427398 + iVar19) = param_1[0x50];
          }
          else {
            puVar3 = (uint *)(&DAT_0042739c + iVar19);
            if (*(int *)(&DAT_0042739c + iVar19) == 0) {
              *puVar3 = (uint)bVar12;
            }
            else {
              *puVar3 = *(int *)(&DAT_0042739c + iVar19) - 1;
            }
            if (*puVar3 != 0) {
              param_1[0x50] = *(int *)(&DAT_00427398 + iVar19) + -1;
            }
          }
          break;
        case 7:
          (&DAT_004273a2)[iVar19] = bVar4 << 4 | (&DAT_004273a2)[iVar19] & 0xf;
          break;
        case 8:
          uVar15 = (uint)bVar12 << 4;
          goto LAB_004086c9;
        case 10:
          if (bVar12 != 0) {
            (&DAT_004273a7)[iVar19] = bVar12;
          }
          *(uint *)(&DAT_00427310 + iVar19) =
               *(int *)(&DAT_00427310 + iVar19) + (uint)(byte)(&DAT_004273a7)[iVar19];
          uVar15 = 0x40;
          if (0x40 < *(int *)(&DAT_00427310 + iVar19)) goto LAB_004086ed;
          goto LAB_004086f0;
        case 0xb:
          if (bVar12 != 0) {
            (&DAT_004273a7)[iVar19] = bVar12;
          }
          piVar2 = (int *)(&DAT_00427310 + iVar19);
          *piVar2 = *piVar2 - (uint)(byte)(&DAT_004273a7)[iVar19];
          if (*piVar2 < 0) {
            *(undefined4 *)(&DAT_00427310 + iVar19) = 0;
          }
          goto LAB_004086f0;
        case 0xd:
          *(int *)(&DAT_00427310 + iVar19) = iVar14;
          *(undefined4 *)(&DAT_0042730c + iVar19) = uVar8;
          *(undefined4 *)(&DAT_00427314 + iVar19) = uVar9;
          pbVar1 = (byte *)((int)&DAT_00427300 + iVar19 + 2);
          *pbVar1 = *pbVar1 & 0xf0;
          break;
        case 0xe:
          param_1[0x52] = param_1[0x4e] * (uint)bVar12;
        }
        break;
      case 0xf:
        bVar4 = pcVar17[4];
        if (bVar4 < 0x20) {
          param_1[0x4e] = (uint)bVar4;
        }
        else {
          FUN_00407086((int)param_1,(uint)bVar4);
        }
        break;
      case 0x10:
        bVar4 = pcVar17[4];
        param_1[0x4b] = (uint)bVar4;
        if (0x40 < bVar4) {
          param_1[0x4b] = 0x40;
        }
LAB_004086f0:
        pbVar1 = (byte *)((int)&DAT_00427300 + iVar19 + 2);
        *pbVar1 = *pbVar1 | 2;
        break;
      case 0x11:
        if (pcVar17[4] != '\0') {
          *(char *)(param_1 + 0x4c) = pcVar17[4];
        }
      }
switchD_0040845e_default:
      FUN_00407a1f((int)pbVar20,(int)puVar21);
      FUN_00407ed2(this,(int)pbVar20,(int)local_10,(uint)param_1);
      pcVar17 = pcVar17 + 5;
      local_18 = local_18 + 1;
    } while (local_18 < (short)param_1[5]);
  }
  return;
}


// ==== FUN_00408992 @ 00408992 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00408992(int *param_1)

{
  int *piVar1;
  byte *pbVar2;
  char *pcVar3;
  byte bVar4;
  byte bVar5;
  byte bVar6;
  undefined4 uVar7;
  uint uVar8;
  byte bVar9;
  byte bVar10;
  int iVar11;
  int iVar12;
  void *this;
  int iVar13;
  byte bVar14;
  int iVar15;
  byte *pbVar16;
  undefined *puVar17;
  undefined *local_c;
  int local_4;
  
  iVar13 = *(int *)(*param_1 + 4 + (uint)*(byte *)(param_1[0x51] + 0x28 + (int)param_1) * 8) +
           param_1[0x50] * (int)(short)param_1[5] * 5;
  if ((iVar13 != 0) && (local_4 = 0, 0 < (short)param_1[5])) {
    do {
      iVar15 = local_4 * 0xac;
      pbVar16 = (byte *)(&DAT_00427300 + local_4 * 0x2b);
      if ((short)(ushort)(byte)(&DAT_00427366)[iVar15] < (short)param_1[8]) {
        puVar17 = (undefined *)((uint)(byte)(&DAT_00427366)[iVar15] * 0x154 + param_1[1]);
        if ((byte)puVar17[*pbVar16 + 0x44] < 0x10) {
          local_c = *(undefined **)(puVar17 + (uint)(byte)puVar17[*pbVar16 + 0x44] * 4 + 4);
        }
        else {
          local_c = &DAT_00428a00;
        }
        if (local_c == (undefined *)0x0) {
          local_c = &DAT_00428a00;
        }
      }
      else {
        _DAT_00428a00 = 0;
        puVar17 = &DAT_004288a0;
        local_c = &DAT_00428a00;
      }
      bVar4 = *(byte *)(iVar13 + 3);
      bVar5 = *(byte *)(iVar13 + 4);
      *(undefined4 *)(&DAT_00427318 + iVar15) = 0;
      *(undefined4 *)(&DAT_0042731c + iVar15) = 0;
      *(undefined1 *)((int)&DAT_00427300 + iVar15 + 2) = 0;
      bVar10 = bVar5 & 0xf;
      bVar14 = bVar5 >> 4;
      if (((puVar17[0x14c] & 1) != 0) && ((&DAT_0042733c)[iVar15] == '\0')) {
        FUN_00407be6((int)pbVar16,(uint *)(&DAT_0042732c + iVar15),(uint *)(&DAT_00427328 + iVar15),
                     puVar17[0x14c],(uint)(byte)puVar17[0x144],(int)(puVar17 + 0xa4),puVar17[0x148],
                     puVar17[0x147],puVar17[0x146],(uint *)(&DAT_00427334 + iVar15),
                     (int *)(&DAT_00427330 + iVar15),&DAT_0042733c + iVar15,
                     (int *)(&DAT_00427338 + iVar15),2);
      }
      if (((puVar17[0x14d] & 1) != 0) && ((&DAT_00427354)[iVar15] == '\0')) {
        FUN_00407be6((int)pbVar16,(uint *)(iVar15 + 0x427344),(uint *)(iVar15 + 0x427340),
                     puVar17[0x14d],(uint)(byte)puVar17[0x145],(int)(puVar17 + 0xf4),puVar17[0x14b],
                     puVar17[0x14a],puVar17[0x149],(uint *)(iVar15 + 0x42734c),
                     (int *)(iVar15 + 0x427348),&DAT_00427354 + iVar15,(int *)(iVar15 + 0x427350),4)
        ;
      }
      if ((&DAT_00427365)[iVar15] != '\0') {
        piVar1 = (int *)(&DAT_00427358 + iVar15);
        *piVar1 = *piVar1 - (uint)*(ushort *)(puVar17 + 0x152);
        if (*piVar1 < 0) {
          *(undefined4 *)(&DAT_00427358 + iVar15) = 0;
        }
        pbVar2 = (byte *)((int)&DAT_00427300 + iVar15 + 2);
        *pbVar2 = *pbVar2 | 2;
      }
      bVar6 = *(byte *)(iVar13 + 2);
      uVar8 = (uint)bVar6;
      bVar9 = bVar6 >> 4;
      if (bVar9 == 6) {
        piVar1 = (int *)(&DAT_00427310 + iVar15);
        *piVar1 = *piVar1 - (uVar8 & 0xf);
        if (*piVar1 < 0) {
          *(undefined4 *)(&DAT_00427310 + iVar15) = 0;
        }
LAB_00408bbf:
        pbVar2 = (byte *)((int)&DAT_00427300 + iVar15 + 2);
        *pbVar2 = *pbVar2 | 2;
      }
      else {
        if (bVar9 == 7) {
          *(uint *)(&DAT_00427310 + iVar15) = *(int *)(&DAT_00427310 + iVar15) + (uVar8 & 0xf);
          if (0x40 < *(int *)(&DAT_00427310 + iVar15)) {
            *(undefined4 *)(&DAT_00427310 + iVar15) = 0x40;
          }
          goto LAB_00408bbf;
        }
        if (bVar9 == 0xb) {
          (&DAT_00427387)[iVar15] = bVar6 & 0xf;
          FUN_00407991((uint)pbVar16);
          pcVar3 = &DAT_00427385 + iVar15;
          *pcVar3 = *pcVar3 + (&DAT_00427386)[iVar15];
          if ('\x1f' < *pcVar3) {
            *pcVar3 = *pcVar3 + -0x40;
          }
        }
        else {
          if (bVar9 == 0xd) {
            *(uint *)(&DAT_00427314 + iVar15) = *(int *)(&DAT_00427314 + iVar15) - (uVar8 & 0xf);
          }
          else {
            if (bVar9 != 0xe) {
              if (bVar9 == 0xf) {
                FUN_0040794e((int)pbVar16);
              }
              goto LAB_00408bc3;
            }
            *(uint *)(&DAT_00427314 + iVar15) = *(int *)(&DAT_00427314 + iVar15) + (uVar8 & 0xf);
          }
          pbVar2 = (byte *)((int)&DAT_00427300 + iVar15 + 2);
          *pbVar2 = *pbVar2 | 4;
        }
      }
LAB_00408bc3:
      if (bVar4 < 8) {
        if (bVar4 == 7) {
          FUN_00407b06((int)pbVar16);
        }
        else {
          if (bVar4 == 0) {
            if (*(char *)(iVar13 + 4) == '\0') goto LAB_00408fc1;
            if (param_1[0x4d] % 3 == 1) {
              bVar10 = bVar14;
              if ((*(byte *)((int)param_1 + 0x22) & 1) == 0) {
                iVar11 = FUN_00407dd5((uint)(byte)(&DAT_00427367)[iVar15] + (uint)bVar14,
                                      (int)(char)local_c[0x11]);
                iVar12 = FUN_00407dd5((uint)(byte)(&DAT_00427367)[iVar15],(int)(char)local_c[0x11]);
                *(int *)(&DAT_0042731c + iVar15) = iVar11 - iVar12;
              }
              else {
LAB_00408cf1:
                *(uint *)(&DAT_0042731c + iVar15) = (uint)bVar10 << 6;
              }
            }
            else if (param_1[0x4d] % 3 == 2) {
              if ((*(byte *)((int)param_1 + 0x22) & 1) != 0) goto LAB_00408cf1;
              iVar11 = FUN_00407dd5((uint)(byte)(&DAT_00427367)[iVar15] + (bVar5 & 0xf),
                                    (int)(char)local_c[0x11]);
              iVar12 = FUN_00407dd5((uint)(byte)(&DAT_00427367)[iVar15],(int)(char)local_c[0x11]);
              *(int *)(&DAT_0042731c + iVar15) = iVar11 - iVar12;
            }
          }
          else if (bVar4 == 1) {
            *(uint *)(&DAT_0042730c + iVar15) =
                 *(int *)(&DAT_0042730c + iVar15) + (uint)(byte)(&DAT_00427379)[iVar15] * -4;
            *(undefined4 *)(&DAT_0042731c + iVar15) = 0;
            if (*(int *)(&DAT_0042730c + iVar15) < 0x38) {
              *(undefined4 *)(&DAT_0042730c + iVar15) = 0x38;
            }
          }
          else {
            if (bVar4 != 2) {
              if (bVar4 == 3) {
                *(undefined4 *)(&DAT_0042731c + iVar15) = 0;
                FUN_0040794e((int)pbVar16);
              }
              else {
                if (bVar4 != 4) {
                  if (bVar4 == 5) {
                    *(undefined4 *)(&DAT_0042731c + iVar15) = 0;
                    FUN_0040794e((int)pbVar16);
                  }
                  else {
                    if (bVar4 != 6) goto LAB_00408fc1;
                    FUN_00407991((uint)pbVar16);
                    pcVar3 = &DAT_00427385 + iVar15;
                    *pcVar3 = *pcVar3 + (&DAT_00427386)[iVar15];
                    if ('\x1f' < *pcVar3) {
                      *pcVar3 = *pcVar3 + -0x40;
                    }
                  }
LAB_00408c24:
                  bVar4 = (&DAT_0042737c)[iVar15];
                  if (bVar4 >> 4 == 0) {
                    if ((bVar4 & 0xf) != 0) {
                      piVar1 = (int *)(&DAT_00427310 + iVar15);
                      *piVar1 = *piVar1 - (uint)(bVar4 & 0xf);
                      if (*piVar1 < 0) goto LAB_00408fb9;
                    }
                  }
                  else {
                    *(uint *)(&DAT_00427310 + iVar15) =
                         *(int *)(&DAT_00427310 + iVar15) + (uint)(bVar4 >> 4);
                    if (0x40 < *(int *)(&DAT_00427310 + iVar15)) {
                      *(undefined4 *)(&DAT_00427310 + iVar15) = 0x40;
                    }
                  }
                  goto LAB_00408fbd;
                }
                FUN_00407991((uint)pbVar16);
                pcVar3 = &DAT_00427385 + iVar15;
                *pcVar3 = *pcVar3 + (&DAT_00427386)[iVar15];
                if ('\x1f' < *pcVar3) {
                  *pcVar3 = *pcVar3 + -0x40;
                }
              }
              goto LAB_00408fc1;
            }
            *(uint *)(&DAT_0042730c + iVar15) =
                 *(int *)(&DAT_0042730c + iVar15) + (uint)(byte)(&DAT_00427378)[iVar15] * 4;
            *(undefined4 *)(&DAT_0042731c + iVar15) = 0;
          }
          pbVar2 = (byte *)((int)&DAT_00427300 + iVar15 + 2);
          *pbVar2 = *pbVar2 | 1;
        }
        goto LAB_00408fc1;
      }
      if (bVar4 == 10) goto LAB_00408c24;
      if (bVar4 == 0xe) {
        if (bVar14 == 9) {
          if ((bVar10 != 0) && (param_1[0x4d] % (int)(bVar5 & 0xf) == 0)) {
            pbVar2 = (byte *)((int)&DAT_00427300 + iVar15 + 2);
            *pbVar2 = *pbVar2 | 0xb;
          }
          goto LAB_00408fc1;
        }
        if (bVar14 == 0xc) {
          if (param_1[0x4d] == (bVar5 & 0xf)) {
LAB_00408fb9:
            *(undefined4 *)(&DAT_00427310 + iVar15) = 0;
LAB_00408fbd:
            pbVar2 = (byte *)((int)&DAT_00427300 + iVar15 + 2);
            *pbVar2 = *pbVar2 | 2;
          }
          goto LAB_00408fc1;
        }
        if (bVar14 != 0xd) goto LAB_00408fc1;
        if (param_1[0x4d] != (bVar5 & 0xf)) {
          pbVar2 = (byte *)((int)&DAT_00427300 + iVar15 + 2);
          *pbVar2 = *pbVar2 & 0xf0;
          goto LAB_00408fc1;
        }
        FUN_004080de((int)pbVar16,(int)local_c);
        uVar7 = *(undefined4 *)(&DAT_00427368 + iVar15);
        pbVar2 = (byte *)((int)&DAT_00427300 + iVar15 + 2);
        *pbVar2 = *pbVar2 | 1;
        *(undefined4 *)(&DAT_0042730c + iVar15) = uVar7;
        if (*(byte *)(iVar13 + 2) != 0) {
          FUN_00407cdf((int)pbVar16,*(byte *)(iVar13 + 2));
        }
        goto LAB_00408f73;
      }
      if (bVar4 == 0x11) {
        bVar4 = *(byte *)(param_1 + 0x4c);
        if (bVar4 >> 4 == 0) {
          if ((bVar4 & 0xf) != 0) {
            piVar1 = param_1 + 0x4b;
            *piVar1 = *piVar1 - (uint)(bVar4 & 0xf);
            if (*piVar1 < 0) {
              param_1[0x4b] = 0;
            }
          }
        }
        else {
          param_1[0x4b] = param_1[0x4b] + (uint)(bVar4 >> 4);
          if (0x40 < param_1[0x4b]) {
            param_1[0x4b] = 0x40;
          }
        }
        goto LAB_00408fc1;
      }
      if (bVar4 == 0x19) {
        bVar4 = (&DAT_0042737d)[iVar15];
        if (bVar4 >> 4 == 0) {
          if ((bVar4 & 0xf) != 0) {
            piVar1 = (int *)(&DAT_00427314 + iVar15);
            *piVar1 = *piVar1 - (uint)(bVar4 & 0xf);
            if (*piVar1 < 0) {
              *(undefined4 *)(&DAT_00427314 + iVar15) = 0;
            }
          }
        }
        else {
          *(uint *)(&DAT_00427314 + iVar15) = *(int *)(&DAT_00427314 + iVar15) + (uint)(bVar4 >> 4);
          if (0xff < *(int *)(&DAT_00427314 + iVar15)) {
            *(undefined4 *)(&DAT_00427314 + iVar15) = 0xff;
          }
        }
        pbVar2 = (byte *)((int)&DAT_00427300 + iVar15 + 2);
        *pbVar2 = *pbVar2 | 4;
        goto LAB_00408fc1;
      }
      if (bVar4 != 0x1b) {
        if (bVar4 == 0x1d) {
          FUN_00407e8d((int)pbVar16);
        }
        else if (bVar4 == 0x20) {
          *(byte *)(param_1 + 0x56) = bVar14 << 4 | bVar10;
        }
        goto LAB_00408fc1;
      }
      if (((&DAT_0042737f)[iVar15] == 0) ||
         (param_1[0x4d] % (int)(uint)(byte)(&DAT_0042737f)[iVar15] != 0)) goto LAB_00408fc1;
      if ((&DAT_0042737e)[iVar15] == '\0') goto LAB_00408f73;
      switch((&DAT_0042737e)[iVar15]) {
      case 1:
        *(int *)(&DAT_00427310 + iVar15) = *(int *)(&DAT_00427310 + iVar15) + -1;
        break;
      case 2:
        *(int *)(&DAT_00427310 + iVar15) = *(int *)(&DAT_00427310 + iVar15) + -2;
        break;
      case 3:
        *(int *)(&DAT_00427310 + iVar15) = *(int *)(&DAT_00427310 + iVar15) + -4;
        break;
      case 4:
        *(int *)(&DAT_00427310 + iVar15) = *(int *)(&DAT_00427310 + iVar15) + -8;
        break;
      case 5:
        *(int *)(&DAT_00427310 + iVar15) = *(int *)(&DAT_00427310 + iVar15) + -0x10;
        break;
      case 6:
        iVar11 = (*(int *)(&DAT_00427310 + iVar15) << 1) / 3;
        goto LAB_00408e6a;
      case 7:
        *(int *)(&DAT_00427310 + iVar15) = *(int *)(&DAT_00427310 + iVar15) >> 1;
        break;
      case 9:
        *(int *)(&DAT_00427310 + iVar15) = *(int *)(&DAT_00427310 + iVar15) + 1;
        break;
      case 10:
        *(int *)(&DAT_00427310 + iVar15) = *(int *)(&DAT_00427310 + iVar15) + 2;
        break;
      case 0xb:
        *(int *)(&DAT_00427310 + iVar15) = *(int *)(&DAT_00427310 + iVar15) + 4;
        break;
      case 0xc:
        *(int *)(&DAT_00427310 + iVar15) = *(int *)(&DAT_00427310 + iVar15) + 8;
        break;
      case 0xd:
        *(int *)(&DAT_00427310 + iVar15) = *(int *)(&DAT_00427310 + iVar15) + 0x10;
        break;
      case 0xe:
        iVar11 = (*(int *)(&DAT_00427310 + iVar15) * 3) / 2;
LAB_00408e6a:
        *(int *)(&DAT_00427310 + iVar15) = iVar11;
        break;
      case 0xf:
        *(int *)(&DAT_00427310 + iVar15) = *(int *)(&DAT_00427310 + iVar15) << 1;
      }
      piVar1 = (int *)(&DAT_00427310 + iVar15);
      if (0x40 < *piVar1) {
        *piVar1 = 0x40;
      }
      if (*piVar1 < 0) {
        *piVar1 = 0;
      }
      pbVar2 = (byte *)((int)&DAT_00427300 + iVar15 + 2);
      *pbVar2 = *pbVar2 | 2;
LAB_00408f73:
      pbVar2 = (byte *)((int)&DAT_00427300 + iVar15 + 2);
      *pbVar2 = *pbVar2 | 8;
LAB_00408fc1:
      FUN_00407a1f((int)pbVar16,(int)puVar17);
      FUN_00407ed2(this,(int)pbVar16,(int)local_c,(uint)param_1);
      iVar13 = iVar13 + 5;
      local_4 = local_4 + 1;
    } while (local_4 < (short)param_1[5]);
  }
  return;
}


// ==== FUN_004090e9 @ 004090e9 ====

uint __cdecl FUN_004090e9(int *param_1,int param_2)

{
  undefined2 *puVar1;
  int *piVar2;
  int *piVar3;
  short sVar4;
  uint uVar5;
  int iVar6;
  void *pvVar7;
  char *pcVar8;
  undefined4 *puVar9;
  byte *pbVar10;
  int iVar11;
  short *psVar12;
  uint *puVar13;
  uint *puVar14;
  undefined4 uVar15;
  char local_130 [256];
  undefined1 local_30 [4];
  int local_2c;
  int local_28;
  int local_24;
  uint local_20;
  uint *local_1c;
  undefined4 local_18;
  char *local_14;
  uint local_10;
  uint *local_c;
  ushort local_8;
  byte local_5;
  
  iVar11 = param_2;
  local_20 = 0;
  FUN_0040791d(param_2,0,0);
  FUN_004078ff(local_130,0x11,iVar11);
  piVar3 = param_1;
  uVar5 = 0;
  do {
    if (local_130[uVar5] != s_Extended_Module__0041e768[uVar5]) goto LAB_00409746;
    uVar5 = uVar5 + 1;
  } while ((int)uVar5 < 0x11);
  param_1[0x58] = (int)&LAB_00409031;
  *(undefined1 *)(param_1 + 0x4a) = 0x40;
  FUN_0040791d(iVar11,0x3c,0);
  FUN_004078ff(&local_2c,4,iVar11);
  FUN_004078ff(piVar3 + 4,6,iVar11);
  FUN_004078ff(&local_20,2,iVar11);
  FUN_004078ff(piVar3 + 8,0x108,iVar11);
  FUN_0040791d(iVar11,local_2c + 0x3c,0);
  iVar6 = (int)(short)piVar3[4];
  piVar3[6] = 0;
  if (0 < iVar6) {
    pbVar10 = (byte *)(piVar3 + 10);
    do {
      if (piVar3[6] <= (int)(uint)*pbVar10) {
        piVar3[6] = *pbVar10 + 1;
      }
      pbVar10 = pbVar10 + 1;
    } while ((int)(pbVar10 + (-0x28 - (int)piVar3)) < iVar6);
  }
  uVar5 = local_20 & 0xffff;
  if ((int)(local_20 & 0xffff) < piVar3[6]) {
    uVar5 = piVar3[6];
  }
  piVar3[7] = uVar5;
  pvVar7 = calloc(uVar5 << 3,1);
  local_10 = 0;
  *piVar3 = (int)pvVar7;
  if ((short)local_20 != 0) {
    do {
      local_5 = 0;
      puVar13 = (uint *)(*piVar3 + local_10 * 8);
      FUN_004078ff(&local_28,4,iVar11);
      FUN_004078ff(&local_5,1,iVar11);
      FUN_004078ff(&local_8,2,iVar11);
      *puVar13 = (uint)local_8;
      FUN_004078ff((int)&local_18 + 2,2,iVar11);
      pcVar8 = calloc((int)(short)piVar3[5] * *puVar13 * 5,1);
      puVar13[1] = (uint)pcVar8;
      if ((local_18._2_2_ != 0) &&
         (local_1c = (uint *)0x0, local_14 = pcVar8, 0 < (int)((int)(short)piVar3[5] * *puVar13))) {
        local_c = (uint *)(pcVar8 + 1);
        do {
          FUN_004078ff((int)&param_1 + 3,1,iVar11);
          if (((uint)param_1 & 0x80000000) == 0) {
            if (param_1._3_1_ != '\0') {
              *local_14 = param_1._3_1_;
            }
            uVar15 = 4;
            puVar14 = local_c;
LAB_004092f5:
            FUN_004078ff(puVar14,uVar15,iVar11);
          }
          else {
            if (((uint)param_1 & 0x1000000) != 0) {
              FUN_004078ff(local_14,1,iVar11);
            }
            if (((uint)param_1 & 0x2000000) != 0) {
              FUN_004078ff(local_c,1,iVar11);
            }
            if (((uint)param_1 & 0x4000000) != 0) {
              FUN_004078ff((byte *)((int)local_c + 1),1,iVar11);
            }
            if (((uint)param_1 & 0x8000000) != 0) {
              FUN_004078ff((byte *)((int)local_c + 2),1,iVar11);
            }
            if (((uint)param_1 & 0x10000000) != 0) {
              uVar15 = 1;
              puVar14 = (uint *)((int)local_c + 3);
              goto LAB_004092f5;
            }
          }
          if (*local_14 == 'a') {
            *local_14 = -1;
          }
          if (0x80 < (byte)*local_c) {
            *(byte *)local_c = 0;
          }
          local_c = (uint *)((int)local_c + 5);
          local_14 = local_14 + 5;
          local_1c = (uint *)((int)local_1c + 1);
        } while ((int)local_1c < (int)((int)(short)piVar3[5] * *puVar13));
      }
      local_10 = local_10 + 1;
    } while ((int)local_10 < (int)(local_20 & 0xffff));
  }
  uVar5 = local_20 & 0xffff;
  if ((int)(local_20 & 0xffff) < piVar3[6]) {
    do {
      local_10 = uVar5;
      puVar9 = (undefined4 *)(*piVar3 + local_10 * 8);
      *puVar9 = 0x40;
      pvVar7 = calloc((short)piVar3[5] * 0x140,1);
      local_10 = local_10 + 1;
      puVar9[1] = pvVar7;
      uVar5 = local_10;
    } while ((int)local_10 < piVar3[6]);
  }
  pvVar7 = calloc((short)piVar3[8] * 0x154,1);
  piVar3[1] = (int)pvVar7;
  iVar6 = 0;
  local_10 = 0;
  if (0 < (short)piVar3[8]) {
    local_24 = 0;
    do {
      puVar13 = (uint *)(local_24 + piVar3[1]);
      local_c = puVar13;
      local_14 = (char *)FUN_0040793a(iVar11);
      FUN_004078ff(&local_28,4,iVar11);
      local_14 = (char *)((int)local_14 + local_28);
      FUN_0040791d(iVar11,0x17,1);
      uVar5 = FUN_004078ff(&local_8,2,iVar11);
      if (0x10 < local_8) {
LAB_00409746:
        return uVar5 & 0xffffff00;
      }
      *puVar13 = (uint)local_8;
      if (local_8 == 0) {
        puVar13 = local_c;
        for (iVar11 = 0x10; puVar13 = puVar13 + 1, iVar11 != 0; iVar11 = iVar11 + -1) {
          *puVar13 = (uint)&DAT_00428a00;
        }
        FUN_0040791d(param_2,local_14,0);
      }
      else {
        param_1 = (int *)((uint)param_1 & 0xffffff);
        FUN_004078ff(local_30,4,iVar11);
        FUN_004078ff(puVar13 + 0x11,0x60,iVar11);
        FUN_004078ff(puVar13 + 0x29,0x30,iVar11);
        FUN_004078ff(puVar13 + 0x3d,0x30,iVar11);
        FUN_004078ff(puVar13 + 0x51,0x10,iVar11);
        *(short *)((int)puVar13 + 0x152) = *(short *)((int)puVar13 + 0x152) << 1;
        if ((byte)puVar13[0x51] < 2) {
          *(undefined1 *)(puVar13 + 0x53) = 0;
        }
        if (*(byte *)((int)puVar13 + 0x145) < 2) {
          *(undefined1 *)((int)puVar13 + 0x14d) = 0;
        }
        FUN_0040791d(iVar11,local_14,0);
        local_18 = 0;
        if (local_8 == 0) {
LAB_004095c6:
          puVar14 = local_c + local_18 + 1;
          for (iVar11 = 0x10 - local_18; puVar13 = local_c, iVar11 != 0; iVar11 = iVar11 + -1) {
            *puVar14 = (uint)&DAT_00428a00;
            puVar14 = puVar14 + 1;
          }
        }
        else {
          local_1c = puVar13 + 1;
          do {
            puVar9 = calloc(0x30,1);
            *local_1c = (uint)puVar9;
            FUN_004078ff(puVar9 + 1,0xe,param_2);
            *(undefined1 *)((int)puVar9 + 0x1d) = 1;
            *(undefined1 *)(puVar9 + 7) = 8;
            FUN_004078ff(&local_5,1,param_2);
            if ((local_5 & 1) != 0) {
              *(byte *)((int)puVar9 + 0x1d) = *(byte *)((int)puVar9 + 0x1d) & 0xfe | 2;
            }
            if ((local_5 & 2) != 0) {
              *(byte *)((int)puVar9 + 0x1d) = *(byte *)((int)puVar9 + 0x1d) & 0xfc | 4;
            }
            if ((local_5 & 0x10) != 0) {
              *(undefined1 *)(puVar9 + 7) = 0x10;
            }
            if ((*(byte *)((int)puVar9 + 0x1d) & 1) != 0) {
              puVar9[2] = 0;
              puVar9[3] = puVar9[1];
            }
            if (*(char *)(puVar9 + 7) == '\x10') {
              puVar9[1] = (uint)puVar9[1] >> 1;
              puVar9[2] = (uint)puVar9[2] >> 1;
              puVar9[3] = (uint)puVar9[3] >> 1;
            }
            if (puVar9[3] == 0) {
              puVar9[2] = 0;
              puVar9[3] = puVar9[1];
              *(undefined1 *)((int)puVar9 + 0x1d) = 1;
            }
            FUN_004078ff((int)&param_1 + 3,1,param_2);
            puVar9[6] = (uint)param_1 >> 0x18;
            FUN_004078ff((int)&param_1 + 3,1,param_2);
            *(char *)((int)puVar9 + 0x1f) = param_1._3_1_;
            FUN_0040791d(param_2,0x17,1);
            local_14 = (char *)(puVar9[1] << 1);
            if ((void *)*puVar9 != (void *)0x0) {
              free((void *)*puVar9);
            }
            if (local_14 == (char *)0x0) {
              *puVar9 = 0;
            }
            else {
              pvVar7 = calloc((size_t)(local_14 + 0x10),1);
              *puVar9 = pvVar7;
            }
            local_18 = local_18 + 1;
            local_1c = local_1c + 1;
          } while (local_18 < local_8);
          if (local_18 < 0x10) goto LAB_004095c6;
        }
        local_18 = 0;
        if (local_8 != 0) {
          local_1c = puVar13 + 1;
          do {
            piVar2 = (int *)*local_1c;
            iVar11 = piVar2[1];
            uVar5 = (uint)*(byte *)(piVar2 + 7) * iVar11 >> 3;
            if (iVar11 != 0) {
              local_c = calloc(iVar11 * 2 + 0x10,1);
              if ((code *)piVar3[0x59] == (code *)0x0) {
                FUN_004078ff(local_c,uVar5,param_2);
              }
              else {
                (*(code *)piVar3[0x59])(local_c,uVar5,(char)piVar2[7],local_10,local_18);
                FUN_0040791d(param_2,uVar5,1);
              }
              if ((char)piVar2[7] == '\b') {
                psVar12 = (short *)*piVar2;
                iVar11 = 0;
                if (0 < piVar2[1]) {
                  do {
                    *psVar12 = (ushort)*(byte *)(iVar11 + (int)local_c) << 8;
                    psVar12 = psVar12 + 1;
                    iVar11 = iVar11 + 1;
                  } while (iVar11 < piVar2[1]);
                }
                *(undefined1 *)(piVar2 + 7) = 0x10;
                free(local_c);
              }
              else {
                free((void *)*piVar2);
                *piVar2 = (int)local_c;
              }
              sVar4 = 0;
              if (piVar3[0x59] == 0) {
                psVar12 = (short *)*piVar2;
                uVar5 = 0;
                if (piVar2[1] != 0) {
                  do {
                    sVar4 = *psVar12 + sVar4;
                    *psVar12 = sVar4;
                    psVar12 = psVar12 + 1;
                    uVar5 = uVar5 + 1;
                  } while (uVar5 < (uint)piVar2[1]);
                }
              }
              iVar11 = *piVar2;
              if (*(char *)((int)piVar2 + 0x1d) == '\x04') {
                puVar1 = (undefined2 *)(iVar11 + (piVar2[3] + piVar2[2]) * 2);
                *puVar1 = puVar1[-1];
              }
              else if (*(char *)((int)piVar2 + 0x1d) == '\x02') {
                *(undefined2 *)(iVar11 + (piVar2[3] + piVar2[2]) * 2) =
                     *(undefined2 *)(iVar11 + piVar2[2] * 2);
              }
            }
            local_18 = local_18 + 1;
            local_1c = local_1c + 1;
          } while (local_18 < local_8);
        }
      }
      iVar6 = (int)(short)piVar3[8];
      local_10 = local_10 + 1;
      local_24 = local_24 + 0x154;
      iVar11 = param_2;
    } while ((int)local_10 < iVar6);
  }
  return CONCAT31((int3)((uint)iVar6 >> 8),1);
}


// ==== FUN_0040974a @ 0040974a ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040974a(float *param_1,uint param_2)

{
  int *piVar1;
  short sVar2;
  short sVar3;
  ulonglong uVar4;
  ulonglong uVar5;
  int iVar6;
  short *psVar7;
  float fVar8;
  float fVar9;
  float fVar10;
  float fVar11;
  float fVar12;
  float fVar13;
  undefined4 *puVar14;
  uint uVar15;
  undefined4 *puVar16;
  uint uVar17;
  uint *puVar18;
  uint uVar19;
  uint uVar20;
  uint uVar21;
  int iVar22;
  int iVar23;
  float *pfVar24;
  float *pfVar25;
  bool bVar26;
  
  if (0 < (int)param_2) {
    DAT_0041f308 = 0;
    DAT_0041f30c = param_2;
    DAT_0041f310 = param_1;
    DAT_0041f314 = param_1 + param_2 * 2;
    do {
      puVar16 = &DAT_00421aa0 + DAT_0041f308 * 0x16;
      DAT_0041f318 = DAT_0041f310;
      DAT_0041f304 = puVar16;
      DAT_0041f324 = puVar16;
      if ((puVar16 != (undefined4 *)0x0) &&
         (puVar18 = *(uint **)(&DAT_00421abc + DAT_0041f308 * 0x58), DAT_0041f320 = puVar18,
         puVar18 != (uint *)0x0)) {
        DAT_0041f32c = *puVar18;
        uVar20 = DAT_0041f30c;
LAB_004097ca:
        do {
          puVar14 = DAT_0041f324;
          DAT_0041f31c = 0;
          if (puVar16[0xe] == 1) {
            uVar15 = -puVar16[0xb];
            uVar17 = ((puVar18[2] + puVar18[3]) - puVar16[10]) - (uint)(puVar16[0xb] != 0);
          }
          else {
            uVar15 = puVar16[0xb];
            uVar17 = puVar16[10] - puVar18[2];
          }
          DAT_0041f328 = uVar20;
          if (uVar17 < 0x1000000) {
            uVar4 = (ulonglong)(puVar16[0xd] << 0x18 | (uint)puVar16[0xc] >> 8);
            uVar5 = CONCAT44(uVar17 >> 8,uVar15 >> 8 | uVar17 << 0x18);
            uVar15 = (uint)(uVar5 / uVar4);
            if ((int)(uVar5 % uVar4) != 0) {
              uVar15 = uVar15 + 1;
            }
            if (uVar15 <= uVar20) {
              DAT_0041f31c = 1;
              DAT_0041f328 = uVar15;
            }
          }
          DAT_0041f34c = 0.0;
          DAT_0041f350 = 0.0;
          DAT_0041f33c = DAT_0041f328;
          DAT_0041f348 = 0;
          if (((DAT_0041f324[0x15] == 0) || (DAT_0041f324[8] != DAT_0041f324[0xf])) ||
             (DAT_0041f324[9] != DAT_0041f324[0x10])) {
            piVar1 = DAT_0041f324 + 8;
            puVar18 = DAT_0041f324 + 0x11;
            DAT_0041f324[0xf] = *piVar1;
            iVar22 = *piVar1 - (*puVar18 >> 8);
            if (iVar22 != 0) {
              DAT_0041f34c = (float)iVar22 * _DAT_0041d45c * _DAT_0041f358;
              puVar14[0x13] = DAT_0041f34c;
              DAT_0041f348 = DAT_0041f354;
            }
            puVar14[0x10] = puVar14[9];
            iVar22 = puVar14[9] - ((uint)puVar14[0x12] >> 8);
            if (iVar22 != 0) {
              DAT_0041f350 = (float)iVar22 * _DAT_0041d45c * _DAT_0041f358;
              puVar14[0x14] = DAT_0041f350;
              DAT_0041f348 = DAT_0041f354;
            }
          }
          else {
            DAT_0041f348 = DAT_0041f324[0x15];
            DAT_0041f34c = (float)DAT_0041f324[0x13];
            DAT_0041f350 = (float)DAT_0041f324[0x14];
          }
          uVar20 = DAT_0041f348;
          if ((0 < (int)DAT_0041f348) && (puVar14[0x15] = DAT_0041f348, uVar20 < DAT_0041f328)) {
            DAT_0041f328 = uVar20;
          }
          _DAT_0041f334 = (float)(int)DAT_0041f324[9] * _DAT_0041d45c;
          _DAT_0041f330 = (float)(int)DAT_0041f324[8] * _DAT_0041d45c;
          DAT_0041f344 = (float)(int)DAT_0041f324[0x12] * _DAT_0041d460 * _DAT_0041d45c;
          _DAT_0041f338 = DAT_0041f324[0x11];
          DAT_0041f340 = (float)(int)_DAT_0041f338 * _DAT_0041d460 * _DAT_0041d45c;
          uVar20 = DAT_0041f324[0xc];
          uVar15 = DAT_0041f324[0xd];
          uVar17 = DAT_0041f324[0xb];
          if (DAT_0041f324[0xe] != 1) {
            uVar19 = uVar20 ^ 0xffffffff;
            uVar20 = uVar19 + 1;
            uVar15 = (uVar15 ^ 0xffffffff) + (uint)(0xfffffffe < uVar19);
          }
          iVar22 = DAT_0041f324[10] + (DAT_0041f32c >> 1);
          uVar19 = DAT_0041f328;
          pfVar24 = DAT_0041f318;
          if (DAT_0041f348 == 0) {
            uVar19 = DAT_0041f328 >> 1;
            if (uVar19 != 0) {
              iVar6 = iVar22 * 2;
              psVar7 = (short *)(iVar22 * 2);
              uVar21 = (uVar17 >> 1) * 2;
              iVar23 = iVar22 + uVar15 + (uint)CARRY4(uVar21,uVar20);
              _DAT_0041f338 = uVar21 + uVar20 >> 1;
              uVar21 = _DAT_0041f338 * 2;
              iVar22 = iVar23 + uVar15 + (uint)CARRY4(uVar21,uVar20);
              fVar8 = ((float)*(short *)(iVar6 + 2) - (float)*psVar7) *
                      (float)(uVar17 >> 1) * _DAT_0041d464 + (float)*psVar7;
              fVar9 = fVar8 * _DAT_0041f330;
              fVar11 = ((float)*(short *)(iVar23 * 2 + 2) - (float)*(short *)(iVar23 * 2)) *
                       (float)_DAT_0041f338 * _DAT_0041d464 + (float)*(short *)(iVar23 * 2);
              pfVar25 = DAT_0041f318;
              while( true ) {
                pfVar24 = pfVar25 + 4;
                uVar17 = uVar21 + uVar20;
                fVar12 = fVar11 * _DAT_0041f334;
                fVar10 = fVar8 * _DAT_0041f334 + pfVar25[1];
                fVar11 = fVar11 * _DAT_0041f330 + pfVar25[2];
                *pfVar25 = fVar9 + *pfVar25;
                fVar12 = fVar12 + pfVar25[3];
                uVar19 = uVar19 - 1;
                if (uVar19 == 0) break;
                iVar6 = iVar22 * 2;
                psVar7 = (short *)(iVar22 * 2);
                uVar21 = (uVar17 >> 1) * 2;
                iVar22 = iVar22 + uVar15 + (uint)CARRY4(uVar21,uVar20);
                _DAT_0041f338 = uVar21 + uVar20 >> 1;
                sVar2 = *(short *)(iVar22 * 2 + 2);
                uVar21 = _DAT_0041f338 * 2;
                sVar3 = *(short *)(iVar22 * 2);
                fVar13 = (float)_DAT_0041f338 * _DAT_0041d464;
                iVar22 = iVar22 + uVar15 + (uint)CARRY4(uVar21,uVar20);
                fVar8 = (float)*psVar7 +
                        ((float)*(short *)(iVar6 + 2) - (float)*psVar7) *
                        (float)(uVar17 >> 1) * _DAT_0041d464;
                pfVar25[1] = fVar10;
                pfVar25[2] = fVar11;
                fVar9 = fVar8 * _DAT_0041f330;
                fVar11 = ((float)sVar2 - (float)sVar3) * fVar13 + (float)sVar3;
                pfVar25[3] = fVar12;
                pfVar25 = pfVar24;
              }
              pfVar25[1] = fVar10;
              pfVar25[2] = fVar11;
              pfVar25[3] = fVar12;
            }
            uVar19 = DAT_0041f328 & 1;
          }
          pfVar25 = pfVar24;
          if (uVar19 != 0) {
            do {
              _DAT_0041f338 = uVar17 >> 1;
              pfVar25 = pfVar24 + 2;
              iVar6 = iVar22 * 2;
              psVar7 = (short *)(iVar22 * 2);
              uVar17 = _DAT_0041f338 * 2 + uVar20;
              iVar22 = iVar22 + uVar15 + (uint)CARRY4(_DAT_0041f338 * 2,uVar20);
              fVar9 = (float)*psVar7 +
                      ((float)*(short *)(iVar6 + 2) - (float)*psVar7) *
                      (float)_DAT_0041f338 * _DAT_0041d464;
              fVar8 = fVar9 * DAT_0041f340;
              DAT_0041f340 = DAT_0041f340 + DAT_0041f34c;
              fVar9 = fVar9 * DAT_0041f344;
              DAT_0041f344 = DAT_0041f344 + DAT_0041f350;
              *pfVar24 = fVar8 + *pfVar24;
              pfVar24[1] = fVar9 + pfVar24[1];
              uVar19 = uVar19 - 1;
              pfVar24 = pfVar25;
            } while (uVar19 != 0);
            DAT_0041f340 = (float)(int)ROUND(DAT_0041f340 * _DAT_0041d454 * _DAT_0041d458);
            DAT_0041f344 = (float)(int)ROUND(DAT_0041f344 * _DAT_0041d454 * _DAT_0041d458);
          }
          puVar16 = DAT_0041f324;
          puVar18 = DAT_0041f320;
          uVar15 = iVar22 - (DAT_0041f32c >> 1);
          if (DAT_0041f348 != 0) {
            DAT_0041f324[0x11] = DAT_0041f340;
            puVar16[0x12] = DAT_0041f344;
            uVar20 = DAT_0041f328;
            uVar19 = DAT_0041f348 - DAT_0041f328;
            DAT_0041f34c = 0.0;
            DAT_0041f350 = 0.0;
            DAT_0041f348 = uVar19;
            puVar16[0x15] = uVar19;
            if (uVar19 == 0) {
              puVar16[0x13] = 0;
              puVar16[0x14] = 0;
              puVar16[0x11] = puVar16[8] << 8;
              puVar16[0x12] = puVar16[9] << 8;
              if (DAT_0041f33c != uVar20) {
                puVar16[10] = uVar15;
                puVar16[0xb] = uVar17;
                uVar20 = (uint)((int)DAT_0041f314 - (int)pfVar25) >> 3;
                DAT_0041f318 = pfVar25;
                if (uVar20 != 0) goto LAB_004097ca;
              }
            }
          }
          puVar16 = DAT_0041f324;
          puVar18 = DAT_0041f320;
          if (DAT_0041f31c == 0) break;
          if ((*(byte *)((int)DAT_0041f320 + 0x1d) & 2) == 0) {
            if ((*(byte *)((int)DAT_0041f320 + 0x1d) & 4) == 0) {
              uVar17 = 0;
              uVar15 = 0;
              DAT_0041f324[7] = 0;
              break;
            }
            if (DAT_0041f324[0xe] == 1) goto LAB_00409d30;
            do {
              uVar17 = -uVar17 - 1;
              uVar15 = ((puVar18[2] - 1) - uVar15) + puVar18[2];
              puVar16[0xe] = 1;
              if ((int)uVar15 < (int)(puVar18[2] + puVar18[3])) break;
LAB_00409d30:
              bVar26 = uVar17 != 0;
              iVar22 = -uVar17;
              uVar17 = iVar22 - 1;
              uVar15 = (((puVar18[2] + puVar18[3]) - uVar15) - (uint)bVar26) +
                       puVar18[2] + puVar18[3] + -1 + (uint)(iVar22 != 0);
              puVar16[0xe] = 2;
            } while ((int)uVar15 < (int)puVar18[2]);
            puVar16[10] = uVar15;
            puVar16[0xb] = uVar17;
            uVar20 = (uint)((int)DAT_0041f314 - (int)pfVar25) >> 3;
            DAT_0041f318 = pfVar25;
            if (uVar20 == 0) break;
            goto LAB_004097ca;
          }
          do {
            uVar15 = uVar15 - DAT_0041f320[3];
          } while (DAT_0041f320[2] + DAT_0041f320[3] <= uVar15);
          DAT_0041f324[10] = uVar15;
          puVar16[0xb] = uVar17;
          uVar20 = (uint)((int)DAT_0041f314 - (int)pfVar25) >> 3;
          DAT_0041f318 = pfVar25;
        } while (uVar20 != 0);
        puVar16 = DAT_0041f324;
        DAT_0041f324[0xb] = uVar17;
        puVar16[10] = uVar15;
      }
      DAT_0041f308 = DAT_0041f308 + 1;
    } while (DAT_0041f308 < 0x40);
  }
  return;
}


// ==== FUN_00409dab @ 00409dab ====

void __cdecl FUN_00409dab(float *param_1,float *param_2,int param_3)

{
  float fVar1;
  int iVar2;
  float *pfVar3;
  int iVar4;
  
  pfVar3 = param_1;
  param_1 = param_2;
  if ((((0 < param_3) && (pfVar3 != (float *)0x0)) && (param_2 != (float *)0x0)) &&
     (iVar4 = param_3 * 2, 0 < iVar4)) {
    do {
      fVar1 = *param_1;
      param_1 = param_1 + 1;
      iVar2 = (int)ROUND(fVar1);
      if (iVar2 < -0x8000) {
        iVar2 = -0x8000;
      }
      else if (0x7fff < iVar2) {
        iVar2 = 0x7fff;
      }
      *(short *)pfVar3 = (short)iVar2;
      pfVar3 = (float *)((int)pfVar3 + 2);
      iVar4 = iVar4 + -1;
    } while (iVar4 != 0);
  }
  return;
}


// ==== FUN_00409e04 @ 00409e04 ====

int * __cdecl FUN_00409e04(char *param_1)

{
  char cVar1;
  int *piVar2;
  int *piVar3;
  void *pvVar4;
  int *piVar5;
  uint *puVar6;
  undefined4 extraout_ECX;
  int iVar7;
  int iVar8;
  uint uVar9;
  uint uVar10;
  undefined2 *puVar11;
  uint *puVar12;
  undefined4 extraout_EDX;
  uint *puVar13;
  uint uVar14;
  int *piVar15;
  uint local_18;
  uint *local_14;
  uint *local_10;
  int *local_c;
  uint *local_8;
  
  piVar2 = (int *)FUN_00406e20(param_1,&local_18);
  if (piVar2 != (int *)0x0) {
    if (*piVar2 == DAT_0041e784) {
      piVar3 = operator_new(piVar2[1]);
      pvVar4 = operator_new(0x3000);
      FUN_0040a0b0(extraout_ECX,extraout_EDX,(undefined1 *)piVar3,piVar2 + 2,(int)pvVar4);
      operator_delete(piVar2);
      operator_delete(pvVar4);
      piVar2 = piVar3;
    }
    if (*piVar2 == DAT_0041e77c) {
      local_10 = (uint *)(*(int *)((int)piVar2 + 0x12) + 0x16 + (int)piVar2);
      if ((*(byte *)((int)piVar2 + 0xd) & 2) == 2) {
        iVar7 = 0;
        cVar1 = '\0';
        if (0 < *(int *)((int)piVar2 + 0xe)) {
          do {
            cVar1 = *(char *)(iVar7 + (int)local_10) + cVar1;
            *(char *)(iVar7 + (int)local_10) = cVar1;
            iVar7 = iVar7 + 1;
          } while (iVar7 < *(int *)((int)piVar2 + 0xe));
        }
        *(byte *)((int)piVar2 + 0xd) = *(byte *)((int)piVar2 + 0xd) & 0xfd;
      }
      uVar14 = (int)(*(byte *)(piVar2 + 3) + 1) >> 3;
      local_c = piVar2;
      if (((*(byte *)((int)piVar2 + 0xd) & 4) == 4) && (1 < uVar14)) {
        local_8 = operator_new(*(uint *)((int)piVar2 + 0xe));
        iVar7 = 0;
        if (0 < *(int *)((int)piVar2 + 0xe)) {
          do {
            iVar8 = 0;
            if (uVar14 != 0) {
              local_14 = (uint *)((int)local_8 + iVar7);
              do {
                *(undefined1 *)((int)local_14 + iVar8) =
                     *(undefined1 *)
                      ((*(int *)((int)piVar2 + 0xe) * iVar8 + iVar7) / (int)uVar14 + (int)local_10);
                iVar8 = iVar8 + 1;
              } while (iVar8 < (int)uVar14);
            }
            iVar7 = iVar7 + uVar14;
          } while (iVar7 < *(int *)((int)piVar2 + 0xe));
        }
        uVar10 = *(uint *)((int)piVar2 + 0xe);
        puVar13 = local_8;
        puVar12 = local_10;
        for (uVar9 = uVar10 >> 2; uVar9 != 0; uVar9 = uVar9 - 1) {
          *puVar12 = *puVar13;
          puVar13 = puVar13 + 1;
          puVar12 = puVar12 + 1;
        }
        for (uVar10 = uVar10 & 3; uVar10 != 0; uVar10 = uVar10 - 1) {
          *(char *)puVar12 = (char)*puVar13;
          puVar13 = (uint *)((int)puVar13 + 1);
          puVar12 = (uint *)((int)puVar12 + 1);
        }
        operator_delete(local_8);
        *(byte *)((int)piVar2 + 0xd) = *(byte *)((int)piVar2 + 0xd) & 0xfb;
      }
      if ((char)piVar2[3] == '\x18') {
        piVar5 = operator_new((*(int *)((int)piVar2 + 0xe) / (int)uVar14) * 4 + 0x16);
        piVar3 = piVar2;
        piVar15 = piVar5;
        for (iVar7 = 5; iVar7 != 0; iVar7 = iVar7 + -1) {
          *piVar15 = *piVar3;
          piVar3 = piVar3 + 1;
          piVar15 = piVar15 + 1;
        }
        *(short *)piVar15 = (short)*piVar3;
        *(undefined1 *)(piVar5 + 3) = 0x20;
        puVar11 = (undefined2 *)((int)piVar5 + 0x16);
        local_c = (int *)0x0;
        puVar13 = local_10;
        if (0 < *(int *)((int)piVar2 + 0xe) / (int)uVar14) {
          do {
            iVar7 = 0;
            do {
              *(undefined1 *)((int)puVar11 + iVar7) = *(undefined1 *)((int)puVar13 + iVar7);
              iVar7 = iVar7 + 1;
            } while (iVar7 < 3);
            *(undefined1 *)((int)puVar11 + 3) = 0;
            local_c = (int *)((int)local_c + 1);
            puVar11 = puVar11 + 2;
            puVar13 = (uint *)((int)puVar13 + 3);
          } while ((int)local_c < *(int *)((int)piVar2 + 0xe) / (int)uVar14);
        }
        *(int *)((int)piVar5 + 0xe) = *(int *)((int)piVar2 + 0xe) / (int)uVar14 << 2;
        local_14 = (uint *)piVar5;
        operator_delete(piVar2);
        piVar2 = piVar5;
        local_c = piVar5;
      }
      piVar3 = local_c;
      if (((*(byte *)((int)local_c + 0xd) & 1) == 1) && ((char)local_c[3] == ' ')) {
        iVar7 = local_c[2] * local_c[1];
        local_14 = operator_new(iVar7 * 4);
        param_1 = (char *)0x0;
        uVar14 = 1;
        puVar13 = local_14;
        if (0 < iVar7) {
          do {
            local_8 = (uint *)0x0;
            puVar12 = (uint *)((int)piVar3 + (int)param_1 * 4 + 0x16);
            if (*(int *)((int)piVar3 + (int)param_1 * 4 + 0x16) == 0) {
              for (; ((int)param_1 < iVar7 && (*puVar12 == 0)); puVar12 = puVar12 + 1) {
                param_1 = param_1 + 1;
                local_8 = (uint *)((int)local_8 + 1);
              }
              *puVar13 = (uint)local_8;
              puVar13 = puVar13 + 1;
            }
            else {
              puVar6 = local_14 + uVar14;
              local_10 = puVar12;
              while (((int)param_1 < iVar7 && (uVar10 = *local_10, uVar10 != 0))) {
                local_10 = local_10 + 1;
                *puVar6 = uVar10;
                uVar14 = uVar14 + 1;
                puVar6 = puVar6 + 1;
                param_1 = param_1 + 1;
                local_8 = (uint *)((int)local_8 + 1);
              }
              *puVar13 = (uint)local_8 | 0x80000000;
              puVar13 = puVar13 + (int)((int)local_8 + 1);
            }
            uVar14 = uVar14 + 1;
          } while ((int)param_1 < iVar7);
        }
        *puVar13 = 0xffffffff;
        piVar2 = operator_new(uVar14 * 4 + 0x16);
        piVar15 = piVar2;
        for (iVar7 = 5; iVar7 != 0; iVar7 = iVar7 + -1) {
          *piVar15 = *piVar3;
          piVar3 = piVar3 + 1;
          piVar15 = piVar15 + 1;
        }
        *(short *)piVar15 = (short)*piVar3;
        puVar13 = local_14;
        puVar12 = (uint *)((int)piVar2 + 0x16);
        for (uVar10 = uVar14 & 0x3fffffff; uVar10 != 0; uVar10 = uVar10 - 1) {
          *puVar12 = *puVar13;
          puVar13 = puVar13 + 1;
          puVar12 = puVar12 + 1;
        }
        for (iVar7 = 0; iVar7 != 0; iVar7 = iVar7 + -1) {
          *(char *)puVar12 = (char)*puVar13;
          puVar13 = (uint *)((int)puVar13 + 1);
          puVar12 = (uint *)((int)puVar12 + 1);
        }
        *(uint *)((int)piVar2 + 0xe) = uVar14 * 4;
        operator_delete(local_c);
        operator_delete(local_14);
      }
    }
  }
  return piVar2;
}


// ==== FUN_0040a0b0 @ 0040a0b0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_0040a0b0(undefined4 param_1,undefined4 param_2,undefined1 *param_3,undefined4 param_4,
            int param_5)

{
  undefined1 uVar1;
  ushort uVar2;
  undefined4 in_EAX;
  undefined4 uVar3;
  
  DAT_0041e79a = 0;
  DAT_0041e79c = 9;
  DAT_0041e79e = 0x200;
  DAT_0041e7aa = 0;
  _DAT_0041e78c = param_4;
  while( true ) {
    uVar3 = FUN_0040a1f9();
    uVar2 = (ushort)uVar3;
    if (uVar2 == 0x101) break;
    if (uVar2 == 0x100) {
      FUN_0040a253();
      uVar3 = FUN_0040a1f9();
      DAT_0041e792 = (ushort)uVar3;
      DAT_0041e7a0 = (undefined1)uVar3;
      DAT_0041e794 = DAT_0041e792;
      DAT_0041e7a1 = DAT_0041e7a0;
      *param_3 = DAT_0041e7a0;
      param_3 = param_3 + 1;
    }
    else {
      DAT_0041e792 = uVar2;
      if (DAT_0041e798 <= (short)uVar2) {
        DAT_0041e792 = DAT_0041e794;
        DAT_0041e79a = DAT_0041e79a + 1;
      }
      for (; 0xff < (short)DAT_0041e792;
          DAT_0041e792 = *(ushort *)(param_5 + (uint)DAT_0041e792 * 3)) {
        DAT_0041e79a = DAT_0041e79a + 1;
      }
      uVar1 = (undefined1)DAT_0041e792;
      DAT_0041e796 = uVar2;
      DAT_0041e7a0 = uVar1;
      DAT_0041e7a1 = uVar1;
      for (DAT_0041e79a = DAT_0041e79a + 1; DAT_0041e79a != 0; DAT_0041e79a = DAT_0041e79a + -1) {
        *param_3 = uVar1;
        param_3 = param_3 + 1;
      }
      FUN_0040a26f();
      DAT_0041e794 = DAT_0041e796;
      if ((DAT_0041e79e <= DAT_0041e798) && (DAT_0041e79c != 0xc)) {
        DAT_0041e79c = DAT_0041e79c + 1;
        DAT_0041e79e = DAT_0041e79e << 1;
      }
    }
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_0040a1f9 @ 0040a1f9 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_0040a1f9(void)

{
  uint uVar1;
  byte bVar2;
  undefined4 uVar3;
  ushort uVar4;
  ushort uVar5;
  ushort *puVar6;
  
  uVar1 = DAT_0041e7aa;
  LOCK();
  DAT_0041e7aa = DAT_0041e7aa + DAT_0041e79c;
  UNLOCK();
  uVar4 = (ushort)uVar1 & 7;
  puVar6 = (ushort *)((uVar1 >> 3) + _DAT_0041e78c);
  uVar5 = *puVar6;
  uVar3 = CONCAT31((int3)(CONCAT22((ushort)(uVar1 >> 0x13),uVar5) >> 8),(char)puVar6[1]);
  if ((uVar1 & 7) != 0) {
    do {
      bVar2 = (byte)uVar3;
      uVar3 = CONCAT31((int3)((uint)uVar3 >> 8),bVar2 >> 1);
      uVar5 = uVar5 >> 1 | (ushort)(bVar2 & 1) << 0xf;
      uVar4 = uVar4 - 1;
    } while (uVar4 != 0);
  }
  return CONCAT22((short)((uint)uVar3 >> 0x10),uVar5 & (&DAT_0041e7a2)[(ushort)(DAT_0041e79c - 9)]);
}


// ==== FUN_0040a253 @ 0040a253 ====

void FUN_0040a253(void)

{
  DAT_0041e79c = 9;
  DAT_0041e79e = 0x200;
  DAT_0041e798 = 0x102;
  return;
}


// ==== FUN_0040a26f @ 0040a26f ====

void FUN_0040a26f(void)

{
  uint uVar1;
  int unaff_EBP;
  
  uVar1 = (uint)DAT_0041e798;
  *(undefined1 *)(unaff_EBP + 2 + uVar1 * 3) = DAT_0041e7a1;
  *(undefined2 *)(unaff_EBP + uVar1 * 3) = DAT_0041e794;
  DAT_0041e798 = DAT_0041e798 + 1;
  return;
}


// ==== FUN_0040a298 @ 0040a298 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040a298(int *param_1)

{
  int iVar1;
  float *pfVar2;
  float fVar3;
  float10 fVar4;
  float10 fVar5;
  float10 fVar6;
  float *pfVar7;
  float *pfVar8;
  int iVar9;
  float10 fVar10;
  float10 fVar11;
  float10 fVar12;
  float10 fVar13;
  float10 fVar14;
  float10 fVar15;
  float10 fVar16;
  float10 fVar17;
  float10 fVar18;
  
  fVar10 = (float10)_DAT_0041f190;
  fVar11 = (float10)fsin(fVar10 * (float10)_DAT_0041d1e0);
  iVar9 = *param_1;
  iVar1 = param_1[1];
  pfVar2 = (float *)param_1[2];
  fVar4 = (float10)_DAT_0041d300;
  fVar12 = (float10)fsin(fVar10 * (float10)_DAT_0041d2d0);
  fVar13 = (float10)fcos(fVar10 * (float10)_DAT_0041d218 + fVar12);
  fVar12 = (float10)_DAT_0041d300;
  fVar5 = (float10)_DAT_0041d478;
  fVar6 = (float10)_DAT_0041d470;
  if (0 < iVar9) {
    pfVar7 = (float *)(iVar1 + 8);
    pfVar8 = pfVar2;
    do {
      fVar14 = (float10)pfVar7[-2];
      fVar15 = (float10)pfVar7[-1];
      fVar17 = (float10)fpatan(fVar15,fVar14);
      fVar3 = *pfVar7;
      fVar18 = (float10)fpatan(SQRT(fVar14 * fVar14 + (float10)(float)(fVar15 * fVar15)),
                               (float10)fVar3);
      fVar14 = SQRT((float10)fVar3 * (float10)fVar3 + fVar14 * fVar14 +
                    (float10)(float)(fVar15 * fVar15));
      fVar15 = (float10)fcos(fVar14 * (float10)(float)(fVar13 * fVar12) - fVar10 * fVar6);
      fVar15 = (float10)fsin(fVar14 * (float10)(float)(fVar11 * fVar4) +
                             (float10)(float)(fVar10 * fVar5) + fVar15);
      fVar14 = fVar15 * (float10)_DAT_0041d46c + fVar14;
      fVar15 = (float10)fsin((float10)(float)fVar18);
      fVar16 = (float10)fcos((float10)(float)fVar17);
      *pfVar8 = (float)(fVar14 * fVar16 * fVar15);
      fVar16 = (float10)fsin((float10)(float)fVar17);
      pfVar8[1] = (float)(fVar14 * fVar16 * fVar15);
      fVar15 = (float10)fcos((float10)(float)fVar18);
      *(float *)(((int)pfVar2 - iVar1) + (int)pfVar7) = (float)(fVar14 * fVar15);
      pfVar7 = pfVar7 + 3;
      iVar9 = iVar9 + -1;
      pfVar8 = pfVar8 + 3;
    } while (iVar9 != 0);
  }
  return;
}


// ==== FUN_0040a3a2 @ 0040a3a2 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040a3a2(int *param_1)

{
  float fVar1;
  int iVar2;
  float *pfVar3;
  float *pfVar4;
  float *pfVar5;
  int iVar6;
  float10 fVar7;
  float10 fVar8;
  float10 fVar9;
  float10 fVar10;
  float10 fVar11;
  float10 fVar12;
  float10 fVar13;
  float10 fVar14;
  float10 fVar15;
  
  fVar7 = (float10)_DAT_0041d4b8;
  fVar8 = (float10)_DAT_0041f190;
  fVar9 = (float10)fcos(fVar8 * (float10)_DAT_0041d4b0);
  iVar6 = *param_1;
  iVar2 = param_1[1];
  pfVar3 = (float *)param_1[2];
  fVar9 = (float10)fsin(fVar8 * (float10)_DAT_0041d4a8 + fVar9);
  fVar10 = (float10)fsin(fVar8 * (float10)_DAT_0041d498);
  fVar10 = (float10)fcos(fVar8 * (float10)_DAT_0041d4a0 - fVar10);
  fVar11 = (float10)fcos(fVar8 * (float10)_DAT_0041d490);
  fVar8 = (float10)fsin(fVar8 * (float10)_DAT_0041d488 + fVar11);
  if (0 < iVar6) {
    pfVar4 = (float *)(iVar2 + 8);
    pfVar5 = pfVar3;
    do {
      fVar11 = (float10)pfVar4[-2] - (float10)(float)(fVar9 * fVar7);
      fVar12 = (float10)pfVar4[-1] - (float10)(float)(fVar10 * fVar7);
      fVar1 = (float)((float10)*pfVar4 - fVar8 * fVar7);
      fVar14 = (float10)fpatan(fVar12,fVar11);
      fVar15 = (float10)fpatan(SQRT(fVar11 * fVar11 + (float10)(float)(fVar12 * fVar12)),
                               (float10)fVar1);
      fVar11 = SQRT((float10)fVar1 * (float10)fVar1 + fVar11 * fVar11 +
                    (float10)(float)(fVar12 * fVar12) + (float10)_DAT_0041d480) - fVar7;
      fVar12 = (float10)fsin((float10)(float)fVar15);
      fVar13 = (float10)fcos((float10)(float)fVar14);
      *pfVar5 = (float)(fVar11 * fVar13 * fVar12 + (float10)(float)(fVar9 * fVar7));
      fVar13 = (float10)fsin((float10)(float)fVar14);
      pfVar5[1] = (float)(fVar11 * fVar13 * fVar12 + (float10)(float)(fVar10 * fVar7));
      fVar12 = (float10)fcos((float10)(float)fVar15);
      *(float *)(((int)pfVar3 - iVar2) + (int)pfVar4) = (float)(fVar8 * fVar7 + fVar11 * fVar12);
      pfVar4 = pfVar4 + 3;
      iVar6 = iVar6 + -1;
      pfVar5 = pfVar5 + 3;
    } while (iVar6 != 0);
  }
  return;
}


// ==== FUN_0040a4be @ 0040a4be ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040a4be(int *param_1,float param_2)

{
  float fVar1;
  int iVar2;
  float *pfVar3;
  float10 fVar4;
  float10 fVar5;
  float *pfVar6;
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
  float10 fVar17;
  float10 fVar18;
  float10 fVar19;
  float10 fVar20;
  
  fVar9 = (float10)_DAT_0041f190;
  fVar10 = (float10)_DAT_0041d4d8;
  fVar11 = (float10)fsin(fVar9 * (float10)_DAT_0041d250);
  iVar8 = *param_1;
  iVar2 = param_1[1];
  pfVar3 = (float *)param_1[2];
  fVar12 = (float10)fsin(fVar9 * (float10)_DAT_0041d2e8);
  fVar13 = (float10)fcos(fVar9 * (float10)_DAT_0041d268 + fVar12);
  fVar14 = (float10)fcos(fVar9 * (float10)_DAT_0041d300);
  fVar12 = (float10)_DAT_0041d4d0;
  fVar4 = (float10)_DAT_0041d4c8;
  fVar5 = (float10)_DAT_0041d4c0;
  if (0 < iVar8) {
    pfVar6 = (float *)(iVar2 + 8);
    pfVar7 = pfVar3;
    do {
      fVar15 = (float10)pfVar6[-2];
      fVar16 = (float10)pfVar6[-1];
      fVar1 = *pfVar6;
      fVar18 = (float10)fpatan(fVar16,fVar15);
      fVar19 = fVar15 * fVar15 + fVar16 * fVar16;
      fVar20 = (float10)fpatan(SQRT(fVar19),(float10)fVar1);
      fVar17 = (float10)fsin((float10)fVar1 * (float10)(float)(fVar14 * fVar10) + fVar9 * fVar5);
      fVar16 = (float10)fsin(fVar16 * (float10)(float)(fVar13 * fVar10) +
                             (float10)(float)(fVar9 * fVar4));
      fVar15 = (float10)fsin(fVar15 * (float10)(float)(fVar11 * fVar10) +
                             (float10)(float)(fVar9 * fVar12));
      fVar17 = SQRT((float10)fVar1 * (float10)fVar1 + (float10)(float)fVar19) +
               fVar15 * fVar16 * fVar17 * (float10)param_2;
      fVar15 = (float10)fsin((float10)(float)fVar20);
      fVar15 = fVar15 * fVar17;
      fVar16 = (float10)fcos((float10)(float)fVar18);
      *pfVar7 = (float)(fVar15 * fVar16);
      fVar16 = (float10)fsin((float10)(float)fVar18);
      pfVar7[1] = (float)(fVar15 * fVar16);
      fVar15 = (float10)fcos((float10)(float)fVar20);
      *(float *)(((int)pfVar3 - iVar2) + (int)pfVar6) = (float)(fVar17 * fVar15);
      pfVar6 = pfVar6 + 3;
      iVar8 = iVar8 + -1;
      pfVar7 = pfVar7 + 3;
    } while (iVar8 != 0);
  }
  return;
}


// ==== FUN_0040a5e7 @ 0040a5e7 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040a5e7(int *param_1)

{
  float fVar1;
  float *pfVar2;
  int iVar3;
  int iVar4;
  float *pfVar5;
  float *pfVar6;
  float *pfVar7;
  float10 extraout_ST0;
  float10 fVar8;
  float10 fVar9;
  float10 fVar10;
  float10 fVar11;
  float10 fVar12;
  float10 fVar13;
  uint local_10;
  
  pfVar2 = (float *)param_1[1];
  iVar3 = param_1[2];
  if (0 < *param_1) {
    pfVar5 = (float *)(iVar3 + 4);
    local_10 = (*param_1 + 0x6aU) / 0x6b;
    pfVar7 = pfVar2;
    do {
      iVar4 = ftol();
      fVar8 = (float10)_DAT_0041f190;
      fVar9 = (float10)iVar4;
      fVar10 = (float10)fsin((float10)(double)(fVar8 * (float10)_DAT_0041d300));
      iVar4 = 0x6b;
      fVar10 = fVar10 * fVar9 * (float10)_DAT_0041d318;
      fVar11 = (float10)fsin(fVar10);
      fVar10 = (float10)fcos(fVar10);
      fVar12 = (float10)fsin(fVar8 * (float10)_DAT_0041d4f8);
      fVar13 = (float10)fcos((float10)(double)(fVar8 * (float10)_DAT_0041d300));
      fVar1 = (float)(fVar13 * fVar12 * fVar9 * extraout_ST0);
      fVar8 = (float10)fsin(fVar8 * (float10)_DAT_0041d4e8);
      fVar8 = fVar8 * fVar9 * extraout_ST0;
      pfVar6 = pfVar7;
      do {
        fVar9 = (float10)*pfVar6 - (float10)fVar1;
        fVar12 = (float10)*(float *)(((int)pfVar2 - iVar3) + (int)pfVar5) - fVar8;
        pfVar7 = pfVar6 + 3;
        pfVar5[-1] = (float)(fVar12 * (float10)(float)fVar11 + fVar9 * (float10)(float)fVar10 +
                            (float10)fVar1);
        *pfVar5 = (float)((fVar9 * (float10)(float)fVar11 + fVar8) - fVar12 * (float10)(float)fVar10
                         );
        pfVar5[1] = pfVar6[2];
        pfVar5 = pfVar5 + 3;
        iVar4 = iVar4 + -1;
        pfVar6 = pfVar7;
      } while (iVar4 != 0);
      local_10 = local_10 - 1;
    } while (local_10 != 0);
  }
  return;
}


// ==== FUN_0040a6e5 @ 0040a6e5 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040a6e5(int *param_1)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float *pfVar4;
  int iVar5;
  float fVar6;
  int iVar7;
  float *pfVar8;
  int iVar9;
  float *pfVar10;
  float *pfVar11;
  float10 fVar12;
  float10 extraout_ST0;
  float10 fVar13;
  float10 fVar14;
  float10 fVar15;
  float10 fVar16;
  float10 fVar17;
  float10 fVar18;
  float10 extraout_ST1;
  uint local_14;
  
  pfVar4 = (float *)param_1[1];
  iVar5 = param_1[2];
  if (0 < *param_1) {
    pfVar11 = (float *)(iVar5 + 4);
    local_14 = (*param_1 + 8U) / 9;
    fVar12 = (float10)_DAT_0041d218;
    pfVar10 = pfVar4;
    do {
      iVar7 = ftol();
      fVar13 = (float10)_DAT_0041f190;
      iVar9 = 9;
      fVar14 = (float10)iVar7;
      fVar15 = (float10)fsin(fVar13 * (float10)_DAT_0041d208);
      fVar15 = (float10)fcos(fVar13 * (float10)_DAT_0041d2e8 + fVar15);
      fVar16 = (float10)fsin((float10)(double)(fVar13 * fVar12));
      fVar15 = fVar16 * fVar14 * fVar12 + fVar15;
      fVar16 = (float10)fsin(fVar15);
      fVar15 = (float10)fcos(fVar15);
      fVar17 = (float10)fsin(fVar13 * (float10)_DAT_0041d4f8);
      fVar12 = (float10)fcos((float10)(double)(fVar13 * fVar12));
      fVar1 = (float)(fVar12 * fVar17 * fVar14 * extraout_ST1);
      fVar12 = (float10)fsin(fVar13 * (float10)_DAT_0041d4e8);
      fVar2 = (float)(fVar12 * fVar14 * extraout_ST1);
      fVar17 = (float10)fsin(fVar13 * (float10)_DAT_0041d518 - fVar14 * (float10)_DAT_0041d520);
      fVar18 = (float10)fcos(fVar13 * (float10)_DAT_0041d510 - fVar14 * (float10)_DAT_0041d520);
      fVar13 = (float10)fcos(fVar14 * (float10)_DAT_0041d340 + fVar13 * extraout_ST1);
      fVar12 = (float10)_DAT_0041d4b8;
      pfVar8 = pfVar11;
      do {
        fVar3 = *pfVar10;
        pfVar10 = pfVar10 + 3;
        fVar3 = (fVar3 - fVar1) * (float)(fVar17 * fVar14 * extraout_ST0);
        fVar6 = (*(float *)(((int)pfVar4 - iVar5) + (int)pfVar8) - fVar2) *
                (float)(fVar18 * fVar14 * extraout_ST0);
        pfVar8[-1] = fVar6 * (float)fVar16 + fVar3 * (float)fVar15 + fVar1;
        *pfVar8 = (fVar3 * (float)fVar16 + fVar2) - fVar6 * (float)fVar15;
        pfVar11 = pfVar8 + 3;
        iVar9 = iVar9 + -1;
        pfVar8[1] = (float)(fVar13 * fVar12);
        pfVar8 = pfVar11;
      } while (iVar9 != 0);
      local_14 = local_14 - 1;
      fVar12 = extraout_ST1;
    } while (local_14 != 0);
  }
  return;
}


// ==== FUN_0040a84d @ 0040a84d ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040a84d(int *param_1,float param_2,undefined4 param_3,float param_4)

{
  float fVar1;
  float fVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  int iVar6;
  float *pfVar7;
  float *pfVar8;
  int iVar9;
  float *pfVar10;
  int iVar11;
  float10 extraout_ST0;
  float10 fVar12;
  float10 fVar13;
  float10 fVar14;
  float10 fVar15;
  float10 fVar16;
  float10 fVar17;
  float10 fVar18;
  float10 fVar19;
  float10 fVar20;
  uint local_20;
  
  iVar3 = param_1[1];
  iVar4 = param_1[2];
  if (0 < *param_1) {
    pfVar10 = (float *)(iVar4 + 4);
    iVar9 = iVar3 + 0x1c;
    local_20 = (*param_1 + 6U) / 7;
    do {
      iVar5 = ftol();
      iVar6 = ftol();
      fVar12 = (float10)iVar6;
      fVar13 = (float10)iVar5;
      fVar14 = (float10)_DAT_0041f190;
      fVar15 = (float10)fsin(fVar12 * (float10)_DAT_0041d2d0 + fVar14 * (float10)_DAT_0041d208);
      fVar15 = (float10)fcos(fVar14 * (float10)_DAT_0041d2e8 +
                             fVar13 * (float10)_DAT_0041d2d0 + fVar15);
      fVar16 = (float10)fsin(fVar12 * (float10)_DAT_0041d560 + fVar14 * (float10)_DAT_0041d4e0);
      fVar16 = (float10)fcos(fVar14 * (float10)_DAT_0041d1e0 +
                             fVar13 * (float10)_DAT_0041d558 + fVar16);
      fVar1 = (float)(fVar16 * (float10)param_2 * (float10)_DAT_0041d2b8);
      fVar16 = (float10)fsin(fVar14 * (float10)_DAT_0041d548 + fVar12 * (float10)_DAT_0041d550);
      fVar16 = (float10)fcos(fVar13 * (float10)_DAT_0041d560 +
                             fVar14 * (float10)_DAT_0041d300 + fVar16);
      fVar2 = (float)(fVar16 * (float10)param_2 * (float10)_DAT_0041d2b8);
      fVar16 = (float10)fsin(fVar15 * (float10)param_2);
      fVar15 = (float10)fcos(fVar15 * (float10)param_2);
      fVar17 = (float10)fsin((float10)fVar1);
      fVar18 = (float10)fcos((float10)fVar1);
      fVar19 = (float10)fsin((float10)fVar2);
      fVar20 = (float10)fcos((float10)fVar2);
      pfVar8 = (float *)(iVar9 + -0x1c);
      iVar11 = 7;
      fVar12 = (float10)fcos(fVar14 * (float10)_DAT_0041d220 - fVar12 * (float10)_DAT_0041d2e8);
      fVar12 = (float10)fsin((fVar14 * (float10)_DAT_0041d540 + fVar13 * (float10)_DAT_0041d300) -
                             fVar12);
      pfVar7 = pfVar10;
      do {
        fVar1 = *pfVar8;
        fVar13 = (float10)*(float *)((iVar3 - iVar4) + (int)pfVar7) - (float10)iVar6;
        pfVar8 = pfVar8 + 3;
        fVar2 = (float)(fVar13 * (float10)(float)fVar16 +
                       ((float10)fVar1 - (float10)iVar5) * (float10)(float)fVar15);
        fVar14 = ((float10)fVar1 - (float10)iVar5) * (float10)(float)fVar16 -
                 fVar13 * (float10)(float)fVar15;
        pfVar7[-1] = fVar2 * (float)fVar18 + (float)iVar5 * param_4;
        fVar13 = (float10)fVar2 * (float10)(float)fVar17;
        *pfVar7 = (float)(fVar13 * (float10)(float)fVar19 +
                         (fVar14 * (float10)(float)fVar20 - (float10)iVar6 * (float10)param_4));
        pfVar10 = pfVar7 + 3;
        iVar11 = iVar11 + -1;
        pfVar7[1] = (float)((fVar14 * (float10)(float)fVar19 + extraout_ST0 * fVar12) -
                           fVar13 * (float10)(float)fVar20);
        pfVar7 = pfVar10;
      } while (iVar11 != 0);
      iVar9 = iVar9 + 0x54;
      local_20 = local_20 - 1;
    } while (local_20 != 0);
  }
  return;
}


// ==== FUN_0040aa4b @ 0040aa4b ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040aa4b(int *param_1,int *param_2,float param_3)

{
  float *pfVar1;
  float fVar2;
  float fVar3;
  int iVar4;
  float *pfVar5;
  int iVar6;
  float fVar7;
  float10 fVar8;
  float10 fVar9;
  float *pfVar10;
  float *pfVar11;
  float10 fVar12;
  float10 fVar13;
  float10 fVar14;
  float10 fVar15;
  float10 fVar16;
  float10 fVar17;
  float10 fVar18;
  int local_10;
  
  fVar12 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d220);
  iVar4 = param_1[1];
  pfVar5 = (float *)param_1[2];
  local_10 = *param_1 >> 1;
  fVar8 = (float10)_DAT_0041d580;
  fVar13 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d578);
  fVar9 = (float10)_DAT_0041d538;
  if (0 < local_10) {
    pfVar10 = (float *)(iVar4 + 8);
    pfVar11 = pfVar5;
    do {
      fVar2 = pfVar10[-2];
      fVar3 = pfVar10[-1];
      iVar6 = *param_2;
      fVar7 = *pfVar10;
      *pfVar11 = fVar2;
      param_2 = param_2 + 1;
      pfVar11[1] = fVar3;
      pfVar1 = pfVar5 + iVar6 * 3;
      pfVar11 = pfVar11 + 3;
      *(float *)(((int)pfVar5 - iVar4) + (int)pfVar10) = fVar7;
      pfVar10 = pfVar10 + 3;
      local_10 = local_10 + -1;
      fVar14 = (float10)fVar2 - fVar12 * fVar8;
      fVar15 = (float10)fVar3 - fVar13 * fVar9;
      fVar7 = fVar7 - _DAT_0041d570;
      fVar17 = (float10)fpatan(fVar15,fVar14);
      fVar18 = (float10)fpatan(SQRT(fVar14 * fVar14 + (float10)(float)(fVar15 * fVar15)),
                               (float10)fVar7);
      fVar14 = SQRT((float10)fVar7 * (float10)fVar7 + fVar14 * fVar14 +
                    (float10)(float)(fVar15 * fVar15)) + (float10)param_3;
      fVar15 = (float10)fsin((float10)(float)fVar18);
      fVar16 = (float10)fcos((float10)(float)fVar17);
      *pfVar1 = (float)(fVar12 * fVar8 + fVar14 * fVar16 * fVar15);
      fVar16 = (float10)fsin((float10)(float)fVar17);
      pfVar1[1] = (float)(fVar13 * fVar9 + fVar14 * fVar16 * fVar15);
      fVar15 = (float10)fcos((float10)(float)fVar18);
      pfVar1[2] = (float)(fVar14 * fVar15 + (float10)_DAT_0041d568);
    } while (local_10 != 0);
  }
  return;
}


// ==== FUN_0040ab71 @ 0040ab71 ====

void __cdecl FUN_0040ab71(int *param_1,float param_2,float param_3,float param_4)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  float fVar6;
  float fVar7;
  float fVar8;
  int iVar9;
  int *piVar10;
  float *pfVar11;
  int iVar12;
  float *pfVar13;
  int iVar14;
  int iVar15;
  float *pfVar16;
  float10 fVar17;
  float10 fVar18;
  float10 fVar19;
  float10 fVar20;
  float10 fVar21;
  float10 fVar22;
  
  fVar17 = (float10)fcos((float10)param_2);
  fVar18 = (float10)fsin((float10)param_2);
  fVar19 = (float10)fcos((float10)param_3);
  fVar1 = (float)fVar19;
  fVar19 = (float10)fsin((float10)param_3);
  fVar2 = (float)fVar19;
  fVar19 = (float10)fcos((float10)param_4);
  fVar3 = (float)fVar19;
  fVar19 = (float10)fsin((float10)param_4);
  fVar4 = (float)((float10)fVar1 * fVar17);
  fVar5 = (float)((float10)fVar1 * fVar18);
  fVar6 = (float)((float10)fVar3 * fVar18 + fVar19 * (float10)fVar2 * fVar17);
  fVar7 = (float)(fVar19 * (float10)fVar2 * fVar18 - (float10)fVar3 * fVar17);
  fVar8 = (float)(fVar19 * fVar18 - (float10)fVar3 * (float10)fVar2 * fVar17);
  fVar17 = -(fVar19 * fVar17) - (float10)fVar3 * (float10)fVar2 * fVar18;
  if ((param_1[7] == 0) || (param_1[7] == 2)) {
    piVar10 = (int *)*param_1;
    iVar15 = piVar10[2];
  }
  else {
    piVar10 = (int *)*param_1;
    iVar15 = piVar10[1];
  }
  pfVar16 = (float *)piVar10[2];
  iVar14 = *piVar10;
  iVar9 = piVar10[3];
  if (iVar9 == 0) {
    if (0 < iVar14) {
      pfVar11 = (float *)(iVar15 + 8);
      pfVar13 = pfVar16;
      do {
        fVar18 = (float10)pfVar11[-2];
        fVar20 = (float10)pfVar11[-1];
        fVar21 = (float10)*pfVar11;
        fVar22 = fVar20 * fVar18;
        *pfVar13 = (float)((fVar21 * (float10)fVar2 +
                           (fVar18 + (float10)fVar5) * (fVar20 + (float10)fVar4)) -
                          (fVar22 + (float10)(fVar5 * fVar4)));
        pfVar13[1] = (float)((fVar21 * (float10)(float)-(fVar19 * (float10)fVar1) +
                             (fVar18 + (float10)fVar7) * (fVar20 + (float10)fVar6)) -
                            (fVar22 + (float10)(fVar7 * fVar6)));
        *(float *)(((int)pfVar16 - iVar15) + (int)pfVar11) =
             (float)((fVar21 * (float10)fVar3 * (float10)fVar1 +
                     (fVar18 + fVar17) * (fVar20 + (float10)fVar8)) -
                    (fVar22 + (float10)(float)(fVar17 * (float10)fVar8)));
        pfVar11 = pfVar11 + 3;
        iVar14 = iVar14 + -1;
        pfVar13 = pfVar13 + 3;
      } while (iVar14 != 0);
    }
  }
  else {
    iVar12 = 0;
    if (0 < iVar14) {
      pfVar11 = (float *)(iVar15 + 8);
      iVar15 = (int)pfVar16 - iVar15;
      do {
        if (*(char *)(iVar9 + iVar12) != '\0') {
          fVar18 = (float10)pfVar11[-2];
          fVar20 = (float10)pfVar11[-1];
          fVar21 = (float10)*pfVar11;
          fVar22 = fVar20 * fVar18;
          *pfVar16 = (float)((fVar21 * (float10)fVar2 +
                             (fVar18 + (float10)fVar5) * (fVar20 + (float10)fVar4)) -
                            (fVar22 + (float10)(fVar5 * fVar4)));
          pfVar16[1] = (float)((fVar21 * (float10)(float)-(fVar19 * (float10)fVar1) +
                               (fVar18 + (float10)fVar7) * (fVar20 + (float10)fVar6)) -
                              (fVar22 + (float10)(fVar7 * fVar6)));
          *(float *)((int)pfVar11 + iVar15) =
               (float)((fVar21 * (float10)fVar3 * (float10)fVar1 +
                       (fVar18 + fVar17) * (fVar20 + (float10)fVar8)) -
                      (fVar22 + (float10)(float)(fVar17 * (float10)fVar8)));
        }
        iVar12 = iVar12 + 1;
        pfVar11 = pfVar11 + 3;
        pfVar16 = pfVar16 + 3;
      } while (iVar12 < iVar14);
    }
  }
  return;
}


// ==== FUN_0040ad6a @ 0040ad6a ====

void __cdecl FUN_0040ad6a(int *param_1,float param_2,float param_3,float param_4)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  float fVar6;
  float fVar7;
  float fVar8;
  float fVar9;
  float fVar10;
  float fVar11;
  float fVar12;
  int iVar13;
  float fVar14;
  void *pvVar15;
  float *pfVar16;
  float *pfVar17;
  int iVar18;
  int iVar19;
  int iVar20;
  float *pfVar21;
  float10 fVar22;
  float10 fVar23;
  float10 fVar24;
  
  fVar22 = (float10)fcos((float10)param_2);
  iVar19 = *param_1;
  fVar23 = (float10)fsin((float10)param_2);
  fVar24 = (float10)fcos((float10)param_3);
  fVar1 = (float)fVar24;
  fVar24 = (float10)fsin((float10)param_3);
  fVar2 = (float)fVar24;
  fVar24 = (float10)fcos((float10)param_4);
  fVar3 = (float)fVar24;
  fVar24 = (float10)fsin((float10)param_4);
  fVar4 = (float)((float10)fVar1 * fVar22);
  fVar5 = (float)((float10)fVar1 * fVar23);
  fVar6 = (float)((float10)fVar3 * fVar23 + fVar24 * (float10)fVar2 * fVar22);
  fVar7 = (float)(fVar24 * (float10)fVar2 * fVar23 - (float10)fVar3 * fVar22);
  fVar8 = (float)(fVar24 * fVar23 - (float10)fVar3 * (float10)fVar2 * fVar22);
  fVar9 = (float)(-(fVar24 * fVar22) - (float10)fVar3 * (float10)fVar2 * fVar23);
  if (param_1[5] == 0) {
    pvVar15 = operator_new(iVar19 * 0xc);
    param_1[5] = (int)pvVar15;
  }
  iVar18 = param_1[4];
  pfVar21 = (float *)param_1[5];
  iVar13 = param_1[3];
  if (iVar13 == 0) {
    if (0 < iVar19) {
      pfVar16 = (float *)(iVar18 + 8);
      pfVar17 = pfVar21;
      do {
        fVar10 = pfVar16[-2];
        fVar11 = pfVar16[-1];
        fVar12 = *pfVar16;
        fVar14 = fVar11 * fVar10;
        *pfVar17 = (fVar12 * fVar2 + (fVar10 + fVar5) * (fVar11 + fVar4)) - (fVar14 + fVar5 * fVar4)
        ;
        pfVar17[1] = (fVar12 * (float)-(fVar24 * (float10)fVar1) +
                     (fVar10 + fVar7) * (fVar11 + fVar6)) - (fVar14 + fVar7 * fVar6);
        *(float *)(((int)pfVar21 - iVar18) + (int)pfVar16) =
             (fVar12 * fVar3 * fVar1 + (fVar10 + fVar9) * (fVar11 + fVar8)) -
             (fVar14 + fVar9 * fVar8);
        pfVar16 = pfVar16 + 3;
        iVar19 = iVar19 + -1;
        pfVar17 = pfVar17 + 3;
      } while (iVar19 != 0);
    }
  }
  else {
    iVar20 = 0;
    if (0 < iVar19) {
      pfVar16 = (float *)(iVar18 + 8);
      iVar18 = (int)pfVar21 - iVar18;
      do {
        if (*(char *)(iVar13 + iVar20) != '\0') {
          fVar10 = pfVar16[-2];
          fVar11 = pfVar16[-1];
          fVar12 = *pfVar16;
          fVar14 = fVar11 * fVar10;
          *pfVar21 = (fVar12 * fVar2 + (fVar10 + fVar5) * (fVar11 + fVar4)) -
                     (fVar14 + fVar5 * fVar4);
          pfVar21[1] = (fVar12 * (float)-(fVar24 * (float10)fVar1) +
                       (fVar10 + fVar7) * (fVar11 + fVar6)) - (fVar14 + fVar7 * fVar6);
          *(float *)((int)pfVar16 + iVar18) =
               (fVar12 * fVar3 * fVar1 + (fVar10 + fVar9) * (fVar11 + fVar8)) -
               (fVar14 + fVar9 * fVar8);
        }
        iVar20 = iVar20 + 1;
        pfVar16 = pfVar16 + 3;
        pfVar21 = pfVar21 + 3;
      } while (iVar20 < iVar19);
    }
  }
  return;
}


// ==== FUN_0040af6b @ 0040af6b ====

void __cdecl FUN_0040af6b(int *param_1)

{
  float *pfVar1;
  float fVar2;
  float fVar3;
  int iVar4;
  float *pfVar5;
  int iVar6;
  float fVar7;
  float fVar8;
  float fVar9;
  float fVar10;
  float fVar11;
  void *pvVar12;
  int *piVar13;
  int iVar14;
  float *pfVar15;
  int local_18;
  
  if (*(int *)(*param_1 + 0x20) == 0) {
    pvVar12 = operator_new(*(int *)(*param_1 + 0x18) * 0xc);
    *(void **)(*param_1 + 0x20) = pvVar12;
  }
  iVar4 = *param_1;
  pfVar5 = *(float **)(iVar4 + 0x20);
  if ((param_1[7] == 0) || (param_1[7] == 2)) {
    iVar14 = *(int *)(iVar4 + 8);
  }
  else {
    iVar14 = *(int *)(iVar4 + 4);
  }
  local_18 = *(int *)(iVar4 + 0x18);
  iVar4 = *(int *)(iVar4 + 0x1c);
  if (0 < local_18) {
    piVar13 = (int *)(iVar4 + 8);
    pfVar15 = pfVar5;
    do {
      iVar6 = piVar13[-2];
      fVar2 = *(float *)(iVar14 + iVar6 * 0xc);
      fVar3 = *(float *)(iVar14 + 4 + iVar6 * 0xc);
      fVar7 = *(float *)(iVar14 + iVar6 * 0xc + 8);
      fVar8 = *(float *)(iVar14 + piVar13[-1] * 0xc);
      iVar6 = iVar14 + piVar13[-1] * 0xc;
      fVar11 = *(float *)(iVar14 + 8 + *piVar13 * 0xc) - fVar7;
      pfVar1 = (float *)(iVar14 + *piVar13 * 0xc);
      fVar9 = *pfVar1;
      fVar10 = *(float *)(iVar6 + 4) - fVar3;
      fVar3 = pfVar1[1] - fVar3;
      fVar7 = *(float *)(iVar6 + 8) - fVar7;
      *pfVar15 = fVar10 * fVar11 - fVar7 * fVar3;
      fVar9 = fVar9 - fVar2;
      fVar8 = fVar8 - fVar2;
      pfVar15[1] = fVar9 * fVar7 - fVar8 * fVar11;
      *(float *)(((int)pfVar5 - iVar4) + (int)piVar13) = fVar8 * fVar3 - fVar9 * fVar10;
      piVar13 = piVar13 + 3;
      local_18 = local_18 + -1;
      pfVar15 = pfVar15 + 3;
    } while (local_18 != 0);
  }
  return;
}


// ==== FUN_0040b075 @ 0040b075 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040b075(int *param_1)

{
  int iVar1;
  int iVar2;
  int iVar3;
  float fVar4;
  float fVar5;
  float fVar6;
  float fVar7;
  void *pvVar8;
  float *pfVar9;
  int *piVar10;
  int iVar11;
  int local_8;
  
  iVar11 = 0;
  iVar1 = param_1[0xc];
  iVar2 = param_1[8];
  if (param_1[4] == 0) {
    pvVar8 = operator_new(*param_1 * 0xc);
    param_1[4] = (int)pvVar8;
  }
  local_8 = 0;
  if (0 < *param_1) {
    pfVar9 = (float *)(param_1[4] + 8);
    do {
      fVar4 = 0.0;
      piVar10 = (int *)(iVar1 + iVar11 * 4);
      fVar7 = 0.0;
      fVar6 = 0.0;
      while( true ) {
        iVar3 = *piVar10;
        iVar11 = iVar11 + 1;
        piVar10 = piVar10 + 1;
        if (iVar3 == -1) break;
        fVar4 = fVar4 + *(float *)(iVar2 + iVar3 * 0xc);
        iVar3 = iVar2 + iVar3 * 0xc;
        fVar7 = fVar7 + *(float *)(iVar3 + 4);
        fVar6 = fVar6 + *(float *)(iVar3 + 8);
      }
      local_8 = local_8 + 1;
      fVar5 = (float)_DAT_0041d1b0 / SQRT(fVar4 * fVar4 + fVar7 * fVar7 + fVar6 * fVar6);
      pfVar9[-2] = fVar5 * fVar4;
      pfVar9[-1] = fVar5 * fVar7;
      *pfVar9 = fVar5 * fVar6;
      pfVar9 = pfVar9 + 3;
    } while (local_8 < *param_1);
  }
  return;
}


// ==== FUN_0040b148 @ 0040b148 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040b148(int *param_1)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  int *piVar6;
  float fVar7;
  float fVar8;
  int iVar9;
  void *pvVar10;
  int iVar11;
  float *pfVar12;
  float *pfVar13;
  int iVar14;
  float *pfVar15;
  
  if (((int *)*param_1)[0x14] == 0) {
    pvVar10 = operator_new(*(int *)*param_1 << 2);
    *(void **)(*param_1 + 0x50) = pvVar10;
  }
  piVar6 = (int *)*param_1;
  fVar1 = (float)param_1[3];
  fVar2 = (float)param_1[4];
  iVar11 = *piVar6;
  fVar7 = (float)param_1[1];
  fVar8 = (float)param_1[2];
  pfVar15 = (float *)piVar6[0x14];
  pfVar13 = (float *)piVar6[0x11];
  iVar9 = piVar6[3];
  iVar14 = 0;
  if (iVar9 == 0) {
    if (0 < iVar11) {
      pfVar12 = (float *)(piVar6[2] + 8);
      do {
        fVar3 = pfVar12[-2];
        fVar4 = pfVar12[-1];
        fVar5 = *pfVar12;
        pfVar12 = pfVar12 + 3;
        fVar5 = _DAT_0041d1c8 / (fVar5 / fVar2 + fVar1);
        *pfVar15 = fVar5;
        pfVar15 = pfVar15 + 1;
        *pfVar13 = fVar5 * fVar3 + fVar7;
        iVar11 = iVar11 + -1;
        pfVar13[1] = fVar5 * fVar4 * (float)_DAT_0041d588 + fVar8;
        pfVar13 = pfVar13 + 2;
      } while (iVar11 != 0);
    }
  }
  else if (0 < iVar11) {
    pfVar12 = (float *)(piVar6[2] + 8);
    do {
      if (*(char *)(iVar9 + iVar14) != '\0') {
        fVar3 = pfVar12[-2];
        fVar4 = pfVar12[-1];
        fVar5 = _DAT_0041d1c8 / (*pfVar12 / fVar2 + fVar1);
        *pfVar15 = fVar5;
        *pfVar13 = fVar5 * fVar3 + fVar7;
        pfVar13[1] = fVar5 * fVar4 * (float)_DAT_0041d588 + fVar8;
      }
      iVar14 = iVar14 + 1;
      pfVar12 = pfVar12 + 3;
      pfVar15 = pfVar15 + 1;
      pfVar13 = pfVar13 + 2;
    } while (iVar14 < iVar11);
  }
  return;
}


// ==== FUN_0040b23b @ 0040b23b ====

void __cdecl FUN_0040b23b(int param_1)

{
  undefined4 uVar1;
  undefined4 *puVar2;
  
  puVar2 = *(undefined4 **)(param_1 + 0x4c);
  param_1 = *(int *)(param_1 + 0x18);
  if (0 < param_1) {
    do {
      uVar1 = ftol();
      *puVar2 = uVar1;
      puVar2 = puVar2 + 1;
      param_1 = param_1 + -1;
    } while (param_1 != 0);
  }
  return;
}


// ==== FUN_0040b2bc @ 0040b2bc ====

void __cdecl FUN_0040b2bc(int param_1,int param_2,int param_3,int param_4)

{
  undefined4 *puVar1;
  int iVar2;
  int iVar3;
  undefined4 uVar4;
  int *piVar5;
  int iVar6;
  int iVar7;
  
  do {
    iVar2 = *(int *)(param_1 + (param_3 + param_4 >> 1) * 4);
    iVar6 = param_4;
    iVar7 = param_3;
    if (param_3 <= param_4) {
      do {
        piVar5 = (int *)(param_1 + iVar7 * 4);
        iVar3 = *(int *)(param_1 + iVar7 * 4);
        while (iVar3 < iVar2) {
          piVar5 = piVar5 + 1;
          iVar7 = iVar7 + 1;
          iVar3 = *piVar5;
        }
        for (piVar5 = (int *)(param_1 + iVar6 * 4); iVar2 < *piVar5; piVar5 = piVar5 + -1) {
          iVar6 = iVar6 + -1;
        }
        if (iVar6 < iVar7) break;
        uVar4 = *(undefined4 *)(param_1 + iVar7 * 4);
        *(undefined4 *)(param_1 + iVar7 * 4) = *(undefined4 *)(param_1 + iVar6 * 4);
        *(undefined4 *)(param_1 + iVar6 * 4) = uVar4;
        uVar4 = *(undefined4 *)(param_2 + iVar7 * 4);
        iVar3 = iVar7 * 4;
        puVar1 = (undefined4 *)(param_2 + iVar6 * 4);
        iVar7 = iVar7 + 1;
        iVar6 = iVar6 + -1;
        *(undefined4 *)(param_2 + iVar3) = *puVar1;
        *puVar1 = uVar4;
      } while (iVar7 <= iVar6);
    }
    if (param_3 < iVar6) {
      FUN_0040b2bc(param_1,param_2,param_3,iVar6);
    }
    param_3 = iVar7;
    if (param_4 <= iVar7) {
      return;
    }
  } while( true );
}


// ==== FUN_0040b364 @ 0040b364 ====

void __cdecl FUN_0040b364(int param_1)

{
  int iVar1;
  int iVar2;
  int *piVar3;
  int iVar4;
  void *pvVar5;
  undefined4 uVar6;
  int *local_10;
  int local_c;
  int *local_8;
  
  iVar4 = param_1;
  if (*(int *)(param_1 + 0x24) == 0) {
    pvVar5 = operator_new(*(int *)(param_1 + 0x18) << 2);
    *(void **)(param_1 + 0x24) = pvVar5;
  }
  if (*(int *)(param_1 + 0x28) == 0) {
    pvVar5 = operator_new(*(int *)(param_1 + 0x18) << 2);
    *(void **)(param_1 + 0x28) = pvVar5;
  }
  iVar1 = *(int *)(param_1 + 0x24);
  iVar2 = *(int *)(param_1 + 0x18);
  local_c = 0;
  param_1 = 0;
  local_8 = *(int **)(iVar4 + 0x4c);
  piVar3 = *(int **)(iVar4 + 0x28);
  if (0 < iVar2) {
    local_10 = piVar3;
    do {
      if (*local_8 < 0) {
        uVar6 = ftol();
        local_c = local_c + 1;
        *(undefined4 *)((iVar1 - (int)piVar3) + (int)local_10) = uVar6;
        *local_10 = param_1;
        local_10 = local_10 + 1;
      }
      param_1 = param_1 + 1;
      local_8 = local_8 + 1;
    } while (param_1 < iVar2);
  }
  *(int *)(iVar4 + 0x2c) = local_c;
  FUN_0040b2bc(iVar1,(int)piVar3,0,local_c + -1);
  return;
}


// ==== FUN_0040b44b @ 0040b44b ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

int * __cdecl FUN_0040b44b(int *param_1)

{
  float *pfVar1;
  float fVar2;
  float fVar3;
  ushort uVar4;
  int iVar5;
  int iVar6;
  int iVar7;
  int iVar8;
  int *piVar9;
  uint uVar10;
  uint uVar11;
  undefined4 extraout_ECX;
  int *piVar12;
  undefined4 extraout_ECX_00;
  undefined4 extraout_ECX_01;
  undefined4 extraout_ECX_02;
  undefined4 extraout_ECX_03;
  undefined4 extraout_ECX_04;
  undefined4 extraout_ECX_05;
  undefined4 extraout_ECX_06;
  undefined4 extraout_ECX_07;
  int iVar13;
  int *piVar14;
  undefined8 uVar15;
  uint uVar16;
  float local_74;
  undefined4 local_70;
  float local_6c;
  float local_68;
  undefined4 local_64;
  undefined4 local_60;
  float local_5c;
  undefined4 local_58;
  float local_54;
  float local_50;
  float local_4c;
  undefined4 local_48;
  undefined4 local_44;
  float local_40;
  float local_3c;
  undefined4 local_38;
  float local_34;
  float local_30;
  float local_2c;
  float local_28;
  int local_20;
  int local_1c;
  int *local_18;
  int *local_14;
  int local_10;
  int local_c;
  int *local_8;
  
  piVar9 = (int *)param_1[7];
  if (piVar9 == (int *)0x5) {
    local_18 = *(int **)(*param_1 + 0x44);
    FUN_0040b23b(*param_1);
    iVar13 = *param_1;
    local_c = *(int *)(iVar13 + 0x3c);
    piVar12 = *(int **)(iVar13 + 0x4c);
    piVar9 = *(int **)(iVar13 + 0x40);
    local_8 = *(int **)(iVar13 + 0x38);
    if (0 < local_c) {
      iVar13 = (int)local_8 - (int)piVar9;
      piVar14 = piVar9 + 1;
      local_14 = piVar12;
      do {
        piVar9 = *(int **)((int)piVar12 + *local_8 * 4);
        iVar5 = *(int *)((int)piVar12 + *(int *)(iVar13 + (int)piVar14) * 4);
        if ((int)piVar9 < 1) {
          if (-1 < iVar5) goto LAB_0040b4bb;
          if (-1 < (int)piVar9) goto LAB_0040b4b7;
        }
        else {
LAB_0040b4b7:
          if (iVar5 < 1) {
LAB_0040b4bb:
            uVar16 = 0xff;
            iVar5 = ftol();
            iVar6 = ftol();
            iVar7 = ftol();
            uVar15 = ftol();
            uVar15 = FUN_00413920(extraout_ECX,(int)((ulonglong)uVar15 >> 0x20),(int)uVar15,iVar7,
                                  iVar6,iVar5,uVar16);
            piVar9 = (int *)uVar15;
            piVar12 = local_14;
          }
        }
        local_8 = local_8 + 2;
        piVar14 = piVar14 + 2;
        local_c = local_c + -1;
      } while (local_c != 0);
    }
  }
  else if (piVar9 == (int *)0x6) {
    local_10 = *(undefined4 *)(*param_1 + 0x44);
    FUN_0040b23b(*param_1);
    iVar13 = *param_1;
    local_20 = param_1[8];
    local_c = *(undefined4 *)(iVar13 + 0x48);
    local_18 = *(int **)(iVar13 + 0x3c);
    local_1c = *(int *)(iVar13 + 0x4c);
    iVar5 = *(int *)(iVar13 + 0x40);
    piVar12 = *(int **)(iVar13 + 0x38);
    piVar9 = piVar12;
    if (0 < (int)local_18) {
      iVar13 = iVar5 + 4;
      local_8 = piVar12;
      do {
        piVar9 = *(int **)(local_1c + *local_8 * 4);
        iVar6 = *(int *)(local_1c + *(int *)((int)piVar12 + (iVar13 - iVar5)) * 4);
        if ((int)piVar9 < 1) {
          if (-1 < iVar6) goto LAB_0040b5a9;
          if (-1 < (int)piVar9) goto LAB_0040b5a1;
        }
        else {
LAB_0040b5a1:
          if (iVar6 < 1) {
LAB_0040b5a9:
            local_14 = (int *)ftol();
            iVar6 = ftol();
            if (local_20 == 5) {
              uVar4 = (ushort)(iVar6 << 8) | (ushort)local_14;
              iVar6 = ftol();
              iVar7 = ftol();
              iVar8 = ftol();
              uVar15 = ftol();
              uVar15 = FUN_00414257(extraout_ECX_01,(int)((ulonglong)uVar15 >> 0x20),(int)uVar15,
                                    iVar8,iVar7,iVar6,uVar4);
              piVar9 = (int *)uVar15;
            }
            else {
              uVar4 = (ushort)(iVar6 << 8) | (ushort)local_14;
              iVar6 = ftol();
              iVar7 = ftol();
              iVar8 = ftol();
              uVar15 = ftol();
              uVar15 = FUN_00413d11(extraout_ECX_00,(int)((ulonglong)uVar15 >> 0x20),(int)uVar15,
                                    iVar8,iVar7,iVar6,uVar4);
              piVar9 = (int *)uVar15;
            }
          }
        }
        local_8 = local_8 + 2;
        iVar13 = iVar13 + 8;
        local_18 = (int *)((int)local_18 + -1);
      } while (local_18 != (int *)0x0);
    }
  }
  else if (piVar9 == (int *)0x7) {
    piVar9 = *(int **)(*param_1 + 0x3c);
    local_20 = *(undefined4 *)(*param_1 + 0x44);
    param_1 = piVar9;
    if (0 < (int)piVar9) {
      do {
        uVar16 = 0xff;
        iVar13 = ftol();
        iVar5 = ftol();
        iVar6 = ftol();
        uVar15 = ftol();
        uVar15 = FUN_00413920(extraout_ECX_02,(int)((ulonglong)uVar15 >> 0x20),(int)uVar15,iVar6,
                              iVar5,iVar13,uVar16);
        piVar9 = (int *)uVar15;
        param_1 = (int *)((int)param_1 + -1);
      } while (param_1 != (int *)0x0);
    }
  }
  else if (piVar9 == (int *)0x8) {
    iVar13 = *param_1;
    local_14 = *(int **)(iVar13 + 0x3c);
    local_20 = *(undefined4 *)(iVar13 + 0x44);
    piVar9 = *(int **)(iVar13 + 0x48);
    local_18 = piVar9;
    if (0 < (int)local_14) {
      do {
        local_1c = ftol();
        local_1c = local_1c << 8;
        uVar4 = ftol();
        uVar4 = (ushort)local_1c | uVar4;
        iVar13 = ftol();
        iVar5 = ftol();
        iVar6 = ftol();
        uVar15 = ftol();
        uVar15 = FUN_00413d11(extraout_ECX_03,(int)((ulonglong)uVar15 >> 0x20),(int)uVar15,iVar6,
                              iVar5,iVar13,uVar4);
        piVar9 = (int *)uVar15;
        local_14 = (int *)((int)local_14 + -1);
      } while (local_14 != (int *)0x0);
    }
  }
  else if ((piVar9 == (int *)0x0) || (piVar9 == (int *)0x1)) {
    FUN_0040b23b(*param_1);
    FUN_0040b364(*param_1);
    iVar13 = *param_1;
    iVar5 = *(int *)(iVar13 + 0x44);
    local_20 = *(int *)(iVar13 + 0x1c);
    if (param_1[7] == 0) {
      iVar6 = *(int *)(iVar13 + 0x10);
    }
    else {
      iVar6 = *(int *)(iVar13 + 0x14);
    }
    local_18 = (int *)param_1[5];
    piVar12 = *(int **)(iVar13 + 0x28);
    piVar9 = *(int **)(iVar13 + 0x2c);
    iVar13 = param_1[8];
    local_14 = piVar9;
    fVar2 = _DAT_0041d1c8;
    fVar3 = _DAT_0041d360;
    if (0 < (int)piVar9) {
      do {
        piVar9 = (int *)(local_20 + *piVar12 * 0xc);
        iVar7 = *piVar9;
        local_5c = *(float *)(iVar5 + iVar7 * 8);
        local_58 = *(undefined4 *)(iVar5 + 4 + iVar7 * 8);
        local_54 = (*(float *)(iVar6 + iVar7 * 0xc) + fVar2) * fVar3;
        local_50 = (*(float *)(iVar6 + iVar7 * 0xc + 4) + fVar2) * fVar3;
        iVar7 = piVar9[1];
        local_34 = *(float *)(iVar5 + iVar7 * 8);
        local_30 = *(float *)(iVar5 + 4 + iVar7 * 8);
        local_2c = (*(float *)(iVar6 + iVar7 * 0xc) + fVar2) * fVar3;
        local_28 = (*(float *)(iVar6 + iVar7 * 0xc + 4) + fVar2) * fVar3;
        iVar7 = piVar9[2];
        local_48 = *(undefined4 *)(iVar5 + iVar7 * 8);
        local_44 = *(undefined4 *)(iVar5 + 4 + iVar7 * 8);
        piVar9 = (int *)(iVar6 + iVar7 * 0xc);
        local_40 = (*(float *)(iVar6 + iVar7 * 0xc) + fVar2) * fVar3;
        local_3c = ((float)piVar9[1] + fVar2) * fVar3;
        if (iVar13 == 0) {
          piVar9 = (int *)FUN_0040d5dc(&local_5c,local_18);
          fVar3 = _DAT_0041d360;
          fVar2 = _DAT_0041d1c8;
        }
        else if (iVar13 == 1) {
          piVar9 = (int *)FUN_0040dfa3();
          fVar3 = _DAT_0041d360;
          fVar2 = _DAT_0041d1c8;
        }
        piVar12 = piVar12 + 1;
        local_14 = (int *)((int)local_14 + -1);
      } while (local_14 != (int *)0x0);
    }
  }
  else if ((piVar9 == (int *)0x2) || (piVar9 == (int *)0x3)) {
    FUN_0040b23b(*param_1);
    FUN_0040b364(*param_1);
    iVar13 = *param_1;
    iVar5 = *(int *)(iVar13 + 0x44);
    iVar6 = *(int *)(iVar13 + 0x48);
    local_20 = *(int *)(iVar13 + 0x1c);
    if (param_1[7] == 2) {
      iVar7 = *(int *)(iVar13 + 0x10);
    }
    else {
      iVar7 = *(int *)(iVar13 + 0x14);
    }
    local_1c = param_1[5];
    local_8 = *(int **)(iVar13 + 0x28);
    piVar9 = *(int **)(iVar13 + 0x2c);
    local_18 = piVar9;
    if (0 < (int)piVar9) {
      do {
        piVar9 = (int *)(local_20 + *local_8 * 0xc);
        iVar13 = *piVar9;
        iVar8 = iVar13 * 8;
        local_74 = *(float *)(iVar8 + iVar5);
        local_70 = *(undefined4 *)(iVar8 + 4 + iVar5);
        local_6c = (*(float *)(iVar7 + iVar13 * 0xc) + _DAT_0041d1c8) * _DAT_0041d360;
        local_68 = (*(float *)(iVar7 + iVar13 * 0xc + 4) + _DAT_0041d1c8) * _DAT_0041d360;
        local_64 = *(undefined4 *)(iVar8 + iVar6);
        local_60 = ((undefined4 *)(iVar8 + iVar6))[1];
        iVar13 = piVar9[1];
        iVar8 = iVar13 * 8;
        local_3c = *(float *)(iVar8 + iVar5);
        local_38 = *(undefined4 *)(iVar8 + 4 + iVar5);
        local_34 = (*(float *)(iVar7 + iVar13 * 0xc) + _DAT_0041d1c8) * _DAT_0041d360;
        local_30 = (*(float *)(iVar7 + iVar13 * 0xc + 4) + _DAT_0041d1c8) * _DAT_0041d360;
        local_2c = *(float *)(iVar8 + iVar6);
        local_28 = (float)((undefined4 *)(iVar8 + iVar6))[1];
        iVar13 = piVar9[2] * 8;
        local_58 = *(undefined4 *)(iVar13 + iVar5);
        local_54 = *(float *)(iVar13 + 4 + iVar5);
        pfVar1 = (float *)(iVar7 + piVar9[2] * 0xc);
        local_50 = (*pfVar1 + _DAT_0041d1c8) * _DAT_0041d360;
        local_4c = (pfVar1[1] + _DAT_0041d1c8) * _DAT_0041d360;
        local_48 = *(undefined4 *)(iVar13 + iVar6);
        local_44 = ((undefined4 *)(iVar13 + iVar6))[1];
        piVar9 = (int *)FUN_0040db5c(&local_74,local_1c);
        local_8 = local_8 + 1;
        local_18 = (int *)((int)local_18 + -1);
      } while (local_18 != (int *)0x0);
    }
  }
  else if (piVar9 == (int *)0x4) {
    FUN_0040b23b(*param_1);
    FUN_0040b364(*param_1);
    iVar13 = *param_1;
    iVar5 = param_1[5];
    iVar6 = *(int *)(iVar13 + 0x44);
    iVar7 = *(int *)(iVar13 + 0x48);
    local_18 = (int *)param_1[8];
    local_20 = *(int *)(iVar13 + 0x1c);
    piVar12 = *(int **)(iVar13 + 0x28);
    piVar9 = *(int **)(iVar13 + 0x2c);
    local_14 = piVar9;
    if (0 < (int)piVar9) {
      do {
        piVar9 = (int *)(local_20 + *piVar12 * 0xc);
        iVar13 = *piVar9 * 8;
        local_5c = *(float *)(iVar13 + iVar6);
        local_58 = *(undefined4 *)(iVar13 + 4 + iVar6);
        local_54 = *(float *)(iVar13 + iVar7);
        local_50 = (float)((undefined4 *)(iVar13 + iVar7))[1];
        iVar13 = piVar9[1] * 8;
        local_34 = *(float *)(iVar13 + iVar6);
        local_30 = *(float *)(iVar13 + 4 + iVar6);
        local_2c = *(float *)(iVar13 + iVar7);
        local_28 = (float)((undefined4 *)(iVar13 + iVar7))[1];
        iVar13 = piVar9[2] * 8;
        local_48 = *(undefined4 *)(iVar13 + iVar6);
        local_44 = *(undefined4 *)(iVar13 + 4 + iVar6);
        local_40 = *(float *)(iVar13 + iVar7);
        local_3c = (float)((undefined4 *)(iVar13 + iVar7))[1];
        if (local_18 == (int *)0x2) {
          piVar9 = (int *)FUN_0040d86f(&local_5c,iVar5);
        }
        else if (local_18 == (int *)0x4) {
          piVar9 = (int *)FUN_0040dfa4(&local_5c,iVar5,0x140);
        }
        else {
          piVar9 = (int *)FUN_0040d5dc(&local_5c,iVar5);
        }
        piVar12 = piVar12 + 1;
        local_14 = (int *)((int)local_14 + -1);
      } while (local_14 != (int *)0x0);
    }
  }
  else if (piVar9 == (int *)0x9) {
    piVar9 = (int *)*param_1;
    local_18 = (int *)piVar9[0x14];
    local_10 = *piVar9;
    local_8 = (int *)param_1[5];
    iVar13 = *(int *)(DAT_0041f1f0 + 8);
    local_14 = (int *)param_1[8];
    iVar5 = piVar9[3];
    if (iVar5 == 0) {
      iVar5 = 0;
      if (0 < local_10) {
        do {
          fVar2 = *(float *)((int)local_18 + iVar5 * 4) * (float)_DAT_0041d598;
          piVar9 = (int *)CONCAT22((short)((uint)local_18 >> 0x10),
                                   (ushort)(fVar2 < _DAT_0041d1c8) << 8 |
                                   (ushort)(NAN(fVar2) || NAN(_DAT_0041d1c8)) << 10 |
                                   (ushort)(fVar2 == _DAT_0041d1c8) << 0xe);
          if (fVar2 >= _DAT_0041d1c8 && (fVar2 == _DAT_0041d1c8) == 0) {
            if (local_14 == (int *)0x3) {
              uVar16 = ~*(uint *)(DAT_0041f208 + iVar5 * 4) & 0xffffff;
              piVar9 = local_8;
              iVar6 = iVar13;
              uVar10 = ftol();
              uVar11 = ftol();
              uVar15 = ftol();
              uVar15 = FUN_00415702(extraout_ECX_04,(int)((ulonglong)uVar15 >> 0x20),(uint)uVar15,
                                    uVar11,uVar10,uVar16,piVar9,iVar6);
              piVar9 = (int *)uVar15;
            }
            else {
              piVar9 = local_8;
              iVar6 = iVar13;
              uVar16 = ftol();
              uVar10 = ftol();
              uVar15 = ftol();
              uVar15 = FUN_0041479c(extraout_ECX_05,(int)((ulonglong)uVar15 >> 0x20),(uint)uVar15,
                                    uVar10,uVar16,piVar9,iVar6);
              piVar9 = (int *)uVar15;
            }
          }
          iVar5 = iVar5 + 1;
        } while (iVar5 < local_10);
      }
    }
    else {
      iVar6 = 0;
      if (0 < local_10) {
        do {
          if (*(char *)(iVar5 + iVar6) != '\0') {
            fVar2 = *(float *)((int)local_18 + iVar6 * 4) * (float)_DAT_0041d598;
            piVar9 = (int *)CONCAT22((short)((uint)local_18 >> 0x10),
                                     (ushort)(fVar2 < _DAT_0041d1c8) << 8 |
                                     (ushort)(NAN(fVar2) || NAN(_DAT_0041d1c8)) << 10 |
                                     (ushort)(fVar2 == _DAT_0041d1c8) << 0xe);
            if (fVar2 >= _DAT_0041d1c8 && (fVar2 == _DAT_0041d1c8) == 0) {
              if (local_14 == (int *)0x3) {
                uVar16 = ~*(uint *)(DAT_0041f208 + iVar6 * 4) & 0xffffff;
                piVar9 = local_8;
                iVar7 = iVar13;
                uVar10 = ftol();
                uVar11 = ftol();
                uVar15 = ftol();
                uVar15 = FUN_00415702(extraout_ECX_06,(int)((ulonglong)uVar15 >> 0x20),(uint)uVar15,
                                      uVar11,uVar10,uVar16,piVar9,iVar7);
                piVar9 = (int *)uVar15;
              }
              else {
                piVar9 = local_8;
                iVar7 = iVar13;
                uVar16 = ftol();
                uVar10 = ftol();
                uVar15 = ftol();
                uVar15 = FUN_0041479c(extraout_ECX_07,(int)((ulonglong)uVar15 >> 0x20),(uint)uVar15,
                                      uVar10,uVar16,piVar9,iVar7);
                piVar9 = (int *)uVar15;
              }
            }
          }
          iVar6 = iVar6 + 1;
        } while (iVar6 < local_10);
      }
    }
  }
  return piVar9;
}


// ==== FUN_0040bd06 @ 0040bd06 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040bd06(int *param_1,float param_2)

{
  int *piVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  int iVar6;
  uint uVar7;
  uint uVar8;
  uint uVar9;
  undefined4 extraout_ECX;
  undefined4 extraout_ECX_00;
  undefined4 extraout_ECX_01;
  undefined4 extraout_ECX_02;
  int iVar10;
  int iVar11;
  undefined8 uVar12;
  int iVar13;
  int iVar14;
  
  if (param_1[7] == 9) {
    piVar1 = (int *)*param_1;
    iVar2 = piVar1[0x14];
    iVar3 = *piVar1;
    iVar4 = param_1[5];
    iVar5 = param_1[8];
    iVar6 = *(int *)(DAT_0041f1f0 + 8);
    iVar11 = piVar1[3];
    if (iVar11 == 0) {
      iVar11 = 0;
      if (0 < iVar3) {
        do {
          if (_DAT_0041d1c8 < param_2 * *(float *)(iVar2 + iVar11 * 4)) {
            if (iVar5 == 3) {
              uVar7 = ~*(uint *)(DAT_0041f208 + iVar11 * 4) & 0xffffff;
              iVar10 = iVar4;
              iVar13 = iVar6;
              uVar8 = ftol();
              uVar9 = ftol();
              uVar12 = ftol();
              FUN_00415702(extraout_ECX,(int)((ulonglong)uVar12 >> 0x20),(uint)uVar12,uVar9,uVar8,
                           uVar7,iVar10,iVar13);
            }
            else {
              iVar10 = iVar4;
              iVar13 = iVar6;
              uVar7 = ftol();
              uVar8 = ftol();
              uVar12 = ftol();
              FUN_0041479c(extraout_ECX_00,(int)((ulonglong)uVar12 >> 0x20),(uint)uVar12,uVar8,uVar7
                           ,iVar10,iVar13);
            }
          }
          iVar11 = iVar11 + 1;
        } while (iVar11 < iVar3);
      }
    }
    else {
      iVar10 = 0;
      if (0 < iVar3) {
        do {
          if ((*(char *)(iVar11 + iVar10) != '\0') &&
             (_DAT_0041d1c8 < param_2 * *(float *)(iVar2 + iVar10 * 4))) {
            if (iVar5 == 3) {
              uVar7 = ~*(uint *)(DAT_0041f208 + iVar10 * 4) & 0xffffff;
              iVar13 = iVar4;
              iVar14 = iVar6;
              uVar8 = ftol();
              uVar9 = ftol();
              uVar12 = ftol();
              FUN_00415702(extraout_ECX_01,(int)((ulonglong)uVar12 >> 0x20),(uint)uVar12,uVar9,uVar8
                           ,uVar7,iVar13,iVar14);
            }
            else {
              iVar13 = iVar4;
              iVar14 = iVar6;
              uVar7 = ftol();
              uVar8 = ftol();
              uVar12 = ftol();
              FUN_0041479c(extraout_ECX_02,(int)((ulonglong)uVar12 >> 0x20),(uint)uVar12,uVar8,uVar7
                           ,iVar13,iVar14);
            }
          }
          iVar10 = iVar10 + 1;
        } while (iVar10 < iVar3);
      }
    }
  }
  return;
}


// ==== FUN_0040bec7 @ 0040bec7 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040bec7(int *param_1,float param_2)

{
  int iVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  uint uVar6;
  uint uVar7;
  uint uVar8;
  undefined4 extraout_ECX;
  undefined4 extraout_ECX_00;
  undefined4 extraout_ECX_01;
  undefined8 uVar9;
  int iVar10;
  int iVar11;
  int local_10;
  int local_8;
  
  if (param_1[7] == 9) {
    iVar1 = param_1[5];
    iVar2 = *(int *)*param_1;
    iVar3 = ((int *)*param_1)[0x14];
    local_10 = 0;
    iVar4 = *(int *)(DAT_0041f1f0 + 8);
    iVar5 = param_1[8];
    if (0 < iVar2) {
      local_8 = 0;
      do {
        if ((_DAT_0041d2c0 < *(float *)(*(int *)(*param_1 + 8) + 8 + local_8)) &&
           (_DAT_0041d1c8 < param_2 * *(float *)(local_10 * 4 + iVar3))) {
          if (iVar5 == 3) {
            uVar6 = ~*(uint *)(local_10 * 4 + DAT_0041f208) & 0xffffff;
            iVar10 = iVar1;
            iVar11 = iVar4;
            uVar7 = ftol();
            uVar8 = ftol();
            uVar9 = ftol();
            FUN_00415702(extraout_ECX,(int)((ulonglong)uVar9 >> 0x20),(uint)uVar9,uVar8,uVar7,uVar6,
                         iVar10,iVar11);
          }
          else if (iVar5 == 6) {
            iVar10 = iVar1;
            iVar11 = iVar4;
            uVar6 = ftol();
            uVar7 = ftol();
            uVar9 = ftol();
            FUN_00414b2f(extraout_ECX_00,(int)((ulonglong)uVar9 >> 0x20),(uint)uVar9,uVar7,uVar6,
                         iVar10,iVar11);
          }
          else {
            iVar10 = iVar1;
            iVar11 = iVar4;
            uVar6 = ftol();
            uVar7 = ftol();
            uVar9 = ftol();
            FUN_0041479c(extraout_ECX_01,(int)((ulonglong)uVar9 >> 0x20),(uint)uVar9,uVar7,uVar6,
                         iVar10,iVar11);
          }
        }
        local_8 = local_8 + 0xc;
        local_10 = local_10 + 1;
      } while (local_10 < iVar2);
    }
  }
  return;
}


// ==== FUN_0040c01b @ 0040c01b ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040c01b(int *param_1,int param_2,float param_3)

{
  int iVar1;
  int iVar2;
  int *piVar3;
  int iVar4;
  int iVar5;
  uint uVar6;
  uint uVar7;
  undefined4 extraout_ECX;
  undefined4 extraout_ECX_00;
  undefined8 uVar8;
  char cVar9;
  int local_18;
  float *local_8;
  
  piVar3 = param_1;
  if (param_1[7] == 9) {
    iVar1 = param_1[5];
    local_18 = *(int *)*param_1;
    iVar2 = *(int *)(DAT_0041f1f0 + 8);
    local_8 = (float *)((int *)*param_1)[0x14];
    if (0 < local_18) {
      param_1 = (int *)0x0;
      do {
        if ((_DAT_0041d2c0 < *(float *)(*(int *)(*piVar3 + 8) + 8 + (int)param_1)) &&
           (_DAT_0041d1c8 < param_3 * *local_8)) {
          iVar4 = ftol();
          iVar5 = ftol();
          cVar9 = *(char *)(iVar5 + param_2 + iVar4 * 0x140);
          if (cVar9 == '\0') {
            iVar4 = iVar1;
            iVar5 = iVar2;
            uVar6 = ftol();
            uVar7 = ftol();
            uVar8 = ftol();
            FUN_0041479c(extraout_ECX,(int)((ulonglong)uVar8 >> 0x20),(uint)uVar8,uVar7,uVar6,iVar4,
                         iVar5);
          }
          else if (cVar9 != -1) {
            iVar4 = iVar1;
            iVar5 = iVar2;
            uVar6 = ftol();
            uVar7 = ftol();
            uVar8 = ftol();
            FUN_00414ec2(extraout_ECX_00,(int)((ulonglong)uVar8 >> 0x20),(uint)uVar8,uVar7,uVar6,
                         cVar9,iVar4,iVar5);
          }
        }
        param_1 = param_1 + 3;
        local_8 = local_8 + 1;
        local_18 = local_18 + -1;
      } while (local_18 != 0);
    }
  }
  return;
}


// ==== FUN_0040c14f @ 0040c14f ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040c14f(int *param_1,float param_2)

{
  int iVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  uint uVar6;
  uint uVar7;
  uint uVar8;
  undefined4 extraout_ECX;
  undefined4 extraout_ECX_00;
  undefined4 extraout_ECX_01;
  undefined8 uVar9;
  int iVar10;
  int iVar11;
  int local_14;
  int local_c;
  
  if (param_1[7] == 9) {
    iVar1 = param_1[5];
    iVar2 = *(int *)*param_1;
    iVar3 = ((int *)*param_1)[0x14];
    local_14 = 0;
    iVar4 = *(int *)(DAT_0041f1f0 + 8);
    iVar5 = param_1[8];
    if (0 < iVar2) {
      local_c = 0;
      do {
        if ((*(float *)(*(int *)(*param_1 + 8) + 8 + local_c) < _DAT_0041d2c0) &&
           (_DAT_0041d1c8 < param_2 * *(float *)(local_14 * 4 + iVar3))) {
          if (iVar5 == 3) {
            uVar6 = ~*(uint *)(local_14 * 4 + DAT_0041f208) & 0xffffff;
            iVar10 = iVar1;
            iVar11 = iVar4;
            uVar7 = ftol();
            uVar8 = ftol();
            uVar9 = ftol();
            FUN_00415702(extraout_ECX,(int)((ulonglong)uVar9 >> 0x20),(uint)uVar9,uVar8,uVar7,uVar6,
                         iVar10,iVar11);
          }
          if (iVar5 == 6) {
            iVar10 = iVar1;
            iVar11 = iVar4;
            uVar6 = ftol();
            uVar7 = ftol();
            uVar9 = ftol();
            FUN_00414b2f(extraout_ECX_00,(int)((ulonglong)uVar9 >> 0x20),(uint)uVar9,uVar7,uVar6,
                         iVar10,iVar11);
          }
          else {
            iVar10 = iVar1;
            iVar11 = iVar4;
            uVar6 = ftol();
            uVar7 = ftol();
            uVar9 = ftol();
            FUN_0041479c(extraout_ECX_01,(int)((ulonglong)uVar9 >> 0x20),(uint)uVar9,uVar7,uVar6,
                         iVar10,iVar11);
          }
        }
        local_c = local_c + 0xc;
        local_14 = local_14 + 1;
      } while (local_14 < iVar2);
    }
  }
  return;
}


// ==== FUN_0040c2a6 @ 0040c2a6 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040c2a6(int *param_1)

{
  int *piVar1;
  int iVar2;
  float fVar3;
  float fVar4;
  int *piVar5;
  int iVar6;
  int iVar7;
  float local_50;
  undefined4 local_4c;
  float local_48;
  float local_44;
  undefined4 local_3c;
  undefined4 local_38;
  float local_34;
  float local_30;
  undefined4 local_28;
  undefined4 local_24;
  float local_20;
  float local_1c;
  int local_14;
  int local_10;
  int local_c;
  int local_8;
  
  piVar5 = param_1;
  if ((param_1[7] == 0) || (param_1[7] == 1)) {
    FUN_0040b23b(*param_1);
    FUN_0040b364(*param_1);
    iVar6 = *param_1;
    iVar2 = *(int *)(iVar6 + 0x44);
    local_14 = *(int *)(iVar6 + 0x1c);
    if (param_1[7] == 0) {
      iVar7 = *(int *)(iVar6 + 0x10);
    }
    else {
      iVar7 = *(int *)(iVar6 + 0x14);
    }
    local_10 = *(int *)(iVar6 + 0x28);
    param_1 = (int *)0x0;
    local_c = piVar5[5];
    local_8 = piVar5[8];
    fVar3 = _DAT_0041d1c8;
    fVar4 = _DAT_0041d360;
    if (0 < *(int *)(iVar6 + 0x2c)) {
      do {
        if (*(int *)(*(int *)(iVar6 + 0x24) + (int)param_1 * 4) < 0) {
          piVar1 = (int *)(local_14 + *(int *)((int)param_1 * 4 + local_10) * 0xc);
          iVar6 = *piVar1;
          local_50 = *(float *)(iVar2 + iVar6 * 8);
          local_4c = *(undefined4 *)(iVar2 + 4 + iVar6 * 8);
          local_48 = (*(float *)(iVar7 + iVar6 * 0xc) + fVar3) * fVar4;
          local_44 = (*(float *)(iVar7 + iVar6 * 0xc + 4) + fVar3) * fVar4;
          iVar6 = piVar1[1];
          local_28 = *(undefined4 *)(iVar2 + iVar6 * 8);
          local_24 = *(undefined4 *)(iVar2 + 4 + iVar6 * 8);
          local_20 = (*(float *)(iVar7 + iVar6 * 0xc) + fVar3) * fVar4;
          local_1c = (*(float *)(iVar7 + iVar6 * 0xc + 4) + fVar3) * fVar4;
          iVar6 = piVar1[2];
          local_3c = *(undefined4 *)(iVar2 + iVar6 * 8);
          local_38 = *(undefined4 *)(iVar2 + 4 + iVar6 * 8);
          local_34 = (*(float *)(iVar7 + iVar6 * 0xc) + fVar3) * fVar4;
          local_30 = (*(float *)(iVar7 + iVar6 * 0xc + 4) + fVar3) * fVar4;
          if (local_8 == 0) {
            FUN_0040d5dc(&local_50,local_c);
            fVar4 = _DAT_0041d360;
            fVar3 = _DAT_0041d1c8;
          }
          else if (local_8 == 1) {
            FUN_0040dfa3();
            fVar4 = _DAT_0041d360;
            fVar3 = _DAT_0041d1c8;
          }
        }
        param_1 = (int *)((int)param_1 + 1);
        iVar6 = *piVar5;
      } while ((int)param_1 < *(int *)(iVar6 + 0x2c));
    }
  }
  return;
}


// ==== FUN_0040c40c @ 0040c40c ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040c40c(int *param_1)

{
  int *piVar1;
  int iVar2;
  float fVar3;
  float fVar4;
  int *piVar5;
  int iVar6;
  int iVar7;
  float local_50;
  undefined4 local_4c;
  float local_48;
  float local_44;
  undefined4 local_3c;
  undefined4 local_38;
  float local_34;
  float local_30;
  undefined4 local_28;
  undefined4 local_24;
  float local_20;
  float local_1c;
  int local_14;
  int local_10;
  int local_c;
  int local_8;
  
  piVar5 = param_1;
  if ((param_1[7] == 0) || (param_1[7] == 1)) {
    FUN_0040b23b(*param_1);
    FUN_0040b364(*param_1);
    iVar6 = *param_1;
    iVar2 = *(int *)(iVar6 + 0x44);
    local_14 = *(int *)(iVar6 + 0x1c);
    if (param_1[7] == 0) {
      iVar7 = *(int *)(iVar6 + 0x10);
    }
    else {
      iVar7 = *(int *)(iVar6 + 0x14);
    }
    local_10 = *(int *)(iVar6 + 0x28);
    param_1 = (int *)0x0;
    local_c = piVar5[5];
    local_8 = piVar5[8];
    fVar3 = _DAT_0041d1c8;
    fVar4 = _DAT_0041d360;
    if (0 < *(int *)(iVar6 + 0x2c)) {
      do {
        if (0 < *(int *)(*(int *)(iVar6 + 0x24) + (int)param_1 * 4)) {
          piVar1 = (int *)(local_14 + *(int *)((int)param_1 * 4 + local_10) * 0xc);
          iVar6 = *piVar1;
          local_50 = *(float *)(iVar2 + iVar6 * 8);
          local_4c = *(undefined4 *)(iVar2 + 4 + iVar6 * 8);
          local_48 = (*(float *)(iVar7 + iVar6 * 0xc) + fVar3) * fVar4;
          local_44 = (*(float *)(iVar7 + iVar6 * 0xc + 4) + fVar3) * fVar4;
          iVar6 = piVar1[1];
          local_28 = *(undefined4 *)(iVar2 + iVar6 * 8);
          local_24 = *(undefined4 *)(iVar2 + 4 + iVar6 * 8);
          local_20 = (*(float *)(iVar7 + iVar6 * 0xc) + fVar3) * fVar4;
          local_1c = (*(float *)(iVar7 + iVar6 * 0xc + 4) + fVar3) * fVar4;
          iVar6 = piVar1[2];
          local_3c = *(undefined4 *)(iVar2 + iVar6 * 8);
          local_38 = *(undefined4 *)(iVar2 + 4 + iVar6 * 8);
          local_34 = (*(float *)(iVar7 + iVar6 * 0xc) + fVar3) * fVar4;
          local_30 = (*(float *)(iVar7 + iVar6 * 0xc + 4) + fVar3) * fVar4;
          if (local_8 == 0) {
            FUN_0040d5dc(&local_50,local_c);
            fVar4 = _DAT_0041d360;
            fVar3 = _DAT_0041d1c8;
          }
          else if (local_8 == 1) {
            FUN_0040dfa3();
            fVar4 = _DAT_0041d360;
            fVar3 = _DAT_0041d1c8;
          }
        }
        param_1 = (int *)((int)param_1 + 1);
        iVar6 = *piVar5;
      } while ((int)param_1 < *(int *)(iVar6 + 0x2c));
    }
  }
  return;
}


// ==== FUN_0040c572 @ 0040c572 ====

void __cdecl FUN_0040c572(int *param_1)

{
  int *piVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  int *piVar5;
  float local_44;
  undefined4 local_40;
  undefined4 local_3c;
  undefined4 local_30;
  undefined4 local_2c;
  undefined4 local_28;
  undefined4 local_1c;
  undefined4 local_18;
  undefined4 local_14;
  int local_8;
  
  FUN_0040b23b(*param_1);
  FUN_0040b364(*param_1);
  iVar4 = *param_1;
  local_8 = *(int *)(iVar4 + 0x1c);
  iVar2 = *(int *)(iVar4 + 0x44);
  iVar3 = *(int *)(iVar4 + 0x48);
  piVar5 = *(int **)(iVar4 + 0x28);
  param_1 = *(int **)(iVar4 + 0x2c);
  if (0 < (int)param_1) {
    do {
      piVar1 = (int *)(local_8 + *piVar5 * 0xc);
      iVar4 = *piVar1 * 8;
      local_44 = *(float *)(iVar4 + iVar2);
      local_40 = *(undefined4 *)(iVar4 + 4 + iVar2);
      local_3c = *(undefined4 *)(iVar4 + iVar3);
      iVar4 = piVar1[1] * 8;
      local_1c = *(undefined4 *)(iVar4 + iVar2);
      local_18 = *(undefined4 *)(iVar4 + 4 + iVar2);
      local_14 = *(undefined4 *)(iVar4 + iVar3);
      iVar4 = piVar1[2] * 8;
      local_30 = *(undefined4 *)(iVar4 + iVar2);
      local_2c = *(undefined4 *)(iVar4 + 4 + iVar2);
      local_28 = *(undefined4 *)(iVar4 + iVar3);
      FUN_0040e251(&local_44);
      piVar5 = piVar5 + 1;
      param_1 = (int *)((int)param_1 + -1);
    } while (param_1 != (int *)0x0);
  }
  return;
}


// ==== FUN_0040c615 @ 0040c615 ====

void __cdecl FUN_0040c615(int *param_1,int param_2,int param_3)

{
  float fVar1;
  float fVar2;
  float fVar3;
  void *pvVar4;
  int iVar5;
  float *pfVar6;
  int iVar7;
  float local_10;
  float local_c;
  float local_8;
  
  if (param_1[0x12] == 0) {
    pvVar4 = operator_new(*param_1 << 3);
    param_1[0x12] = (int)pvVar4;
  }
  pfVar6 = (float *)param_1[1];
  iVar5 = *param_1;
  local_c = *pfVar6;
  fVar1 = pfVar6[1];
  iVar7 = iVar5;
  local_10 = fVar1;
  local_8 = local_c;
  if (0 < iVar5) {
    do {
      fVar2 = *pfVar6;
      fVar3 = pfVar6[1];
      if (fVar2 < local_8) {
        local_8 = fVar2;
      }
      if (local_c < fVar2) {
        local_c = fVar2;
      }
      if (fVar3 < fVar1) {
        fVar1 = fVar3;
      }
      if (local_10 < fVar3) {
        local_10 = fVar3;
      }
      pfVar6 = pfVar6 + 3;
      iVar7 = iVar7 + -1;
    } while (iVar7 != 0);
  }
  iVar7 = 0;
  if (0 < iVar5) {
    iVar5 = 0;
    do {
      pfVar6 = (float *)(param_1[1] + iVar5);
      iVar5 = iVar5 + 0xc;
      *(float *)(param_1[0x12] + iVar7 * 8) =
           (*pfVar6 - local_8) * ((float)param_2 / (local_c - local_8));
      iVar7 = iVar7 + 1;
      *(float *)(param_1[0x12] + -4 + iVar7 * 8) =
           (float)param_3 -
           (*(float *)(param_1[1] + -8 + iVar5) - fVar1) * ((float)param_3 / (local_10 - fVar1));
    } while (iVar7 < *param_1);
  }
  return;
}


// ==== FUN_0040c6ee @ 0040c6ee ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040c6ee(int *param_1)

{
  int *piVar1;
  float fVar2;
  int *piVar3;
  void *pvVar4;
  float *pfVar5;
  int iVar6;
  int iVar7;
  int *local_8;
  
  piVar3 = param_1;
  if (param_1[0x12] == 0) {
    pvVar4 = operator_new(*param_1 << 3);
    param_1[0x12] = (int)pvVar4;
  }
  pfVar5 = (float *)(param_1[1] + 8);
  local_8 = (int *)*pfVar5;
  iVar6 = *param_1;
  iVar7 = iVar6;
  param_1 = local_8;
  if (0 < iVar6) {
    do {
      piVar1 = (int *)*pfVar5;
      if ((float)piVar1 < (float)param_1) {
        param_1 = piVar1;
      }
      if ((float)local_8 < (float)piVar1) {
        local_8 = piVar1;
      }
      pfVar5 = pfVar5 + 3;
      iVar7 = iVar7 + -1;
    } while (iVar7 != 0);
  }
  iVar7 = 0;
  fVar2 = _DAT_0041d5a0 / ((float)local_8 - (float)param_1);
  if (0 < iVar6) {
    iVar6 = 0;
    do {
      iVar6 = iVar6 + 0xc;
      *(float *)(piVar3[0x12] + iVar7 * 8) =
           (*(float *)(piVar3[1] + -4 + iVar6) - (float)param_1) * fVar2 + _DAT_0041d1c8;
      iVar7 = iVar7 + 1;
    } while (iVar7 < *piVar3);
  }
  return;
}


// ==== FUN_0040c780 @ 0040c780 ====

void __cdecl FUN_0040c780(int *param_1)

{
  int *piVar1;
  void *pvVar2;
  int iVar3;
  
  piVar1 = param_1;
  if (param_1[0x12] == 0) {
    pvVar2 = operator_new(*param_1 << 3);
    param_1[0x12] = (int)pvVar2;
  }
  iVar3 = 0;
  if (0 < *param_1) {
    do {
      param_1 = (int *)ftol();
      if ((int)param_1 < 0) {
        param_1 = (int *)0x0;
      }
      *(float *)(piVar1[0x12] + iVar3 * 8) = (float)(int)param_1;
      iVar3 = iVar3 + 1;
    } while (iVar3 < *piVar1);
  }
  return;
}


// ==== FUN_0040c7f1 @ 0040c7f1 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040c7f1(int *param_1,float param_2)

{
  float fVar1;
  void *pvVar2;
  float *pfVar3;
  float *pfVar4;
  int iVar5;
  float10 fVar6;
  float10 fVar7;
  float10 fVar8;
  
  if (param_1[0x12] == 0) {
    pvVar2 = operator_new(*param_1 << 3);
    param_1[0x12] = (int)pvVar2;
  }
  pfVar4 = (float *)param_1[0x12];
  iVar5 = *param_1;
  if (0 < iVar5) {
    pfVar3 = (float *)(param_1[1] + 4);
    do {
      fVar6 = (float10)_DAT_0041f190;
      fVar7 = (float10)fsin(fVar6 * (float10)_DAT_0041d5b8 + (float10)param_2 * (float10)pfVar3[1]);
      fVar8 = (float10)fsin(fVar6 * (float10)_DAT_0041d300 + (float10)param_2 * (float10)pfVar3[-1])
      ;
      fVar1 = *pfVar3;
      pfVar3 = pfVar3 + 3;
      fVar6 = (float10)fsin(fVar6 * (float10)_DAT_0041d2e8 + (float10)param_2 * (float10)fVar1);
      *pfVar4 = (float)((fVar6 * fVar8 * fVar7 + (float10)_DAT_0041d1b0) * (float10)_DAT_0041d5b0);
      pfVar4 = pfVar4 + 2;
      iVar5 = iVar5 + -1;
    } while (iVar5 != 0);
  }
  return;
}


// ==== FUN_0040c877 @ 0040c877 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040c877(int *param_1,float param_2)

{
  void *pvVar1;
  float *pfVar2;
  float *pfVar3;
  int iVar4;
  float10 fVar5;
  float10 fVar6;
  float10 fVar7;
  float10 fVar8;
  float10 fVar9;
  float10 fVar10;
  float10 fVar11;
  float10 fVar12;
  
  if (param_1[0x12] == 0) {
    pvVar1 = operator_new(*param_1 << 3);
    param_1[0x12] = (int)pvVar1;
  }
  fVar5 = (float10)_DAT_0041d4b8;
  fVar6 = (float10)_DAT_0041f190;
  pfVar3 = (float *)param_1[0x12];
  iVar4 = *param_1;
  fVar7 = (float10)fcos(fVar6 * (float10)_DAT_0041d4b0);
  fVar7 = (float10)fsin(fVar6 * (float10)_DAT_0041d4a8 + fVar7);
  fVar8 = (float10)fsin(fVar6 * (float10)_DAT_0041d498);
  fVar8 = (float10)fcos(fVar6 * (float10)_DAT_0041d4a0 - fVar8);
  fVar9 = (float10)fcos(fVar6 * (float10)_DAT_0041d490);
  fVar6 = (float10)fsin(fVar6 * (float10)_DAT_0041d488 + fVar9);
  if (0 < iVar4) {
    fVar9 = (float10)_DAT_0041d288;
    pfVar2 = (float *)(param_1[2] + 4);
    do {
      fVar10 = (float10)pfVar2[1] - fVar6 * fVar5;
      fVar11 = (float10)*pfVar2 - (float10)(float)(fVar8 * fVar5);
      fVar12 = (float10)pfVar2[-1] - (float10)(float)(fVar7 * fVar5);
      fVar10 = SQRT(fVar11 * fVar11 + fVar10 * fVar10 + fVar12 * fVar12) * (float10)param_2;
      if (fVar9 < fVar10) {
        fVar10 = fVar9;
      }
      pfVar2 = pfVar2 + 3;
      *pfVar3 = (float)(fVar9 - fVar10);
      pfVar3 = pfVar3 + 2;
      iVar4 = iVar4 + -1;
    } while (iVar4 != 0);
  }
  return;
}


// ==== FUN_0040c959 @ 0040c959 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040c959(int *param_1)

{
  int iVar1;
  float fVar2;
  float fVar3;
  int iVar4;
  int *piVar5;
  int *piVar6;
  int iVar7;
  int iVar8;
  
  piVar5 = param_1;
  iVar7 = param_1[1];
  if (0 < param_1[6]) {
    piVar6 = (int *)(param_1[7] + 4);
    param_1 = (int *)param_1[6];
    do {
      iVar8 = piVar6[-1];
      iVar4 = *piVar6;
      fVar2 = *(float *)(iVar7 + iVar4 * 0xc);
      fVar3 = *(float *)(iVar7 + 4 + iVar4 * 0xc);
      if ((*(float *)(iVar7 + iVar8 * 0xc) - fVar2) *
          (*(float *)(iVar7 + piVar6[1] * 0xc + 4) - fVar3) -
          (*(float *)(iVar7 + 4 + iVar8 * 0xc) - fVar3) *
          (*(float *)(iVar7 + piVar6[1] * 0xc) - fVar2) < _DAT_0041d2c0) {
        piVar6[-1] = iVar4;
        *piVar6 = iVar8;
      }
      piVar6 = piVar6 + 3;
      param_1 = (int *)((int)param_1 + -1);
    } while (param_1 != (int *)0x0);
  }
  iVar7 = 0;
  iVar8 = 0;
  if (0 < *piVar5) {
    do {
      iVar8 = iVar8 + 1;
      iVar4 = iVar7 + 4;
      iVar1 = iVar7 + 4;
      iVar7 = iVar7 + 0xc;
      *(float *)(iVar1 + piVar5[1]) = *(float *)(iVar4 + piVar5[1]) * (float)_DAT_0041d5c0;
    } while (iVar8 < *piVar5);
  }
  return;
}


// ==== FUN_0040ca09 @ 0040ca09 ====

void __cdecl FUN_0040ca09(int param_1)

{
  undefined4 uVar1;
  undefined4 *puVar2;
  int iVar3;
  
  puVar2 = *(undefined4 **)(param_1 + 0x1c);
  iVar3 = *(int *)(param_1 + 0x18);
  if (0 < iVar3) {
    do {
      uVar1 = *puVar2;
      *puVar2 = puVar2[1];
      puVar2[1] = uVar1;
      puVar2 = puVar2 + 3;
      iVar3 = iVar3 + -1;
    } while (iVar3 != 0);
  }
  return;
}


// ==== FUN_0040ca2a @ 0040ca2a ====

int * __cdecl FUN_0040ca2a(int *param_1)

{
  int *piVar1;
  int iVar2;
  int iVar3;
  int *piVar4;
  int *piVar5;
  int *piVar6;
  int *local_10;
  int *local_c;
  
  piVar5 = (int *)(*param_1 >> 1);
  piVar1 = operator_new((int)piVar5 << 2);
  piVar4 = piVar5;
  piVar6 = piVar1;
  if (0 < (int)piVar5) {
    for (; piVar4 != (int *)0x0; piVar4 = (int *)((int)piVar4 + -1)) {
      *piVar6 = 0;
      piVar6 = piVar6 + 1;
    }
  }
  local_10 = piVar5;
  local_c = piVar1;
  if (0 < (int)piVar5) {
    do {
      param_1 = piVar5;
      if ((int)piVar5 < (int)piVar5 * 2) {
        do {
          iVar2 = ftol();
          iVar3 = ftol();
          if (iVar3 == iVar2) {
            iVar2 = ftol();
            iVar3 = ftol();
            if (iVar2 == iVar3) {
              *local_c = (int)param_1;
            }
          }
          param_1 = (int *)((int)param_1 + 1);
        } while ((int)param_1 < (int)piVar5 * 2);
      }
      local_10 = (int *)((int)local_10 + -1);
      local_c = local_c + 1;
    } while (local_10 != (int *)0x0);
  }
  return piVar1;
}


// ==== FUN_0040cad8 @ 0040cad8 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

int * __cdecl FUN_0040cad8(int param_1,int *param_2,float param_3)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  void *pvVar6;
  void *pvVar7;
  int *piVar8;
  int *piVar9;
  int iVar10;
  int iVar11;
  undefined4 *puVar12;
  int iVar13;
  int iVar14;
  int local_c;
  
  iVar13 = param_1 * (int)param_2;
  local_c = (int)param_2 + -1;
  iVar14 = (param_1 + -1) * (int)param_2 + local_c * param_1;
  pvVar6 = operator_new(iVar13 * 0xc);
  pvVar7 = operator_new(iVar14 * 8);
  iVar10 = 0;
  fVar1 = (float)-(int)param_2 * param_3 * _DAT_0041d5c8;
  fVar2 = (float)(int)param_2 * param_3 * _DAT_0041d5c8;
  if (fVar1 < fVar2) {
    fVar3 = (float)-param_1 * param_3 * _DAT_0041d5c8;
    fVar4 = (float)param_1 * param_3 * _DAT_0041d5c8;
    do {
      if (fVar3 < fVar4) {
        puVar12 = (undefined4 *)((int)pvVar6 + iVar10 * 0xc + 8);
        fVar5 = fVar3;
        do {
          puVar12[-2] = fVar5;
          iVar10 = iVar10 + 1;
          puVar12[-1] = fVar1;
          *puVar12 = 0xc2480000;
          puVar12 = puVar12 + 3;
          fVar5 = fVar5 + param_3;
        } while (fVar5 < fVar4);
      }
      fVar1 = fVar1 + param_3;
    } while (fVar1 < fVar2);
  }
  iVar10 = 0;
  if (0 < (int)param_2) {
    param_3 = 1.4013e-45;
    do {
      if (0 < param_1 + -1) {
        piVar9 = (int *)((int)pvVar7 + iVar10 * 8);
        iVar10 = iVar10 + param_1 + -1;
        iVar11 = 0;
        do {
          *piVar9 = (int)param_3 + -1 + iVar11;
          piVar9[1] = (int)param_3 + iVar11;
          piVar9 = piVar9 + 2;
          iVar11 = iVar11 + 1;
        } while (iVar11 < param_1 + -1);
      }
      param_3 = (float)((int)param_3 + param_1);
      param_2 = (int *)((int)param_2 + -1);
    } while (param_2 != (int *)0x0);
  }
  if (0 < local_c) {
    param_3 = 0.0;
    param_2 = (int *)((int)pvVar7 + iVar10 * 8);
    do {
      if (0 < param_1) {
        piVar9 = param_2 + param_1 * 2;
        iVar10 = 0;
        piVar8 = param_2;
        do {
          *piVar8 = (int)param_3 + iVar10;
          iVar11 = (int)param_3 + param_1 + iVar10;
          iVar10 = iVar10 + 1;
          piVar8[1] = iVar11;
          piVar8 = piVar8 + 2;
          param_2 = piVar9;
        } while (iVar10 < param_1);
      }
      param_3 = (float)((int)param_3 + param_1);
      local_c = local_c + -1;
    } while (local_c != 0);
  }
  piVar9 = operator_new(0x54);
  *piVar9 = iVar13;
  piVar9[1] = (int)pvVar6;
  pvVar6 = operator_new(iVar13 * 0xc);
  piVar9[2] = (int)pvVar6;
  piVar9[0x10] = (int)pvVar7;
  piVar9[0xf] = iVar14;
  pvVar6 = operator_new(iVar13 * 8);
  piVar9[0x11] = (int)pvVar6;
  piVar9[3] = 0;
  piVar9[0x14] = 0;
  piVar9[0x12] = 0;
  return piVar9;
}


// ==== FUN_0040cc9c @ 0040cc9c ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

int * __cdecl FUN_0040cc9c(int param_1,int *param_2,float param_3)

{
  void *pvVar1;
  int *piVar2;
  int *piVar3;
  undefined4 *puVar4;
  int *piVar5;
  int iVar6;
  int iVar7;
  int iVar8;
  float10 fVar9;
  float10 fVar10;
  float10 fVar11;
  float10 fVar12;
  float10 fVar13;
  int *local_8;
  
  iVar8 = param_1 * (int)param_2;
  pvVar1 = operator_new(iVar8 * 0xc);
  piVar2 = operator_new(iVar8 * 8);
  iVar6 = 0;
  fVar9 = (float10)param_3 / (float10)(int)param_2;
  if (fVar9 <= (float10)param_3) {
    fVar13 = fVar9;
    do {
      fVar12 = (float10)0;
      if ((float10)0 < (float10)param_1) {
        puVar4 = (undefined4 *)((int)pvVar1 + iVar6 * 0xc + 8);
        do {
          iVar6 = iVar6 + 1;
          fVar10 = ((fVar12 + fVar12) * (float10)_DAT_0041d3c8) / (float10)param_1;
          fVar11 = (float10)fcos(fVar10);
          puVar4[-2] = (float)(fVar13 * fVar11);
          fVar10 = (float10)fsin(fVar10);
          puVar4[-1] = (float)(fVar13 * fVar10);
          *puVar4 = 0;
          fVar12 = fVar12 + (float10)_DAT_0041d1c8;
          puVar4 = puVar4 + 3;
        } while (fVar12 < (float10)param_1);
      }
      fVar13 = fVar9 + fVar13;
    } while (fVar13 <= (float10)param_3);
  }
  if (0 < (int)param_2) {
    param_3 = 0.0;
    local_8 = param_2;
    param_2 = piVar2;
    do {
      iVar6 = 0;
      if (0 < param_1) {
        piVar3 = param_2 + param_1 * 2;
        piVar5 = param_2;
        do {
          iVar7 = (int)param_3 + iVar6;
          iVar6 = iVar6 + 1;
          *piVar5 = iVar7;
          piVar5[1] = iVar6 % param_1 + (int)param_3;
          piVar5 = piVar5 + 2;
          param_2 = piVar3;
        } while (iVar6 < param_1);
      }
      param_3 = (float)((int)param_3 + param_1);
      local_8 = (int *)((int)local_8 + -1);
    } while (local_8 != (int *)0x0);
  }
  piVar3 = operator_new(0x54);
  *piVar3 = iVar8;
  piVar3[1] = (int)pvVar1;
  pvVar1 = operator_new(iVar8 * 0xc);
  piVar3[2] = (int)pvVar1;
  piVar3[0x10] = (int)piVar2;
  piVar3[0xf] = iVar8;
  pvVar1 = operator_new(iVar8 * 8);
  piVar3[0x11] = (int)pvVar1;
  piVar3[3] = 0;
  piVar3[0x14] = 0;
  piVar3[0x12] = 0;
  return piVar3;
}


// ==== FUN_0040cde3 @ 0040cde3 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

int * __cdecl FUN_0040cde3(int param_1,int param_2,int param_3,float param_4)

{
  int iVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  float fVar6;
  float fVar7;
  float fVar8;
  float fVar9;
  float fVar10;
  int iVar11;
  void *pvVar12;
  void *pvVar13;
  int *piVar14;
  int iVar15;
  float *pfVar16;
  int iVar17;
  int iVar18;
  int *local_18;
  int *local_14;
  int local_c;
  int local_8;
  
  iVar11 = param_3;
  iVar1 = param_3 + -1;
  iVar17 = param_1 * param_2 * param_3;
  iVar18 = ((param_2 + -1) * param_3 + iVar1 * param_2) * param_1 +
           (param_1 + -1) * param_2 * param_3;
  pvVar12 = operator_new(iVar17 * 0xc);
  pvVar13 = operator_new(iVar18 * 8);
  fVar10 = _DAT_0041d5c8;
  iVar15 = 0;
  fVar2 = (float)-param_3 * param_4 * _DAT_0041d5c8;
  fVar3 = (float)param_3 * param_4 * _DAT_0041d5c8;
  if (fVar2 < fVar3) {
    fVar4 = (float)-param_2 * param_4 * _DAT_0041d5c8;
    fVar5 = (float)param_2 * param_4 * _DAT_0041d5c8;
    do {
      if (fVar4 < fVar5) {
        fVar6 = (float)-param_1 * param_4 * fVar10;
        fVar7 = (float)param_1 * param_4 * fVar10;
        fVar9 = fVar4;
        do {
          if (fVar6 < fVar7) {
            pfVar16 = (float *)((int)pvVar12 + iVar15 * 0xc + 8);
            fVar8 = fVar6;
            do {
              pfVar16[-2] = fVar8;
              iVar15 = iVar15 + 1;
              pfVar16[-1] = fVar9;
              *pfVar16 = fVar2;
              pfVar16 = pfVar16 + 3;
              fVar8 = fVar8 + param_4;
            } while (fVar8 < fVar7);
          }
          fVar9 = fVar9 + param_4;
        } while (fVar9 < fVar5);
      }
      fVar2 = fVar2 + param_4;
    } while (fVar2 < fVar3);
  }
  local_c = 0;
  if (0 < param_3) {
    local_14 = (int *)0x0;
    local_18 = (int *)param_3;
    do {
      local_8 = 0;
      if (0 < param_2) {
        do {
          param_4 = 0.0;
          if (0 < param_1 + -1) {
            piVar14 = (int *)((int)pvVar13 + local_c * 8);
            iVar15 = ((int)local_14 + local_8) * param_1;
            local_c = local_c + param_1 + -1;
            do {
              *piVar14 = iVar15 + (int)param_4;
              piVar14[1] = iVar15 + 1 + (int)param_4;
              piVar14 = piVar14 + 2;
              param_4 = (float)((int)param_4 + 1);
            } while ((int)param_4 < param_1 + -1);
          }
          local_8 = local_8 + 1;
        } while (local_8 < param_2);
      }
      local_14 = (int *)((int)local_14 + param_2);
      local_18 = (int *)((int)local_18 + -1);
    } while (local_18 != (int *)0x0);
  }
  if (0 < param_3) {
    param_3 = 0;
    local_14 = (int *)iVar11;
    do {
      local_8 = 0;
      if (0 < param_2 + -1) {
        local_18 = (int *)((int)pvVar13 + local_c * 8);
        do {
          param_4 = 0.0;
          piVar14 = local_18;
          if (0 < param_1) {
            local_c = local_c + param_1;
            piVar14 = local_18 + param_1 * 2;
            do {
              *local_18 = (int)param_4 + (param_3 + local_8) * param_1;
              local_18[1] = (int)param_4 + (param_3 + local_8 + 1) * param_1;
              local_18 = local_18 + 2;
              param_4 = (float)((int)param_4 + 1);
            } while ((int)param_4 < param_1);
          }
          local_8 = local_8 + 1;
          local_18 = piVar14;
        } while (local_8 < param_2 + -1);
      }
      param_3 = param_3 + param_2;
      local_14 = (int *)((int)local_14 + -1);
    } while (local_14 != (int *)0x0);
  }
  param_3 = 0;
  if (0 < iVar1) {
    do {
      local_8 = 0;
      if (0 < param_2) {
        local_14 = (int *)((int)pvVar13 + local_c * 8);
        do {
          param_4 = 0.0;
          if (0 < param_1) {
            local_c = local_c + param_1;
            local_18 = local_14;
            local_14 = local_14 + param_1 * 2;
            do {
              *local_18 = (param_3 * param_2 + local_8) * param_1 + (int)param_4;
              local_18[1] = (int)param_4 + ((param_3 + 1) * param_2 + local_8) * param_1;
              local_18 = local_18 + 2;
              param_4 = (float)((int)param_4 + 1);
            } while ((int)param_4 < param_1);
          }
          local_8 = local_8 + 1;
        } while (local_8 < param_2);
      }
      param_3 = param_3 + 1;
    } while (param_3 < iVar1);
  }
  piVar14 = operator_new(0x54);
  *piVar14 = iVar17;
  piVar14[1] = (int)pvVar12;
  pvVar12 = operator_new(iVar17 * 0xc);
  piVar14[2] = (int)pvVar12;
  piVar14[0x10] = (int)pvVar13;
  piVar14[0xf] = iVar18;
  pvVar12 = operator_new(iVar17 * 8);
  piVar14[0x11] = (int)pvVar12;
  piVar14[3] = 0;
  piVar14[0x14] = 0;
  piVar14[0x12] = 0;
  return piVar14;
}


// ==== FUN_0040d0f3 @ 0040d0f3 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040d0f3(int *param_1)

{
  int *piVar1;
  float fVar2;
  int iVar3;
  float *pfVar4;
  float local_c;
  int *local_8;
  
  pfVar4 = (float *)param_1[0x11];
  iVar3 = *param_1;
  param_1 = (int *)*pfVar4;
  local_c = pfVar4[1];
  local_8 = param_1;
  _DAT_0041f1e0 = local_c;
  if (0 < iVar3) {
    do {
      piVar1 = (int *)*pfVar4;
      fVar2 = pfVar4[1];
      if ((float)piVar1 < (float)param_1) {
        param_1 = piVar1;
      }
      if ((float)local_8 < (float)piVar1) {
        local_8 = piVar1;
      }
      if (fVar2 < _DAT_0041f1e0) {
        _DAT_0041f1e0 = fVar2;
      }
      if (local_c < fVar2) {
        local_c = fVar2;
      }
      pfVar4 = pfVar4 + 2;
      iVar3 = iVar3 + -1;
    } while (iVar3 != 0);
  }
  if ((float)param_1 < _DAT_0041d2c0) {
    param_1 = (int *)0x0;
  }
  if ((float)_DAT_0041d5d0 < (float)local_8) {
    local_8 = _DAT_0041d5d0;
  }
  if (_DAT_0041f1e0 < _DAT_0041d2c0) {
    _DAT_0041f1e0 = 0.0;
  }
  if (_DAT_0041d5cc < local_c) {
    local_c = _DAT_0041d5cc;
  }
  _DAT_0041f1d8 = param_1;
  _DAT_0041f1dc = local_8;
  _DAT_0041f1e4 = local_c;
  return;
}


// ==== FUN_0040d1cd @ 0040d1cd ====

void __cdecl FUN_0040d1cd(int *param_1)

{
  int iVar1;
  int iVar2;
  undefined4 *puVar3;
  void *pvVar4;
  int *piVar5;
  int iVar6;
  int *piVar7;
  undefined4 *puVar8;
  undefined4 *puVar9;
  int iVar10;
  int *local_14;
  int local_10;
  int *local_c;
  
  iVar10 = 0;
  pvVar4 = (void *)param_1[0xc];
  if (pvVar4 == (void *)0x0) {
    pvVar4 = operator_new((param_1[6] * 3 + *param_1) * 4);
  }
  local_14 = (int *)param_1[0xd];
  if (local_14 == (int *)0x0) {
    local_14 = operator_new(*param_1 << 2);
  }
  piVar5 = operator_new(*param_1 << 2);
  iVar6 = 0;
  piVar7 = piVar5;
  if (0 < *param_1) {
    do {
      *piVar7 = 0;
      iVar6 = iVar6 + 1;
      piVar7 = piVar7 + 1;
    } while (iVar6 < *param_1);
  }
  if (0 < param_1[6]) {
    iVar6 = 0;
    do {
      iVar1 = *(int *)(iVar6 + param_1[7]);
      piVar7 = operator_new(8);
      iVar2 = piVar5[iVar1];
      *piVar7 = iVar10;
      piVar7[1] = iVar2;
      piVar5[iVar1] = (int)piVar7;
      iVar1 = *(int *)(iVar6 + 4 + param_1[7]);
      piVar7 = operator_new(8);
      iVar2 = piVar5[iVar1];
      *piVar7 = iVar10;
      piVar7[1] = iVar2;
      piVar5[iVar1] = (int)piVar7;
      iVar1 = *(int *)(iVar6 + 8 + param_1[7]);
      piVar7 = operator_new(8);
      iVar6 = iVar6 + 0xc;
      iVar2 = piVar5[iVar1];
      *piVar7 = iVar10;
      piVar7[1] = iVar2;
      iVar10 = iVar10 + 1;
      piVar5[iVar1] = (int)piVar7;
    } while (iVar10 < param_1[6]);
  }
  iVar10 = 0;
  local_10 = 0;
  piVar7 = local_14;
  local_c = piVar5;
  if (0 < *param_1) {
    do {
      *piVar7 = iVar10;
      if ((undefined4 *)*local_c != (undefined4 *)0x0) {
        puVar9 = (undefined4 *)((int)pvVar4 + iVar10 * 4);
        puVar8 = (undefined4 *)*local_c;
        do {
          *puVar9 = *puVar8;
          puVar3 = (undefined4 *)puVar8[1];
          iVar10 = iVar10 + 1;
          puVar9 = puVar9 + 1;
          operator_delete(puVar8);
          puVar8 = puVar3;
        } while (puVar3 != (undefined4 *)0x0);
      }
      *(undefined4 *)((int)pvVar4 + iVar10 * 4) = 0xffffffff;
      iVar10 = iVar10 + 1;
      local_10 = local_10 + 1;
      piVar7 = piVar7 + 1;
      local_c = local_c + 1;
    } while (local_10 < *param_1);
  }
  operator_delete(piVar5);
  param_1[0xc] = (int)pvVar4;
  param_1[0xd] = (int)local_14;
  return;
}


// ==== FUN_0040d327 @ 0040d327 ====

void __cdecl FUN_0040d327(undefined4 *param_1)

{
  int iVar1;
  int iVar2;
  int iVar3;
  bool bVar4;
  undefined4 *puVar5;
  undefined4 *puVar6;
  int iVar7;
  int iVar8;
  int iVar9;
  
  puVar5 = param_1;
  puVar6 = (undefined4 *)param_1[0xe];
  if ((undefined4 *)param_1[0xe] == (undefined4 *)0x0) {
    puVar6 = operator_new(param_1[0xf] << 3);
  }
  param_1 = puVar6;
  iVar7 = 0;
  puVar6 = param_1;
  if (0 < (int)puVar5[0xf]) {
    do {
      *puVar6 = 0;
      puVar6[1] = 0;
      iVar7 = iVar7 + 1;
      puVar6 = puVar6 + 2;
    } while (iVar7 < (int)puVar5[0xf]);
  }
  iVar7 = 0;
  if (0 < (int)puVar5[0xf]) {
    do {
      bVar4 = false;
      iVar9 = *(int *)(puVar5[0xd] + *(int *)(puVar5[0x10] + iVar7 * 8) * 4) << 2;
      iVar1 = *(int *)(puVar5[0xd] + *(int *)(puVar5[0x10] + iVar7 * 8 + 4) * 4);
      while( true ) {
        iVar2 = *(int *)(puVar5[0xc] + iVar9);
        iVar9 = iVar9 + 4;
        if (iVar2 == -1) break;
        iVar8 = iVar1 << 2;
        do {
          iVar3 = *(int *)(puVar5[0xc] + iVar8);
          iVar8 = iVar8 + 4;
          if (iVar2 == iVar3) {
            if (bVar4) {
              param_1[iVar7 * 2 + 1] = iVar2;
            }
            else {
              param_1[iVar7 * 2] = iVar2;
              bVar4 = true;
            }
          }
        } while (iVar3 != -1);
      }
      iVar7 = iVar7 + 1;
    } while (iVar7 < (int)puVar5[0xf]);
  }
  puVar5[0xe] = param_1;
  return;
}


// ==== FUN_0040d3ec @ 0040d3ec ====

uint * __cdecl FUN_0040d3ec(int *param_1)

{
  int iVar1;
  uint *puVar2;
  void *pvVar3;
  undefined4 *puVar4;
  int iVar5;
  uint uVar6;
  int iVar7;
  undefined4 *puVar8;
  uint local_10;
  
  if (*param_1 != DAT_0041e7cc) {
                    /* WARNING: Subroutine does not return */
    exit(1);
  }
  puVar2 = operator_new(0x54);
  *puVar2 = 0;
  puVar2[1] = 0;
  puVar2[2] = 0;
  puVar2[3] = 0;
  puVar2[4] = 0;
  puVar2[5] = 0;
  puVar2[6] = 0;
  puVar2[7] = 0;
  puVar2[8] = 0;
  puVar2[9] = 0;
  puVar2[10] = 0;
  puVar2[0xb] = 0;
  puVar2[0xc] = 0;
  puVar2[0xd] = 0;
  puVar2[0xe] = 0;
  puVar2[0xf] = 0;
  puVar2[0x10] = 0;
  puVar2[0x11] = 0;
  puVar2[0x12] = 0;
  puVar2[0x13] = 0;
  puVar2[0x14] = 0;
  iVar1 = param_1[1];
  iVar5 = 8;
  while( true ) {
    if (iVar1 < 1) {
      FUN_0040d1cd((int *)puVar2);
      if (puVar2[0xf] != 0) {
        FUN_0040d327(puVar2);
      }
      return puVar2;
    }
    iVar7 = *(int *)(iVar5 + (int)param_1);
    uVar6 = *(uint *)(iVar5 + 4 + (int)param_1);
    iVar1 = iVar1 + -8;
    iVar5 = iVar5 + 8;
    if (iVar7 == DAT_0041e7c4) break;
    if (iVar7 == DAT_0041e7bc) {
      puVar2[6] = uVar6;
      pvVar3 = operator_new(uVar6 * 0xc);
      puVar2[7] = (uint)pvVar3;
      pvVar3 = operator_new(uVar6 << 2);
      puVar2[0x13] = (uint)pvVar3;
      puVar8 = (undefined4 *)puVar2[7];
      goto LAB_0040d50e;
    }
    if (iVar7 == DAT_0041e7b4) {
      puVar2[0xf] = uVar6;
      local_10 = uVar6 << 3;
      puVar4 = operator_new(local_10);
      puVar2[0x10] = (uint)puVar4;
      puVar8 = (undefined4 *)(iVar5 + (int)param_1);
      for (iVar7 = (uVar6 & 0x1fffffff) << 1; iVar7 != 0; iVar7 = iVar7 + -1) {
        *puVar4 = *puVar8;
        puVar8 = puVar8 + 1;
        puVar4 = puVar4 + 1;
      }
      for (iVar7 = 0; iVar7 != 0; iVar7 = iVar7 + -1) {
        *(undefined1 *)puVar4 = *(undefined1 *)puVar8;
        puVar8 = (undefined4 *)((int)puVar8 + 1);
        puVar4 = (undefined4 *)((int)puVar4 + 1);
      }
LAB_0040d55a:
      iVar5 = iVar5 + local_10;
      iVar1 = iVar1 - local_10;
    }
  }
  *puVar2 = uVar6;
  pvVar3 = operator_new(uVar6 * 0xc);
  puVar2[1] = (uint)pvVar3;
  pvVar3 = operator_new(uVar6 * 0xc);
  puVar2[2] = (uint)pvVar3;
  pvVar3 = operator_new(uVar6 << 3);
  puVar2[0x11] = (uint)pvVar3;
  puVar8 = (undefined4 *)puVar2[1];
LAB_0040d50e:
  local_10 = uVar6 * 0xc;
  puVar4 = (undefined4 *)(iVar5 + (int)param_1);
  for (uVar6 = local_10 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
    *puVar8 = *puVar4;
    puVar4 = puVar4 + 1;
    puVar8 = puVar8 + 1;
  }
  for (iVar7 = 0; iVar7 != 0; iVar7 = iVar7 + -1) {
    *(undefined1 *)puVar8 = *(undefined1 *)puVar4;
    puVar4 = (undefined4 *)((int)puVar4 + 1);
    puVar8 = (undefined4 *)((int)puVar8 + 1);
  }
  goto LAB_0040d55a;
}


// ==== FUN_0040d591 @ 0040d591 ====

byte __cdecl FUN_0040d591(float *param_1)

{
  byte bVar1;
  
  bVar1 = param_1[1] < DAT_0041ffe4;
  if (DAT_0041e7dc < param_1[1]) {
    bVar1 = bVar1 | 2;
  }
  if (*param_1 < DAT_0041ffe0) {
    bVar1 = bVar1 | 4;
  }
  if (DAT_0041e7d8 < *param_1) {
    bVar1 = bVar1 | 8;
  }
  return bVar1;
}


// ==== FUN_0040d5dc @ 0040d5dc ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040d5dc(float *param_1,undefined4 param_2)

{
  float *pfVar1;
  byte bVar2;
  undefined3 extraout_var;
  undefined3 extraout_var_00;
  undefined3 extraout_var_01;
  int iVar3;
  int iVar4;
  undefined4 uVar5;
  undefined4 *puVar6;
  float *pfVar7;
  
  pfVar7 = param_1 + 5;
  pfVar1 = param_1 + 10;
  bVar2 = FUN_0040d591(param_1);
  param_1[4] = (float)CONCAT31(extraout_var,bVar2);
  bVar2 = FUN_0040d591(pfVar7);
  param_1[9] = (float)CONCAT31(extraout_var_00,bVar2);
  bVar2 = FUN_0040d591(pfVar1);
  param_1[0xe] = (float)CONCAT31(extraout_var_01,bVar2);
  if ((*param_1 - *pfVar1) * (param_1[6] - param_1[0xb]) -
      (*pfVar7 - *pfVar1) * (param_1[1] - param_1[0xb]) != (float)_DAT_0041d5d8) {
    iVar3 = ftol();
    iVar4 = ftol();
    if (((CONCAT31(extraout_var_01,bVar2) | (uint)param_1[4] | (uint)param_1[9]) & 0xf) == 0) {
      _DAT_0041fae0 = ftol();
      _DAT_0041fae4 = ftol();
      _DAT_0041fae8 = ftol();
      _DAT_0041faec = ftol();
      _DAT_0041faf0 = ftol();
      _DAT_0041faf4 = ftol();
      _DAT_0041faf8 = ftol();
      _DAT_0041fafc = ftol();
      _DAT_0041fb00 = ftol();
      _DAT_0041fb04 = ftol();
      _DAT_0041fb08 = ftol();
      _DAT_0041fb0c = ftol();
      pfVar7 = (float *)0x3;
      puVar6 = (undefined4 *)&DAT_0041fae0;
    }
    else {
      _DAT_0041fb10 = *param_1;
      _DAT_0041fb14 = param_1[1];
      _DAT_0041fb18 = param_1[2];
      _DAT_0041fb1c = param_1[3];
      _DAT_0041fb20 = param_1[4];
      _DAT_0041fb24 = *pfVar7;
      _DAT_0041fb28 = param_1[6];
      _DAT_0041fb2c = param_1[7];
      _DAT_0041fb30 = param_1[8];
      _DAT_0041fb34 = param_1[9];
      _DAT_0041fb38 = *pfVar1;
      _DAT_0041fb3c = param_1[0xb];
      _DAT_0041fb40 = param_1[0xc];
      _DAT_0041fb44 = param_1[0xd];
      _DAT_0041fb48 = param_1[0xe];
      pfVar7 = (float *)FUN_0040e4e8(&DAT_0041f710,0x41fb10);
      if ((int)pfVar7 < 3) {
        return;
      }
      if (0 < (int)pfVar7) {
        puVar6 = &DAT_0041fc0c;
        param_1 = pfVar7;
        do {
          uVar5 = ftol();
          puVar6[-3] = uVar5;
          uVar5 = ftol();
          puVar6[-2] = uVar5;
          uVar5 = ftol();
          puVar6[-1] = uVar5;
          uVar5 = ftol();
          *puVar6 = uVar5;
          puVar6 = puVar6 + 4;
          param_1 = (float *)((int)param_1 + -1);
        } while (param_1 != (float *)0x0);
      }
      puVar6 = &DAT_0041fc00;
    }
    FUN_0040eeac((int)puVar6,(int)pfVar7,param_2,iVar3,iVar4);
  }
  return;
}


// ==== FUN_0040d86f @ 0040d86f ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040d86f(float *param_1,undefined4 param_2)

{
  float *pfVar1;
  byte bVar2;
  undefined3 extraout_var;
  undefined3 extraout_var_00;
  undefined3 extraout_var_01;
  int iVar3;
  int iVar4;
  undefined4 uVar5;
  undefined4 *puVar6;
  float *pfVar7;
  
  pfVar7 = param_1 + 5;
  pfVar1 = param_1 + 10;
  bVar2 = FUN_0040d591(param_1);
  param_1[4] = (float)CONCAT31(extraout_var,bVar2);
  bVar2 = FUN_0040d591(pfVar7);
  param_1[9] = (float)CONCAT31(extraout_var_00,bVar2);
  bVar2 = FUN_0040d591(pfVar1);
  param_1[0xe] = (float)CONCAT31(extraout_var_01,bVar2);
  if ((*param_1 - *pfVar1) * (param_1[6] - param_1[0xb]) -
      (*pfVar7 - *pfVar1) * (param_1[1] - param_1[0xb]) != (float)_DAT_0041d5d8) {
    iVar3 = ftol();
    iVar4 = ftol();
    if (((CONCAT31(extraout_var_01,bVar2) | (uint)param_1[4] | (uint)param_1[9]) & 0xf) == 0) {
      _DAT_0041f8f8 = ftol();
      _DAT_0041f8fc = ftol();
      _DAT_0041f900 = ftol();
      _DAT_0041f904 = ftol();
      _DAT_0041f904 = ftol();
      _DAT_0041f908 = ftol();
      _DAT_0041f908 = ftol();
      _DAT_0041f90c = ftol();
      _DAT_0041f910 = ftol();
      _DAT_0041f914 = ftol();
      _DAT_0041f914 = ftol();
      _DAT_0041f918 = ftol();
      _DAT_0041f918 = ftol();
      _DAT_0041f91c = ftol();
      _DAT_0041f920 = ftol();
      _DAT_0041f924 = ftol();
      _DAT_0041f924 = ftol();
      DAT_0041f928 = ftol();
      pfVar7 = (float *)0x3;
      puVar6 = (undefined4 *)&DAT_0041f8f8;
    }
    else {
      _DAT_0041f9e8 = *param_1;
      _DAT_0041f9ec = param_1[1];
      _DAT_0041f9f0 = param_1[2];
      _DAT_0041f9f4 = param_1[3];
      _DAT_0041f9f8 = param_1[4];
      _DAT_0041f9fc = *pfVar7;
      _DAT_0041fa00 = param_1[6];
      _DAT_0041fa04 = param_1[7];
      _DAT_0041fa08 = param_1[8];
      _DAT_0041fa0c = param_1[9];
      _DAT_0041fa10 = *pfVar1;
      _DAT_0041fa14 = param_1[0xb];
      _DAT_0041fa18 = param_1[0xc];
      _DAT_0041fa1c = param_1[0xd];
      _DAT_0041fa20 = param_1[0xe];
      pfVar7 = (float *)FUN_0040e4e8(&DAT_0041fdf8,0x41f9e8);
      if ((int)pfVar7 < 3) {
        return;
      }
      if (0 < (int)pfVar7) {
        puVar6 = &DAT_0041f724;
        param_1 = pfVar7;
        do {
          uVar5 = ftol();
          puVar6[-3] = uVar5;
          uVar5 = ftol();
          puVar6[-2] = uVar5;
          uVar5 = ftol();
          puVar6[-1] = uVar5;
          uVar5 = ftol();
          *puVar6 = uVar5;
          puVar6 = puVar6 + 4;
          param_1 = (float *)((int)param_1 + -1);
        } while (param_1 != (float *)0x0);
      }
      puVar6 = &DAT_0041f718;
    }
    FUN_0040f0f3((int)puVar6,(int)pfVar7,param_2,iVar3,iVar4);
  }
  return;
}


// ==== FUN_0040db5c @ 0040db5c ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040db5c(float *param_1,int param_2)

{
  float *pfVar1;
  byte bVar2;
  undefined3 extraout_var;
  undefined3 extraout_var_00;
  float fVar3;
  int iVar4;
  int iVar5;
  int iVar6;
  int iVar7;
  undefined4 uVar8;
  undefined4 *puVar9;
  float *pfVar10;
  undefined3 extraout_var_01;
  
  pfVar10 = param_1 + 7;
  pfVar1 = param_1 + 0xe;
  bVar2 = FUN_0040d591(param_1);
  param_1[6] = (float)CONCAT31(extraout_var,bVar2);
  bVar2 = FUN_0040d591(pfVar10);
  param_1[0xd] = (float)CONCAT31(extraout_var_00,bVar2);
  bVar2 = FUN_0040d591(pfVar1);
  fVar3 = (float)CONCAT31(extraout_var_01,bVar2);
  param_1[0x14] = fVar3;
  if ((((uint)param_1[6] & (uint)param_1[0xd] & (uint)fVar3) == 0) &&
     ((*param_1 - *pfVar1) * (param_1[8] - param_1[0xf]) -
      (*pfVar10 - *pfVar1) * (param_1[1] - param_1[0xf]) != (float)_DAT_0041d5d8)) {
    iVar4 = ftol();
    iVar5 = ftol();
    iVar6 = ftol();
    iVar7 = ftol();
    if ((((uint)param_1[0xd] | (uint)fVar3 | (uint)param_1[6]) & 0xf) == 0) {
      _DAT_0041fcc0 = ftol();
      _DAT_0041fcc4 = ftol();
      _DAT_0041fcc8 = ftol();
      _DAT_0041fccc = ftol();
      _DAT_0041fccc = ftol();
      _DAT_0041fcd0 = ftol();
      _DAT_0041fcd0 = ftol();
      _DAT_0041fcd4 = ftol();
      _DAT_0041fcd4 = ftol();
      _DAT_0041fcd8 = ftol();
      _DAT_0041fcd8 = ftol();
      _DAT_0041fcdc = ftol();
      _DAT_0041fce0 = ftol();
      _DAT_0041fce4 = ftol();
      _DAT_0041fce4 = ftol();
      _DAT_0041fce8 = ftol();
      _DAT_0041fce8 = ftol();
      _DAT_0041fcec = ftol();
      _DAT_0041fcec = ftol();
      _DAT_0041fcf0 = ftol();
      _DAT_0041fcf0 = ftol();
      _DAT_0041fcf4 = ftol();
      _DAT_0041fcf8 = ftol();
      _DAT_0041fcfc = ftol();
      _DAT_0041fcfc = ftol();
      _DAT_0041fd00 = ftol();
      _DAT_0041fd00 = ftol();
      _DAT_0041fd04 = ftol();
      _DAT_0041fd04 = ftol();
      _DAT_0041fd08 = ftol();
      pfVar10 = (float *)0x3;
      puVar9 = (undefined4 *)&DAT_0041fcc0;
    }
    else {
      _DAT_0041f5c0 = *param_1;
      _DAT_0041f5c4 = param_1[1];
      _DAT_0041f5c8 = param_1[2];
      _DAT_0041f5cc = param_1[3];
      _DAT_0041f5d0 = param_1[4];
      _DAT_0041f5d4 = param_1[5];
      _DAT_0041f5d8 = param_1[6];
      _DAT_0041f5dc = *pfVar10;
      _DAT_0041f5e0 = param_1[8];
      _DAT_0041f5e4 = param_1[9];
      _DAT_0041f5e8 = param_1[10];
      _DAT_0041f5ec = param_1[0xb];
      _DAT_0041f5f0 = param_1[0xc];
      _DAT_0041f5f4 = param_1[0xd];
      _DAT_0041f5f8 = *pfVar1;
      _DAT_0041f5fc = param_1[0xf];
      _DAT_0041f600 = param_1[0x10];
      _DAT_0041f604 = param_1[0x11];
      _DAT_0041f608 = param_1[0x12];
      _DAT_0041f60c = param_1[0x13];
      _DAT_0041f610 = param_1[0x14];
      pfVar10 = (float *)FUN_0040e81e(&DAT_0041fadc,0x41f5c0);
      if ((int)pfVar10 < 3) {
        return;
      }
      if (0 < (int)pfVar10) {
        puVar9 = &DAT_0041f4ac;
        param_1 = pfVar10;
        do {
          uVar8 = ftol();
          puVar9[-3] = uVar8;
          uVar8 = ftol();
          puVar9[-2] = uVar8;
          uVar8 = ftol();
          puVar9[-1] = uVar8;
          uVar8 = ftol();
          *puVar9 = uVar8;
          uVar8 = ftol();
          puVar9[1] = uVar8;
          uVar8 = ftol();
          puVar9[2] = uVar8;
          puVar9 = puVar9 + 6;
          param_1 = (float *)((int)param_1 + -1);
        } while (param_1 != (float *)0x0);
      }
      puVar9 = &DAT_0041f4a0;
    }
    FUN_0040f66d((int)puVar9,(int)pfVar10,param_2,iVar4,iVar5,iVar6,iVar7);
  }
  return;
}


// ==== FUN_0040dfa3 @ 0040dfa3 ====

void FUN_0040dfa3(void)

{
  return;
}


// ==== FUN_0040dfa4 @ 0040dfa4 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040dfa4(float *param_1,int param_2,int param_3)

{
  float *pfVar1;
  byte bVar2;
  undefined3 extraout_var;
  undefined3 extraout_var_00;
  float fVar3;
  int iVar4;
  int iVar5;
  undefined4 uVar6;
  undefined4 *puVar7;
  float *pfVar8;
  undefined3 extraout_var_01;
  
  pfVar8 = param_1 + 5;
  pfVar1 = param_1 + 10;
  bVar2 = FUN_0040d591(param_1);
  param_1[4] = (float)CONCAT31(extraout_var,bVar2);
  bVar2 = FUN_0040d591(pfVar8);
  param_1[9] = (float)CONCAT31(extraout_var_00,bVar2);
  bVar2 = FUN_0040d591(pfVar1);
  fVar3 = (float)CONCAT31(extraout_var_01,bVar2);
  param_1[0xe] = fVar3;
  if ((((uint)fVar3 & (uint)param_1[4] & (uint)param_1[9]) == 0) &&
     ((*param_1 - *pfVar1) * (param_1[6] - param_1[0xb]) -
      (*pfVar8 - *pfVar1) * (param_1[1] - param_1[0xb]) != (float)_DAT_0041d5d8)) {
    iVar4 = ftol();
    iVar5 = ftol();
    if ((((uint)param_1[4] | (uint)param_1[9] | (uint)fVar3) & 0xf) == 0) {
      _DAT_0041fe90 = ftol();
      _DAT_0041fe94 = ftol();
      _DAT_0041fe98 = ftol();
      _DAT_0041fe9c = ftol();
      _DAT_0041fea0 = ftol();
      _DAT_0041fea4 = ftol();
      _DAT_0041fea8 = ftol();
      _DAT_0041feac = ftol();
      _DAT_0041feb0 = ftol();
      _DAT_0041feb4 = ftol();
      _DAT_0041feb8 = ftol();
      _DAT_0041febc = ftol();
      pfVar8 = (float *)0x3;
      puVar7 = (undefined4 *)&DAT_0041fe90;
    }
    else {
      _DAT_0041fd08 = *param_1;
      _DAT_0041fd0c = param_1[1];
      _DAT_0041fd10 = param_1[2];
      _DAT_0041fd14 = param_1[3];
      _DAT_0041fd18 = param_1[4];
      _DAT_0041fd1c = *pfVar8;
      _DAT_0041fd20 = param_1[6];
      _DAT_0041fd24 = param_1[7];
      _DAT_0041fd28 = param_1[8];
      _DAT_0041fd2c = param_1[9];
      _DAT_0041fd30 = *pfVar1;
      _DAT_0041fd34 = param_1[0xb];
      _DAT_0041fd38 = param_1[0xc];
      _DAT_0041fd3c = param_1[0xd];
      _DAT_0041fd40 = param_1[0xe];
      pfVar8 = (float *)FUN_0040e4e8(&DAT_0041f7d8,0x41fd08);
      if ((int)pfVar8 < 3) {
        return;
      }
      if (0 < (int)pfVar8) {
        puVar7 = &DAT_0041f934;
        param_1 = pfVar8;
        do {
          uVar6 = ftol();
          puVar7[-3] = uVar6;
          uVar6 = ftol();
          puVar7[-2] = uVar6;
          uVar6 = ftol();
          puVar7[-1] = uVar6;
          uVar6 = ftol();
          *puVar7 = uVar6;
          puVar7 = puVar7 + 4;
          param_1 = (float *)((int)param_1 + -1);
        } while (param_1 != (float *)0x0);
      }
      puVar7 = &DAT_0041f928;
    }
    FUN_0040f8d4((int)puVar7,(int)pfVar8,param_2,param_3,iVar4,iVar5);
  }
  return;
}


// ==== FUN_0040e251 @ 0040e251 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040e251(float *param_1)

{
  float *pfVar1;
  byte bVar2;
  undefined3 extraout_var;
  undefined3 extraout_var_00;
  float fVar3;
  int iVar4;
  undefined4 uVar5;
  undefined4 *puVar6;
  float *pfVar7;
  undefined3 extraout_var_01;
  
  pfVar7 = param_1 + 5;
  pfVar1 = param_1 + 10;
  bVar2 = FUN_0040d591(param_1);
  param_1[4] = (float)CONCAT31(extraout_var,bVar2);
  bVar2 = FUN_0040d591(pfVar7);
  param_1[9] = (float)CONCAT31(extraout_var_00,bVar2);
  bVar2 = FUN_0040d591(pfVar1);
  fVar3 = (float)CONCAT31(extraout_var_01,bVar2);
  param_1[0xe] = fVar3;
  if ((((uint)fVar3 & (uint)param_1[4] & (uint)param_1[9]) == 0) &&
     ((*param_1 - *pfVar1) * (param_1[6] - param_1[0xb]) -
      (*pfVar7 - *pfVar1) * (param_1[1] - param_1[0xb]) != (float)_DAT_0041d5d8)) {
    iVar4 = ftol();
    if ((((uint)param_1[4] | (uint)param_1[9] | (uint)fVar3) & 0xf) == 0) {
      _DAT_0041f8d0 = ftol();
      _DAT_0041f8d4 = ftol();
      _DAT_0041f8d8 = ftol();
      _DAT_0041f8dc = ftol();
      _DAT_0041f8e0 = ftol();
      _DAT_0041f8e4 = ftol();
      _DAT_0041f8e8 = ftol();
      _DAT_0041f8ec = ftol();
      _DAT_0041f8f0 = ftol();
      pfVar7 = (float *)0x3;
      puVar6 = (undefined4 *)&DAT_0041f8d0;
    }
    else {
      _DAT_0041f7e0 = *param_1;
      _DAT_0041f7e4 = param_1[1];
      _DAT_0041f7e8 = param_1[2];
      _DAT_0041f7ec = 0;
      _DAT_0041f7f0 = param_1[4];
      _DAT_0041f7f4 = *pfVar7;
      _DAT_0041f7f8 = param_1[6];
      _DAT_0041f7fc = param_1[7];
      _DAT_0041f800 = 0;
      _DAT_0041f804 = param_1[9];
      _DAT_0041f808 = *pfVar1;
      _DAT_0041f80c = param_1[0xb];
      _DAT_0041f810 = param_1[0xc];
      _DAT_0041f814 = 0;
      _DAT_0041f818 = param_1[0xe];
      pfVar7 = (float *)FUN_0040e4e8(&DAT_0041fad8,0x41f7e0);
      if ((int)pfVar7 < 3) {
        return;
      }
      if (0 < (int)pfVar7) {
        puVar6 = &DAT_0041fe00;
        param_1 = pfVar7;
        do {
          uVar5 = ftol();
          *puVar6 = uVar5;
          uVar5 = ftol();
          puVar6[1] = uVar5;
          uVar5 = ftol();
          puVar6[2] = uVar5;
          puVar6 = puVar6 + 3;
          param_1 = (float *)((int)param_1 + -1);
        } while (param_1 != (float *)0x0);
      }
      puVar6 = &DAT_0041fe00;
    }
    FUN_0040fd99((int)puVar6,(int)pfVar7,iVar4);
  }
  return;
}


// ==== FUN_0040e494 @ 0040e494 ====

uint __cdecl FUN_0040e494(float *param_1)

{
  uint uVar1;
  
  uVar1 = 0;
  if (*param_1 < DAT_0041ffe0) {
    uVar1 = 4;
  }
  if (DAT_0041e7d8 < *param_1) {
    uVar1 = uVar1 | 8;
  }
  return uVar1;
}


// ==== FUN_0040e4bd @ 0040e4bd ====

byte __cdecl FUN_0040e4bd(int param_1)

{
  byte bVar1;
  
  bVar1 = *(float *)(param_1 + 4) < DAT_0041ffe4;
  if (DAT_0041e7dc < *(float *)(param_1 + 4)) {
    bVar1 = bVar1 | 2;
  }
  return bVar1;
}


// ==== FUN_0040e4e8 @ 0040e4e8 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

int __cdecl FUN_0040e4e8(undefined4 *param_1,int param_2)

{
  float fVar1;
  float fVar2;
  float *pfVar3;
  float *pfVar4;
  int iVar5;
  float fVar6;
  byte bVar7;
  undefined3 extraout_var;
  undefined3 extraout_var_00;
  uint uVar8;
  undefined4 *puVar9;
  int *piVar10;
  int iVar11;
  int local_8;
  
  DAT_0041fef0 = param_2;
  _DAT_0041fefc = param_2;
  DAT_0041fef4 = param_2 + 0x14;
  piVar10 = &DAT_0041ffb0;
  DAT_0041fef8 = param_2 + 0x28;
  iVar11 = param_2 + 0x3c;
  param_2 = 0;
  puVar9 = &DAT_0041fef0;
  do {
    pfVar3 = (float *)*puVar9;
    puVar9 = puVar9 + 1;
    pfVar4 = (float *)*puVar9;
    if (((uint)pfVar3[4] & 4) == 0) {
      param_2 = param_2 + 1;
      *piVar10 = (int)pfVar3;
      piVar10 = piVar10 + 1;
      if (((uint)pfVar4[4] & 4) != 0) {
LAB_0040e546:
        fVar6 = DAT_0041ffe0 - *pfVar3;
        fVar1 = *pfVar4;
        fVar2 = *pfVar3;
        *piVar10 = iVar11;
        fVar6 = fVar6 / (fVar1 - fVar2);
        iVar11 = iVar11 + 0x14;
        fVar1 = (float)_DAT_0041d1b0 - fVar6;
        *(float *)(*piVar10 + 4) = fVar6 * pfVar4[1] + fVar1 * pfVar3[1];
        *(float *)*piVar10 = DAT_0041ffe0;
        *(float *)(*piVar10 + 8) = fVar6 * pfVar4[2] + fVar1 * pfVar3[2];
        *(float *)(*piVar10 + 0xc) = fVar6 * pfVar4[3] + fVar1 * pfVar3[3];
        bVar7 = FUN_0040e4bd(*piVar10);
        param_2 = param_2 + 1;
        iVar5 = *piVar10;
        piVar10 = piVar10 + 1;
        *(uint *)(iVar5 + 0x10) = CONCAT31(extraout_var,bVar7);
      }
    }
    else if (((uint)pfVar4[4] & 4) == 0) goto LAB_0040e546;
    local_8 = param_2;
  } while ((int)puVar9 < 0x41fefc);
  param_2 = 0;
  (&DAT_0041ffb0)[local_8] = DAT_0041ffb0;
  if (0 < local_8) {
    piVar10 = &DAT_0041fef0;
    puVar9 = &DAT_0041ffb0;
    do {
      pfVar3 = (float *)*puVar9;
      puVar9 = puVar9 + 1;
      pfVar4 = (float *)*puVar9;
      if (((uint)pfVar3[4] & 8) == 0) {
        param_2 = param_2 + 1;
        *piVar10 = (int)pfVar3;
        piVar10 = piVar10 + 1;
        if (((uint)pfVar4[4] & 8) != 0) {
LAB_0040e611:
          fVar6 = DAT_0041e7d8 - *pfVar3;
          fVar1 = *pfVar4;
          fVar2 = *pfVar3;
          *piVar10 = iVar11;
          fVar6 = fVar6 / (fVar1 - fVar2);
          iVar11 = iVar11 + 0x14;
          fVar1 = (float)_DAT_0041d1b0 - fVar6;
          *(float *)(*piVar10 + 4) = fVar6 * pfVar4[1] + fVar1 * pfVar3[1];
          *(float *)*piVar10 = DAT_0041e7d8;
          *(float *)(*piVar10 + 8) = fVar6 * pfVar4[2] + fVar1 * pfVar3[2];
          *(float *)(*piVar10 + 0xc) = fVar6 * pfVar4[3] + fVar1 * pfVar3[3];
          bVar7 = FUN_0040e4bd(*piVar10);
          param_2 = param_2 + 1;
          iVar5 = *piVar10;
          piVar10 = piVar10 + 1;
          *(uint *)(iVar5 + 0x10) = CONCAT31(extraout_var_00,bVar7);
        }
      }
      else if (((uint)pfVar4[4] & 8) == 0) goto LAB_0040e611;
      local_8 = local_8 + -1;
    } while (local_8 != 0);
  }
  local_8 = param_2;
  param_2 = 0;
  (&DAT_0041fef0)[local_8] = DAT_0041fef0;
  if (0 < local_8) {
    piVar10 = &DAT_0041ffb0;
    puVar9 = &DAT_0041fef0;
    do {
      pfVar3 = (float *)*puVar9;
      puVar9 = puVar9 + 1;
      pfVar4 = (float *)*puVar9;
      if (((uint)pfVar3[4] & 1) == 0) {
        param_2 = param_2 + 1;
        *piVar10 = (int)pfVar3;
        piVar10 = piVar10 + 1;
        if (((uint)pfVar4[4] & 1) != 0) {
LAB_0040e6d9:
          fVar6 = DAT_0041ffe4 - pfVar3[1];
          fVar1 = pfVar4[1];
          fVar2 = pfVar3[1];
          *piVar10 = iVar11;
          fVar6 = fVar6 / (fVar1 - fVar2);
          iVar11 = iVar11 + 0x14;
          fVar1 = (float)_DAT_0041d1b0 - fVar6;
          *(float *)*piVar10 = fVar1 * *pfVar3 + fVar6 * *pfVar4;
          *(float *)(*piVar10 + 4) = DAT_0041ffe4;
          *(float *)(*piVar10 + 8) = fVar6 * pfVar4[2] + fVar1 * pfVar3[2];
          *(float *)(*piVar10 + 0xc) = fVar6 * pfVar4[3] + fVar1 * pfVar3[3];
          uVar8 = FUN_0040e494((float *)*piVar10);
          param_2 = param_2 + 1;
          iVar5 = *piVar10;
          piVar10 = piVar10 + 1;
          *(uint *)(iVar5 + 0x10) = uVar8;
        }
      }
      else if (((uint)pfVar4[4] & 1) == 0) goto LAB_0040e6d9;
      local_8 = local_8 + -1;
    } while (local_8 != 0);
  }
  local_8 = param_2;
  param_2 = 0;
  (&DAT_0041ffb0)[local_8] = DAT_0041ffb0;
  if (0 < local_8) {
    piVar10 = &DAT_0041fef0;
    puVar9 = &DAT_0041ffb0;
    do {
      pfVar3 = (float *)*puVar9;
      pfVar4 = (float *)puVar9[1];
      puVar9 = puVar9 + 1;
      if (((uint)pfVar3[4] & 2) == 0) {
        param_2 = param_2 + 1;
        *piVar10 = (int)pfVar3;
        piVar10 = piVar10 + 1;
        if (((uint)pfVar4[4] & 2) != 0) {
LAB_0040e7a2:
          fVar6 = DAT_0041e7dc - pfVar3[1];
          fVar1 = pfVar4[1];
          fVar2 = pfVar3[1];
          *piVar10 = iVar11;
          fVar6 = fVar6 / (fVar1 - fVar2);
          iVar11 = iVar11 + 0x14;
          param_2 = param_2 + 1;
          fVar1 = (float)_DAT_0041d1b0 - fVar6;
          *(float *)*piVar10 = fVar1 * *pfVar3 + fVar6 * *pfVar4;
          *(float *)(*piVar10 + 4) = DAT_0041e7dc;
          *(float *)(*piVar10 + 8) = fVar6 * pfVar4[2] + fVar1 * pfVar3[2];
          iVar5 = *piVar10;
          piVar10 = piVar10 + 1;
          *(float *)(iVar5 + 0xc) = fVar6 * pfVar4[3] + fVar1 * pfVar3[3];
        }
      }
      else if (((uint)pfVar4[4] & 2) == 0) goto LAB_0040e7a2;
      local_8 = local_8 + -1;
    } while (local_8 != 0);
  }
  *param_1 = &DAT_0041fef0;
  return param_2;
}


// ==== FUN_0040e81e @ 0040e81e ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

int __cdecl FUN_0040e81e(undefined4 *param_1,int param_2)

{
  float fVar1;
  float fVar2;
  float *pfVar3;
  float *pfVar4;
  int iVar5;
  float fVar6;
  byte bVar7;
  undefined3 extraout_var;
  undefined3 extraout_var_00;
  uint uVar8;
  undefined4 *puVar9;
  int *piVar10;
  int iVar11;
  int local_8;
  
  DAT_0041ff50 = param_2;
  _DAT_0041ff5c = param_2;
  DAT_0041ff54 = param_2 + 0x1c;
  piVar10 = &DAT_0041ff20;
  DAT_0041ff58 = param_2 + 0x38;
  iVar11 = param_2 + 0x54;
  param_2 = 0;
  puVar9 = &DAT_0041ff50;
  do {
    pfVar3 = (float *)*puVar9;
    puVar9 = puVar9 + 1;
    pfVar4 = (float *)*puVar9;
    if (((uint)pfVar3[6] & 4) == 0) {
      param_2 = param_2 + 1;
      *piVar10 = (int)pfVar3;
      piVar10 = piVar10 + 1;
      if (((uint)pfVar4[6] & 4) != 0) {
LAB_0040e884:
        fVar6 = DAT_0041ffe0 - *pfVar3;
        fVar1 = *pfVar4;
        fVar2 = *pfVar3;
        *piVar10 = iVar11;
        fVar6 = fVar6 / (fVar1 - fVar2);
        iVar11 = iVar11 + 0x1c;
        fVar1 = (float)_DAT_0041d1b0 - fVar6;
        *(float *)(*piVar10 + 4) = fVar6 * pfVar4[1] + fVar1 * pfVar3[1];
        *(float *)*piVar10 = DAT_0041ffe0;
        *(float *)(*piVar10 + 8) = fVar6 * pfVar4[2] + fVar1 * pfVar3[2];
        *(float *)(*piVar10 + 0x10) = fVar6 * pfVar4[4] + fVar1 * pfVar3[4];
        *(float *)(*piVar10 + 0xc) = fVar6 * pfVar4[3] + fVar1 * pfVar3[3];
        *(float *)(*piVar10 + 0x14) = fVar6 * pfVar4[5] + fVar1 * pfVar3[5];
        bVar7 = FUN_0040e4bd(*piVar10);
        param_2 = param_2 + 1;
        iVar5 = *piVar10;
        piVar10 = piVar10 + 1;
        *(uint *)(iVar5 + 0x18) = CONCAT31(extraout_var,bVar7);
      }
    }
    else if (((uint)pfVar4[6] & 4) == 0) goto LAB_0040e884;
    local_8 = param_2;
  } while ((int)puVar9 < 0x41ff5c);
  param_2 = 0;
  (&DAT_0041ff20)[local_8] = DAT_0041ff20;
  if (0 < local_8) {
    piVar10 = &DAT_0041ff50;
    puVar9 = &DAT_0041ff20;
    do {
      pfVar3 = (float *)*puVar9;
      puVar9 = puVar9 + 1;
      pfVar4 = (float *)*puVar9;
      if (((uint)pfVar3[6] & 8) == 0) {
        param_2 = param_2 + 1;
        *piVar10 = (int)pfVar3;
        piVar10 = piVar10 + 1;
        if (((uint)pfVar4[6] & 8) != 0) {
LAB_0040e979:
          fVar6 = DAT_0041e7d8 - *pfVar3;
          fVar1 = *pfVar4;
          fVar2 = *pfVar3;
          *piVar10 = iVar11;
          fVar6 = fVar6 / (fVar1 - fVar2);
          iVar11 = iVar11 + 0x1c;
          fVar1 = (float)_DAT_0041d1b0 - fVar6;
          *(float *)(*piVar10 + 4) = fVar6 * pfVar4[1] + fVar1 * pfVar3[1];
          *(float *)*piVar10 = DAT_0041e7d8;
          *(float *)(*piVar10 + 8) = fVar6 * pfVar4[2] + fVar1 * pfVar3[2];
          *(float *)(*piVar10 + 0x10) = fVar6 * pfVar4[4] + fVar1 * pfVar3[4];
          *(float *)(*piVar10 + 0xc) = fVar6 * pfVar4[3] + fVar1 * pfVar3[3];
          *(float *)(*piVar10 + 0x14) = fVar6 * pfVar4[5] + fVar1 * pfVar3[5];
          bVar7 = FUN_0040e4bd(*piVar10);
          param_2 = param_2 + 1;
          iVar5 = *piVar10;
          piVar10 = piVar10 + 1;
          *(uint *)(iVar5 + 0x18) = CONCAT31(extraout_var_00,bVar7);
        }
      }
      else if (((uint)pfVar4[6] & 8) == 0) goto LAB_0040e979;
      local_8 = local_8 + -1;
    } while (local_8 != 0);
  }
  local_8 = param_2;
  param_2 = 0;
  (&DAT_0041ff50)[local_8] = DAT_0041ff50;
  if (0 < local_8) {
    piVar10 = &DAT_0041ff20;
    puVar9 = &DAT_0041ff50;
    do {
      pfVar3 = (float *)*puVar9;
      puVar9 = puVar9 + 1;
      pfVar4 = (float *)*puVar9;
      if (((uint)pfVar3[6] & 1) == 0) {
        param_2 = param_2 + 1;
        *piVar10 = (int)pfVar3;
        piVar10 = piVar10 + 1;
        if (((uint)pfVar4[6] & 1) != 0) {
LAB_0040ea6b:
          fVar6 = DAT_0041ffe4 - pfVar3[1];
          fVar1 = pfVar4[1];
          fVar2 = pfVar3[1];
          *piVar10 = iVar11;
          fVar6 = fVar6 / (fVar1 - fVar2);
          iVar11 = iVar11 + 0x1c;
          fVar1 = (float)_DAT_0041d1b0 - fVar6;
          *(float *)*piVar10 = fVar1 * *pfVar3 + fVar6 * *pfVar4;
          *(float *)(*piVar10 + 4) = DAT_0041ffe4;
          *(float *)(*piVar10 + 8) = fVar6 * pfVar4[2] + fVar1 * pfVar3[2];
          *(float *)(*piVar10 + 0x10) = fVar6 * pfVar4[4] + fVar1 * pfVar3[4];
          *(float *)(*piVar10 + 0xc) = fVar6 * pfVar4[3] + fVar1 * pfVar3[3];
          *(float *)(*piVar10 + 0x14) = fVar6 * pfVar4[5] + fVar1 * pfVar3[5];
          uVar8 = FUN_0040e494((float *)*piVar10);
          param_2 = param_2 + 1;
          iVar5 = *piVar10;
          piVar10 = piVar10 + 1;
          *(uint *)(iVar5 + 0x18) = uVar8;
        }
      }
      else if (((uint)pfVar4[6] & 1) == 0) goto LAB_0040ea6b;
      local_8 = local_8 + -1;
    } while (local_8 != 0);
  }
  local_8 = param_2;
  param_2 = 0;
  (&DAT_0041ff20)[local_8] = DAT_0041ff20;
  if (0 < local_8) {
    piVar10 = &DAT_0041ff50;
    puVar9 = &DAT_0041ff20;
    do {
      pfVar3 = (float *)*puVar9;
      pfVar4 = (float *)puVar9[1];
      puVar9 = puVar9 + 1;
      if (((uint)pfVar3[6] & 2) == 0) {
        param_2 = param_2 + 1;
        *piVar10 = (int)pfVar3;
        piVar10 = piVar10 + 1;
        if (((uint)pfVar4[6] & 2) != 0) {
LAB_0040eb5e:
          fVar6 = DAT_0041e7dc - pfVar3[1];
          fVar1 = pfVar4[1];
          fVar2 = pfVar3[1];
          *piVar10 = iVar11;
          fVar6 = fVar6 / (fVar1 - fVar2);
          iVar11 = iVar11 + 0x1c;
          param_2 = param_2 + 1;
          fVar1 = (float)_DAT_0041d1b0 - fVar6;
          *(float *)*piVar10 = fVar1 * *pfVar3 + fVar6 * *pfVar4;
          *(float *)(*piVar10 + 4) = DAT_0041e7dc;
          *(float *)(*piVar10 + 8) = fVar6 * pfVar4[2] + fVar1 * pfVar3[2];
          *(float *)(*piVar10 + 0x10) = fVar6 * pfVar4[4] + fVar1 * pfVar3[4];
          *(float *)(*piVar10 + 0xc) = fVar6 * pfVar4[3] + fVar1 * pfVar3[3];
          iVar5 = *piVar10;
          piVar10 = piVar10 + 1;
          *(float *)(iVar5 + 0x14) = fVar6 * pfVar4[5] + fVar1 * pfVar3[5];
        }
      }
      else if (((uint)pfVar4[6] & 2) == 0) goto LAB_0040eb5e;
      local_8 = local_8 + -1;
    } while (local_8 != 0);
  }
  *param_1 = &DAT_0041ff50;
  return param_2;
}


// ==== FUN_0040ebfc @ 0040ebfc ====

void FUN_0040ebfc(void)

{
  longlong lVar1;
  int *piVar2;
  int *piVar3;
  
  piVar2 = DAT_00420018;
  piVar3 = DAT_00420018 + -4;
  if (DAT_00420018 <= DAT_00420028) {
    piVar3 = DAT_0041ffe8;
  }
  DAT_00420018 = piVar3;
  DAT_00420014 = (piVar3[1] + 0xffff >> 0x10) - (piVar2[1] + 0xffff >> 0x10);
  if (0 < DAT_00420014) {
    if (DAT_00420014 < 2) {
      lVar1 = (longlong)(*piVar3 - *piVar2) *
              (longlong)(int)(0x40000000 / (longlong)(piVar3[1] - piVar2[1]));
      DAT_00420020 = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
    }
    else {
      DAT_00420020 = (uint)(CONCAT44(*piVar3 - *piVar2 >> 0x10,(*piVar3 - *piVar2) * 0x10000) /
                           (longlong)(piVar3[1] - piVar2[1]));
    }
    lVar1 = (longlong)(int)((piVar2[1] + 0xffffU & 0xffff0000) - piVar2[1]) *
            (longlong)(int)DAT_00420020;
    DAT_0041fff8 = *piVar2 + ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10);
  }
  return;
}


// ==== FUN_0040ece3 @ 0040ece3 ====

void FUN_0040ece3(void)

{
  longlong lVar1;
  int *piVar2;
  int iVar3;
  int *piVar4;
  
  piVar2 = DAT_0041ffec;
  piVar4 = DAT_0041ffec + 4;
  if (DAT_0041ffe8 <= DAT_0041ffec) {
    piVar4 = DAT_00420028;
  }
  DAT_0041ffec = piVar4;
  DAT_00420024 = (piVar4[1] + 0xffff >> 0x10) - (piVar2[1] + 0xffff >> 0x10);
  if (0 < DAT_00420024) {
    if (DAT_00420024 < 2) {
      iVar3 = (int)(0x40000000 / (longlong)(piVar4[1] - piVar2[1]));
      lVar1 = (longlong)(*piVar4 - *piVar2) * (longlong)iVar3;
      DAT_00420010 = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
      lVar1 = (longlong)(piVar4[2] - piVar2[2]) * (longlong)iVar3;
      DAT_0041fffc = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
      lVar1 = (longlong)(piVar4[3] - piVar2[3]) * (longlong)iVar3;
      DAT_0042000c = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
    }
    else {
      iVar3 = piVar4[1] - piVar2[1];
      DAT_00420010 = (uint)(CONCAT44(*piVar4 - *piVar2 >> 0x10,(*piVar4 - *piVar2) * 0x10000) /
                           (longlong)iVar3);
      DAT_0041fffc = (uint)(CONCAT44(piVar4[2] - piVar2[2] >> 0x10,(piVar4[2] - piVar2[2]) * 0x10000
                                    ) / (longlong)iVar3);
      DAT_0042000c = (uint)(CONCAT44(piVar4[3] - piVar2[3] >> 0x10,(piVar4[3] - piVar2[3]) * 0x10000
                                    ) / (longlong)iVar3);
    }
    iVar3 = (piVar2[1] + 0xffffU & 0xffff0000) - piVar2[1];
    DAT_00420004 = *piVar2 + ((uint)((longlong)iVar3 * (longlong)(int)DAT_00420010) >> 0x10 |
                             (int)((ulonglong)((longlong)iVar3 * (longlong)(int)DAT_00420010) >>
                                  0x20) << 0x10);
    DAT_00420000 = piVar2[2] +
                   ((uint)((longlong)iVar3 * (longlong)(int)DAT_0041fffc) >> 0x10 |
                   (int)((ulonglong)((longlong)iVar3 * (longlong)(int)DAT_0041fffc) >> 0x20) << 0x10
                   );
    DAT_00420008 = piVar2[3] +
                   ((uint)((longlong)iVar3 * (longlong)(int)DAT_0042000c) >> 0x10 |
                   (int)((ulonglong)((longlong)iVar3 * (longlong)(int)DAT_0042000c) >> 0x20) << 0x10
                   );
  }
  return;
}


// ==== FUN_0040eeac @ 0040eeac ====

/* WARNING: Restarted to delay deadcode elimination for space: stack */

void __cdecl FUN_0040eeac(int param_1,int param_2,undefined4 param_3,int param_4,int param_5)

{
  undefined4 *puVar1;
  int iVar2;
  longlong lVar3;
  int iVar4;
  uint uVar5;
  short sVar6;
  int iVar7;
  int iVar8;
  uint uVar9;
  int iVar10;
  uint uVar11;
  int iVar12;
  uint uVar13;
  int iVar14;
  undefined4 *puVar15;
  bool bVar16;
  
  DAT_00420028 = param_1;
  DAT_0042001c = param_1;
  iVar7 = *(int *)(param_1 + 4);
  iVar4 = param_1 + 0x10;
  if (1 < param_2) {
    iVar10 = param_2 + -1;
    iVar8 = param_1;
    iVar12 = iVar7;
    iVar14 = iVar7;
    do {
      iVar2 = *(int *)(iVar4 + 4);
      param_1 = iVar4;
      iVar7 = iVar2;
      if ((iVar12 <= iVar2) && (param_1 = iVar8, iVar7 = iVar12, iVar14 < iVar2)) {
        iVar14 = iVar2;
        DAT_0042001c = iVar4;
      }
      iVar4 = iVar4 + 0x10;
      iVar10 = iVar10 + -1;
      iVar8 = param_1;
      iVar12 = iVar7;
    } while (iVar10 != 0);
  }
  DAT_0041ffe8 = iVar4 + -0x10;
  DAT_0041ffec = param_1;
  DAT_00420018 = param_1;
  if (param_1 != DAT_0042001c) {
    do {
      FUN_0040ebfc();
      if (0 < DAT_00420014) {
        do {
          if (DAT_0041ffec == DAT_0042001c) {
            return;
          }
          FUN_0040ece3();
        } while (DAT_00420024 < 1);
        param_1 = DAT_0041f1f0[2] + (iVar7 + 0xffff >> 0x10) * *DAT_0041f1f0 * 4;
        DAT_0041fff0 = param_4;
        DAT_0041fff4 = param_5;
        do {
          while( true ) {
            iVar7 = DAT_00420004 + 0xffff >> 0x10;
            uVar5 = (DAT_0041fff8 + 0xffff >> 0x10) - iVar7;
            if (0 < (int)uVar5) {
              iVar4 = iVar7 * 0x10000 - DAT_00420004;
              lVar3 = (longlong)iVar4 * (longlong)param_4;
              iVar10 = DAT_00420000 +
                       ((uint)lVar3 >> 0x10 | (int)((ulonglong)lVar3 >> 0x20) << 0x10);
              lVar3 = (longlong)iVar4 * (longlong)param_5;
              iVar4 = DAT_00420008 + ((uint)lVar3 >> 0x10 | (int)((ulonglong)lVar3 >> 0x20) << 0x10)
              ;
              puVar15 = (undefined4 *)(param_1 + iVar7 * 4);
              uVar5 = iVar10 * 0x10000 | uVar5 & 0xffff;
              iVar7 = CONCAT22((ushort)((uint)param_3 >> 0x12),
                               CONCAT11((char)((uint)iVar4 >> 0x10),(char)((uint)iVar10 >> 0x10)));
              uVar13 = DAT_0041fff0 * 0x10000;
              uVar11 = DAT_0041fff4 * 0x10000;
              uVar9 = CONCAT22((short)iVar4,CONCAT11(DAT_0041fff4._2_1_,DAT_0041fff0._2_1_));
              do {
                puVar1 = (undefined4 *)(iVar7 * 4);
                bVar16 = CARRY4(uVar9,uVar11);
                uVar9 = uVar9 + uVar11;
                iVar4 = uVar5 + uVar13;
                iVar7 = CONCAT31((int3)(CONCAT22((short)((uint)iVar7 >> 0x10),
                                                 CONCAT11((char)((uint)iVar7 >> 8) +
                                                          (char)(uVar9 >> 8) + bVar16,(char)iVar7))
                                       >> 8),(char)iVar7 + (char)uVar9 + CARRY4(uVar5,uVar13));
                *puVar15 = *puVar1;
                puVar15 = puVar15 + 1;
                sVar6 = (short)iVar4 + -1;
                uVar5 = CONCAT22((short)((uint)iVar4 >> 0x10),sVar6);
              } while (sVar6 != 0);
            }
            DAT_00420014 = DAT_00420014 + -1;
            param_1 = param_1 + *DAT_0041f1f0 * 4;
            if (DAT_00420014 < 1) {
              do {
                if (DAT_00420018 == DAT_0042001c) {
                  return;
                }
                FUN_0040ebfc();
              } while (DAT_00420014 < 1);
            }
            else {
              DAT_0041fff8 = DAT_0041fff8 + DAT_00420020;
            }
            DAT_00420024 = DAT_00420024 + -1;
            if (DAT_00420024 < 1) break;
            DAT_00420004 = DAT_00420004 + DAT_00420010;
            DAT_00420000 = DAT_00420000 + DAT_0041fffc;
            DAT_00420008 = DAT_00420008 + DAT_0042000c;
          }
          do {
            if (DAT_0041ffec == DAT_0042001c) {
              return;
            }
            FUN_0040ece3();
          } while (DAT_00420024 < 1);
        } while( true );
      }
    } while (DAT_00420018 != DAT_0042001c);
  }
  return;
}


// ==== FUN_0040f0f3 @ 0040f0f3 ====

void __cdecl FUN_0040f0f3(int param_1,int param_2,undefined4 param_3,int param_4,int param_5)

{
  int iVar1;
  longlong lVar2;
  longlong lVar3;
  int iVar4;
  int iVar5;
  int iVar6;
  int iVar7;
  int iVar8;
  int iVar9;
  uint uVar10;
  
  DAT_00420028 = param_1;
  DAT_0042001c = param_1;
  iVar7 = *(int *)(param_1 + 4);
  iVar4 = param_1 + 0x10;
  if (1 < param_2) {
    iVar6 = param_2 + -1;
    iVar5 = param_1;
    iVar8 = iVar7;
    iVar9 = iVar7;
    do {
      iVar1 = *(int *)(iVar4 + 4);
      param_1 = iVar4;
      iVar7 = iVar1;
      if ((iVar8 <= iVar1) && (param_1 = iVar5, iVar7 = iVar8, iVar9 < iVar1)) {
        iVar9 = iVar1;
        DAT_0042001c = iVar4;
      }
      iVar4 = iVar4 + 0x10;
      iVar6 = iVar6 + -1;
      iVar5 = param_1;
      iVar8 = iVar7;
    } while (iVar6 != 0);
  }
  DAT_0041ffe8 = iVar4 + -0x10;
  DAT_0041ffec = param_1;
  DAT_00420018 = param_1;
  if (param_1 != DAT_0042001c) {
    do {
      FUN_0040ebfc();
      if (0 < DAT_00420014) {
        do {
          if (DAT_0041ffec == DAT_0042001c) {
            return;
          }
          FUN_0040ece3();
        } while (DAT_00420024 < 1);
        iVar7 = DAT_0041f1f0[2] + (iVar7 + 0xffff >> 0x10) * *DAT_0041f1f0 * 4;
        DAT_0041fff0 = param_4;
        DAT_0041fff4 = param_5;
        do {
          while( true ) {
            iVar4 = DAT_00420004 + 0xffff >> 0x10;
            uVar10 = (DAT_0041fff8 + 0xffff >> 0x10) - iVar4;
            if (0 < (int)uVar10) {
              iVar6 = iVar4 * 0x10000 - DAT_00420004;
              lVar2 = (longlong)iVar6 * (longlong)param_4;
              lVar3 = (longlong)iVar6 * (longlong)param_5;
              iVar6 = DAT_00420008 + ((uint)lVar3 >> 0x10 | (int)((ulonglong)lVar3 >> 0x20) << 0x10)
              ;
              FUN_004101de(iVar4,iVar6,(uint *)(iVar7 + iVar4 * 4),uVar10,param_3,
                           DAT_00420000 +
                           ((uint)lVar2 >> 0x10 | (int)((ulonglong)lVar2 >> 0x20) << 0x10),iVar6);
            }
            DAT_00420014 = DAT_00420014 + -1;
            iVar7 = iVar7 + *DAT_0041f1f0 * 4;
            if (DAT_00420014 < 1) {
              do {
                if (DAT_00420018 == DAT_0042001c) {
                  return;
                }
                FUN_0040ebfc();
              } while (DAT_00420014 < 1);
            }
            else {
              DAT_0041fff8 = DAT_0041fff8 + DAT_00420020;
            }
            DAT_00420024 = DAT_00420024 + -1;
            if (DAT_00420024 < 1) break;
            DAT_00420004 = DAT_00420004 + DAT_00420010;
            DAT_00420000 = DAT_00420000 + DAT_0041fffc;
            DAT_00420008 = DAT_00420008 + DAT_0042000c;
          }
          do {
            if (DAT_0041ffec == DAT_0042001c) {
              return;
            }
            FUN_0040ece3();
          } while (DAT_00420024 < 1);
        } while( true );
      }
    } while (DAT_00420018 != DAT_0042001c);
  }
  return;
}


// ==== FUN_0040f2dc @ 0040f2dc ====

void FUN_0040f2dc(void)

{
  longlong lVar1;
  int *piVar2;
  int *piVar3;
  
  piVar2 = DAT_00420068;
  piVar3 = DAT_00420068 + -6;
  if (DAT_00420068 <= DAT_00420084) {
    piVar3 = DAT_00420034;
  }
  DAT_00420068 = piVar3;
  DAT_00420064 = (piVar3[1] + 0xffff >> 0x10) - (piVar2[1] + 0xffff >> 0x10);
  if (0 < DAT_00420064) {
    if (DAT_00420064 < 2) {
      lVar1 = (longlong)(*piVar3 - *piVar2) *
              (longlong)(int)(0x40000000 / (longlong)(piVar3[1] - piVar2[1]));
      DAT_0042007c = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
    }
    else {
      DAT_0042007c = (uint)(CONCAT44(*piVar3 - *piVar2 >> 0x10,(*piVar3 - *piVar2) * 0x10000) /
                           (longlong)(piVar3[1] - piVar2[1]));
    }
    lVar1 = (longlong)(int)((piVar2[1] + 0xffffU & 0xffff0000) - piVar2[1]) *
            (longlong)(int)DAT_0042007c;
    DAT_00420048 = *piVar2 + ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10);
  }
  return;
}


// ==== FUN_0040f3c3 @ 0040f3c3 ====

void FUN_0040f3c3(void)

{
  longlong lVar1;
  int *piVar2;
  int iVar3;
  int *piVar4;
  
  piVar2 = DAT_00420038;
  piVar4 = DAT_00420038 + 6;
  if (DAT_00420034 <= DAT_00420038) {
    piVar4 = DAT_00420084;
  }
  DAT_00420038 = piVar4;
  DAT_00420080 = (piVar4[1] + 0xffff >> 0x10) - (piVar2[1] + 0xffff >> 0x10);
  if (0 < DAT_00420080) {
    if (DAT_00420080 < 2) {
      iVar3 = (int)(0x40000000 / (longlong)(piVar4[1] - piVar2[1]));
      lVar1 = (longlong)(*piVar4 - *piVar2) * (longlong)iVar3;
      DAT_00420060 = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
      lVar1 = (longlong)(piVar4[2] - piVar2[2]) * (longlong)iVar3;
      DAT_0042004c = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
      lVar1 = (longlong)(piVar4[3] - piVar2[3]) * (longlong)iVar3;
      DAT_0042005c = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
      lVar1 = (longlong)(piVar4[4] - piVar2[4]) * (longlong)iVar3;
      DAT_00420070 = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
      lVar1 = (longlong)(piVar4[5] - piVar2[5]) * (longlong)iVar3;
      DAT_0042003c = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
    }
    else {
      iVar3 = piVar4[1] - piVar2[1];
      DAT_00420060 = (uint)(CONCAT44(*piVar4 - *piVar2 >> 0x10,(*piVar4 - *piVar2) * 0x10000) /
                           (longlong)iVar3);
      DAT_0042004c = (uint)(CONCAT44(piVar4[2] - piVar2[2] >> 0x10,(piVar4[2] - piVar2[2]) * 0x10000
                                    ) / (longlong)iVar3);
      DAT_0042005c = (uint)(CONCAT44(piVar4[3] - piVar2[3] >> 0x10,(piVar4[3] - piVar2[3]) * 0x10000
                                    ) / (longlong)iVar3);
      DAT_00420070 = (uint)(CONCAT44(piVar4[4] - piVar2[4] >> 0x10,(piVar4[4] - piVar2[4]) * 0x10000
                                    ) / (longlong)iVar3);
      DAT_0042003c = (uint)(CONCAT44(piVar4[5] - piVar2[5] >> 0x10,(piVar4[5] - piVar2[5]) * 0x10000
                                    ) / (longlong)iVar3);
    }
    iVar3 = (piVar2[1] + 0xffffU & 0xffff0000) - piVar2[1];
    DAT_00420054 = *piVar2 + ((uint)((longlong)iVar3 * (longlong)(int)DAT_00420060) >> 0x10 |
                             (int)((ulonglong)((longlong)iVar3 * (longlong)(int)DAT_00420060) >>
                                  0x20) << 0x10);
    DAT_00420050 = piVar2[2] +
                   ((uint)((longlong)iVar3 * (longlong)(int)DAT_0042004c) >> 0x10 |
                   (int)((ulonglong)((longlong)iVar3 * (longlong)(int)DAT_0042004c) >> 0x20) << 0x10
                   );
    DAT_00420058 = piVar2[3] +
                   ((uint)((longlong)iVar3 * (longlong)(int)DAT_0042005c) >> 0x10 |
                   (int)((ulonglong)((longlong)iVar3 * (longlong)(int)DAT_0042005c) >> 0x20) << 0x10
                   );
    DAT_00420030 = ((uint)((longlong)iVar3 * (longlong)(int)DAT_00420070) >> 0x10 |
                   (int)((ulonglong)((longlong)iVar3 * (longlong)(int)DAT_00420070) >> 0x20) << 0x10
                   ) + piVar2[4];
    DAT_0042002c = piVar2[5] +
                   ((uint)((longlong)iVar3 * (longlong)(int)DAT_0042003c) >> 0x10 |
                   (int)((ulonglong)((longlong)iVar3 * (longlong)(int)DAT_0042003c) >> 0x20) << 0x10
                   );
  }
  return;
}


// ==== FUN_0040f66d @ 0040f66d ====

void __cdecl
FUN_0040f66d(int param_1,int param_2,int param_3,int param_4,int param_5,int param_6,int param_7)

{
  int iVar1;
  int iVar2;
  uint uVar3;
  int iVar4;
  int iVar5;
  int iVar6;
  int iVar7;
  int iVar8;
  
  DAT_00420084 = param_1;
  DAT_00420078 = param_1;
  iVar7 = *(int *)(param_1 + 4);
  iVar2 = param_1 + 0x18;
  if (1 < param_2) {
    iVar5 = param_2 + -1;
    iVar4 = param_1;
    iVar6 = iVar7;
    iVar8 = iVar7;
    do {
      iVar1 = *(int *)(iVar2 + 4);
      param_1 = iVar2;
      iVar7 = iVar1;
      if ((iVar6 <= iVar1) && (param_1 = iVar4, iVar7 = iVar6, iVar8 < iVar1)) {
        iVar8 = iVar1;
        DAT_00420078 = iVar2;
      }
      iVar2 = iVar2 + 0x18;
      iVar5 = iVar5 + -1;
      iVar4 = param_1;
      iVar6 = iVar7;
    } while (iVar5 != 0);
  }
  DAT_00420034 = iVar2 + -0x18;
  DAT_00420038 = param_1;
  DAT_00420068 = param_1;
  if (param_1 != DAT_00420078) {
    do {
      FUN_0040f2dc();
      if (0 < DAT_00420064) {
        do {
          if (DAT_00420038 == DAT_00420078) {
            return;
          }
          FUN_0040f3c3();
        } while (DAT_00420080 < 1);
        param_1 = DAT_0041f1f0[2] + (iVar7 + 0xffff >> 0x10) * *DAT_0041f1f0 * 4;
        DAT_00420040 = param_4;
        DAT_00420044 = param_5;
        DAT_0042006c = param_6;
        DAT_00420074 = param_7;
        do {
          while( true ) {
            iVar7 = DAT_00420054 + 0xffff >> 0x10;
            uVar3 = (DAT_00420048 + 0xffff >> 0x10) - iVar7;
            if (0 < (int)uVar3) {
              iVar2 = iVar7 * 0x10000 - DAT_00420054;
              iVar5 = ((uint)((longlong)iVar2 * (longlong)param_7) >> 0x10 |
                      (int)((ulonglong)((longlong)iVar2 * (longlong)param_7) >> 0x20) << 0x10) +
                      DAT_0042002c;
              uVar3 = uVar3 & 0xffff | param_3 >> 2;
              FUN_004102a8(uVar3,iVar5,(int *)(param_1 + iVar7 * 4),uVar3,
                           DAT_00420050 +
                           ((uint)((longlong)iVar2 * (longlong)param_4) >> 0x10 |
                           (int)((ulonglong)((longlong)iVar2 * (longlong)param_4) >> 0x20) << 0x10),
                           DAT_00420058 +
                           ((uint)((longlong)iVar2 * (longlong)param_5) >> 0x10 |
                           (int)((ulonglong)((longlong)iVar2 * (longlong)param_5) >> 0x20) << 0x10),
                           DAT_00420030 +
                           ((uint)((longlong)iVar2 * (longlong)param_6) >> 0x10 |
                           (int)((ulonglong)((longlong)iVar2 * (longlong)param_6) >> 0x20) << 0x10),
                           iVar5);
            }
            DAT_00420064 = DAT_00420064 + -1;
            param_1 = param_1 + *DAT_0041f1f0 * 4;
            if (DAT_00420064 < 1) {
              do {
                if (DAT_00420068 == DAT_00420078) {
                  return;
                }
                FUN_0040f2dc();
              } while (DAT_00420064 < 1);
            }
            else {
              DAT_00420048 = DAT_00420048 + DAT_0042007c;
            }
            DAT_00420080 = DAT_00420080 + -1;
            if (DAT_00420080 < 1) break;
            DAT_00420054 = DAT_00420054 + DAT_00420060;
            DAT_00420050 = DAT_00420050 + DAT_0042004c;
            DAT_00420058 = DAT_00420058 + DAT_0042005c;
            DAT_00420030 = DAT_00420030 + DAT_00420070;
            DAT_0042002c = DAT_0042002c + DAT_0042003c;
          }
          do {
            if (DAT_00420038 == DAT_00420078) {
              return;
            }
            FUN_0040f3c3();
          } while (DAT_00420080 < 1);
        } while( true );
      }
    } while (DAT_00420068 != DAT_00420078);
  }
  return;
}


// ==== FUN_0040f8d4 @ 0040f8d4 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_0040f8d4(int param_1,int param_2,int param_3,int param_4,int param_5,int param_6)

{
  int iVar1;
  longlong lVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  int iVar6;
  int iVar7;
  int iVar8;
  uint uVar9;
  
  DAT_004200c0 = param_1;
  DAT_004200b4 = param_1;
  iVar6 = *(int *)(param_1 + 4);
  iVar3 = param_1 + 0x10;
  if (1 < param_2) {
    iVar5 = param_2 + -1;
    iVar4 = param_1;
    iVar7 = iVar6;
    iVar8 = iVar6;
    do {
      iVar1 = *(int *)(iVar3 + 4);
      param_1 = iVar3;
      iVar6 = iVar1;
      if ((iVar7 <= iVar1) && (param_1 = iVar4, iVar6 = iVar7, iVar8 < iVar1)) {
        iVar8 = iVar1;
        DAT_004200b4 = iVar3;
      }
      iVar3 = iVar3 + 0x10;
      iVar5 = iVar5 + -1;
      iVar4 = param_1;
      iVar7 = iVar6;
    } while (iVar5 != 0);
  }
  DAT_00420088 = iVar3 + -0x10;
  DAT_0042008c = param_1;
  DAT_004200b0 = param_1;
  if (param_1 != DAT_004200b4) {
    do {
      FUN_0040fae9();
      if (0 < DAT_004200ac) {
        do {
          if (DAT_0042008c == DAT_004200b4) {
            return;
          }
          FUN_0040fbd0();
        } while (DAT_004200bc < 1);
        iVar6 = DAT_0041f1f0[2] + (iVar6 + 0xffff >> 0x10) * *DAT_0041f1f0 * 4;
        DAT_0041e7f0 = param_5 << 0x10;
        _DAT_0041e7f4 = param_6 << 0x10;
        _DAT_0041e7ec = (param_6 >> 0x10) * param_4 + (param_5 >> 0x10);
        _DAT_0041e7e8 = _DAT_0041e7ec + param_4;
        do {
          while( true ) {
            iVar3 = DAT_0042009c + 0xffff >> 0x10;
            uVar9 = (DAT_00420090 + 0xffff >> 0x10) - iVar3;
            if (0 < (int)uVar9) {
              iVar5 = iVar3 * 0x10000 - DAT_0042009c;
              lVar2 = (longlong)iVar5 * (longlong)param_5;
              iVar4 = DAT_00420098 + ((uint)lVar2 >> 0x10 | (int)((ulonglong)lVar2 >> 0x20) << 0x10)
              ;
              lVar2 = (longlong)iVar5 * (longlong)param_6;
              iVar5 = ((uint)lVar2 >> 0x10 | (int)((ulonglong)lVar2 >> 0x20) << 0x10) + DAT_004200a0
              ;
              FUN_00410257(param_3 >> 2,DAT_004200a0,(undefined4 *)(iVar6 + iVar3 * 4),uVar9,
                           (iVar5 >> 0x10) * param_4 + (iVar4 >> 0x10) + (param_3 >> 2),iVar4,iVar5)
              ;
            }
            DAT_004200ac = DAT_004200ac + -1;
            iVar6 = iVar6 + *DAT_0041f1f0 * 4;
            if (DAT_004200ac < 1) {
              do {
                if (DAT_004200b0 == DAT_004200b4) {
                  return;
                }
                FUN_0040fae9();
              } while (DAT_004200ac < 1);
            }
            else {
              DAT_00420090 = DAT_00420090 + DAT_004200b8;
            }
            DAT_004200bc = DAT_004200bc + -1;
            if (DAT_004200bc < 1) break;
            DAT_0042009c = DAT_0042009c + DAT_004200a8;
            DAT_00420098 = DAT_00420098 + DAT_00420094;
            DAT_004200a0 = DAT_004200a0 + DAT_004200a4;
          }
          do {
            if (DAT_0042008c == DAT_004200b4) {
              return;
            }
            FUN_0040fbd0();
          } while (DAT_004200bc < 1);
        } while( true );
      }
    } while (DAT_004200b0 != DAT_004200b4);
  }
  return;
}


// ==== FUN_0040fae9 @ 0040fae9 ====

void FUN_0040fae9(void)

{
  longlong lVar1;
  int *piVar2;
  int *piVar3;
  
  piVar2 = DAT_004200b0;
  piVar3 = DAT_004200b0 + -4;
  if (DAT_004200b0 <= DAT_004200c0) {
    piVar3 = DAT_00420088;
  }
  DAT_004200b0 = piVar3;
  DAT_004200ac = (piVar3[1] + 0xffff >> 0x10) - (piVar2[1] + 0xffff >> 0x10);
  if (0 < DAT_004200ac) {
    if (DAT_004200ac < 2) {
      lVar1 = (longlong)(*piVar3 - *piVar2) *
              (longlong)(int)(0x40000000 / (longlong)(piVar3[1] - piVar2[1]));
      DAT_004200b8 = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
    }
    else {
      DAT_004200b8 = (uint)(CONCAT44(*piVar3 - *piVar2 >> 0x10,(*piVar3 - *piVar2) * 0x10000) /
                           (longlong)(piVar3[1] - piVar2[1]));
    }
    lVar1 = (longlong)(int)((piVar2[1] + 0xffffU & 0xffff0000) - piVar2[1]) *
            (longlong)(int)DAT_004200b8;
    DAT_00420090 = *piVar2 + ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10);
  }
  return;
}


// ==== FUN_0040fbd0 @ 0040fbd0 ====

void FUN_0040fbd0(void)

{
  longlong lVar1;
  int *piVar2;
  int iVar3;
  int *piVar4;
  
  piVar2 = DAT_0042008c;
  piVar4 = DAT_0042008c + 4;
  if (DAT_00420088 <= DAT_0042008c) {
    piVar4 = DAT_004200c0;
  }
  DAT_0042008c = piVar4;
  DAT_004200bc = (piVar4[1] + 0xffff >> 0x10) - (piVar2[1] + 0xffff >> 0x10);
  if (0 < DAT_004200bc) {
    if (DAT_004200bc < 2) {
      iVar3 = (int)(0x40000000 / (longlong)(piVar4[1] - piVar2[1]));
      lVar1 = (longlong)(*piVar4 - *piVar2) * (longlong)iVar3;
      DAT_004200a8 = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
      lVar1 = (longlong)(piVar4[2] - piVar2[2]) * (longlong)iVar3;
      DAT_00420094 = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
      lVar1 = (longlong)(piVar4[3] - piVar2[3]) * (longlong)iVar3;
      DAT_004200a4 = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
    }
    else {
      iVar3 = piVar4[1] - piVar2[1];
      DAT_004200a8 = (uint)(CONCAT44(*piVar4 - *piVar2 >> 0x10,(*piVar4 - *piVar2) * 0x10000) /
                           (longlong)iVar3);
      DAT_00420094 = (uint)(CONCAT44(piVar4[2] - piVar2[2] >> 0x10,(piVar4[2] - piVar2[2]) * 0x10000
                                    ) / (longlong)iVar3);
      DAT_004200a4 = (uint)(CONCAT44(piVar4[3] - piVar2[3] >> 0x10,(piVar4[3] - piVar2[3]) * 0x10000
                                    ) / (longlong)iVar3);
    }
    iVar3 = (piVar2[1] + 0xffffU & 0xffff0000) - piVar2[1];
    DAT_0042009c = *piVar2 + ((uint)((longlong)iVar3 * (longlong)(int)DAT_004200a8) >> 0x10 |
                             (int)((ulonglong)((longlong)iVar3 * (longlong)(int)DAT_004200a8) >>
                                  0x20) << 0x10);
    DAT_00420098 = piVar2[2] +
                   ((uint)((longlong)iVar3 * (longlong)(int)DAT_00420094) >> 0x10 |
                   (int)((ulonglong)((longlong)iVar3 * (longlong)(int)DAT_00420094) >> 0x20) << 0x10
                   );
    DAT_004200a0 = piVar2[3] +
                   ((uint)((longlong)iVar3 * (longlong)(int)DAT_004200a4) >> 0x10 |
                   (int)((ulonglong)((longlong)iVar3 * (longlong)(int)DAT_004200a4) >> 0x20) << 0x10
                   );
  }
  return;
}


// ==== FUN_0040fd99 @ 0040fd99 ====

void __cdecl FUN_0040fd99(int param_1,int param_2,int param_3)

{
  int iVar1;
  longlong lVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  int iVar6;
  int iVar7;
  int iVar8;
  
  DAT_004200f4 = param_1;
  DAT_004200e8 = param_1;
  iVar7 = *(int *)(param_1 + 4);
  iVar3 = param_1 + 0xc;
  if (1 < param_2) {
    iVar5 = param_2 + -1;
    iVar4 = param_1;
    iVar6 = iVar7;
    iVar8 = iVar7;
    do {
      iVar1 = *(int *)(iVar3 + 4);
      param_1 = iVar3;
      iVar7 = iVar1;
      if ((iVar6 <= iVar1) && (param_1 = iVar4, iVar7 = iVar6, iVar8 < iVar1)) {
        iVar8 = iVar1;
        DAT_004200e8 = iVar3;
      }
      iVar3 = iVar3 + 0xc;
      iVar5 = iVar5 + -1;
      iVar4 = param_1;
      iVar6 = iVar7;
    } while (iVar5 != 0);
  }
  DAT_004200c4 = iVar3 + -0xc;
  DAT_004200c8 = param_1;
  DAT_004200e4 = param_1;
  if (param_1 != DAT_004200e8) {
    do {
      FUN_0040ff57();
      if (0 < DAT_004200e0) {
        do {
          if (DAT_004200c8 == DAT_004200e8) {
            return;
          }
          FUN_0041003e();
        } while (DAT_004200f0 < 1);
        iVar7 = DAT_0041f1f0[2] + (iVar7 + 0xffff >> 0x10) * *DAT_0041f1f0 * 4;
        DAT_0041e7e0 = param_3 << 0x10;
        DAT_0041e7e4 = param_3 >> 0x10;
        do {
          while( true ) {
            iVar3 = DAT_004200d4 + 0xffff >> 0x10;
            iVar5 = (DAT_004200cc + 0xffff >> 0x10) - iVar3;
            if (0 < iVar5) {
              lVar2 = (longlong)(iVar3 * 0x10000 - DAT_004200d4) * (longlong)param_3;
              iVar4 = DAT_004200d0 + ((uint)lVar2 >> 0x10 | (int)((ulonglong)lVar2 >> 0x20) << 0x10)
              ;
              FUN_00410194(iVar3,iVar4,(uint *)(iVar7 + iVar3 * 4),iVar5,iVar4);
            }
            DAT_004200e0 = DAT_004200e0 + -1;
            iVar7 = iVar7 + *DAT_0041f1f0 * 4;
            if (DAT_004200e0 < 1) {
              do {
                if (DAT_004200e4 == DAT_004200e8) {
                  return;
                }
                FUN_0040ff57();
              } while (DAT_004200e0 < 1);
            }
            else {
              DAT_004200cc = DAT_004200cc + DAT_004200ec;
            }
            DAT_004200f0 = DAT_004200f0 + -1;
            if (DAT_004200f0 < 1) break;
            DAT_004200d4 = DAT_004200d4 + DAT_004200dc;
            DAT_004200d0 = DAT_004200d0 + DAT_004200d8;
          }
          do {
            if (DAT_004200c8 == DAT_004200e8) {
              return;
            }
            FUN_0041003e();
          } while (DAT_004200f0 < 1);
        } while( true );
      }
    } while (DAT_004200e4 != DAT_004200e8);
  }
  return;
}


// ==== FUN_0040ff57 @ 0040ff57 ====

void FUN_0040ff57(void)

{
  longlong lVar1;
  int *piVar2;
  int *piVar3;
  
  piVar2 = DAT_004200e4;
  piVar3 = DAT_004200e4 + -3;
  if (DAT_004200e4 <= DAT_004200f4) {
    piVar3 = DAT_004200c4;
  }
  DAT_004200e4 = piVar3;
  DAT_004200e0 = (piVar3[1] + 0xffff >> 0x10) - (piVar2[1] + 0xffff >> 0x10);
  if (0 < DAT_004200e0) {
    if (DAT_004200e0 < 2) {
      lVar1 = (longlong)(*piVar3 - *piVar2) *
              (longlong)(int)(0x40000000 / (longlong)(piVar3[1] - piVar2[1]));
      DAT_004200ec = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
    }
    else {
      DAT_004200ec = (uint)(CONCAT44(*piVar3 - *piVar2 >> 0x10,(*piVar3 - *piVar2) * 0x10000) /
                           (longlong)(piVar3[1] - piVar2[1]));
    }
    lVar1 = (longlong)(int)((piVar2[1] + 0xffffU & 0xffff0000) - piVar2[1]) *
            (longlong)(int)DAT_004200ec;
    DAT_004200cc = *piVar2 + ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10);
  }
  return;
}


// ==== FUN_0041003e @ 0041003e ====

void FUN_0041003e(void)

{
  longlong lVar1;
  int *piVar2;
  int *piVar3;
  int iVar4;
  
  piVar2 = DAT_004200c8;
  piVar3 = DAT_004200c8 + 3;
  if (DAT_004200c4 <= DAT_004200c8) {
    piVar3 = DAT_004200f4;
  }
  DAT_004200c8 = piVar3;
  DAT_004200f0 = (piVar3[1] + 0xffff >> 0x10) - (piVar2[1] + 0xffff >> 0x10);
  if (0 < DAT_004200f0) {
    if (DAT_004200f0 < 2) {
      iVar4 = (int)(0x40000000 / (longlong)(piVar3[1] - piVar2[1]));
      lVar1 = (longlong)(*piVar3 - *piVar2) * (longlong)iVar4;
      DAT_004200dc = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
      lVar1 = (longlong)(piVar3[2] - piVar2[2]) * (longlong)iVar4;
      DAT_004200d8 = (uint)lVar1 >> 0xe | (int)((ulonglong)lVar1 >> 0x20) << 0x12;
    }
    else {
      DAT_004200dc = (uint)(CONCAT44(*piVar3 - *piVar2 >> 0x10,(*piVar3 - *piVar2) * 0x10000) /
                           (longlong)(piVar3[1] - piVar2[1]));
      DAT_004200d8 = (uint)(CONCAT44(piVar3[2] - piVar2[2] >> 0x10,(piVar3[2] - piVar2[2]) * 0x10000
                                    ) / (longlong)(piVar3[1] - piVar2[1]));
    }
    iVar4 = (piVar2[1] + 0xffffU & 0xffff0000) - piVar2[1];
    lVar1 = (longlong)iVar4 * (longlong)(int)DAT_004200dc;
    DAT_004200d4 = *piVar2 + ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10);
    lVar1 = (longlong)iVar4 * (longlong)(int)DAT_004200d8;
    DAT_004200d0 = piVar2[2] + ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10);
  }
  return;
}


// ==== FUN_00410194 @ 00410194 ====

undefined8 __fastcall
FUN_00410194(undefined4 param_1,undefined4 param_2,uint *param_3,int param_4,uint param_5)

{
  uint uVar1;
  uint uVar2;
  byte bVar3;
  undefined4 in_EAX;
  uint uVar4;
  char cVar5;
  undefined1 uVar6;
  ushort uVar7;
  uint uVar10;
  bool bVar11;
  undefined2 uVar8;
  byte bVar9;
  
  uVar2 = DAT_0041e7e0;
  uVar10 = param_5 << 0x10 | param_5 >> 0x10;
  uVar4 = (uint)CONCAT11((undefined1)DAT_0041e7e4,(char)(param_5 >> 0x10));
  do {
    uVar1 = *param_3;
    bVar3 = (byte)uVar4;
    cVar5 = (byte)uVar1 + bVar3;
    if (CARRY1((byte)uVar1,bVar3)) {
      cVar5 = -1;
    }
    bVar9 = (byte)(uVar1 >> 8);
    uVar7 = CONCAT11(bVar9 + bVar3,cVar5);
    if (CARRY1(bVar9,bVar3)) {
      uVar7 = CONCAT11(0xff,cVar5);
    }
    bVar9 = (byte)(uVar1 >> 0x10);
    uVar6 = (undefined1)(uVar7 >> 8);
    uVar8 = CONCAT11(bVar9 + bVar3,uVar6);
    if (CARRY1(bVar9,bVar3)) {
      uVar8 = CONCAT11(0xff,uVar6);
    }
    *param_3 = CONCAT22((ushort)(uVar1 >> 0x18),uVar8) << 8 | uVar7 & 0xff;
    bVar11 = CARRY4(uVar10,uVar2);
    uVar10 = uVar10 + uVar2;
    uVar4 = CONCAT31((int3)(uVar4 >> 8),bVar3 + (char)(uVar4 >> 8) + bVar11);
    param_3 = param_3 + 1;
    param_4 = param_4 + -1;
  } while (param_4 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_004101de @ 004101de ====

undefined8 __fastcall
FUN_004101de(undefined4 param_1,undefined4 param_2,uint *param_3,uint param_4,undefined4 param_5,
            int param_6,undefined4 param_7)

{
  undefined4 uVar1;
  byte bVar2;
  byte bVar3;
  undefined4 in_EAX;
  short sVar4;
  uint uVar5;
  int iVar6;
  uint uVar7;
  int iVar8;
  uint uVar9;
  uint uVar10;
  bool bVar11;
  
  uVar5 = param_6 << 0x10 | param_4 & 0xffff;
  iVar8 = CONCAT22((ushort)((uint)param_5 >> 0x12),
                   CONCAT11((char)((uint)param_7 >> 0x10),(char)((uint)param_6 >> 0x10)));
  uVar10 = DAT_00420040 * 0x10000;
  uVar9 = DAT_00420044 * 0x10000;
  uVar7 = CONCAT22((short)param_7,CONCAT11(DAT_00420044._2_1_,DAT_00420040._2_1_));
  do {
    uVar1 = *(undefined4 *)(iVar8 * 4);
    bVar2 = (byte)((uint)uVar1 >> 8);
    bVar2 = (byte)(bVar2 + *(byte *)((int)param_3 + 1)) >> 1 |
            CARRY1(bVar2,*(byte *)((int)param_3 + 1)) << 7;
    bVar3 = (byte)((uint)uVar1 >> 0x10);
    bVar11 = CARRY4(uVar7,uVar9);
    uVar7 = uVar7 + uVar9;
    iVar6 = uVar5 + uVar10;
    iVar8 = CONCAT31((int3)(CONCAT22((short)((uint)iVar8 >> 0x10),
                                     CONCAT11((char)((uint)iVar8 >> 8) + (char)(uVar7 >> 8) + bVar11
                                              ,(char)iVar8)) >> 8),
                     (char)iVar8 + (char)uVar7 + CARRY4(uVar5,uVar10));
    *param_3 = CONCAT22((ushort)((uint)uVar1 >> 0x18),
                        CONCAT11((byte)(bVar3 + *(byte *)((int)param_3 + 2)) >> 1 |
                                 CARRY1(bVar3,*(byte *)((int)param_3 + 2)) << 7,bVar2)) << 8 |
               CONCAT11(bVar2,(byte)((byte)uVar1 + (byte)*param_3) >> 1 |
                              CARRY1((byte)uVar1,(byte)*param_3) << 7) & 0xff;
    param_3 = param_3 + 1;
    sVar4 = (short)iVar6 + -1;
    uVar5 = CONCAT22((short)((uint)iVar6 >> 0x10),sVar4);
  } while (sVar4 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00410257 @ 00410257 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_00410257(undefined4 param_1,undefined4 param_2,undefined4 *param_3,uint param_4,int param_5,
            int param_6,int param_7)

{
  undefined4 *puVar1;
  uint uVar2;
  undefined4 in_EAX;
  short sVar3;
  uint uVar4;
  int iVar5;
  uint uVar6;
  bool bVar7;
  
  uVar2 = DAT_0041e7f0;
  bVar7 = CARRY4(param_7 * 0x10000,_DAT_0041e7f4);
  uVar6 = param_7 * 0x10000 + _DAT_0041e7f4;
  uVar4 = param_4 | param_6 << 0x10;
  do {
    puVar1 = (undefined4 *)(param_5 * 4);
    iVar5 = uVar4 + uVar2;
    param_5 = param_5 + *(int *)(&DAT_0041e7ec + (uint)bVar7 * -4) + (uint)CARRY4(uVar4,uVar2);
    bVar7 = CARRY4(uVar6,_DAT_0041e7f4);
    uVar6 = uVar6 + _DAT_0041e7f4;
    *param_3 = *puVar1;
    param_3 = param_3 + 1;
    sVar3 = (short)iVar5 + -1;
    uVar4 = CONCAT22((short)((uint)iVar5 >> 0x10),sVar3);
  } while (sVar3 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_004102a8 @ 004102a8 ====

undefined8 __fastcall
FUN_004102a8(undefined4 param_1,undefined4 param_2,int *param_3,uint param_4,int param_5,
            undefined4 param_6,int param_7,undefined4 param_8)

{
  undefined4 in_EAX;
  short sVar1;
  uint uVar2;
  uint uVar3;
  ushort uVar5;
  int iVar4;
  uint uVar6;
  undefined1 *puVar7;
  bool bVar8;
  
  uVar6 = CONCAT22((short)param_6,(short)param_8);
  uVar5 = (ushort)(param_4 >> 0x10);
  iVar4 = CONCAT31(CONCAT21(uVar5,(char)((uint)param_6 >> 0x10)),(char)((uint)param_5 >> 0x10));
  uVar2 = param_4 & 0xffff | param_5 << 0x10;
  puVar7 = (undefined1 *)(param_7 << 0x10);
  uVar3 = (uint)CONCAT11((char)((uint)param_8 >> 0x10),(char)((uint)param_7 >> 0x10)) |
          (uint)uVar5 * 0x10000 + 0x10000;
  iRam00410361 = DAT_00420040 << 0x10;
  uRam00410367 = (undefined1)((uint)DAT_00420040 >> 0x10);
  iRam0041036a = DAT_00420044 << 0x10;
  uRam00410370 = (undefined1)((uint)DAT_00420044 >> 0x10);
  iRam00410373 = DAT_0042006c << 0x10;
  uRam00410379 = (undefined1)((uint)DAT_0042006c >> 0x10);
  uRam0041037d = (undefined2)DAT_00420074;
  uRam00410381 = (undefined1)((uint)DAT_00420074 >> 0x10);
  do {
    *param_3 = *(int *)(iVar4 * 4) + *(int *)(uVar3 * 4);
    param_3 = param_3 + 1;
    iVar4 = CONCAT22((short)((uint)iVar4 >> 0x10),
                     CONCAT11((char)((uint)iVar4 >> 8) + '\x11' + (0xeeeeeeee < uVar6),
                              (char)iVar4 + '\x11' + (0xeeeeeeee < uVar2)));
    bVar8 = (undefined1 *)0xeeeeeeee < puVar7;
    puVar7 = &DAT_11111111 + (int)puVar7;
    uVar5 = (ushort)(&DAT_11111111 + uVar6);
    uVar6 = CONCAT22((short)((uint)(&DAT_11111111 + uVar6) >> 0x10),uVar5 + 0x1111);
    uVar3 = CONCAT22((short)(uVar3 >> 0x10),
                     CONCAT11((char)(uVar3 >> 8) + '\x11' + (0xeeee < uVar5),
                              (char)uVar3 + '\x11' + bVar8));
    sVar1 = (short)(&DAT_11111111 + uVar2) + -1;
    uVar2 = CONCAT22((short)((uint)(&DAT_11111111 + uVar2) >> 0x10),sVar1);
  } while (sVar1 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_0041038a @ 0041038a ====

int * __cdecl FUN_0041038a(int param_1,uint param_2,uint param_3)

{
  int *piVar1;
  void *pvVar2;
  byte *pbVar3;
  int iVar4;
  byte bVar5;
  int iVar6;
  int *piVar7;
  int iVar8;
  
  piVar1 = operator_new(0x1c);
  piVar7 = piVar1;
  for (iVar4 = 7; iVar4 != 0; iVar4 = iVar4 + -1) {
    *piVar7 = 0;
    piVar7 = piVar7 + 1;
  }
  piVar1[1] = *(int *)(param_1 + 4);
  piVar1[2] = *(int *)(param_1 + 8);
  piVar1[3] = param_3;
  piVar1[4] = param_2 & 0xff;
  *piVar1 = param_1 + 0x16;
  pvVar2 = operator_new(param_3);
  piVar1[6] = (int)pvVar2;
  pvVar2 = operator_new(param_3 * 2);
  iVar4 = piVar1[1];
  iVar8 = 0;
  param_1 = 0;
  param_2 = 0;
  piVar1[5] = (int)pvVar2;
  if (0 < iVar4) {
    do {
      bVar5 = 0;
      if (piVar1[2] < 1) {
LAB_00410405:
        *(short *)(piVar1[5] + iVar8 * 2) = (short)param_2 - (short)param_1;
        *(char *)(piVar1[6] + iVar8) = (char)param_1;
        iVar8 = iVar8 + 1;
        param_1 = 0;
      }
      else {
        iVar6 = piVar1[2];
        pbVar3 = (byte *)(*piVar1 + param_2);
        do {
          bVar5 = bVar5 | *pbVar3;
          pbVar3 = pbVar3 + iVar4;
          iVar6 = iVar6 + -1;
        } while (iVar6 != 0);
        if (bVar5 == 0) goto LAB_00410405;
      }
      param_1 = param_1 + 1;
      param_2 = param_2 + 1;
      iVar4 = piVar1[1];
    } while ((int)param_2 < iVar4);
  }
  return piVar1;
}


// ==== FUN_00410434 @ 00410434 ====

void __cdecl FUN_00410434(char *param_1,int param_2,int param_3,int *param_4)

{
  char cVar1;
  byte bVar2;
  byte bVar3;
  uint uVar4;
  int iVar5;
  int iVar6;
  char *pcVar7;
  int iVar8;
  int local_18;
  int local_14;
  int local_c;
  int local_8;
  
  uVar4 = 0xffffffff;
  pcVar7 = param_1;
  do {
    if (uVar4 == 0) break;
    uVar4 = uVar4 - 1;
    cVar1 = *pcVar7;
    pcVar7 = pcVar7 + 1;
  } while (cVar1 != '\0');
  iVar8 = 0;
  local_c = 0;
  bVar3 = 0xff;
  local_14 = 0;
  local_18 = 0;
  local_8 = param_2;
  iVar6 = param_3;
  if (0 < (int)(~uVar4 - 1)) {
    do {
      bVar2 = param_1[iVar8];
      param_3 = CONCAT31(param_3._1_3_,bVar2);
      if (bVar2 == 0x20) {
        local_8 = local_8 + 5 + local_14;
      }
      else if (bVar2 == 10) {
        iVar6 = iVar6 + param_4[2] + local_18;
        local_8 = param_2;
      }
      else if (bVar2 == 0xb) {
        local_c = 1 - local_c;
      }
      else if (bVar2 == 8) {
        bVar3 = param_1[iVar8 + 1];
        iVar8 = iVar8 + 1;
      }
      else if (bVar2 == 7) {
        iVar5 = iVar8 + 1;
        iVar8 = iVar8 + 1;
        local_14 = (byte)param_1[iVar5] - 0x30;
      }
      else if (bVar2 == 0xc) {
        iVar5 = iVar8 + 1;
        iVar8 = iVar8 + 1;
        local_18 = (byte)param_1[iVar5] - 0x30;
      }
      else {
        if (local_c == 0) {
          iVar5 = iVar6 * 0x140 + local_8;
          FUN_00410568(local_8,iVar5,(uint *)(*(int *)(DAT_0041f1f0 + 8) + iVar5 * 4),param_3,
                       param_4,*(undefined1 **)(DAT_0041f1f0 + 0xc),bVar3);
        }
        else {
          FUN_00410605(*(int *)(DAT_0041f1f0 + 8),param_1,
                       (uint *)(*(int *)(DAT_0041f1f0 + 8) + (iVar6 * 0x140 + local_8) * 4),param_3,
                       param_4,DAT_0041f1ac,bVar3);
        }
        local_8 = local_8 + (uint)*(byte *)((param_4[6] - param_4[4]) + (uint)bVar2) + local_14;
      }
      iVar8 = iVar8 + 1;
    } while (iVar8 < (int)(~uVar4 - 1));
  }
  return;
}


// ==== FUN_00410568 @ 00410568 ====

undefined8 __fastcall
FUN_00410568(undefined4 param_1,undefined4 param_2,uint *param_3,int param_4,int *param_5,
            undefined1 *param_6,byte param_7)

{
  byte bVar1;
  undefined1 uVar2;
  uint uVar3;
  undefined3 uVar4;
  undefined4 in_EAX;
  undefined1 *puVar5;
  undefined2 uVar6;
  undefined1 *puVar7;
  int iVar8;
  byte *pbVar9;
  byte *pbVar10;
  uint *puVar11;
  
  bRam004105d3 = ~param_7;
  pbVar9 = (byte *)(*param_5 + (uint)*(ushort *)(param_5[5] + (param_4 - param_5[4]) * 2));
  uRam004105c4 = (uint)*(byte *)(param_5[6] + (param_4 - param_5[4]));
  iRam004105f5 = (0x140 - uRam004105c4) * 4;
  iRam004105fb = param_5[1] - uRam004105c4;
  iVar8 = param_5[2];
  do {
    puVar7 = &DAT_11111111;
    puVar5 = param_6;
    do {
      puVar11 = param_3;
      pbVar10 = pbVar9;
      bVar1 = *pbVar10;
      param_6 = (undefined1 *)CONCAT31((int3)((uint)puVar5 >> 8),bVar1);
      if (bVar1 != 0) {
        uVar3 = *puVar11;
        uVar6 = (undefined2)((uint)puVar5 >> 0x10);
        uVar4 = CONCAT21(uVar6,~*(byte *)CONCAT22(uVar6,CONCAT11(0x11,~bVar1)));
        uVar2 = *(undefined1 *)CONCAT31(uVar4,(char)(uVar3 >> 8));
        param_6 = (undefined1 *)CONCAT31(uVar4,(char)(uVar3 >> 0x10));
        *puVar11 = CONCAT22((ushort)(uVar3 >> 0x18),CONCAT11(*param_6,uVar2)) << 8 |
                   CONCAT11(uVar2,*(undefined1 *)CONCAT31(uVar4,(char)uVar3)) & 0xff;
      }
      puVar7 = puVar7 + -1;
      puVar5 = param_6;
      pbVar9 = pbVar10 + 1;
      param_3 = puVar11 + 1;
    } while (puVar7 != (undefined1 *)0x0);
    param_3 = (uint *)((int)puVar11 + 0x11111115);
    pbVar9 = pbVar10 + 0x11111112;
    iVar8 = iVar8 + -1;
  } while (iVar8 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00410605 @ 00410605 ====

undefined8 __fastcall
FUN_00410605(undefined4 param_1,undefined4 param_2,uint *param_3,int param_4,int *param_5,
            undefined1 *param_6,byte param_7)

{
  byte bVar1;
  undefined1 uVar2;
  undefined3 uVar3;
  undefined4 in_EAX;
  undefined1 *puVar4;
  undefined2 uVar5;
  undefined1 *puVar6;
  int iVar7;
  uint uVar8;
  byte *pbVar9;
  byte *pbVar10;
  uint *puVar11;
  
  bRam00410672 = ~param_7;
  pbVar9 = (byte *)(*param_5 + (uint)*(ushort *)(param_5[5] + (param_4 - param_5[4]) * 2));
  uRam00410661 = (uint)*(byte *)(param_5[6] + (param_4 - param_5[4]));
  iRam00410692 = (0x140 - uRam00410661) * 4;
  iRam00410698 = param_5[1] - uRam00410661;
  iVar7 = param_5[2];
  do {
    puVar6 = &DAT_11111111;
    puVar4 = param_6;
    do {
      puVar11 = param_3;
      pbVar10 = pbVar9;
      bVar1 = *pbVar10;
      param_6 = (undefined1 *)CONCAT31((int3)((uint)puVar4 >> 8),bVar1);
      if (bVar1 != 0) {
        uVar8 = ~*puVar11;
        uVar5 = (undefined2)((uint)puVar4 >> 0x10);
        uVar3 = CONCAT21(uVar5,*(undefined1 *)CONCAT22(uVar5,CONCAT11(0x11,~bVar1)));
        uVar2 = *(undefined1 *)CONCAT31(uVar3,(char)(uVar8 >> 8));
        param_6 = (undefined1 *)CONCAT31(uVar3,(char)(uVar8 >> 0x10));
        *puVar11 = CONCAT22((ushort)(uVar8 >> 0x18),CONCAT11(*param_6,uVar2)) << 8 |
                   CONCAT11(uVar2,*(undefined1 *)CONCAT31(uVar3,(char)uVar8)) & 0xff;
      }
      puVar6 = puVar6 + -1;
      puVar4 = param_6;
      pbVar9 = pbVar10 + 1;
      param_3 = puVar11 + 1;
    } while (puVar6 != (undefined1 *)0x0);
    param_3 = (uint *)((int)puVar11 + 0x11111115);
    pbVar9 = pbVar10 + 0x11111112;
    iVar7 = iVar7 + -1;
  } while (iVar7 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_004106a4 @ 004106a4 ====

undefined8 __fastcall FUN_004106a4(undefined4 param_1,undefined4 param_2,uint *param_3,int param_4)

{
  undefined4 in_EAX;
  int iVar1;
  uint uVar2;
  uint *puVar3;
  
  if (*(char *)(param_4 + 0xd) == '\x01') {
    puVar3 = (uint *)(param_4 + 0x16);
    while (uVar2 = *puVar3, uVar2 != 0xffffffff) {
      puVar3 = puVar3 + 1;
      if ((uVar2 & 0x80000000) == 0) {
        for (; uVar2 != 0; uVar2 = uVar2 - 1) {
          *param_3 = 0;
          param_3 = param_3 + 1;
        }
      }
      else {
        for (uVar2 = uVar2 & 0x7fffffff; uVar2 != 0; uVar2 = uVar2 - 1) {
          *param_3 = *puVar3;
          puVar3 = puVar3 + 1;
          param_3 = param_3 + 1;
        }
      }
    }
  }
  else {
    if (*(char *)(param_4 + 0xc) != ' ') {
      return CONCAT44(param_2,in_EAX);
    }
    puVar3 = (uint *)(param_4 + 0x16);
    for (iVar1 = 64000; iVar1 != 0; iVar1 = iVar1 + -1) {
      *param_3 = *puVar3;
      puVar3 = puVar3 + 1;
      param_3 = param_3 + 1;
    }
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_004106f2 @ 004106f2 ====

undefined8 __fastcall FUN_004106f2(undefined4 param_1,undefined4 param_2,uint *param_3,int param_4)

{
  int iVar1;
  undefined4 uVar2;
  uint uVar3;
  uint uVar4;
  char cVar5;
  undefined1 uVar6;
  ushort uVar7;
  byte bVar10;
  undefined4 in_EAX;
  int iVar11;
  uint uVar12;
  int iVar13;
  undefined4 *puVar14;
  byte *pbVar15;
  uint *puVar16;
  undefined2 uVar8;
  byte bVar9;
  
  if (*(char *)(param_4 + 0xd) == '\x01') {
    if (*(char *)(param_4 + 0xc) == ' ') {
      puVar16 = (uint *)(param_4 + 0x16);
      while (uVar12 = *puVar16, uVar12 != 0xffffffff) {
        puVar16 = puVar16 + 1;
        if ((uVar12 & 0x80000000) == 0) {
          param_3 = param_3 + uVar12;
        }
        else {
          uVar12 = uVar12 & 0x7fffffff;
          do {
            uVar3 = *puVar16;
            uVar4 = *param_3;
            cVar5 = (byte)uVar3 + (byte)uVar4;
            if (CARRY1((byte)uVar3,(byte)uVar4)) {
              cVar5 = -1;
            }
            bVar9 = (byte)(uVar3 >> 8);
            bVar10 = (byte)(uVar4 >> 8);
            uVar7 = CONCAT11(bVar9 + bVar10,cVar5);
            if (CARRY1(bVar9,bVar10)) {
              uVar7 = CONCAT11(0xff,cVar5);
            }
            bVar9 = (byte)(uVar4 >> 0x10);
            bVar10 = (byte)(uVar3 >> 0x10);
            uVar6 = (undefined1)(uVar7 >> 8);
            uVar8 = CONCAT11(bVar10 + bVar9,uVar6);
            if (CARRY1(bVar10,bVar9)) {
              uVar8 = CONCAT11(0xff,uVar6);
            }
            *param_3 = CONCAT22((ushort)(uVar3 >> 0x18),uVar8) << 8 | uVar7 & 0xff;
            puVar16 = puVar16 + 1;
            param_3 = param_3 + 1;
            uVar12 = uVar12 - 1;
          } while (uVar12 != 0);
        }
      }
    }
    else {
      puVar16 = (uint *)(param_4 + 0x16);
      while (uVar12 = *puVar16, uVar12 != 0xffffffff) {
        puVar16 = puVar16 + 1;
        if ((uVar12 & 0x80000000) == 0) {
          param_3 = param_3 + uVar12;
        }
        else {
          uVar12 = uVar12 & 0x7fffffff;
          do {
            uVar3 = *param_3;
            bVar9 = (byte)*puVar16;
            cVar5 = (byte)uVar3 + bVar9;
            if (CARRY1((byte)uVar3,bVar9)) {
              cVar5 = -1;
            }
            bVar10 = (byte)(uVar3 >> 8);
            uVar7 = CONCAT11(bVar10 + bVar9,cVar5);
            if (CARRY1(bVar10,bVar9)) {
              uVar7 = CONCAT11(0xff,cVar5);
            }
            bVar10 = (byte)(uVar3 >> 0x10);
            uVar6 = (undefined1)(uVar7 >> 8);
            uVar8 = CONCAT11(bVar10 + bVar9,uVar6);
            if (CARRY1(bVar10,bVar9)) {
              uVar8 = CONCAT11(0xff,uVar6);
            }
            *param_3 = CONCAT22((ushort)(uVar3 >> 0x18),uVar8) << 8 | uVar7 & 0xff;
            puVar16 = (uint *)((int)puVar16 + 1);
            param_3 = param_3 + 1;
            uVar12 = uVar12 - 1;
          } while (uVar12 != 0);
        }
      }
    }
  }
  else if (*(char *)(param_4 + 0xc) == ' ') {
    iVar1 = *(int *)(param_4 + 4);
    iVar13 = *(int *)(param_4 + 8);
    iRam00410753 = (0x140 - iVar1) * 4;
    puVar14 = (undefined4 *)(param_4 + 0x16);
    iVar11 = iVar1;
    do {
      do {
        puVar16 = param_3;
        uVar2 = *puVar14;
        uVar12 = *puVar16;
        cVar5 = (byte)uVar2 + (byte)uVar12;
        if (CARRY1((byte)uVar2,(byte)uVar12)) {
          cVar5 = -1;
        }
        bVar9 = (byte)((uint)uVar2 >> 8);
        bVar10 = (byte)(uVar12 >> 8);
        uVar7 = CONCAT11(bVar9 + bVar10,cVar5);
        if (CARRY1(bVar9,bVar10)) {
          uVar7 = CONCAT11(0xff,cVar5);
        }
        bVar9 = (byte)(uVar12 >> 0x10);
        bVar10 = (byte)((uint)uVar2 >> 0x10);
        uVar6 = (undefined1)(uVar7 >> 8);
        uVar8 = CONCAT11(bVar10 + bVar9,uVar6);
        if (CARRY1(bVar10,bVar9)) {
          uVar8 = CONCAT11(0xff,uVar6);
        }
        *puVar16 = CONCAT22((ushort)((uint)uVar2 >> 0x18),uVar8) << 8 | uVar7 & 0xff;
        puVar14 = puVar14 + 1;
        iVar11 = iVar11 + -1;
        param_3 = puVar16 + 1;
      } while (iVar11 != 0);
      iVar13 = iVar13 + -1;
      iVar11 = iVar1;
      param_3 = (uint *)((int)puVar16 + 0x11111115);
    } while (iVar13 != 0);
  }
  else {
    iVar1 = *(int *)(param_4 + 4);
    iVar13 = *(int *)(param_4 + 8);
    iRam004107a5 = (0x140 - iVar1) * 4;
    pbVar15 = (byte *)(param_4 + 0x16);
    iVar11 = iVar1;
    do {
      do {
        puVar16 = param_3;
        uVar12 = *puVar16;
        bVar9 = *pbVar15;
        cVar5 = (byte)uVar12 + bVar9;
        if (CARRY1((byte)uVar12,bVar9)) {
          cVar5 = -1;
        }
        bVar10 = (byte)(uVar12 >> 8);
        uVar7 = CONCAT11(bVar10 + bVar9,cVar5);
        if (CARRY1(bVar10,bVar9)) {
          uVar7 = CONCAT11(0xff,cVar5);
        }
        bVar10 = (byte)(uVar12 >> 0x10);
        uVar6 = (undefined1)(uVar7 >> 8);
        uVar8 = CONCAT11(bVar10 + bVar9,uVar6);
        if (CARRY1(bVar10,bVar9)) {
          uVar8 = CONCAT11(0xff,uVar6);
        }
        *puVar16 = CONCAT22((ushort)(uVar12 >> 0x18),uVar8) << 8 | uVar7 & 0xff;
        pbVar15 = pbVar15 + 1;
        iVar11 = iVar11 + -1;
        param_3 = puVar16 + 1;
      } while (iVar11 != 0);
      iVar13 = iVar13 + -1;
      iVar11 = iVar1;
      param_3 = (uint *)((int)puVar16 + 0x11111115);
    } while (iVar13 != 0);
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_004109ba @ 004109ba ====

undefined8 __fastcall FUN_004109ba(undefined4 param_1,undefined4 param_2,uint *param_3,int param_4)

{
  int iVar1;
  char cVar2;
  byte bVar3;
  byte bVar8;
  undefined4 in_EAX;
  uint uVar5;
  byte bVar9;
  ushort uVar10;
  undefined4 uVar6;
  uint uVar7;
  int iVar11;
  int iVar12;
  uint uVar13;
  undefined4 *puVar14;
  byte *pbVar15;
  uint *puVar16;
  undefined4 uVar4;
  
  if (*(char *)(param_4 + 0xd) == '\x01') {
    if (*(char *)(param_4 + 0xc) == ' ') {
      puVar16 = (uint *)(param_4 + 0x16);
      while (uVar5 = *puVar16, uVar5 != 0xffffffff) {
        puVar16 = puVar16 + 1;
        if ((uVar5 & 0x80000000) == 0) {
          param_3 = param_3 + uVar5;
        }
        else {
          uVar5 = uVar5 & 0x7fffffff;
          do {
            uVar7 = *param_3;
            uVar13 = *puVar16;
            bVar8 = (byte)uVar13;
            if ((byte)uVar7 <= bVar8) {
              uVar13 = CONCAT31((int3)(uVar13 >> 8),(byte)uVar7);
              uVar7 = CONCAT31((int3)(uVar7 >> 8),bVar8);
            }
            cVar2 = (char)uVar7 - (char)uVar13;
            uVar6 = CONCAT31((int3)(uVar7 >> 8),cVar2);
            bVar9 = (byte)(uVar13 >> 8);
            bVar8 = (byte)(uVar7 >> 8);
            if (bVar8 <= bVar9) {
              uVar13 = CONCAT22((short)(uVar13 >> 0x10),CONCAT11(bVar8,(char)uVar13));
              uVar6 = CONCAT22((short)(uVar7 >> 0x10),CONCAT11(bVar9,cVar2));
            }
            cVar2 = (char)((uint)uVar6 >> 8) - (char)(uVar13 >> 8);
            uVar7 = CONCAT22((short)((uint)uVar6 >> 0x10),CONCAT11(cVar2,(char)uVar6));
            uVar7 = uVar7 >> 8 | uVar7 << 0x18;
            bVar8 = (byte)(uVar13 >> 0x10);
            bVar9 = (byte)((uint)uVar6 >> 0x10);
            if (bVar9 <= bVar8) {
              uVar7 = CONCAT22((short)(uVar7 >> 0x10),CONCAT11(bVar8,cVar2));
              bVar8 = bVar9;
            }
            uVar10 = (ushort)(uVar7 >> 0x10);
            *param_3 = CONCAT22(uVar10,CONCAT11((char)(uVar7 >> 8) - bVar8,(char)uVar7)) << 8 |
                       (uint)(uVar10 >> 8);
            puVar16 = puVar16 + 1;
            param_3 = param_3 + 1;
            uVar5 = uVar5 - 1;
          } while (uVar5 != 0);
        }
      }
    }
    else {
      puVar16 = (uint *)(param_4 + 0x16);
      while (uVar5 = *puVar16, uVar5 != 0xffffffff) {
        puVar16 = puVar16 + 1;
        if ((uVar5 & 0x80000000) == 0) {
          param_3 = param_3 + uVar5;
        }
        else {
          uVar5 = uVar5 & 0x7fffffff;
          do {
            uVar7 = *param_3;
            bVar8 = (byte)*puVar16;
            bVar3 = (byte)uVar7;
            bVar9 = bVar8;
            if (bVar3 <= bVar8) {
              uVar7 = CONCAT31((int3)(uVar7 >> 8),bVar8);
              bVar9 = bVar3;
            }
            cVar2 = (char)uVar7 - bVar9;
            uVar6 = CONCAT31((int3)(uVar7 >> 8),cVar2);
            bVar3 = (byte)(uVar7 >> 8);
            bVar9 = bVar8;
            if (bVar3 <= bVar8) {
              uVar6 = CONCAT22((short)(uVar7 >> 0x10),CONCAT11(bVar8,cVar2));
              bVar9 = bVar3;
            }
            cVar2 = (char)((uint)uVar6 >> 8) - bVar9;
            uVar7 = CONCAT22((short)((uint)uVar6 >> 0x10),CONCAT11(cVar2,(char)uVar6));
            uVar7 = uVar7 >> 8 | uVar7 << 0x18;
            bVar9 = (byte)((uint)uVar6 >> 0x10);
            if (bVar9 <= bVar8) {
              uVar7 = CONCAT22((short)(uVar7 >> 0x10),CONCAT11(bVar8,cVar2));
              bVar8 = bVar9;
            }
            uVar10 = (ushort)(uVar7 >> 0x10);
            *param_3 = CONCAT22(uVar10,CONCAT11((char)(uVar7 >> 8) - bVar8,(char)uVar7)) << 8 |
                       (uint)(uVar10 >> 8);
            puVar16 = (uint *)((int)puVar16 + 1);
            param_3 = param_3 + 1;
            uVar5 = uVar5 - 1;
          } while (uVar5 != 0);
        }
      }
    }
  }
  else if (*(char *)(param_4 + 0xc) == ' ') {
    iVar1 = *(int *)(param_4 + 4);
    iVar12 = *(int *)(param_4 + 8);
    iRam00410a21 = (0x140 - iVar1) * 4;
    puVar14 = (undefined4 *)(param_4 + 0x16);
    iVar11 = iVar1;
    do {
      do {
        puVar16 = param_3;
        uVar5 = *puVar16;
        uVar6 = *puVar14;
        bVar8 = (byte)uVar6;
        if ((byte)uVar5 <= bVar8) {
          uVar6 = CONCAT31((int3)((uint)uVar6 >> 8),(byte)uVar5);
          uVar5 = CONCAT31((int3)(uVar5 >> 8),bVar8);
        }
        cVar2 = (char)uVar5 - (char)uVar6;
        uVar4 = CONCAT31((int3)(uVar5 >> 8),cVar2);
        bVar9 = (byte)((uint)uVar6 >> 8);
        bVar8 = (byte)(uVar5 >> 8);
        if (bVar8 <= bVar9) {
          uVar6 = CONCAT22((short)((uint)uVar6 >> 0x10),CONCAT11(bVar8,(char)uVar6));
          uVar4 = CONCAT22((short)(uVar5 >> 0x10),CONCAT11(bVar9,cVar2));
        }
        cVar2 = (char)((uint)uVar4 >> 8) - (char)((uint)uVar6 >> 8);
        uVar5 = CONCAT22((short)((uint)uVar4 >> 0x10),CONCAT11(cVar2,(char)uVar4));
        uVar5 = uVar5 >> 8 | uVar5 << 0x18;
        bVar8 = (byte)((uint)uVar6 >> 0x10);
        bVar9 = (byte)((uint)uVar4 >> 0x10);
        if (bVar9 <= bVar8) {
          uVar5 = CONCAT22((short)(uVar5 >> 0x10),CONCAT11(bVar8,cVar2));
          bVar8 = bVar9;
        }
        uVar10 = (ushort)(uVar5 >> 0x10);
        *puVar16 = CONCAT22(uVar10,CONCAT11((char)(uVar5 >> 8) - bVar8,(char)uVar5)) << 8 |
                   (uint)(uVar10 >> 8);
        puVar14 = puVar14 + 1;
        iVar11 = iVar11 + -1;
        param_3 = puVar16 + 1;
      } while (iVar11 != 0);
      iVar12 = iVar12 + -1;
      iVar11 = iVar1;
      param_3 = (uint *)((int)puVar16 + 0x11111115);
    } while (iVar12 != 0);
  }
  else {
    iVar1 = *(int *)(param_4 + 4);
    iVar12 = *(int *)(param_4 + 8);
    iRam00410a7d = (0x140 - iVar1) * 4;
    pbVar15 = (byte *)(param_4 + 0x16);
    iVar11 = iVar1;
    do {
      do {
        puVar16 = param_3;
        uVar5 = *puVar16;
        bVar8 = *pbVar15;
        bVar3 = (byte)uVar5;
        bVar9 = bVar8;
        if (bVar3 <= bVar8) {
          uVar5 = CONCAT31((int3)(uVar5 >> 8),bVar8);
          bVar9 = bVar3;
        }
        cVar2 = (char)uVar5 - bVar9;
        uVar6 = CONCAT31((int3)(uVar5 >> 8),cVar2);
        bVar3 = (byte)(uVar5 >> 8);
        bVar9 = bVar8;
        if (bVar3 <= bVar8) {
          uVar6 = CONCAT22((short)(uVar5 >> 0x10),CONCAT11(bVar8,cVar2));
          bVar9 = bVar3;
        }
        cVar2 = (char)((uint)uVar6 >> 8) - bVar9;
        uVar5 = CONCAT22((short)((uint)uVar6 >> 0x10),CONCAT11(cVar2,(char)uVar6));
        uVar5 = uVar5 >> 8 | uVar5 << 0x18;
        bVar9 = (byte)((uint)uVar6 >> 0x10);
        if (bVar9 <= bVar8) {
          uVar5 = CONCAT22((short)(uVar5 >> 0x10),CONCAT11(bVar8,cVar2));
          bVar8 = bVar9;
        }
        uVar10 = (ushort)(uVar5 >> 0x10);
        *puVar16 = CONCAT22(uVar10,CONCAT11((char)(uVar5 >> 8) - bVar8,(char)uVar5)) << 8 |
                   (uint)(uVar10 >> 8);
        pbVar15 = pbVar15 + 1;
        iVar11 = iVar11 + -1;
        param_3 = puVar16 + 1;
      } while (iVar11 != 0);
      iVar12 = iVar12 + -1;
      iVar11 = iVar1;
      param_3 = (uint *)((int)puVar16 + 0x11111115);
    } while (iVar12 != 0);
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00410b3e @ 00410b3e ====

undefined8 __fastcall FUN_00410b3e(undefined4 param_1,undefined4 param_2,uint *param_3,int param_4)

{
  int iVar1;
  undefined4 in_EAX;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  uint uVar6;
  int iVar7;
  byte bVar8;
  uint *puVar9;
  byte *pbVar10;
  uint *puVar11;
  
  if (*(char *)(param_4 + 0xd) == '\x01') {
    if (*(char *)(param_4 + 0xc) == ' ') {
      puVar9 = (uint *)(param_4 + 0x16);
      while (uVar6 = *puVar9, uVar6 != 0xffffffff) {
        puVar9 = puVar9 + 1;
        if ((uVar6 & 0x80000000) == 0) {
          param_3 = param_3 + uVar6;
        }
        else {
          uVar6 = uVar6 & 0x7fffffff;
          do {
            uVar3 = *param_3;
            uVar2 = *puVar9;
            bVar8 = (byte)uVar2;
            if ((byte)uVar3 <= bVar8) {
              uVar2 = CONCAT31((int3)(uVar2 >> 8),(byte)uVar3);
              uVar3 = CONCAT31((int3)(uVar3 >> 8),bVar8);
            }
            bVar8 = (byte)(uVar2 >> 8);
            if ((byte)(uVar3 >> 8) <= bVar8) {
              uVar2 = uVar2 & 0xffff0000;
              uVar3 = CONCAT22((short)(uVar3 >> 0x10),CONCAT11(bVar8,(char)uVar3));
            }
            uVar4 = uVar3 >> 8 | uVar3 << 0x18;
            bVar8 = (byte)(uVar2 >> 0x10);
            if ((byte)(uVar3 >> 0x10) <= bVar8) {
              uVar4 = CONCAT22((short)(uVar4 >> 0x10),CONCAT11(bVar8,(char)(uVar3 >> 8)));
            }
            *param_3 = uVar4 << 8 | uVar4 >> 0x18;
            puVar9 = puVar9 + 1;
            param_3 = param_3 + 1;
            uVar6 = uVar6 - 1;
          } while (uVar6 != 0);
        }
      }
    }
    else {
      puVar9 = (uint *)(param_4 + 0x16);
      while (uVar6 = *puVar9, uVar6 != 0xffffffff) {
        puVar9 = puVar9 + 1;
        if ((uVar6 & 0x80000000) == 0) {
          param_3 = param_3 + uVar6;
        }
        else {
          uVar6 = uVar6 & 0x7fffffff;
          do {
            uVar3 = *param_3;
            bVar8 = (byte)*puVar9;
            if ((byte)uVar3 <= bVar8) {
              uVar3 = CONCAT31((int3)(uVar3 >> 8),bVar8);
            }
            if ((byte)(uVar3 >> 8) <= bVar8) {
              uVar3 = CONCAT22((short)(uVar3 >> 0x10),CONCAT11(bVar8,(char)uVar3));
            }
            uVar2 = uVar3 >> 8 | uVar3 << 0x18;
            if ((byte)(uVar3 >> 0x10) <= bVar8) {
              uVar2 = CONCAT22((short)(uVar2 >> 0x10),CONCAT11(bVar8,(char)(uVar3 >> 8)));
            }
            *param_3 = uVar2 << 8 | uVar2 >> 0x18;
            puVar9 = (uint *)((int)puVar9 + 1);
            param_3 = param_3 + 1;
            uVar6 = uVar6 - 1;
          } while (uVar6 != 0);
        }
      }
    }
  }
  else if (*(char *)(param_4 + 0xc) == ' ') {
    iVar1 = *(int *)(param_4 + 4);
    iVar7 = *(int *)(param_4 + 8);
    iRam00410b9f = (0x140 - iVar1) * 4;
    puVar9 = (uint *)(param_4 + 0x16);
    iVar5 = iVar1;
    do {
      do {
        puVar11 = param_3;
        uVar6 = *puVar11;
        uVar3 = *puVar9;
        bVar8 = (byte)uVar3;
        if ((byte)uVar6 <= bVar8) {
          uVar3 = CONCAT31((int3)(uVar3 >> 8),(byte)uVar6);
          uVar6 = CONCAT31((int3)(uVar6 >> 8),bVar8);
        }
        bVar8 = (byte)(uVar3 >> 8);
        if ((byte)(uVar6 >> 8) <= bVar8) {
          uVar3 = uVar3 & 0xffff0000;
          uVar6 = CONCAT22((short)(uVar6 >> 0x10),CONCAT11(bVar8,(char)uVar6));
        }
        uVar2 = uVar6 >> 8 | uVar6 << 0x18;
        bVar8 = (byte)(uVar3 >> 0x10);
        if ((byte)(uVar6 >> 0x10) <= bVar8) {
          uVar2 = CONCAT22((short)(uVar2 >> 0x10),CONCAT11(bVar8,(char)(uVar6 >> 8)));
        }
        *puVar11 = uVar2 << 8 | uVar2 >> 0x18;
        puVar9 = puVar9 + 1;
        iVar5 = iVar5 + -1;
        param_3 = puVar11 + 1;
      } while (iVar5 != 0);
      iVar7 = iVar7 + -1;
      iVar5 = iVar1;
      param_3 = (uint *)((int)puVar11 + 0x11111115);
    } while (iVar7 != 0);
  }
  else {
    iVar1 = *(int *)(param_4 + 4);
    iVar7 = *(int *)(param_4 + 8);
    iRam00410bf5 = (0x140 - iVar1) * 4;
    pbVar10 = (byte *)(param_4 + 0x16);
    iVar5 = iVar1;
    do {
      do {
        puVar9 = param_3;
        uVar6 = *puVar9;
        bVar8 = *pbVar10;
        if ((byte)uVar6 <= bVar8) {
          uVar6 = CONCAT31((int3)(uVar6 >> 8),bVar8);
        }
        if ((byte)(uVar6 >> 8) <= bVar8) {
          uVar6 = CONCAT22((short)(uVar6 >> 0x10),CONCAT11(bVar8,(char)uVar6));
        }
        uVar3 = uVar6 >> 8 | uVar6 << 0x18;
        if ((byte)(uVar6 >> 0x10) <= bVar8) {
          uVar3 = CONCAT22((short)(uVar3 >> 0x10),CONCAT11(bVar8,(char)(uVar6 >> 8)));
        }
        *puVar9 = uVar3 << 8 | uVar3 >> 0x18;
        pbVar10 = pbVar10 + 1;
        iVar5 = iVar5 + -1;
        param_3 = puVar9 + 1;
      } while (iVar5 != 0);
      iVar7 = iVar7 + -1;
      iVar5 = iVar1;
      param_3 = (uint *)((int)puVar9 + 0x11111115);
    } while (iVar7 != 0);
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_004110e0 @ 004110e0 ====

undefined8 __fastcall
FUN_004110e0(undefined4 param_1,undefined4 param_2,int param_3,int param_4,int param_5)

{
  undefined1 uVar1;
  int iVar2;
  undefined4 in_EAX;
  uint uVar3;
  int iVar4;
  int iVar5;
  undefined3 uVar6;
  
  iVar2 = DAT_0041f1ac;
  iVar4 = -64000;
  do {
    uVar3 = *(uint *)(param_3 + 0x3e800 + iVar4 * 4);
    iVar5 = (uint)*(byte *)(param_4 + 64000 + iVar4) - param_5;
    if (0 < iVar5) {
      if (iVar5 < 0x20) {
        uVar3 = ~uVar3;
        uVar6 = (undefined3)((uint)(iVar5 * 0x800) >> 8);
        uVar1 = *(undefined1 *)(iVar2 + CONCAT31(uVar6,(char)(uVar3 >> 8)));
        uVar3 = CONCAT22((ushort)(uVar3 >> 0x18),
                         CONCAT11(*(undefined1 *)(iVar2 + CONCAT31(uVar6,(char)(uVar3 >> 0x10))),
                                  uVar1)) << 8 |
                CONCAT11(uVar1,*(undefined1 *)(iVar2 + CONCAT31(uVar6,(char)uVar3))) & 0xff;
      }
      else {
        uVar3 = 0;
      }
    }
    *(uint *)(param_3 + 0x3e800 + iVar4 * 4) = uVar3;
    iVar4 = iVar4 + 1;
  } while (iVar4 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00411142 @ 00411142 ====

undefined8 __fastcall
FUN_00411142(undefined4 param_1,undefined4 param_2,int param_3,int param_4,int param_5,
            undefined2 param_6)

{
  undefined1 uVar1;
  undefined1 uVar2;
  undefined3 uVar3;
  undefined4 in_EAX;
  uint uVar4;
  uint uVar5;
  int iVar6;
  short sVar7;
  undefined2 uVar10;
  undefined3 uVar9;
  undefined1 *puVar8;
  
  uRam00411181 = param_6;
  iVar6 = -64000;
  puVar8 = DAT_0041f1ac;
  do {
    uVar4 = *(uint *)(param_3 + 0x3e800 + iVar6 * 4);
    uVar10 = (undefined2)((uint)puVar8 >> 0x10);
    sVar7 = *(byte *)(param_5 + 64000 + iVar6) + 0xeeef;
    puVar8 = (undefined1 *)CONCAT22(uVar10,sVar7);
    if (0 < sVar7) {
      if (sVar7 < 0x20) {
        uVar4 = ~uVar4;
        uVar9 = (undefined3)(CONCAT22(uVar10,sVar7 * 0x800) >> 8);
        uVar1 = *(undefined1 *)CONCAT31(uVar9,(char)(uVar4 >> 8));
        uVar5 = ~*(uint *)(param_4 + 0x3e800 + iVar6 * 4);
        uVar3 = CONCAT21(uVar10,~(byte)((ushort)(sVar7 * 0x800) >> 8));
        uVar2 = *(undefined1 *)CONCAT31(uVar3,(char)(uVar5 >> 8));
        puVar8 = (undefined1 *)CONCAT31(uVar3,(char)(uVar5 >> 0x10));
        uVar4 = (CONCAT22((ushort)(uVar5 >> 0x18),CONCAT11(*puVar8,uVar2)) << 8 |
                CONCAT11(uVar2,*(undefined1 *)CONCAT31(uVar3,(char)uVar5)) & 0xff) +
                (CONCAT22((ushort)(uVar4 >> 0x18),
                          CONCAT11(*(undefined1 *)CONCAT31(uVar9,(char)(uVar4 >> 0x10)),uVar1)) << 8
                | CONCAT11(uVar1,*(undefined1 *)CONCAT31(uVar9,(char)uVar4)) & 0xff);
      }
      else {
        uVar4 = *(uint *)(param_4 + 0x3e800 + iVar6 * 4);
      }
    }
    *(uint *)(param_3 + 0x3e800 + iVar6 * 4) = uVar4;
    iVar6 = iVar6 + 1;
  } while (iVar6 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00411312 @ 00411312 ====

undefined8 __fastcall
FUN_00411312(undefined4 param_1,undefined4 param_2,int param_3,int param_4,int param_5)

{
  byte bVar1;
  undefined1 uVar2;
  undefined1 uVar3;
  undefined3 uVar4;
  ushort uVar5;
  undefined3 uVar6;
  undefined4 in_EAX;
  uint uVar7;
  uint uVar8;
  int iVar9;
  undefined2 uVar11;
  undefined1 *puVar10;
  
  iVar9 = -64000;
  puVar10 = DAT_0041f1ac;
  do {
    bVar1 = *(byte *)(param_5 + 64000 + iVar9);
    uVar5 = (ushort)bVar1;
    uVar7 = *(uint *)(param_3 + 0x3e800 + iVar9 * 4);
    uVar11 = (undefined2)((uint)puVar10 >> 0x10);
    puVar10 = (undefined1 *)CONCAT22(uVar11,uVar5);
    if (uVar5 != 0) {
      if (uVar5 < 0xff) {
        uVar7 = ~uVar7;
        uVar6 = CONCAT21(uVar11,bVar1);
        uVar2 = *(undefined1 *)CONCAT31(uVar6,(char)(uVar7 >> 8));
        uVar8 = ~*(uint *)(param_4 + 0x3e800 + iVar9 * 4);
        uVar4 = CONCAT21(uVar11,~bVar1);
        uVar3 = *(undefined1 *)CONCAT31(uVar4,(char)(uVar8 >> 8));
        puVar10 = (undefined1 *)CONCAT31(uVar4,(char)(uVar8 >> 0x10));
        uVar7 = (CONCAT22((ushort)(uVar8 >> 0x18),CONCAT11(*puVar10,uVar3)) << 8 |
                CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar4,(char)uVar8)) & 0xff) +
                (CONCAT22((ushort)(uVar7 >> 0x18),
                          CONCAT11(*(undefined1 *)CONCAT31(uVar6,(char)(uVar7 >> 0x10)),uVar2)) << 8
                | CONCAT11(uVar2,*(undefined1 *)CONCAT31(uVar6,(char)uVar7)) & 0xff);
      }
      else {
        uVar7 = *(uint *)(param_4 + 0x3e800 + iVar9 * 4);
      }
    }
    *(uint *)(param_3 + 0x3e800 + iVar9 * 4) = uVar7;
    iVar9 = iVar9 + 1;
  } while (iVar9 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00411392 @ 00411392 ====

undefined8 __fastcall FUN_00411392(undefined4 param_1,undefined4 param_2,int param_3,int param_4)

{
  int iVar1;
  byte bVar2;
  undefined1 uVar3;
  undefined1 uVar4;
  undefined4 uVar5;
  undefined3 uVar6;
  ushort uVar7;
  undefined3 uVar8;
  undefined4 in_EAX;
  uint uVar9;
  int iVar10;
  undefined2 uVar12;
  undefined1 *puVar11;
  
  iVar1 = param_3 + 0x3e800;
  iVar10 = -64000;
  puVar11 = DAT_0041f1ac;
  do {
    bVar2 = *(byte *)(param_4 + 64000 + iVar10);
    uVar7 = (ushort)bVar2;
    uVar9 = *(uint *)(iVar1 + iVar10 * 4);
    uVar12 = (undefined2)((uint)puVar11 >> 0x10);
    puVar11 = (undefined1 *)CONCAT22(uVar12,uVar7);
    if (uVar7 != 0) {
      if (uVar7 < 0xff) {
        uVar9 = ~uVar9;
        uVar8 = CONCAT21(uVar12,bVar2);
        uVar3 = *(undefined1 *)CONCAT31(uVar8,(char)(uVar9 >> 8));
        uVar5 = *(undefined4 *)(iVar1 + iVar10 * 4);
        uVar6 = CONCAT21(uVar12,~bVar2);
        uVar4 = *(undefined1 *)CONCAT31(uVar6,(char)((uint)uVar5 >> 8));
        puVar11 = (undefined1 *)CONCAT31(uVar6,(char)((uint)uVar5 >> 0x10));
        uVar9 = (CONCAT22((ushort)((uint)uVar5 >> 0x18),CONCAT11(*puVar11,uVar4)) << 8 |
                CONCAT11(uVar4,*(undefined1 *)CONCAT31(uVar6,(char)uVar5)) & 0xff) +
                (CONCAT22((ushort)(uVar9 >> 0x18),
                          CONCAT11(*(undefined1 *)CONCAT31(uVar8,(char)(uVar9 >> 0x10)),uVar3)) << 8
                | CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar8,(char)uVar9)) & 0xff);
      }
      else {
        uVar9 = ~*(uint *)(iVar1 + iVar10 * 4) & 0xffffff;
      }
    }
    *(uint *)(iVar1 + iVar10 * 4) = uVar9;
    iVar10 = iVar10 + 1;
  } while (iVar10 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_004114b4 @ 004114b4 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_004114b4(undefined4 param_1,undefined4 param_2,int param_3,int param_4,int param_5,int param_6,
            int param_7,int param_8)

{
  uint uVar1;
  undefined4 in_EAX;
  uint uVar2;
  uint uVar3;
  int iVar4;
  uint *puVar5;
  
  if (param_4 < 0) {
    param_4 = 0;
  }
  if (0x13f < param_5) {
    param_5 = 0x13f;
  }
  if (param_6 < 0) {
    param_6 = 0;
  }
  if (199 < param_7) {
    param_7 = 199;
  }
  DAT_0041e7f8 = param_6 - param_4;
  DAT_0041e7fc = param_7 - param_5;
  puVar5 = (uint *)(param_3 + (param_4 + param_5 * 0x140) * 4);
  iVar4 = DAT_0041e7f8;
  _DAT_0041e800 = DAT_0041e7fc;
  do {
    do {
      uVar1 = *puVar5;
      uVar3 = uVar1 & 0xff;
      uVar2 = uVar1 >> 8 & 0xff;
      uVar1 = uVar1 >> 0x10 & 0xff;
      *(char *)puVar5 =
           (char)((uint)(*(int *)(param_8 + uVar3 * 4) + *(int *)(param_8 + 0x400 + uVar2 * 4) +
                        *(int *)(param_8 + 0x800 + uVar1 * 4)) >> 0x18) + 'p';
      *(char *)((int)puVar5 + 1) =
           (char)((uint)(*(int *)(param_8 + 0xc00 + uVar3 * 4) +
                         *(int *)(param_8 + 0x1000 + uVar2 * 4) +
                        *(int *)(param_8 + 0x1400 + uVar1 * 4)) >> 0x18) + 'p';
      *(char *)((int)puVar5 + 2) =
           (char)((uint)(*(int *)(param_8 + 0x1800 + uVar3 * 4) +
                         *(int *)(param_8 + 0x1c00 + uVar2 * 4) +
                        *(int *)(param_8 + 0x2000 + uVar1 * 4)) >> 0x18) + 'p';
      puVar5 = puVar5 + 1;
      iVar4 = iVar4 + -1;
    } while (iVar4 != 0);
    puVar5 = puVar5 + (0x140 - DAT_0041e7f8);
    _DAT_0041e800 = _DAT_0041e800 + -1;
    iVar4 = DAT_0041e7f8;
  } while (_DAT_0041e800 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_004116b0 @ 004116b0 ====

undefined8 __fastcall
FUN_004116b0(undefined4 param_1,undefined4 param_2,int param_3,undefined4 param_4,undefined4 param_5
            ,undefined4 param_6,short param_7)

{
  byte bVar1;
  undefined4 uVar2;
  char cVar3;
  undefined1 uVar4;
  ushort uVar5;
  undefined4 in_EAX;
  uint uVar8;
  undefined2 uVar6;
  byte bVar7;
  
  uRam004116ec = param_5;
  uRam004116f3 = param_4;
  uRam004116e3 = param_6;
  uVar8 = 0;
  do {
    bVar1 = (&DAT_11111111)[(ushort)(*(short *)(&DAT_11111111 + uVar8 * 2) + param_7)];
    uVar2 = *(undefined4 *)(&DAT_11111111 + uVar8 * 4);
    cVar3 = (byte)uVar2 + bVar1;
    if (CARRY1((byte)uVar2,bVar1)) {
      cVar3 = -1;
    }
    bVar7 = (byte)((uint)uVar2 >> 8);
    uVar5 = CONCAT11(bVar7 + bVar1,cVar3);
    if (CARRY1(bVar7,bVar1)) {
      uVar5 = CONCAT11(0xff,cVar3);
    }
    bVar7 = (byte)((uint)uVar2 >> 0x10);
    uVar4 = (undefined1)(uVar5 >> 8);
    uVar6 = CONCAT11(bVar7 + bVar1,uVar4);
    if (CARRY1(bVar7,bVar1)) {
      uVar6 = CONCAT11(0xff,uVar4);
    }
    *(uint *)(param_3 + uVar8 * 4) =
         CONCAT22((ushort)((uint)uVar2 >> 0x18),uVar6) << 8 | uVar5 & 0xff;
    uVar8 = uVar8 + 1;
  } while (uVar8 < 0x10000);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_0041171f @ 0041171f ====

undefined8 __fastcall
FUN_0041171f(undefined4 param_1,undefined4 param_2,int param_3,int param_4,int param_5,int param_6)

{
  undefined4 in_EAX;
  int iVar1;
  
  iVar1 = -64000;
  do {
    *(undefined4 *)(param_3 + 0x3e800 + iVar1 * 4) =
         *(undefined4 *)
          (param_6 +
          (uint)CONCAT11(*(undefined1 *)(param_5 + 64000 + iVar1),
                         *(undefined1 *)(param_4 + 64000 + iVar1)) * 4);
    iVar1 = iVar1 + 1;
  } while (iVar1 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_004117dc @ 004117dc ====

undefined8 __fastcall FUN_004117dc(undefined4 param_1,undefined4 param_2)

{
  char cVar1;
  uint in_EAX;
  uint uVar2;
  int iVar3;
  char *pcVar4;
  
  if (in_EAX < 0x40) {
    DAT_0041e80c = *(char **)(&DAT_0041e814 + in_EAX * 4);
  }
  else {
    DAT_0041e80c = DAT_0041e804;
    if (in_EAX != DAT_0041e808) {
      iVar3 = 0x100;
      cVar1 = '\0';
      uVar2 = in_EAX;
      pcVar4 = DAT_0041e804;
      DAT_0041e808 = in_EAX;
      do {
        for (; uVar2 != 0; uVar2 = uVar2 - 1) {
          *pcVar4 = cVar1;
          pcVar4 = pcVar4 + 1;
        }
        cVar1 = cVar1 + '\x01';
        iVar3 = iVar3 + -1;
        uVar2 = in_EAX;
      } while (iVar3 != 0);
    }
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00411827 @ 00411827 ====

undefined8 __fastcall FUN_00411827(undefined4 param_1,undefined4 param_2)

{
  char cVar1;
  undefined4 in_EAX;
  uint uVar2;
  int iVar3;
  uint uVar4;
  char *pcVar5;
  
  uVar4 = 1;
  pcVar5 = DAT_0041e810;
  do {
    *(char **)(&DAT_0041e814 + uVar4 * 4) = pcVar5;
    cVar1 = '\0';
    iVar3 = 0x100;
    uVar2 = uVar4;
    do {
      for (; uVar2 != 0; uVar2 = uVar2 - 1) {
        *pcVar5 = cVar1;
        pcVar5 = pcVar5 + 1;
      }
      cVar1 = cVar1 + '\x01';
      iVar3 = iVar3 + -1;
      uVar2 = uVar4;
    } while (iVar3 != 0);
    uVar4 = uVar4 + 1;
  } while (uVar4 < 0x40);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00411851 @ 00411851 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_00411851(undefined4 param_1,undefined4 param_2,int param_3,int param_4,uint param_5)

{
  uint uVar1;
  uint uVar2;
  undefined4 in_EAX;
  undefined1 *puVar3;
  int iVar4;
  int iVar5;
  byte bVar6;
  undefined1 *puVar7;
  undefined1 *puVar8;
  
  iRam00411905 = param_3 - param_4;
  DAT_0041e914 = param_5;
  iRam0041193c = iRam00411905;
  iRam00411984 = iRam00411905;
  iRam004119bf = iRam00411905;
  FUN_004117dc(param_1,param_2);
  DAT_0041e91c = DAT_0041e914 >> 1;
  DAT_0041e920 = DAT_0041e914 - DAT_0041e91c;
  iRam00411950 = (DAT_0041e920 + -1) * 4;
  iRam0041199f = (DAT_0041e91c + 1) * -4;
  _DAT_0041e924 = 200;
  puVar3 = DAT_0041e80c;
  iVar4 = DAT_0041e920;
  puVar7 = DAT_0041e80c;
  puVar8 = DAT_0041e80c;
  iRam00411965 = iRam0041199f;
  iRam0041191c = iRam00411950;
  do {
    do {
      uVar1 = *(uint *)(param_4 + -4 + iVar4 * 4);
      puVar3 = puVar3 + (uVar1 & 0xff);
      bVar6 = (byte)(uVar1 >> 8);
      puVar8 = puVar8 + bVar6;
      puVar7 = puVar7 + (uVar1 >> 0x10 & 0xff);
      iVar4 = iVar4 + -1;
    } while (iVar4 != 0);
    *(uint *)(&DAT_11111111 + param_4) =
         CONCAT22((short)(CONCAT12((char)(uVar1 >> 0x18),CONCAT11(*puVar7,bVar6)) >> 8),
                  CONCAT11(*puVar8,*puVar3));
    iVar4 = param_4 + 4 + DAT_0041e91c * 4;
    iVar5 = (DAT_0041e91c ^ 0xffffffff) + 1;
    do {
      uVar1 = *(uint *)(&DAT_11111111 + iVar5 * 4 + iVar4);
      puVar3 = puVar3 + (uVar1 & 0xff);
      bVar6 = (byte)(uVar1 >> 8);
      puVar8 = puVar8 + bVar6;
      puVar7 = puVar7 + (uVar1 >> 0x10 & 0xff);
      *(uint *)(&DAT_11111111 + iVar5 * 4 + iVar4) =
           CONCAT22((short)(CONCAT12((char)(uVar1 >> 0x18),CONCAT11(*puVar7,bVar6)) >> 8),
                    CONCAT11(*puVar8,*puVar3));
      iVar5 = iVar5 + 1;
    } while (iVar5 != 0);
    iVar5 = 0x140 - DAT_0041e914;
    do {
      uVar1 = *(uint *)(&DAT_11111111 + iVar4);
      uVar2 = *(uint *)(&DAT_11111111 + iVar4);
      puVar3 = puVar3 + ((uVar1 & 0xff) - (uVar2 & 0xff));
      bVar6 = (byte)(uVar2 >> 8);
      puVar8 = puVar8 + ((uVar1 >> 8 & 0xff) - (uint)bVar6);
      puVar7 = puVar7 + ((uVar1 >> 0x10 & 0xff) - (uVar2 >> 0x10 & 0xff));
      *(uint *)(&DAT_11111111 + iVar4) =
           CONCAT22((short)(CONCAT12((char)(uVar2 >> 0x18),CONCAT11(*puVar7,bVar6)) >> 8),
                    CONCAT11(*puVar8,*puVar3));
      iVar4 = iVar4 + 4;
      iVar5 = iVar5 + -1;
    } while (iVar5 != 0);
    param_4 = iVar4 + (DAT_0041e920 - 1U) * 4;
    iVar4 = (DAT_0041e920 - 1U ^ 0xffffffff) + 1;
    do {
      uVar1 = *(uint *)(&DAT_11111111 + iVar4 * 4 + param_4);
      puVar3 = puVar3 + -(uVar1 & 0xff);
      bVar6 = (byte)(uVar1 >> 8);
      puVar8 = puVar8 + -(uint)bVar6;
      puVar7 = puVar7 + -(uVar1 >> 0x10 & 0xff);
      *(uint *)(&DAT_11111111 + iVar4 * 4 + param_4) =
           CONCAT22((short)(CONCAT12((char)(uVar1 >> 0x18),CONCAT11(*puVar7,bVar6)) >> 8),
                    CONCAT11(*puVar8,*puVar3));
      iVar4 = iVar4 + 1;
    } while (iVar4 != 0);
    _DAT_0041e924 = _DAT_0041e924 + -1;
    puVar3 = DAT_0041e80c;
    iVar4 = DAT_0041e920;
    puVar7 = DAT_0041e80c;
    puVar8 = DAT_0041e80c;
  } while (_DAT_0041e924 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_004119d5 @ 004119d5 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_004119d5(undefined4 param_1,undefined4 param_2,int param_3,int param_4,uint param_5)

{
  uint uVar1;
  undefined4 in_EAX;
  undefined1 *puVar2;
  int iVar3;
  uint uVar4;
  int iVar5;
  byte bVar6;
  undefined1 *puVar7;
  int iVar8;
  undefined1 *puVar9;
  
  iRam00411ab1 = param_3 - param_4;
  DAT_0041e914 = param_5;
  iRam00411ae2 = iRam00411ab1;
  iRam00411b30 = iRam00411ab1;
  iRam00411b65 = iRam00411ab1;
  FUN_004117dc(param_1,param_2);
  DAT_0041e91c = DAT_0041e914 >> 1;
  DAT_0041e920 = DAT_0041e914 - DAT_0041e91c;
  iRam00411ac3 = (DAT_0041e920 + -1) * 0x500;
  iRam00411b11 = (DAT_0041e91c + 1) * -0x500;
  _DAT_0041e924 = 0x140;
  iRam00411afc = iRam00411ac3;
  iRam00411b46 = iRam00411b11;
  do {
    iVar3 = DAT_0041e920 * 0x140;
    puVar2 = DAT_0041e80c;
    puVar7 = DAT_0041e80c;
    puVar9 = DAT_0041e80c;
    do {
      uVar4 = *(uint *)(param_4 + -0x500 + iVar3 * 4);
      puVar2 = puVar2 + (uVar4 & 0xff);
      bVar6 = (byte)(uVar4 >> 8);
      puVar9 = puVar9 + bVar6;
      puVar7 = puVar7 + (uVar4 >> 0x10 & 0xff);
      iVar3 = iVar3 + -0x140;
    } while (iVar3 != 0);
    *(uint *)(&DAT_11111111 + param_4) =
         CONCAT22((short)(CONCAT12((char)(uVar4 >> 0x18),CONCAT11(*puVar7,bVar6)) >> 8),
                  CONCAT11(*puVar9,*puVar2));
    iVar3 = param_4 + 0x500;
    uVar4 = DAT_0041e91c;
    do {
      uVar1 = *(uint *)(&DAT_11111111 + iVar3);
      puVar2 = puVar2 + (uVar1 & 0xff);
      bVar6 = (byte)(uVar1 >> 8);
      puVar9 = puVar9 + bVar6;
      puVar7 = puVar7 + (uVar1 >> 0x10 & 0xff);
      *(uint *)(&DAT_11111111 + iVar3) =
           CONCAT22((short)(CONCAT12((char)(uVar1 >> 0x18),CONCAT11(*puVar7,bVar6)) >> 8),
                    CONCAT11(*puVar9,*puVar2));
      iVar3 = iVar3 + 0x500;
      uVar4 = uVar4 - 1;
    } while (uVar4 != 0);
    iVar5 = 200 - DAT_0041e914;
    do {
      uVar4 = *(uint *)(&DAT_11111111 + iVar3);
      uVar1 = *(uint *)(&DAT_11111111 + iVar3);
      puVar2 = puVar2 + ((uVar4 & 0xff) - (uVar1 & 0xff));
      bVar6 = (byte)(uVar1 >> 8);
      puVar9 = puVar9 + ((uVar4 >> 8 & 0xff) - (uint)bVar6);
      puVar7 = puVar7 + ((uVar4 >> 0x10 & 0xff) - (uVar1 >> 0x10 & 0xff));
      *(uint *)(&DAT_11111111 + iVar3) =
           CONCAT22((short)(CONCAT12((char)(uVar1 >> 0x18),CONCAT11(*puVar7,bVar6)) >> 8),
                    CONCAT11(*puVar9,*puVar2));
      iVar3 = iVar3 + 0x500;
      iVar5 = iVar5 + -1;
    } while (iVar5 != 0);
    iVar5 = DAT_0041e920 + -1;
    do {
      iVar8 = iVar3;
      uVar4 = *(uint *)(&DAT_11111111 + iVar8);
      puVar2 = puVar2 + -(uVar4 & 0xff);
      bVar6 = (byte)(uVar4 >> 8);
      puVar9 = puVar9 + -(uint)bVar6;
      puVar7 = puVar7 + -(uVar4 >> 0x10 & 0xff);
      *(uint *)(&DAT_11111111 + iVar8) =
           CONCAT22((short)(CONCAT12((char)(uVar4 >> 0x18),CONCAT11(*puVar7,bVar6)) >> 8),
                    CONCAT11(*puVar9,*puVar2));
      iVar5 = iVar5 + -1;
      iVar3 = iVar8 + 0x500;
    } while (iVar5 != 0);
    param_4 = iVar8 + -0x3e2fc;
    _DAT_0041e924 = _DAT_0041e924 + -1;
  } while (_DAT_0041e924 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00411b87 @ 00411b87 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_00411b87(undefined4 param_1,uint param_2,int param_3,undefined4 *param_4,uint *param_5)

{
  uint *puVar1;
  undefined4 in_EAX;
  uint uVar2;
  undefined1 *puVar3;
  int iVar4;
  uint uVar5;
  byte bVar6;
  undefined1 *puVar7;
  undefined4 *puVar8;
  undefined1 *puVar9;
  
  iRam00411c79 = param_3 - (int)param_4;
  DAT_0041e934 = param_5;
  _DAT_0041e924 = 200;
  uVar5 = param_2;
  iRam00411cb0 = iRam00411c79;
  iRam00411cf8 = iRam00411c79;
  iRam00411d33 = iRam00411c79;
  do {
    while( true ) {
      puVar1 = DAT_0041e934;
      DAT_0041e934 = DAT_0041e934 + 1;
      uVar2 = *puVar1;
      if ((int)uVar2 < 3) break;
      if (0x3f < (int)uVar2) {
        uVar2 = 0x3f;
      }
      DAT_0041e914 = uVar2;
      FUN_004117dc(param_1,uVar5);
      DAT_0041e91c = DAT_0041e914 >> 1;
      DAT_0041e920 = DAT_0041e914 - DAT_0041e91c;
      iRam00411c90 = (DAT_0041e920 + -1) * 4;
      iRam00411cd9 = (DAT_0041e91c + 1) * -4;
      puVar3 = DAT_0041e80c;
      iVar4 = DAT_0041e920;
      puVar7 = DAT_0041e80c;
      puVar9 = DAT_0041e80c;
      do {
        uVar5 = param_4[iVar4 + -1];
        puVar3 = puVar3 + (uVar5 & 0xff);
        bVar6 = (byte)(uVar5 >> 8);
        puVar9 = puVar9 + bVar6;
        puVar7 = puVar7 + (uVar5 >> 0x10 & 0xff);
        iVar4 = iVar4 + -1;
      } while (iVar4 != 0);
      iRam00411cc4 = iRam00411c90;
      iRam00411d13 = iRam00411cd9;
      *(uint *)((int)param_4 + 0x11111111) =
           CONCAT22((short)(CONCAT12((char)(uVar5 >> 0x18),CONCAT11(*puVar7,bVar6)) >> 8),
                    CONCAT11(*puVar9,*puVar3));
      puVar8 = param_4 + DAT_0041e91c + 1;
      iVar4 = (DAT_0041e91c ^ 0xffffffff) + 1;
      do {
        uVar5 = *(uint *)(&DAT_11111111 + (int)puVar8 + iVar4 * 4);
        puVar3 = puVar3 + (uVar5 & 0xff);
        bVar6 = (byte)(uVar5 >> 8);
        puVar9 = puVar9 + bVar6;
        puVar7 = puVar7 + (uVar5 >> 0x10 & 0xff);
        *(uint *)(&DAT_11111111 + (int)puVar8 + iVar4 * 4) =
             CONCAT22((short)(CONCAT12((char)(uVar5 >> 0x18),CONCAT11(*puVar7,bVar6)) >> 8),
                      CONCAT11(*puVar9,*puVar3));
        iVar4 = iVar4 + 1;
      } while (iVar4 != 0);
      iVar4 = 0x140 - DAT_0041e914;
      do {
        uVar5 = *(uint *)((int)puVar8 + 0x11111111);
        uVar2 = *(uint *)((int)puVar8 + 0x11111111);
        puVar3 = puVar3 + ((uVar5 & 0xff) - (uVar2 & 0xff));
        bVar6 = (byte)(uVar2 >> 8);
        puVar9 = puVar9 + ((uVar5 >> 8 & 0xff) - (uint)bVar6);
        puVar7 = puVar7 + ((uVar5 >> 0x10 & 0xff) - (uVar2 >> 0x10 & 0xff));
        *(uint *)((int)puVar8 + 0x11111111) =
             CONCAT22((short)(CONCAT12((char)(uVar2 >> 0x18),CONCAT11(*puVar7,bVar6)) >> 8),
                      CONCAT11(*puVar9,*puVar3));
        puVar8 = puVar8 + 1;
        iVar4 = iVar4 + -1;
      } while (iVar4 != 0);
      param_4 = puVar8 + (DAT_0041e920 - 1U);
      iVar4 = (DAT_0041e920 - 1U ^ 0xffffffff) + 1;
      do {
        uVar2 = *(uint *)(&DAT_11111111 + (int)param_4 + iVar4 * 4);
        puVar3 = puVar3 + -(uVar2 & 0xff);
        bVar6 = (byte)(uVar2 >> 8);
        puVar9 = puVar9 + -(uint)bVar6;
        uVar5 = uVar2 >> 0x10 & 0xff;
        puVar7 = puVar7 + -uVar5;
        *(uint *)(&DAT_11111111 + (int)param_4 + iVar4 * 4) =
             CONCAT22((short)(CONCAT12((char)(uVar2 >> 0x18),CONCAT11(*puVar7,bVar6)) >> 8),
                      CONCAT11(*puVar9,*puVar3));
        iVar4 = iVar4 + 1;
      } while (iVar4 != 0);
      _DAT_0041e924 = _DAT_0041e924 + -1;
      param_1 = 0;
      if (_DAT_0041e924 == 0) goto LAB_00411d46;
    }
    puVar8 = (undefined4 *)((int)param_4 + iRam00411c79);
    for (iVar4 = 0x140; iVar4 != 0; iVar4 = iVar4 + -1) {
      *puVar8 = *param_4;
      param_4 = param_4 + 1;
      puVar8 = puVar8 + 1;
    }
    _DAT_0041e924 = _DAT_0041e924 + -1;
    param_1 = 0;
  } while (_DAT_0041e924 != 0);
LAB_00411d46:
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00411fe4 @ 00411fe4 ====

undefined8 __fastcall
FUN_00411fe4(undefined4 param_1,undefined4 param_2,int param_3,int param_4,ushort *param_5,
            undefined4 param_6)

{
  ushort uVar1;
  int iVar2;
  ushort uVar3;
  undefined4 in_EAX;
  int iVar4;
  ushort *puVar5;
  uint *puVar6;
  int iVar7;
  
  DAT_0041e940 = param_6;
  bRam0041205e = (byte)param_6;
  DAT_0041e944 = param_3;
  iRam00412064 = param_3;
  iRam00412070 = param_4;
  iRam00412082 = param_4;
  iRam0041207a = (1 << (bRam0041205e & 0x1f)) << 1;
  iVar7 = 1 << (bRam0041205e & 0x1f);
  uVar3 = 0;
  puVar5 = param_5;
  do {
    uVar3 = uVar3 + *(byte *)(param_4 + (uint)*puVar5);
    puVar5 = puVar5 + 1;
    iVar7 = iVar7 + -1;
  } while (iVar7 != 0);
  iVar7 = 0x17800;
  bRam0041206b = bRam0041205e;
  do {
    uVar1 = *param_5;
    (&DAT_11111111)[uVar1] = (char)(uVar3 >> 6);
    iVar2 = DAT_0041e944;
    uVar3 = (((uVar3 >> 6) << 6 | uVar3 & 0x3f) - (ushort)(byte)(&DAT_11111111)[uVar1]) +
            (ushort)(byte)(&DAT_11111111)[*(ushort *)((int)param_5 + 0x11111111)];
    param_5 = param_5 + 1;
    iVar7 = iVar7 + -1;
    iVar4 = DAT_0041f1a8;
    puVar6 = DAT_0041f1bc;
  } while (iVar7 != 0);
  do {
    *(undefined1 *)(iVar2 + (*puVar6 >> 0x10)) = *(undefined1 *)(iVar2 + (*puVar6 & 0xffff));
    iVar4 = iVar4 + -1;
    puVar6 = puVar6 + 1;
  } while (iVar4 != 0);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_004120bc @ 004120bc ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_004120bc(undefined4 param_1,undefined4 param_2,uint *param_3,int param_4,int *param_5)

{
  byte bVar1;
  undefined1 uVar2;
  undefined4 uVar3;
  int *piVar4;
  uint *puVar5;
  undefined4 in_EAX;
  int iVar6;
  int iVar7;
  int iVar8;
  undefined3 uVar9;
  int iVar10;
  int iVar11;
  undefined1 *puVar12;
  int iVar13;
  int iVar14;
  int iVar15;
  int iVar16;
  undefined2 uVar18;
  undefined1 *puVar17;
  short sVar19;
  short sVar20;
  uint uVar21;
  uint uVar22;
  uint *puVar23;
  uint *puVar24;
  bool bVar25;
  bool bVar26;
  
  DAT_0041e9bc = param_3;
  DAT_0041e9b8 = param_5;
  DAT_0041e9b4 = param_4;
  _DAT_0041e9ac = 0x19;
LAB_004120e6:
  do {
    _DAT_0041e9b0 = 0x28;
    do {
      while( true ) {
        iVar6 = (DAT_0041e9b8[3] - *DAT_0041e9b8) * 0x100;
        iVar7 = iVar6 >> 0xb;
        iVar13 = (DAT_0041e9b8[4] - DAT_0041e9b8[1]) * 0x100;
        iVar14 = iVar13 >> 0xb;
        DAT_0041e95c = DAT_0041e9b8[5] - DAT_0041e9b8[2] >> 3;
        uRam00412295 = iVar7 << 0x10;
        uRam004122a1 = iVar14 << 0x10;
        uRam004122b7 = DAT_0041e95c << 0x10;
        cRam004122bd = (char)((uint)DAT_0041e95c >> 0x10);
        iVar8 = (DAT_0041e9b8[0x7b] - *DAT_0041e9b8) * 0x100;
        iVar10 = (DAT_0041e9b8[0x7c] - DAT_0041e9b8[1]) * 0x100;
        iVar15 = DAT_0041e9b8[0x7d] - DAT_0041e9b8[2] >> 3;
        _DAT_0041e964 = (undefined2)(iVar8 >> 0xb);
        cRam0041e967 = (char)((uint)iVar8 >> 0x18);
        DAT_0041e966 = cRam0041e967 >> 3;
        cRam0041e967 = cRam0041e967 >> 7;
        _DAT_0041e96c = (undefined2)(iVar10 >> 0xb);
        cRam0041e96f = (char)((uint)iVar10 >> 0x18);
        DAT_0041e96e = cRam0041e96f >> 3;
        cRam0041e96f = cRam0041e96f >> 7;
        _DAT_0041e974 = (undefined2)iVar15;
        DAT_0041e976 = (char)((uint)iVar15 >> 0x10);
        cRam0041e977 = (char)(DAT_0041e9b8[0x7d] - DAT_0041e9b8[2] >> 0x1b);
        iVar8 = ((DAT_0041e9b8[0x7e] - DAT_0041e9b8[0x7b]) * 0x100 >> 0xb) - iVar7;
        iVar15 = ((DAT_0041e9b8[0x7f] - DAT_0041e9b8[0x7c]) * 0x100 >> 0xb) - iVar14;
        iVar16 = (DAT_0041e9b8[0x80] - DAT_0041e9b8[0x7d] >> 3) - DAT_0041e95c;
        iVar10 = iVar8 >> 3;
        iVar11 = iVar15 >> 3;
        DAT_0041e97a._2_2_ = (undefined2)iVar10;
        DAT_0041e97e = (char)((uint)iVar10 >> 0x10);
        cRam0041e97f = (char)(iVar8 >> 0x1b);
        DAT_0041e982._2_2_ = (undefined2)iVar11;
        DAT_0041e986 = (char)((uint)iVar11 >> 0x10);
        cRam0041e987 = (char)(iVar15 >> 0x1b);
        DAT_0041e98a._2_2_ = (undefined2)(iVar16 >> 3);
        DAT_0041e98e._0_2_ = (short)(iVar16 >> 0x13);
        bVar1 = *(byte *)((int)DAT_0041e9b8 + 0x202);
        iVar10 = CONCAT22((ushort)(DAT_0041e9b4 + (uint)*(byte *)((int)DAT_0041e9b8 + 3) * 0x40000
                                  >> 0x12),
                          CONCAT11(*(undefined1 *)((int)DAT_0041e9b8 + 6),
                                   *(undefined1 *)((int)DAT_0041e9b8 + 2)));
        iVar8 = CONCAT22((short)((uint)DAT_0041f1a4 >> 0x10),
                         CONCAT11(*(undefined1 *)((int)DAT_0041e9b8 + 10),bVar1));
        uVar22 = *(uint *)((int)DAT_0041e9b8 + 6);
        DAT_0041e94c._2_1_ = (char)(iVar6 >> 0x1b);
        DAT_0041e954._2_1_ = (char)(iVar13 >> 0x1b);
        puVar12 = (undefined1 *)
                  CONCAT22((short)((uint)*(undefined4 *)((int)DAT_0041e9b8 + -2) >> 0x10),
                           CONCAT11(DAT_0041e954._2_1_,DAT_0041e94c._2_1_));
        uVar18 = (undefined2)((uint)*(undefined4 *)((int)DAT_0041e9b8 + 2) >> 0x10);
        uRam004123b1 = uRam00412295;
        uRam004123b9 = uRam004122a1;
        DAT_0041e94c = iVar7;
        DAT_0041e954 = iVar14;
        if (((*(byte *)((int)DAT_0041e9b8 + 10) == 0 && *(byte *)((int)DAT_0041e9b8 + 0x16) == 0) &&
            *(byte *)((int)DAT_0041e9b8 + 0x1f6) == 0) && bVar1 == 0) break;
        if ((*(byte *)((int)DAT_0041e9b8 + 10) & *(byte *)((int)DAT_0041e9b8 + 0x16) &
             *(byte *)((int)DAT_0041e9b8 + 0x1f6) & bVar1) == 0xff) {
          sVar19 = 8;
          puVar23 = DAT_0041e9bc;
          do {
            sVar20 = 8;
            do {
              puVar24 = puVar23;
              *puVar24 = 0xffffff;
              puVar5 = DAT_0041e9bc;
              piVar4 = DAT_0041e9b8;
              sVar20 = sVar20 + -1;
              puVar23 = puVar24 + 1;
            } while (sVar20 != 0);
            puVar23 = puVar24 + 0x139;
            sVar19 = sVar19 + -1;
          } while (sVar19 != 0);
          DAT_0041e9b8 = DAT_0041e9b8 + 3;
          DAT_0041e9bc = DAT_0041e9bc + 8;
          _DAT_0041e9b0 = _DAT_0041e9b0 + -1;
          if (_DAT_0041e9b0 == 0) {
            DAT_0041e9b8 = piVar4 + 6;
            DAT_0041e9bc = puVar5 + 0x8c8;
            _DAT_0041e9ac = _DAT_0041e9ac + -1;
            if (_DAT_0041e9ac == 0) {
              return CONCAT44(param_2,in_EAX);
            }
            goto LAB_004120e6;
          }
        }
        else {
          puVar17 = (undefined1 *)CONCAT22(uVar18,8);
          puVar23 = DAT_0041e9bc;
          do {
            DAT_0041e98e._2_2_ = (undefined2)iVar10;
            uRam0041e992 = (undefined2)((uint)iVar10 >> 0x10);
            uVar21 = CONCAT22((short)(uVar22 >> 0x10),8);
            DAT_0041e994 = puVar12;
            DAT_0041e998 = puVar17;
            DAT_0041e99c = iVar8;
            DAT_0041e9a0 = uVar22;
            do {
              puVar24 = puVar23;
              uVar3 = *(undefined4 *)(iVar10 * 4);
              bVar25 = (undefined1 *)0xeeeeeeee < puVar12;
              puVar12 = &DAT_11111111 + (int)puVar12;
              uVar9 = (undefined3)((uint)iVar8 >> 8);
              bVar26 = (undefined1 *)0xeeeeeeee < puVar17;
              puVar17 = &DAT_11111111 + (int)puVar17;
              iVar10 = CONCAT22((short)((uint)iVar10 >> 0x10),
                                CONCAT11((char)((uint)iVar10 >> 8) + (char)((uint)puVar12 >> 8) +
                                         bVar26,(char)iVar10 + (char)puVar12 + bVar25));
              uVar2 = *(undefined1 *)CONCAT31(uVar9,(char)((uint)uVar3 >> 8));
              iVar8 = (uint)CONCAT21((short)((uint)iVar8 >> 0x10),
                                     (char)((uint)iVar8 >> 8) + '\x11' + (0xeeeeeeee < uVar21)) << 8
              ;
              *puVar24 = CONCAT22((ushort)((uint)uVar3 >> 0x18),
                                  CONCAT11(*(undefined1 *)
                                            CONCAT31(uVar9,(char)((uint)uVar3 >> 0x10)),uVar2)) << 8
                         | CONCAT11(uVar2,*(undefined1 *)CONCAT31(uVar9,(char)uVar3)) & 0xff;
              puVar5 = DAT_0041e9bc;
              piVar4 = DAT_0041e9b8;
              sVar19 = (short)(&DAT_11111111 + uVar21) + -1;
              uVar21 = CONCAT22((short)((uint)(&DAT_11111111 + uVar21) >> 0x10),sVar19);
              puVar23 = puVar24 + 1;
            } while (sVar19 != 0);
            puVar23 = puVar24 + 0x139;
            bVar25 = CARRY4(uRam00412295,CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a));
            uRam00412295 = uRam00412295 + CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a);
            bVar26 = CARRY4(uRam004122a1,CONCAT22(DAT_0041e982._2_2_,(undefined2)DAT_0041e982));
            uRam004122a1 = uRam004122a1 + CONCAT22(DAT_0041e982._2_2_,(undefined2)DAT_0041e982);
            uVar22 = CONCAT22((short)((uint)DAT_0041e994 >> 0x10),
                              CONCAT11((char)((uint)DAT_0041e994 >> 8) + DAT_0041e986 + bVar26,
                                       (char)DAT_0041e994 + DAT_0041e97e + bVar25));
            bVar25 = CARRY4(uRam004122b7,CONCAT22(DAT_0041e98a._2_2_,(undefined2)DAT_0041e98a));
            uRam004122b7 = uRam004122b7 + CONCAT22(DAT_0041e98a._2_2_,(undefined2)DAT_0041e98a);
            cRam004122bd = cRam004122bd + (char)(short)DAT_0041e98e + bVar25;
            puVar12 = (undefined1 *)(uVar22 + CONCAT22(_DAT_0041e964,_DAT_0041e962));
            iVar10 = CONCAT22(uRam0041e992,
                              CONCAT11((char)((ushort)DAT_0041e98e._2_2_ >> 8) + DAT_0041e96e +
                                       CARRY4((uint)DAT_0041e998,
                                              CONCAT22(_DAT_0041e96c,_DAT_0041e96a)),
                                       (char)DAT_0041e98e._2_2_ + DAT_0041e966 +
                                       CARRY4(uVar22,CONCAT22(_DAT_0041e964,_DAT_0041e962))));
            uVar22 = DAT_0041e9a0 + CONCAT22(_DAT_0041e974,_DAT_0041e972);
            iVar8 = CONCAT22((short)((uint)DAT_0041e99c >> 0x10),
                             CONCAT11((char)((uint)DAT_0041e99c >> 8) + DAT_0041e976 +
                                      CARRY4(DAT_0041e9a0,CONCAT22(_DAT_0041e974,_DAT_0041e972)),
                                      (char)DAT_0041e99c));
            sVar19 = (short)(DAT_0041e998 + CONCAT22(_DAT_0041e96c,_DAT_0041e96a)) + -1;
            puVar17 = (undefined1 *)
                      CONCAT22((short)((uint)(DAT_0041e998 + CONCAT22(_DAT_0041e96c,_DAT_0041e96a))
                                      >> 0x10),sVar19);
          } while (sVar19 != 0);
          DAT_0041e9b8 = DAT_0041e9b8 + 3;
          DAT_0041e9bc = DAT_0041e9bc + 8;
          _DAT_0041e9b0 = _DAT_0041e9b0 + -1;
          if (_DAT_0041e9b0 == 0) {
            DAT_0041e9b8 = piVar4 + 6;
            DAT_0041e9bc = puVar5 + 0x8c8;
            _DAT_0041e9ac = _DAT_0041e9ac + -1;
            if (_DAT_0041e9ac == 0) {
              return CONCAT44(param_2,in_EAX);
            }
            goto LAB_004120e6;
          }
        }
      }
      puVar17 = (undefined1 *)CONCAT22(uVar18,8);
      puVar23 = DAT_0041e9bc;
      do {
        DAT_0041e98e._2_2_ = (undefined2)iVar10;
        uRam0041e992 = (undefined2)((uint)iVar10 >> 0x10);
        sVar19 = 8;
        DAT_0041e994 = puVar12;
        DAT_0041e998 = puVar17;
        do {
          puVar24 = puVar23;
          puVar23 = (uint *)(iVar10 * 4);
          bVar25 = (undefined1 *)0xeeeeeeee < puVar12;
          puVar12 = &DAT_11111111 + (int)puVar12;
          bVar26 = (undefined1 *)0xeeeeeeee < puVar17;
          puVar17 = &DAT_11111111 + (int)puVar17;
          iVar10 = CONCAT22((short)((uint)iVar10 >> 0x10),
                            CONCAT11((char)((uint)iVar10 >> 8) + (char)((uint)puVar12 >> 8) + bVar26
                                     ,(char)iVar10 + (char)puVar12 + bVar25));
          *puVar24 = *puVar23;
          puVar5 = DAT_0041e9bc;
          piVar4 = DAT_0041e9b8;
          sVar19 = sVar19 + -1;
          puVar23 = puVar24 + 1;
        } while (sVar19 != 0);
        puVar23 = puVar24 + 0x139;
        bVar25 = CARRY4(uRam004123b1,CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a));
        uRam004123b1 = uRam004123b1 + CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a);
        bVar26 = CARRY4(uRam004123b9,CONCAT22(DAT_0041e982._2_2_,(undefined2)DAT_0041e982));
        uRam004123b9 = uRam004123b9 + CONCAT22(DAT_0041e982._2_2_,(undefined2)DAT_0041e982);
        uVar22 = CONCAT22((short)((uint)DAT_0041e994 >> 0x10),
                          CONCAT11((char)((uint)DAT_0041e994 >> 8) + DAT_0041e986 + bVar26,
                                   (char)DAT_0041e994 + DAT_0041e97e + bVar25));
        puVar12 = (undefined1 *)(uVar22 + CONCAT22(_DAT_0041e964,_DAT_0041e962));
        iVar10 = CONCAT22(uRam0041e992,
                          CONCAT11((char)((ushort)DAT_0041e98e._2_2_ >> 8) + DAT_0041e96e +
                                   CARRY4((uint)DAT_0041e998,CONCAT22(_DAT_0041e96c,_DAT_0041e96a)),
                                   (char)DAT_0041e98e._2_2_ + DAT_0041e966 +
                                   CARRY4(uVar22,CONCAT22(_DAT_0041e964,_DAT_0041e962))));
        sVar19 = (short)(DAT_0041e998 + CONCAT22(_DAT_0041e96c,_DAT_0041e96a)) + -1;
        puVar17 = (undefined1 *)
                  CONCAT22((short)((uint)(DAT_0041e998 + CONCAT22(_DAT_0041e96c,_DAT_0041e96a)) >>
                                  0x10),sVar19);
      } while (sVar19 != 0);
      DAT_0041e9b8 = DAT_0041e9b8 + 3;
      DAT_0041e9bc = DAT_0041e9bc + 8;
      _DAT_0041e9b0 = _DAT_0041e9b0 + -1;
    } while (_DAT_0041e9b0 != 0);
    DAT_0041e9b8 = piVar4 + 6;
    DAT_0041e9bc = puVar5 + 0x8c8;
    _DAT_0041e9ac = _DAT_0041e9ac + -1;
    if (_DAT_0041e9ac == 0) {
      return CONCAT44(param_2,in_EAX);
    }
  } while( true );
}


// ==== FUN_00412cba @ 00412cba ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_00412cba(undefined4 param_1,undefined4 param_2,byte *param_3,undefined4 param_4,int *param_5)

{
  byte bVar1;
  int *piVar2;
  undefined4 in_EAX;
  int iVar3;
  int iVar4;
  int iVar5;
  int iVar6;
  int iVar7;
  undefined1 *puVar8;
  int iVar9;
  int iVar10;
  int iVar11;
  int iVar12;
  undefined2 uVar14;
  undefined1 *puVar13;
  short sVar15;
  short sVar16;
  uint uVar17;
  uint uVar18;
  byte *pbVar19;
  byte *pbVar20;
  byte *pbVar21;
  byte *pbVar22;
  bool bVar23;
  bool bVar24;
  
  DAT_0041e9bc = param_3;
  DAT_0041e9b8 = param_5;
  DAT_0041e9b4 = param_4;
  _DAT_0041e9ac = 0x19;
LAB_00412ce4:
  do {
    _DAT_0041e9b0 = 0x28;
    do {
      while( true ) {
        iVar3 = (DAT_0041e9b8[3] - *DAT_0041e9b8) * 0x100;
        iVar4 = iVar3 >> 0xb;
        iVar9 = (DAT_0041e9b8[4] - DAT_0041e9b8[1]) * 0x100;
        iVar10 = iVar9 >> 0xb;
        DAT_0041e95c = DAT_0041e9b8[5] - DAT_0041e9b8[2] >> 3;
        uRam00412e89 = iVar4 << 0x10;
        uRam00412e93 = iVar10 << 0x10;
        uRam00412e9b = DAT_0041e95c << 0x10;
        cRam00412ea1 = (char)((uint)DAT_0041e95c >> 0x10);
        iVar5 = (DAT_0041e9b8[0x7b] - *DAT_0041e9b8) * 0x100;
        iVar6 = (DAT_0041e9b8[0x7c] - DAT_0041e9b8[1]) * 0x100;
        iVar11 = DAT_0041e9b8[0x7d] - DAT_0041e9b8[2] >> 3;
        _DAT_0041e964 = (undefined2)(iVar5 >> 0xb);
        cRam0041e967 = (char)((uint)iVar5 >> 0x18);
        DAT_0041e966 = cRam0041e967 >> 3;
        cRam0041e967 = cRam0041e967 >> 7;
        _DAT_0041e96c = (undefined2)(iVar6 >> 0xb);
        cRam0041e96f = (char)((uint)iVar6 >> 0x18);
        DAT_0041e96e = cRam0041e96f >> 3;
        cRam0041e96f = cRam0041e96f >> 7;
        _DAT_0041e974 = (undefined2)iVar11;
        DAT_0041e976 = (char)((uint)iVar11 >> 0x10);
        cRam0041e977 = (char)(DAT_0041e9b8[0x7d] - DAT_0041e9b8[2] >> 0x1b);
        iVar5 = ((DAT_0041e9b8[0x7e] - DAT_0041e9b8[0x7b]) * 0x100 >> 0xb) - iVar4;
        iVar11 = ((DAT_0041e9b8[0x7f] - DAT_0041e9b8[0x7c]) * 0x100 >> 0xb) - iVar10;
        iVar12 = (DAT_0041e9b8[0x80] - DAT_0041e9b8[0x7d] >> 3) - DAT_0041e95c;
        iVar6 = iVar5 >> 3;
        iVar7 = iVar11 >> 3;
        DAT_0041e97a._2_2_ = (undefined2)iVar6;
        DAT_0041e97e = (char)((uint)iVar6 >> 0x10);
        cRam0041e97f = (char)(iVar5 >> 0x1b);
        DAT_0041e982._2_2_ = (undefined2)iVar7;
        DAT_0041e986 = (char)((uint)iVar7 >> 0x10);
        cRam0041e987 = (char)(iVar11 >> 0x1b);
        DAT_0041e98a._2_2_ = (undefined2)(iVar12 >> 3);
        DAT_0041e98e._0_2_ = (short)(iVar12 >> 0x13);
        bVar1 = *(byte *)((int)DAT_0041e9b8 + 0x202);
        pbVar22 = (byte *)CONCAT22((short)((uint)DAT_0041e9b4 >> 0x10),
                                   CONCAT11(*(undefined1 *)((int)DAT_0041e9b8 + 6),
                                            *(undefined1 *)((int)DAT_0041e9b8 + 2)));
        iVar5 = CONCAT22((short)((uint)DAT_0041f1ac >> 0x10),
                         CONCAT11(*(undefined1 *)((int)DAT_0041e9b8 + 10),bVar1));
        uVar18 = *(uint *)((int)DAT_0041e9b8 + 6);
        DAT_0041e94c._2_1_ = (char)(iVar3 >> 0x1b);
        DAT_0041e954._2_1_ = (char)(iVar9 >> 0x1b);
        puVar8 = (undefined1 *)
                 CONCAT22((short)((uint)*(undefined4 *)((int)DAT_0041e9b8 + -2) >> 0x10),
                          CONCAT11(DAT_0041e954._2_1_,DAT_0041e94c._2_1_));
        uVar14 = (undefined2)((uint)*(undefined4 *)((int)DAT_0041e9b8 + 2) >> 0x10);
        uRam00412f90 = uRam00412e89;
        uRam00412f98 = uRam00412e93;
        DAT_0041e94c = iVar4;
        DAT_0041e954 = iVar10;
        if (((*(byte *)((int)DAT_0041e9b8 + 10) == 0 && *(byte *)((int)DAT_0041e9b8 + 0x16) == 0) &&
            *(byte *)((int)DAT_0041e9b8 + 0x1f6) == 0) && bVar1 == 0) break;
        if ((*(byte *)((int)DAT_0041e9b8 + 10) & *(byte *)((int)DAT_0041e9b8 + 0x16) &
             *(byte *)((int)DAT_0041e9b8 + 0x1f6) & bVar1) == 0xff) {
          sVar15 = 8;
          pbVar22 = DAT_0041e9bc;
          do {
            sVar16 = 2;
            do {
              pbVar21 = pbVar22;
              pbVar21[0] = 0;
              pbVar20 = DAT_0041e9bc;
              piVar2 = DAT_0041e9b8;
              pbVar21[1] = 0;
              pbVar21[2] = 0;
              pbVar21[3] = 0;
              sVar16 = sVar16 + -1;
              pbVar22 = pbVar21 + 4;
            } while (sVar16 != 0);
            pbVar22 = pbVar21 + 0x13c;
            sVar15 = sVar15 + -1;
          } while (sVar15 != 0);
          DAT_0041e9b8 = DAT_0041e9b8 + 3;
          DAT_0041e9bc = DAT_0041e9bc + 8;
          _DAT_0041e9b0 = _DAT_0041e9b0 + -1;
          if (_DAT_0041e9b0 == 0) {
            DAT_0041e9b8 = piVar2 + 6;
            DAT_0041e9bc = pbVar20 + 0x8c8;
            _DAT_0041e9ac = _DAT_0041e9ac + -1;
            if (_DAT_0041e9ac == 0) {
              return CONCAT44(param_2,in_EAX);
            }
            goto LAB_00412ce4;
          }
        }
        else {
          puVar13 = (undefined1 *)CONCAT22(uVar14,8);
          pbVar20 = DAT_0041e9bc;
          do {
            DAT_0041e98e._2_2_ = SUB42(pbVar22,0);
            uRam0041e992 = (undefined2)((uint)pbVar22 >> 0x10);
            uVar17 = CONCAT22((short)(uVar18 >> 0x10),8);
            DAT_0041e994 = puVar8;
            DAT_0041e998 = puVar13;
            DAT_0041e99c = iVar5;
            DAT_0041e9a0 = uVar18;
            do {
              pbVar19 = pbVar20;
              bVar1 = *pbVar22;
              uVar18 = (uint)iVar5 >> 8;
              bVar23 = (undefined1 *)0xeeeeeeee < puVar8;
              puVar8 = &DAT_11111111 + (int)puVar8;
              bVar24 = (undefined1 *)0xeeeeeeee < puVar13;
              puVar13 = &DAT_11111111 + (int)puVar13;
              pbVar22 = (byte *)CONCAT22((short)((uint)pbVar22 >> 0x10),
                                         CONCAT11((char)((uint)pbVar22 >> 8) +
                                                  (char)((uint)puVar8 >> 8) + bVar24,
                                                  (char)pbVar22 + (char)puVar8 + bVar23));
              iVar5 = (uint)CONCAT21((short)((uint)iVar5 >> 0x10),
                                     (char)((uint)iVar5 >> 8) + '\x11' + (0xeeeeeeee < uVar17)) << 8
              ;
              *pbVar19 = *(byte *)CONCAT31((int3)uVar18,bVar1);
              pbVar21 = DAT_0041e9bc;
              piVar2 = DAT_0041e9b8;
              sVar15 = (short)(&DAT_11111111 + uVar17) + -1;
              uVar17 = CONCAT22((short)((uint)(&DAT_11111111 + uVar17) >> 0x10),sVar15);
              pbVar20 = pbVar19 + 1;
            } while (sVar15 != 0);
            pbVar20 = pbVar19 + 0x139;
            bVar23 = CARRY4(uRam00412e89,CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a));
            uRam00412e89 = uRam00412e89 + CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a);
            bVar24 = CARRY4(uRam00412e93,CONCAT22(DAT_0041e982._2_2_,(undefined2)DAT_0041e982));
            uRam00412e93 = uRam00412e93 + CONCAT22(DAT_0041e982._2_2_,(undefined2)DAT_0041e982);
            uVar18 = CONCAT22((short)((uint)DAT_0041e994 >> 0x10),
                              CONCAT11((char)((uint)DAT_0041e994 >> 8) + DAT_0041e986 + bVar24,
                                       (char)DAT_0041e994 + DAT_0041e97e + bVar23));
            bVar23 = CARRY4(uRam00412e9b,CONCAT22(DAT_0041e98a._2_2_,(undefined2)DAT_0041e98a));
            uRam00412e9b = uRam00412e9b + CONCAT22(DAT_0041e98a._2_2_,(undefined2)DAT_0041e98a);
            cRam00412ea1 = cRam00412ea1 + (char)(short)DAT_0041e98e + bVar23;
            puVar8 = (undefined1 *)(uVar18 + CONCAT22(_DAT_0041e964,_DAT_0041e962));
            pbVar22 = (byte *)CONCAT22(uRam0041e992,
                                       CONCAT11((char)((ushort)DAT_0041e98e._2_2_ >> 8) +
                                                DAT_0041e96e +
                                                CARRY4((uint)DAT_0041e998,
                                                       CONCAT22(_DAT_0041e96c,_DAT_0041e96a)),
                                                (char)DAT_0041e98e._2_2_ + DAT_0041e966 +
                                                CARRY4(uVar18,CONCAT22(_DAT_0041e964,_DAT_0041e962))
                                               ));
            uVar18 = DAT_0041e9a0 + CONCAT22(_DAT_0041e974,_DAT_0041e972);
            iVar5 = CONCAT22((short)((uint)DAT_0041e99c >> 0x10),
                             CONCAT11((char)((uint)DAT_0041e99c >> 8) + DAT_0041e976 +
                                      CARRY4(DAT_0041e9a0,CONCAT22(_DAT_0041e974,_DAT_0041e972)),
                                      (char)DAT_0041e99c));
            sVar15 = (short)(DAT_0041e998 + CONCAT22(_DAT_0041e96c,_DAT_0041e96a)) + -1;
            puVar13 = (undefined1 *)
                      CONCAT22((short)((uint)(DAT_0041e998 + CONCAT22(_DAT_0041e96c,_DAT_0041e96a))
                                      >> 0x10),sVar15);
          } while (sVar15 != 0);
          DAT_0041e9b8 = DAT_0041e9b8 + 3;
          DAT_0041e9bc = DAT_0041e9bc + 8;
          _DAT_0041e9b0 = _DAT_0041e9b0 + -1;
          if (_DAT_0041e9b0 == 0) {
            DAT_0041e9b8 = piVar2 + 6;
            DAT_0041e9bc = pbVar21 + 0x8c8;
            _DAT_0041e9ac = _DAT_0041e9ac + -1;
            if (_DAT_0041e9ac == 0) {
              return CONCAT44(param_2,in_EAX);
            }
            goto LAB_00412ce4;
          }
        }
      }
      puVar13 = (undefined1 *)CONCAT22(uVar14,8);
      pbVar20 = DAT_0041e9bc;
      do {
        DAT_0041e98e._2_2_ = SUB42(pbVar22,0);
        uRam0041e992 = (undefined2)((uint)pbVar22 >> 0x10);
        sVar15 = 8;
        DAT_0041e994 = puVar8;
        DAT_0041e998 = puVar13;
        do {
          pbVar19 = pbVar20;
          bVar1 = *pbVar22;
          bVar23 = (undefined1 *)0xeeeeeeee < puVar8;
          puVar8 = &DAT_11111111 + (int)puVar8;
          bVar24 = (undefined1 *)0xeeeeeeee < puVar13;
          puVar13 = &DAT_11111111 + (int)puVar13;
          pbVar22 = (byte *)CONCAT22((short)((uint)pbVar22 >> 0x10),
                                     CONCAT11((char)((uint)pbVar22 >> 8) + (char)((uint)puVar8 >> 8)
                                              + bVar24,(char)pbVar22 + (char)puVar8 + bVar23));
          *pbVar19 = ~bVar1;
          pbVar21 = DAT_0041e9bc;
          piVar2 = DAT_0041e9b8;
          sVar15 = sVar15 + -1;
          pbVar20 = pbVar19 + 1;
        } while (sVar15 != 0);
        pbVar20 = pbVar19 + 0x139;
        bVar23 = CARRY4(uRam00412f90,CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a));
        uRam00412f90 = uRam00412f90 + CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a);
        bVar24 = CARRY4(uRam00412f98,CONCAT22(DAT_0041e982._2_2_,(undefined2)DAT_0041e982));
        uRam00412f98 = uRam00412f98 + CONCAT22(DAT_0041e982._2_2_,(undefined2)DAT_0041e982);
        uVar18 = CONCAT22((short)((uint)DAT_0041e994 >> 0x10),
                          CONCAT11((char)((uint)DAT_0041e994 >> 8) + DAT_0041e986 + bVar24,
                                   (char)DAT_0041e994 + DAT_0041e97e + bVar23));
        puVar8 = (undefined1 *)(uVar18 + CONCAT22(_DAT_0041e964,_DAT_0041e962));
        pbVar22 = (byte *)CONCAT22(uRam0041e992,
                                   CONCAT11((char)((ushort)DAT_0041e98e._2_2_ >> 8) + DAT_0041e96e +
                                            CARRY4((uint)DAT_0041e998,
                                                   CONCAT22(_DAT_0041e96c,_DAT_0041e96a)),
                                            (char)DAT_0041e98e._2_2_ + DAT_0041e966 +
                                            CARRY4(uVar18,CONCAT22(_DAT_0041e964,_DAT_0041e962))));
        sVar15 = (short)(DAT_0041e998 + CONCAT22(_DAT_0041e96c,_DAT_0041e96a)) + -1;
        puVar13 = (undefined1 *)
                  CONCAT22((short)((uint)(DAT_0041e998 + CONCAT22(_DAT_0041e96c,_DAT_0041e96a)) >>
                                  0x10),sVar15);
      } while (sVar15 != 0);
      DAT_0041e9b8 = DAT_0041e9b8 + 3;
      DAT_0041e9bc = DAT_0041e9bc + 8;
      _DAT_0041e9b0 = _DAT_0041e9b0 + -1;
    } while (_DAT_0041e9b0 != 0);
    DAT_0041e9b8 = piVar2 + 6;
    DAT_0041e9bc = pbVar21 + 0x8c8;
    _DAT_0041e9ac = _DAT_0041e9ac + -1;
    if (_DAT_0041e9ac == 0) {
      return CONCAT44(param_2,in_EAX);
    }
  } while( true );
}


// ==== FUN_00413096 @ 00413096 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_00413096(undefined4 param_1,undefined4 param_2,undefined4 *param_3,undefined4 param_4,
            int *param_5)

{
  byte bVar1;
  undefined1 uVar2;
  int *piVar3;
  undefined4 *puVar4;
  undefined4 in_EAX;
  int iVar5;
  int iVar6;
  int iVar7;
  undefined1 *puVar8;
  undefined1 *puVar9;
  int iVar10;
  int iVar11;
  undefined4 uVar12;
  short sVar13;
  short sVar14;
  uint uVar15;
  uint uVar16;
  undefined4 *puVar17;
  undefined4 *puVar18;
  bool bVar19;
  
  DAT_0041e9bc = param_3;
  DAT_0041e9b8 = param_5;
  DAT_0041e9b4 = param_4;
  _DAT_0041e9ac = 0x19;
LAB_004130c0:
  do {
    _DAT_0041e9b0 = 0x28;
    do {
      while( true ) {
        iVar5 = (DAT_0041e9b8[3] - *DAT_0041e9b8) * 0x100;
        iVar6 = iVar5 >> 0xb;
        DAT_0041e95c = DAT_0041e9b8[5] - DAT_0041e9b8[2] >> 3;
        uRam00413202 = iVar6 << 0x10;
        uRam0041320c = DAT_0041e95c << 0x10;
        cRam00413212 = (char)((uint)DAT_0041e95c >> 0x10);
        iVar7 = (DAT_0041e9b8[0x7b] - *DAT_0041e9b8) * 0x100;
        iVar10 = DAT_0041e9b8[0x7d] - DAT_0041e9b8[2] >> 3;
        _DAT_0041e964 = (undefined2)(iVar7 >> 0xb);
        cRam0041e967 = (char)((uint)iVar7 >> 0x18);
        DAT_0041e966 = cRam0041e967 >> 3;
        cRam0041e967 = cRam0041e967 >> 7;
        _DAT_0041e974 = (undefined2)iVar10;
        DAT_0041e976 = (char)((uint)iVar10 >> 0x10);
        cRam0041e977 = (char)(DAT_0041e9b8[0x7d] - DAT_0041e9b8[2] >> 0x1b);
        iVar7 = ((DAT_0041e9b8[0x7e] - DAT_0041e9b8[0x7b]) * 0x100 >> 0xb) - iVar6;
        iVar11 = (DAT_0041e9b8[0x80] - DAT_0041e9b8[0x7d] >> 3) - DAT_0041e95c;
        iVar10 = iVar7 >> 3;
        DAT_0041e97a._2_2_ = (undefined2)iVar10;
        DAT_0041e97e = (char)((uint)iVar10 >> 0x10);
        cRam0041e97f = (char)(iVar7 >> 0x1b);
        DAT_0041e98a._2_2_ = (undefined2)(iVar11 >> 3);
        DAT_0041e98e._0_2_ = (short)(iVar11 >> 0x13);
        bVar1 = *(byte *)((int)DAT_0041e9b8 + 0x202);
        puVar9 = (undefined1 *)
                 CONCAT31((int3)((uint)DAT_0041e9b4 >> 8),*(undefined1 *)((int)DAT_0041e9b8 + 2));
        iVar7 = CONCAT22((short)((uint)DAT_0041f1a4 >> 0x10),
                         CONCAT11(*(undefined1 *)((int)DAT_0041e9b8 + 10),bVar1));
        uVar16 = *(uint *)((int)DAT_0041e9b8 + 6);
        DAT_0041e94c._2_1_ = (byte)(iVar5 >> 0x1b);
        puVar8 = (undefined1 *)
                 CONCAT22((short)((uint)*(undefined4 *)((int)DAT_0041e9b8 + -2) >> 0x10),
                          (ushort)DAT_0041e94c._2_1_);
        uRam004132e1 = uRam00413202;
        DAT_0041e94c = iVar6;
        if (((*(byte *)((int)DAT_0041e9b8 + 10) == 0 && *(byte *)((int)DAT_0041e9b8 + 0x16) == 0) &&
            *(byte *)((int)DAT_0041e9b8 + 0x1f6) == 0) && bVar1 == 0) break;
        if ((*(byte *)((int)DAT_0041e9b8 + 10) & *(byte *)((int)DAT_0041e9b8 + 0x16) &
             *(byte *)((int)DAT_0041e9b8 + 0x1f6) & bVar1) == 0xff) {
          sVar13 = 8;
          puVar17 = DAT_0041e9bc;
          do {
            sVar14 = 2;
            do {
              puVar18 = puVar17;
              *puVar18 = 0xffffffff;
              puVar4 = DAT_0041e9bc;
              piVar3 = DAT_0041e9b8;
              sVar14 = sVar14 + -1;
              puVar17 = puVar18 + 1;
            } while (sVar14 != 0);
            puVar17 = puVar18 + 0x4f;
            sVar13 = sVar13 + -1;
          } while (sVar13 != 0);
          DAT_0041e9b8 = DAT_0041e9b8 + 3;
          DAT_0041e9bc = DAT_0041e9bc + 2;
          _DAT_0041e9b0 = _DAT_0041e9b0 + -1;
          if (_DAT_0041e9b0 == 0) {
            DAT_0041e9b8 = piVar3 + 6;
            DAT_0041e9bc = puVar4 + 0x232;
            _DAT_0041e9ac = _DAT_0041e9ac + -1;
            if (_DAT_0041e9ac == 0) {
              return CONCAT44(param_2,in_EAX);
            }
            goto LAB_004130c0;
          }
        }
        else {
          uVar12 = CONCAT22((short)DAT_0041e98e,8);
          puVar17 = DAT_0041e9bc;
          do {
            DAT_0041e98e._2_2_ = SUB42(puVar9,0);
            uRam0041e992 = (undefined2)((uint)puVar9 >> 0x10);
            uVar15 = CONCAT22((short)(uVar16 >> 0x10),8);
            DAT_0041e994 = puVar8;
            DAT_0041e998 = uVar12;
            DAT_0041e99c = iVar7;
            DAT_0041e9a0 = uVar16;
            do {
              puVar18 = puVar17;
              uVar2 = *puVar9;
              uVar16 = (uint)iVar7 >> 8;
              bVar19 = (undefined1 *)0xeeeeeeee < puVar8;
              puVar8 = &DAT_11111111 + (int)puVar8;
              puVar9 = (undefined1 *)
                       CONCAT31((int3)((uint)puVar9 >> 8),(char)puVar9 + (char)puVar8 + bVar19);
              iVar7 = (uint)CONCAT21((short)((uint)iVar7 >> 0x10),
                                     (char)((uint)iVar7 >> 8) + '\x11' + (0xeeeeeeee < uVar15)) << 8
              ;
              *(undefined1 *)puVar18 = *(undefined1 *)CONCAT31((int3)uVar16,uVar2);
              puVar4 = DAT_0041e9bc;
              piVar3 = DAT_0041e9b8;
              sVar13 = (short)(&DAT_11111111 + uVar15) + -1;
              uVar15 = CONCAT22((short)((uint)(&DAT_11111111 + uVar15) >> 0x10),sVar13);
              puVar17 = (undefined4 *)((int)puVar18 + 1);
            } while (sVar13 != 0);
            puVar17 = (undefined4 *)((int)puVar18 + 0x139);
            bVar19 = CARRY4(uRam00413202,CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a));
            uRam00413202 = uRam00413202 + CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a);
            uVar16 = CONCAT31((int3)((uint)DAT_0041e994 >> 8),
                              (char)DAT_0041e994 + DAT_0041e97e + bVar19);
            bVar19 = CARRY4(uRam0041320c,CONCAT22(DAT_0041e98a._2_2_,(undefined2)DAT_0041e98a));
            uRam0041320c = uRam0041320c + CONCAT22(DAT_0041e98a._2_2_,(undefined2)DAT_0041e98a);
            cRam00413212 = cRam00413212 + (char)(short)DAT_0041e98e + bVar19;
            puVar8 = (undefined1 *)(uVar16 + CONCAT22(_DAT_0041e964,_DAT_0041e962));
            puVar9 = (undefined1 *)
                     CONCAT31((int3)(CONCAT22(uRam0041e992,DAT_0041e98e._2_2_) >> 8),
                              (char)DAT_0041e98e._2_2_ + DAT_0041e966 +
                              CARRY4(uVar16,CONCAT22(_DAT_0041e964,_DAT_0041e962)));
            uVar16 = DAT_0041e9a0 + CONCAT22(_DAT_0041e974,_DAT_0041e972);
            iVar7 = CONCAT22((short)((uint)DAT_0041e99c >> 0x10),
                             CONCAT11((char)((uint)DAT_0041e99c >> 8) + DAT_0041e976 +
                                      CARRY4(DAT_0041e9a0,CONCAT22(_DAT_0041e974,_DAT_0041e972)),
                                      (char)DAT_0041e99c));
            sVar13 = (short)DAT_0041e998 + -1;
            uVar12 = CONCAT22((short)((uint)DAT_0041e998 >> 0x10),sVar13);
          } while (sVar13 != 0);
          DAT_0041e9b8 = DAT_0041e9b8 + 3;
          DAT_0041e9bc = DAT_0041e9bc + 2;
          _DAT_0041e9b0 = _DAT_0041e9b0 + -1;
          if (_DAT_0041e9b0 == 0) {
            DAT_0041e9b8 = piVar3 + 6;
            DAT_0041e9bc = puVar4 + 0x232;
            _DAT_0041e9ac = _DAT_0041e9ac + -1;
            if (_DAT_0041e9ac == 0) {
              return CONCAT44(param_2,in_EAX);
            }
            goto LAB_004130c0;
          }
        }
      }
      uVar12 = CONCAT22((short)DAT_0041e98e,8);
      puVar17 = DAT_0041e9bc;
      do {
        DAT_0041e98e._2_2_ = SUB42(puVar9,0);
        uRam0041e992 = (undefined2)((uint)puVar9 >> 0x10);
        sVar13 = 8;
        DAT_0041e994 = puVar8;
        DAT_0041e998 = uVar12;
        do {
          puVar18 = puVar17;
          uVar2 = *puVar9;
          bVar19 = (undefined1 *)0xeeeeeeee < puVar8;
          puVar8 = &DAT_11111111 + (int)puVar8;
          puVar9 = (undefined1 *)
                   CONCAT31((int3)((uint)puVar9 >> 8),(char)puVar9 + (char)puVar8 + bVar19);
          *(undefined1 *)puVar18 = uVar2;
          puVar4 = DAT_0041e9bc;
          piVar3 = DAT_0041e9b8;
          sVar13 = sVar13 + -1;
          puVar17 = (undefined4 *)((int)puVar18 + 1);
        } while (sVar13 != 0);
        puVar17 = (undefined4 *)((int)puVar18 + 0x139);
        bVar19 = CARRY4(uRam004132e1,CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a));
        uRam004132e1 = uRam004132e1 + CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a);
        uVar16 = CONCAT31((int3)((uint)DAT_0041e994 >> 8),(char)DAT_0041e994 + DAT_0041e97e + bVar19
                         );
        puVar8 = (undefined1 *)(uVar16 + CONCAT22(_DAT_0041e964,_DAT_0041e962));
        puVar9 = (undefined1 *)
                 CONCAT31((int3)(CONCAT22(uRam0041e992,DAT_0041e98e._2_2_) >> 8),
                          (char)DAT_0041e98e._2_2_ + DAT_0041e966 +
                          CARRY4(uVar16,CONCAT22(_DAT_0041e964,_DAT_0041e962)));
        sVar13 = (short)DAT_0041e998 + -1;
        uVar12 = CONCAT22((short)((uint)DAT_0041e998 >> 0x10),sVar13);
      } while (sVar13 != 0);
      DAT_0041e9b8 = DAT_0041e9b8 + 3;
      DAT_0041e9bc = DAT_0041e9bc + 2;
      _DAT_0041e9b0 = _DAT_0041e9b0 + -1;
    } while (_DAT_0041e9b0 != 0);
    DAT_0041e9b8 = piVar3 + 6;
    DAT_0041e9bc = puVar4 + 0x232;
    _DAT_0041e9ac = _DAT_0041e9ac + -1;
    if (_DAT_0041e9ac == 0) {
      return CONCAT44(param_2,in_EAX);
    }
  } while( true );
}


// ==== FUN_004133bd @ 004133bd ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_004133bd(undefined4 param_1,undefined4 param_2,byte *param_3,undefined4 param_4,int *param_5)

{
  byte bVar1;
  int *piVar2;
  undefined4 in_EAX;
  int iVar3;
  int iVar4;
  int iVar5;
  undefined1 *puVar6;
  int iVar7;
  int iVar8;
  undefined4 uVar9;
  short sVar10;
  short sVar11;
  uint uVar12;
  uint uVar13;
  byte *pbVar14;
  byte *pbVar15;
  byte *pbVar16;
  byte *pbVar17;
  bool bVar18;
  
  DAT_0041e9bc = param_3;
  DAT_0041e9b8 = param_5;
  DAT_0041e9b4 = param_4;
  _DAT_0041e9ac = 0x19;
LAB_004133e7:
  do {
    _DAT_0041e9b0 = 0x28;
    do {
      while( true ) {
        iVar3 = (DAT_0041e9b8[3] - *DAT_0041e9b8) * 0x100;
        iVar4 = iVar3 >> 0xb;
        DAT_0041e95c = DAT_0041e9b8[5] - DAT_0041e9b8[2] >> 3;
        uRam00413529 = iVar4 << 0x10;
        uRam00413533 = DAT_0041e95c << 0x10;
        cRam00413539 = (char)((uint)DAT_0041e95c >> 0x10);
        iVar5 = (DAT_0041e9b8[0x7b] - *DAT_0041e9b8) * 0x100;
        iVar7 = DAT_0041e9b8[0x7d] - DAT_0041e9b8[2] >> 3;
        _DAT_0041e964 = (undefined2)(iVar5 >> 0xb);
        cRam0041e967 = (char)((uint)iVar5 >> 0x18);
        DAT_0041e966 = cRam0041e967 >> 3;
        cRam0041e967 = cRam0041e967 >> 7;
        _DAT_0041e974 = (undefined2)iVar7;
        DAT_0041e976 = (char)((uint)iVar7 >> 0x10);
        cRam0041e977 = (char)(DAT_0041e9b8[0x7d] - DAT_0041e9b8[2] >> 0x1b);
        iVar5 = ((DAT_0041e9b8[0x7e] - DAT_0041e9b8[0x7b]) * 0x100 >> 0xb) - iVar4;
        iVar8 = (DAT_0041e9b8[0x80] - DAT_0041e9b8[0x7d] >> 3) - DAT_0041e95c;
        iVar7 = iVar5 >> 3;
        DAT_0041e97a._2_2_ = (undefined2)iVar7;
        DAT_0041e97e = (char)((uint)iVar7 >> 0x10);
        cRam0041e97f = (char)(iVar5 >> 0x1b);
        DAT_0041e98a._2_2_ = (undefined2)(iVar8 >> 3);
        DAT_0041e98e._0_2_ = (short)(iVar8 >> 0x13);
        bVar1 = *(byte *)((int)DAT_0041e9b8 + 0x202);
        pbVar17 = (byte *)CONCAT31((int3)((uint)DAT_0041e9b4 >> 8),
                                   *(undefined1 *)((int)DAT_0041e9b8 + 2));
        iVar5 = CONCAT22((short)((uint)DAT_0041f1ac >> 0x10),
                         CONCAT11(*(undefined1 *)((int)DAT_0041e9b8 + 10),bVar1));
        uVar13 = *(uint *)((int)DAT_0041e9b8 + 6);
        DAT_0041e94c._2_1_ = (byte)(iVar3 >> 0x1b);
        puVar6 = (undefined1 *)
                 CONCAT22((short)((uint)*(undefined4 *)((int)DAT_0041e9b8 + -2) >> 0x10),
                          (ushort)DAT_0041e94c._2_1_);
        uRam0041360a = uRam00413529;
        DAT_0041e94c = iVar4;
        if (((*(byte *)((int)DAT_0041e9b8 + 10) == 0 && *(byte *)((int)DAT_0041e9b8 + 0x16) == 0) &&
            *(byte *)((int)DAT_0041e9b8 + 0x1f6) == 0) && bVar1 == 0) break;
        if ((*(byte *)((int)DAT_0041e9b8 + 10) & *(byte *)((int)DAT_0041e9b8 + 0x16) &
             *(byte *)((int)DAT_0041e9b8 + 0x1f6) & bVar1) == 0xff) {
          sVar10 = 8;
          pbVar17 = DAT_0041e9bc;
          do {
            sVar11 = 2;
            do {
              pbVar16 = pbVar17;
              pbVar16[0] = 0;
              pbVar15 = DAT_0041e9bc;
              piVar2 = DAT_0041e9b8;
              pbVar16[1] = 0;
              pbVar16[2] = 0;
              pbVar16[3] = 0;
              sVar11 = sVar11 + -1;
              pbVar17 = pbVar16 + 4;
            } while (sVar11 != 0);
            pbVar17 = pbVar16 + 0x13c;
            sVar10 = sVar10 + -1;
          } while (sVar10 != 0);
          DAT_0041e9b8 = DAT_0041e9b8 + 3;
          DAT_0041e9bc = DAT_0041e9bc + 8;
          _DAT_0041e9b0 = _DAT_0041e9b0 + -1;
          if (_DAT_0041e9b0 == 0) {
            DAT_0041e9b8 = piVar2 + 6;
            DAT_0041e9bc = pbVar15 + 0x8c8;
            _DAT_0041e9ac = _DAT_0041e9ac + -1;
            if (_DAT_0041e9ac == 0) {
              return CONCAT44(param_2,in_EAX);
            }
            goto LAB_004133e7;
          }
        }
        else {
          uVar9 = CONCAT22((short)DAT_0041e98e,8);
          pbVar15 = DAT_0041e9bc;
          do {
            DAT_0041e98e._2_2_ = SUB42(pbVar17,0);
            uRam0041e992 = (undefined2)((uint)pbVar17 >> 0x10);
            uVar12 = CONCAT22((short)(uVar13 >> 0x10),8);
            DAT_0041e994 = puVar6;
            DAT_0041e998 = uVar9;
            DAT_0041e99c = iVar5;
            DAT_0041e9a0 = uVar13;
            do {
              pbVar14 = pbVar15;
              bVar1 = *pbVar17;
              uVar13 = (uint)iVar5 >> 8;
              bVar18 = (undefined1 *)0xeeeeeeee < puVar6;
              puVar6 = &DAT_11111111 + (int)puVar6;
              pbVar17 = (byte *)CONCAT31((int3)((uint)pbVar17 >> 8),
                                         (char)pbVar17 + (char)puVar6 + bVar18);
              iVar5 = (uint)CONCAT21((short)((uint)iVar5 >> 0x10),
                                     (char)((uint)iVar5 >> 8) + '\x11' + (0xeeeeeeee < uVar12)) << 8
              ;
              *pbVar14 = *(byte *)CONCAT31((int3)uVar13,bVar1);
              pbVar16 = DAT_0041e9bc;
              piVar2 = DAT_0041e9b8;
              sVar10 = (short)(&DAT_11111111 + uVar12) + -1;
              uVar12 = CONCAT22((short)((uint)(&DAT_11111111 + uVar12) >> 0x10),sVar10);
              pbVar15 = pbVar14 + 1;
            } while (sVar10 != 0);
            pbVar15 = pbVar14 + 0x139;
            bVar18 = CARRY4(uRam00413529,CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a));
            uRam00413529 = uRam00413529 + CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a);
            uVar13 = CONCAT31((int3)((uint)DAT_0041e994 >> 8),
                              (char)DAT_0041e994 + DAT_0041e97e + bVar18);
            bVar18 = CARRY4(uRam00413533,CONCAT22(DAT_0041e98a._2_2_,(undefined2)DAT_0041e98a));
            uRam00413533 = uRam00413533 + CONCAT22(DAT_0041e98a._2_2_,(undefined2)DAT_0041e98a);
            cRam00413539 = cRam00413539 + (char)(short)DAT_0041e98e + bVar18;
            puVar6 = (undefined1 *)(uVar13 + CONCAT22(_DAT_0041e964,_DAT_0041e962));
            pbVar17 = (byte *)CONCAT31((int3)(CONCAT22(uRam0041e992,DAT_0041e98e._2_2_) >> 8),
                                       (char)DAT_0041e98e._2_2_ + DAT_0041e966 +
                                       CARRY4(uVar13,CONCAT22(_DAT_0041e964,_DAT_0041e962)));
            uVar13 = DAT_0041e9a0 + CONCAT22(_DAT_0041e974,_DAT_0041e972);
            iVar5 = CONCAT22((short)((uint)DAT_0041e99c >> 0x10),
                             CONCAT11((char)((uint)DAT_0041e99c >> 8) + DAT_0041e976 +
                                      CARRY4(DAT_0041e9a0,CONCAT22(_DAT_0041e974,_DAT_0041e972)),
                                      (char)DAT_0041e99c));
            sVar10 = (short)DAT_0041e998 + -1;
            uVar9 = CONCAT22((short)((uint)DAT_0041e998 >> 0x10),sVar10);
          } while (sVar10 != 0);
          DAT_0041e9b8 = DAT_0041e9b8 + 3;
          DAT_0041e9bc = DAT_0041e9bc + 8;
          _DAT_0041e9b0 = _DAT_0041e9b0 + -1;
          if (_DAT_0041e9b0 == 0) {
            DAT_0041e9b8 = piVar2 + 6;
            DAT_0041e9bc = pbVar16 + 0x8c8;
            _DAT_0041e9ac = _DAT_0041e9ac + -1;
            if (_DAT_0041e9ac == 0) {
              return CONCAT44(param_2,in_EAX);
            }
            goto LAB_004133e7;
          }
        }
      }
      uVar9 = CONCAT22((short)DAT_0041e98e,8);
      pbVar15 = DAT_0041e9bc;
      do {
        DAT_0041e98e._2_2_ = SUB42(pbVar17,0);
        uRam0041e992 = (undefined2)((uint)pbVar17 >> 0x10);
        sVar10 = 8;
        DAT_0041e994 = puVar6;
        DAT_0041e998 = uVar9;
        do {
          pbVar14 = pbVar15;
          bVar1 = *pbVar17;
          bVar18 = (undefined1 *)0xeeeeeeee < puVar6;
          puVar6 = &DAT_11111111 + (int)puVar6;
          pbVar17 = (byte *)CONCAT31((int3)((uint)pbVar17 >> 8),
                                     (char)pbVar17 + (char)puVar6 + bVar18);
          *pbVar14 = ~bVar1;
          pbVar16 = DAT_0041e9bc;
          piVar2 = DAT_0041e9b8;
          sVar10 = sVar10 + -1;
          pbVar15 = pbVar14 + 1;
        } while (sVar10 != 0);
        pbVar15 = pbVar14 + 0x139;
        bVar18 = CARRY4(uRam0041360a,CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a));
        uRam0041360a = uRam0041360a + CONCAT22(DAT_0041e97a._2_2_,(undefined2)DAT_0041e97a);
        uVar13 = CONCAT31((int3)((uint)DAT_0041e994 >> 8),(char)DAT_0041e994 + DAT_0041e97e + bVar18
                         );
        puVar6 = (undefined1 *)(uVar13 + CONCAT22(_DAT_0041e964,_DAT_0041e962));
        pbVar17 = (byte *)CONCAT31((int3)(CONCAT22(uRam0041e992,DAT_0041e98e._2_2_) >> 8),
                                   (char)DAT_0041e98e._2_2_ + DAT_0041e966 +
                                   CARRY4(uVar13,CONCAT22(_DAT_0041e964,_DAT_0041e962)));
        sVar10 = (short)DAT_0041e998 + -1;
        uVar9 = CONCAT22((short)((uint)DAT_0041e998 >> 0x10),sVar10);
      } while (sVar10 != 0);
      DAT_0041e9b8 = DAT_0041e9b8 + 3;
      DAT_0041e9bc = DAT_0041e9bc + 8;
      _DAT_0041e9b0 = _DAT_0041e9b0 + -1;
    } while (_DAT_0041e9b0 != 0);
    DAT_0041e9b8 = piVar2 + 6;
    DAT_0041e9bc = pbVar16 + 0x8c8;
    _DAT_0041e9ac = _DAT_0041e9ac + -1;
    if (_DAT_0041e9ac == 0) {
      return CONCAT44(param_2,in_EAX);
    }
  } while( true );
}


// ==== FUN_004136e6 @ 004136e6 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_004136e6(uint *param_1)

{
  float10 fVar1;
  uint uVar2;
  uint *puVar3;
  float10 fVar4;
  float10 fVar5;
  float10 fVar6;
  float10 fVar7;
  float10 fVar8;
  float10 extraout_ST0;
  float10 fVar9;
  float10 extraout_ST1;
  int local_8;
  
  fVar4 = (float10)_DAT_0041f190;
  local_8 = 0;
  fVar5 = (float10)fcos(fVar4 * (float10)_DAT_0041d160);
  fVar5 = (float10)fcos(fVar4 * (float10)_DAT_0041d1e0 - fVar5);
  fVar6 = (float10)fsin(fVar4 * (float10)_DAT_0041d158 + fVar5);
  fVar1 = (float10)_DAT_0041d5f0;
  fVar5 = (float10)_DAT_0041d150;
  fVar7 = (float10)fsin(fVar4 * (float10)_DAT_0041d140);
  fVar7 = (float10)fsin(fVar4 * (float10)_DAT_0041d218 - fVar7);
  fVar4 = (float10)fsin(fVar4 * (float10)_DAT_0041d138 + fVar7);
  fVar7 = fVar4 * (float10)_DAT_0041d5f0 + (float10)_DAT_0041d130;
  fVar4 = (float10)_DAT_0041d288;
  puVar3 = param_1;
  do {
    param_1 = (uint *)0x0;
    fVar8 = (float10)local_8 * (float10)_DAT_0041d5e8 - fVar7;
    fVar9 = fVar8 * fVar8;
    do {
      fpatan((float10)(int)param_1 - (float10)(float)(fVar6 * fVar1 + fVar5),fVar8);
      fVar7 = fVar4;
      uVar2 = ftol();
      *puVar3 = uVar2 & 0xffffff;
      puVar3[1] = 0;
      fVar4 = fVar9;
      uVar2 = ftol();
      puVar3[2] = uVar2 & 0xffffff;
      puVar3 = puVar3 + 3;
      param_1 = (uint *)((int)param_1 + 1);
      fVar9 = extraout_ST0;
      fVar8 = extraout_ST1;
    } while ((int)param_1 < 0x29);
    local_8 = local_8 + 1;
  } while (local_8 < 0x1a);
  return;
}


// ==== FUN_00413827 @ 00413827 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00413827(uint *param_1)

{
  uint uVar1;
  uint *puVar2;
  float10 fVar3;
  float10 fVar4;
  float10 fVar5;
  float10 fVar6;
  float10 extraout_ST0;
  float10 fVar7;
  float10 extraout_ST1;
  int local_8;
  
  local_8 = 0;
  fVar3 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d158);
  fVar4 = fVar3 * (float10)_DAT_0041d5f8 + (float10)_DAT_0041d150;
  fVar3 = (float10)fsin((float10)_DAT_0041f190 * (float10)_DAT_0041d138);
  fVar5 = fVar3 * (float10)_DAT_0041d5f0 + (float10)_DAT_0041d130;
  fVar3 = (float10)_DAT_0041d288;
  puVar2 = param_1;
  do {
    param_1 = (uint *)0x0;
    fVar6 = (float10)local_8 * (float10)_DAT_0041d5e8 - fVar5;
    fVar7 = fVar6 * fVar6;
    do {
      fpatan((float10)(int)param_1 - fVar4,fVar6);
      fVar4 = fVar3;
      uVar1 = ftol();
      *puVar2 = uVar1 & 0xffffff;
      puVar2[1] = 0;
      fVar3 = fVar7;
      fVar5 = fVar6;
      uVar1 = ftol();
      puVar2[2] = uVar1 & 0xffffff;
      puVar2 = puVar2 + 3;
      param_1 = (uint *)((int)param_1 + 1);
      fVar7 = extraout_ST0;
      fVar6 = extraout_ST1;
    } while ((int)param_1 < 0x29);
    local_8 = local_8 + 1;
  } while (local_8 < 0x1a);
  return;
}


// ==== FUN_00413920 @ 00413920 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_00413920(undefined4 param_1,undefined4 param_2,int param_3,int param_4,int param_5,int param_6,
            uint param_7)

{
  longlong lVar1;
  undefined3 uVar2;
  undefined1 uVar3;
  undefined4 in_EAX;
  int iVar4;
  uint uVar5;
  undefined2 uVar7;
  undefined1 *puVar6;
  int iVar8;
  int iVar9;
  int iVar10;
  int iVar11;
  int iVar12;
  int iVar13;
  uint *puVar14;
  
  DAT_0041e9f4 = param_7;
  iVar11 = param_4;
  iVar4 = param_3;
  if (param_5 < param_3) {
    iVar11 = param_6;
    iVar4 = param_5;
    param_5 = param_3;
    param_6 = param_4;
  }
  if ((iVar4 < DAT_0041e9c8) && (DAT_0041e9c8 < param_5)) {
    DAT_0041e9d8 = (int)(CONCAT44(DAT_0041e9c8 - iVar4 >> 0x10,(DAT_0041e9c8 - iVar4) * 0x10000) /
                        (longlong)(param_5 - iVar4));
    lVar1 = (longlong)iVar11 * (longlong)(0x10000 - DAT_0041e9d8);
    iVar11 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
             ((uint)((longlong)param_6 * (longlong)DAT_0041e9d8) >> 0x10 |
             (int)((ulonglong)((longlong)param_6 * (longlong)DAT_0041e9d8) >> 0x20) << 0x10);
    iVar4 = DAT_0041e9c8;
  }
  if ((iVar4 <= DAT_0041e9cc) && (DAT_0041e9cc < param_5)) {
    DAT_0041e9d8 = (int)(CONCAT44(DAT_0041e9cc - iVar4 >> 0x10,(DAT_0041e9cc - iVar4) * 0x10000) /
                        (longlong)(param_5 - iVar4));
    lVar1 = (longlong)iVar11 * (longlong)(0x10000 - DAT_0041e9d8);
    param_6 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
              ((uint)((longlong)param_6 * (longlong)DAT_0041e9d8) >> 0x10 |
              (int)((ulonglong)((longlong)param_6 * (longlong)DAT_0041e9d8) >> 0x20) << 0x10);
    param_5 = DAT_0041e9cc;
  }
  iVar8 = iVar11;
  iVar12 = iVar4;
  if (param_6 < iVar11) {
    iVar8 = param_6;
    iVar12 = param_5;
    param_5 = iVar4;
    param_6 = iVar11;
  }
  if ((iVar8 < DAT_0041e9d0) && (DAT_0041e9d0 < param_6)) {
    DAT_0041e9d8 = (int)(CONCAT44(DAT_0041e9d0 - iVar8 >> 0x10,(DAT_0041e9d0 - iVar8) * 0x10000) /
                        (longlong)(param_6 - iVar8));
    lVar1 = (longlong)iVar12 * (longlong)(0x10000 - DAT_0041e9d8);
    iVar12 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
             ((uint)((longlong)DAT_0041e9d8 * (longlong)param_5) >> 0x10 |
             (int)((ulonglong)((longlong)DAT_0041e9d8 * (longlong)param_5) >> 0x20) << 0x10);
    iVar8 = DAT_0041e9d0;
  }
  if ((DAT_0041e9d4 < param_6) && (iVar8 < DAT_0041e9d4)) {
    DAT_0041e9d8 = (int)(CONCAT44(DAT_0041e9d4 - iVar8 >> 0x10,(DAT_0041e9d4 - iVar8) * 0x10000) /
                        (longlong)(param_6 - iVar8));
    lVar1 = (longlong)iVar12 * (longlong)(0x10000 - DAT_0041e9d8);
    param_5 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
              ((uint)((longlong)DAT_0041e9d8 * (longlong)param_5) >> 0x10 |
              (int)((ulonglong)((longlong)DAT_0041e9d8 * (longlong)param_5) >> 0x20) << 0x10);
    param_6 = DAT_0041e9d4;
  }
  if (((((DAT_0041e9c8 <= iVar12) && (iVar12 <= DAT_0041e9cc)) && (DAT_0041e9d0 <= iVar8)) &&
      ((iVar8 <= DAT_0041e9d4 && (DAT_0041e9c8 <= param_5)))) &&
     ((param_5 <= DAT_0041e9cc && ((DAT_0041e9d0 <= param_6 && (param_6 <= DAT_0041e9d4)))))) {
    DAT_0041e9f4 = (param_7 & 0xff) << 0x10;
    DAT_0041ea04 = 1;
    iVar4 = param_5 - iVar12;
    DAT_0041e9f8 = iVar4;
    DAT_0041e9fc = param_6 - iVar8;
    iVar11 = iVar4;
    if (iVar4 < 0) {
      iVar11 = -iVar4;
    }
    iVar10 = DAT_0041e9fc;
    if (DAT_0041e9fc < 0) {
      iVar10 = -DAT_0041e9fc;
    }
    if ((iVar11 == 0) && (iVar10 == 0)) {
      return CONCAT44(param_2,in_EAX);
    }
    iVar9 = iVar8;
    iVar13 = param_5;
    if (iVar11 <= iVar10) {
      LOCK();
      UNLOCK();
      iVar9 = iVar12;
      iVar12 = iVar8;
      iVar13 = param_6;
      param_6 = param_5;
      DAT_0041e9f8 = DAT_0041e9fc;
      DAT_0041e9fc = iVar4;
    }
    DAT_0041ea04 = (uint)(iVar11 > iVar10);
    iVar11 = iVar12;
    if (iVar13 < iVar12) {
      DAT_0041e9f8 = -DAT_0041e9f8;
      DAT_0041e9fc = -DAT_0041e9fc;
      iVar9 = param_6;
      iVar11 = iVar13;
      iVar13 = iVar12;
    }
    DAT_0041e9e8 = (int)(CONCAT44(DAT_0041e9fc >> 0x10,DAT_0041e9fc << 0x10) /
                        (longlong)DAT_0041e9f8);
    uVar5 = iVar11 + 0x8000U & 0xffff0000;
    _DAT_0041e9de = 0;
    DAT_0041e9e0._0_2_ = (undefined2)(uVar5 >> 0x10);
    lVar1 = (longlong)(int)(uVar5 - iVar11) * (longlong)DAT_0041e9e8;
    DAT_0041ea00 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) + iVar9;
    DAT_0041e9e4 = iVar13 + 0x8000 >> 0x10;
    iVar11 = CONCAT22(DAT_0041e9e0._2_2_,(undefined2)DAT_0041e9e0);
    puVar6 = DAT_0041f1a4;
    do {
      uVar7 = (undefined2)((uint)puVar6 >> 0x10);
      uVar3 = (undefined1)(DAT_0041e9f4 >> 0x10);
      if (DAT_0041ea04 == 0) {
        puVar14 = (uint *)((iVar11 * 0x140 + (DAT_0041ea00 >> 0x10)) * 4 + DAT_0041f1c4);
        uVar5 = *puVar14;
        uVar2 = CONCAT21(uVar7,~*(byte *)CONCAT22(uVar7,~CONCAT11((char)(0xffff - (DAT_0041ea00 &
                                                                                  0xffff) >> 8),
                                                                  uVar3)));
        uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar5 >> 8));
        *puVar14 = CONCAT22((ushort)(uVar5 >> 0x18),
                            CONCAT11(*(undefined1 *)CONCAT31(uVar2,(char)(uVar5 >> 0x10)),uVar3)) <<
                   8 | CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar5)) & 0xff;
        uVar5 = puVar14[1];
        uVar2 = CONCAT21(uVar7,~*(byte *)CONCAT22(uVar7,~CONCAT11((char)(DAT_0041ea00 >> 8),
                                                                  (char)(DAT_0041e9f4 >> 0x10))));
        uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar5 >> 8));
        puVar6 = (undefined1 *)CONCAT31(uVar2,(char)(uVar5 >> 0x10));
        puVar14[1] = CONCAT22((ushort)(uVar5 >> 0x18),CONCAT11(*puVar6,uVar3)) << 8 |
                     CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar5)) & 0xff;
      }
      else {
        puVar14 = (uint *)(((DAT_0041ea00 >> 0x10) * 0x140 + iVar11) * 4 + DAT_0041f1c4);
        uVar5 = *puVar14;
        uVar2 = CONCAT21(uVar7,~*(byte *)CONCAT22(uVar7,~CONCAT11((char)(0xffff - (DAT_0041ea00 &
                                                                                  0xffff) >> 8),
                                                                  uVar3)));
        uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar5 >> 8));
        *puVar14 = CONCAT22((ushort)(uVar5 >> 0x18),
                            CONCAT11(*(undefined1 *)CONCAT31(uVar2,(char)(uVar5 >> 0x10)),uVar3)) <<
                   8 | CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar5)) & 0xff;
        uVar5 = puVar14[0x140];
        uVar2 = CONCAT21(uVar7,~*(byte *)CONCAT22(uVar7,~CONCAT11((char)(DAT_0041ea00 >> 8),
                                                                  (char)(DAT_0041e9f4 >> 0x10))));
        uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar5 >> 8));
        puVar6 = (undefined1 *)CONCAT31(uVar2,(char)(uVar5 >> 0x10));
        puVar14[0x140] =
             CONCAT22((ushort)(uVar5 >> 0x18),CONCAT11(*puVar6,uVar3)) << 8 |
             CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar5)) & 0xff;
      }
      DAT_0041ea00 = DAT_0041ea00 + DAT_0041e9e8;
      iVar11 = iVar11 + 1;
    } while (iVar11 < DAT_0041e9e4);
    return CONCAT44(param_2,in_EAX);
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00413d11 @ 00413d11 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_00413d11(undefined4 param_1,undefined4 param_2,int param_3,int param_4,int param_5,int param_6,
            ushort param_7)

{
  longlong lVar1;
  undefined3 uVar2;
  undefined1 uVar3;
  ushort uVar4;
  undefined4 in_EAX;
  int iVar5;
  int iVar6;
  uint uVar7;
  undefined2 uVar9;
  undefined1 *puVar8;
  int iVar10;
  int iVar11;
  int iVar12;
  int iVar13;
  int iVar14;
  int iVar15;
  uint *puVar16;
  
  if (param_7 != 0) {
    DAT_0041ea08 = (uint)(param_7 >> 8) << 0x10;
    iVar5 = (param_7 & 0xff) << 0x10;
    iVar13 = param_4;
    iVar6 = param_3;
    DAT_0041e9f4 = iVar5;
    if (param_5 < param_3) {
      LOCK();
      UNLOCK();
      iVar13 = param_6;
      iVar6 = param_5;
      param_5 = param_3;
      param_6 = param_4;
      DAT_0041e9f4 = DAT_0041ea08;
      DAT_0041ea08 = iVar5;
    }
    if ((iVar6 < DAT_0041e9c8) && (DAT_0041e9c8 < param_5)) {
      DAT_0041e9d8 = (int)(CONCAT44(DAT_0041e9c8 - iVar6 >> 0x10,(DAT_0041e9c8 - iVar6) * 0x10000) /
                          (longlong)(param_5 - iVar6));
      lVar1 = (longlong)iVar13 * (longlong)(0x10000 - DAT_0041e9d8);
      iVar13 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
               ((uint)((longlong)param_6 * (longlong)DAT_0041e9d8) >> 0x10 |
               (int)((ulonglong)((longlong)param_6 * (longlong)DAT_0041e9d8) >> 0x20) << 0x10);
      lVar1 = (longlong)DAT_0041e9f4 * (longlong)(0x10000 - DAT_0041e9d8);
      DAT_0041e9f4 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
                     ((uint)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x10 |
                     (int)((ulonglong)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x20) <<
                     0x10);
      iVar6 = DAT_0041e9c8;
    }
    if ((iVar6 <= DAT_0041e9cc) && (DAT_0041e9cc < param_5)) {
      DAT_0041e9d8 = (int)(CONCAT44(DAT_0041e9cc - iVar6 >> 0x10,(DAT_0041e9cc - iVar6) * 0x10000) /
                          (longlong)(param_5 - iVar6));
      lVar1 = (longlong)iVar13 * (longlong)(0x10000 - DAT_0041e9d8);
      param_6 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
                ((uint)((longlong)param_6 * (longlong)DAT_0041e9d8) >> 0x10 |
                (int)((ulonglong)((longlong)param_6 * (longlong)DAT_0041e9d8) >> 0x20) << 0x10);
      lVar1 = (longlong)DAT_0041e9f4 * (longlong)(0x10000 - DAT_0041e9d8);
      DAT_0041ea08 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
                     ((uint)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x10 |
                     (int)((ulonglong)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x20) <<
                     0x10);
      param_5 = DAT_0041e9cc;
    }
    iVar5 = DAT_0041ea08;
    iVar10 = iVar13;
    iVar14 = iVar6;
    if (param_6 < iVar13) {
      LOCK();
      DAT_0041ea08 = DAT_0041e9f4;
      UNLOCK();
      DAT_0041e9f4 = iVar5;
      iVar10 = param_6;
      iVar14 = param_5;
      param_5 = iVar6;
      param_6 = iVar13;
    }
    if ((iVar10 < DAT_0041e9d0) && (DAT_0041e9d0 < param_6)) {
      DAT_0041e9d8 = (int)(CONCAT44(DAT_0041e9d0 - iVar10 >> 0x10,(DAT_0041e9d0 - iVar10) * 0x10000)
                          / (longlong)(param_6 - iVar10));
      lVar1 = (longlong)iVar14 * (longlong)(0x10000 - DAT_0041e9d8);
      iVar14 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
               ((uint)((longlong)DAT_0041e9d8 * (longlong)param_5) >> 0x10 |
               (int)((ulonglong)((longlong)DAT_0041e9d8 * (longlong)param_5) >> 0x20) << 0x10);
      lVar1 = (longlong)DAT_0041e9f4 * (longlong)(0x10000 - DAT_0041e9d8);
      DAT_0041e9f4 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
                     ((uint)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x10 |
                     (int)((ulonglong)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x20) <<
                     0x10);
      iVar10 = DAT_0041e9d0;
    }
    if ((DAT_0041e9d4 < param_6) && (iVar10 < DAT_0041e9d4)) {
      DAT_0041e9d8 = (int)(CONCAT44(DAT_0041e9d4 - iVar10 >> 0x10,(DAT_0041e9d4 - iVar10) * 0x10000)
                          / (longlong)(param_6 - iVar10));
      lVar1 = (longlong)iVar14 * (longlong)(0x10000 - DAT_0041e9d8);
      param_5 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
                ((uint)((longlong)DAT_0041e9d8 * (longlong)param_5) >> 0x10 |
                (int)((ulonglong)((longlong)DAT_0041e9d8 * (longlong)param_5) >> 0x20) << 0x10);
      lVar1 = (longlong)DAT_0041e9f4 * (longlong)(0x10000 - DAT_0041e9d8);
      DAT_0041ea08 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
                     ((uint)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x10 |
                     (int)((ulonglong)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x20) <<
                     0x10);
      param_6 = DAT_0041e9d4;
    }
    if (((((DAT_0041e9c8 <= iVar14) && (iVar14 <= DAT_0041e9cc)) && (DAT_0041e9d0 <= iVar10)) &&
        ((iVar10 <= DAT_0041e9d4 && (DAT_0041e9c8 <= param_5)))) &&
       ((param_5 <= DAT_0041e9cc && ((DAT_0041e9d0 <= param_6 && (param_6 <= DAT_0041e9d4)))))) {
      uVar4 = CONCAT11(DAT_0041ea08._2_1_,DAT_0041e9f4._2_1_);
      DAT_0041ea08 = (uint)DAT_0041ea08._2_1_ << 0x10;
      iVar6 = (uVar4 & 0xff) << 0x10;
      DAT_0041e9f4 = iVar6;
      DAT_0041ea04 = 1;
      iVar5 = param_5 - iVar14;
      DAT_0041e9f8 = iVar5;
      DAT_0041e9fc = param_6 - iVar10;
      iVar13 = iVar5;
      if (iVar5 < 0) {
        iVar13 = -iVar5;
      }
      iVar12 = DAT_0041e9fc;
      if (DAT_0041e9fc < 0) {
        iVar12 = -DAT_0041e9fc;
      }
      if ((iVar13 == 0) && (iVar12 == 0)) {
        return CONCAT44(param_2,in_EAX);
      }
      iVar11 = iVar10;
      iVar15 = param_5;
      if (iVar13 <= iVar12) {
        LOCK();
        UNLOCK();
        iVar11 = iVar14;
        iVar14 = iVar10;
        iVar15 = param_6;
        param_6 = param_5;
        DAT_0041e9f8 = DAT_0041e9fc;
        DAT_0041e9fc = iVar5;
      }
      DAT_0041ea04 = (uint)(iVar13 > iVar12);
      iVar13 = iVar14;
      if (iVar15 < iVar14) {
        LOCK();
        UNLOCK();
        DAT_0041e9f8 = -DAT_0041e9f8;
        DAT_0041e9fc = -DAT_0041e9fc;
        iVar11 = param_6;
        iVar13 = iVar15;
        iVar15 = iVar14;
        DAT_0041e9f4 = DAT_0041ea08;
        DAT_0041ea08 = iVar6;
      }
      DAT_0041ea0c = (int)((longlong)
                           ((ulonglong)(uint)(DAT_0041ea08 - DAT_0041e9f4 >> 0x10) << 0x20) /
                          (longlong)DAT_0041e9f8);
      DAT_0041e9e8 = (int)(CONCAT44(DAT_0041e9fc >> 0x10,DAT_0041e9fc << 0x10) /
                          (longlong)DAT_0041e9f8);
      uVar7 = iVar13 + 0x8000U & 0xffff0000;
      _DAT_0041e9de = 0;
      DAT_0041e9e0._0_2_ = (undefined2)(uVar7 >> 0x10);
      lVar1 = (longlong)(int)(uVar7 - iVar13) * (longlong)DAT_0041e9e8;
      DAT_0041ea00 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) + iVar11;
      DAT_0041e9e4 = iVar15 + 0x8000 >> 0x10;
      iVar13 = CONCAT22(DAT_0041e9e0._2_2_,(undefined2)DAT_0041e9e0);
      puVar8 = DAT_0041f1a4;
      do {
        uVar9 = (undefined2)((uint)puVar8 >> 0x10);
        uVar3 = (undefined1)((uint)DAT_0041e9f4 >> 0x10);
        if (DAT_0041ea04 == 0) {
          puVar16 = (uint *)((iVar13 * 0x140 + (DAT_0041ea00 >> 0x10)) * 4 + DAT_0041f1c4);
          uVar7 = *puVar16;
          uVar2 = CONCAT21(uVar9,~*(byte *)CONCAT22(uVar9,~CONCAT11((char)(0xffff - (DAT_0041ea00 &
                                                                                    0xffff) >> 8),
                                                                    uVar3)));
          uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 8));
          *puVar16 = CONCAT22((ushort)(uVar7 >> 0x18),
                              CONCAT11(*(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 0x10)),uVar3))
                     << 8 | CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar7)) & 0xff;
          uVar7 = puVar16[1];
          uVar2 = CONCAT21(uVar9,~*(byte *)CONCAT22(uVar9,~CONCAT11((char)(DAT_0041ea00 >> 8),
                                                                    (char)((uint)DAT_0041e9f4 >>
                                                                          0x10))));
          uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 8));
          puVar8 = (undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 0x10));
          puVar16[1] = CONCAT22((ushort)(uVar7 >> 0x18),CONCAT11(*puVar8,uVar3)) << 8 |
                       CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar7)) & 0xff;
        }
        else {
          puVar16 = (uint *)(((DAT_0041ea00 >> 0x10) * 0x140 + iVar13) * 4 + DAT_0041f1c4);
          uVar7 = *puVar16;
          uVar2 = CONCAT21(uVar9,~*(byte *)CONCAT22(uVar9,~CONCAT11((char)(0xffff - (DAT_0041ea00 &
                                                                                    0xffff) >> 8),
                                                                    uVar3)));
          uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 8));
          *puVar16 = CONCAT22((ushort)(uVar7 >> 0x18),
                              CONCAT11(*(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 0x10)),uVar3))
                     << 8 | CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar7)) & 0xff;
          uVar7 = puVar16[0x140];
          uVar2 = CONCAT21(uVar9,~*(byte *)CONCAT22(uVar9,~CONCAT11((char)(DAT_0041ea00 >> 8),
                                                                    (char)((uint)DAT_0041e9f4 >>
                                                                          0x10))));
          uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 8));
          puVar8 = (undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 0x10));
          puVar16[0x140] =
               CONCAT22((ushort)(uVar7 >> 0x18),CONCAT11(*puVar8,uVar3)) << 8 |
               CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar7)) & 0xff;
        }
        DAT_0041e9f4 = DAT_0041e9f4 + DAT_0041ea0c;
        DAT_0041ea00 = DAT_0041ea00 + DAT_0041e9e8;
        iVar13 = iVar13 + 1;
      } while (iVar13 < DAT_0041e9e4);
      return CONCAT44(param_2,in_EAX);
    }
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00413fdb @ 00413fdb ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_00413fdb(undefined4 param_1,undefined4 param_2,int param_3,int param_4,int param_5,int param_6,
            uint param_7)

{
  longlong lVar1;
  undefined3 uVar2;
  undefined1 uVar3;
  undefined4 in_EAX;
  int iVar4;
  int iVar5;
  int iVar6;
  uint uVar7;
  undefined2 uVar9;
  undefined1 *puVar8;
  int iVar10;
  int iVar11;
  int iVar12;
  uint *puVar13;
  
  DAT_0041ea08 = (param_7 >> 8 & 0xff) << 0x10;
  iVar4 = (param_7 & 0xff) << 0x10;
  DAT_0041e9f4 = iVar4;
  DAT_0041ea04 = 1;
  iVar5 = param_5 - param_3;
  DAT_0041e9f8 = iVar5;
  DAT_0041e9fc = param_6 - param_4;
  iVar6 = iVar5;
  if (iVar5 < 0) {
    iVar6 = -iVar5;
  }
  iVar11 = DAT_0041e9fc;
  if (DAT_0041e9fc < 0) {
    iVar11 = -DAT_0041e9fc;
  }
  if ((iVar6 == 0) && (iVar11 == 0)) {
    return CONCAT44(param_2,in_EAX);
  }
  iVar10 = param_4;
  iVar12 = param_5;
  if (iVar6 <= iVar11) {
    LOCK();
    UNLOCK();
    iVar10 = param_3;
    param_3 = param_4;
    iVar12 = param_6;
    param_6 = param_5;
    DAT_0041e9f8 = DAT_0041e9fc;
    DAT_0041e9fc = iVar5;
  }
  DAT_0041ea04 = (uint)(iVar6 > iVar11);
  iVar6 = param_3;
  if (iVar12 < param_3) {
    LOCK();
    UNLOCK();
    DAT_0041e9f8 = -DAT_0041e9f8;
    DAT_0041e9fc = -DAT_0041e9fc;
    iVar10 = param_6;
    iVar6 = iVar12;
    iVar12 = param_3;
    DAT_0041e9f4 = DAT_0041ea08;
    DAT_0041ea08 = iVar4;
  }
  DAT_0041ea0c = (int)((longlong)((ulonglong)(uint)(DAT_0041ea08 - DAT_0041e9f4 >> 0x10) << 0x20) /
                      (longlong)DAT_0041e9f8);
  DAT_0041e9e8 = (int)(CONCAT44(DAT_0041e9fc >> 0x10,DAT_0041e9fc << 0x10) / (longlong)DAT_0041e9f8)
  ;
  uVar7 = iVar6 + 0x8000U & 0xffff0000;
  _DAT_0041e9de = 0;
  DAT_0041e9e0._0_2_ = (undefined2)(uVar7 >> 0x10);
  lVar1 = (longlong)(int)(uVar7 - iVar6) * (longlong)DAT_0041e9e8;
  DAT_0041ea00 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) + iVar10;
  DAT_0041e9e4 = iVar12 + 0x8000 >> 0x10;
  iVar6 = CONCAT22(DAT_0041e9e0._2_2_,(undefined2)DAT_0041e9e0);
  puVar8 = DAT_0041f1a4;
  do {
    uVar9 = (undefined2)((uint)puVar8 >> 0x10);
    uVar3 = (undefined1)((uint)DAT_0041e9f4 >> 0x10);
    if (DAT_0041ea04 == 0) {
      puVar13 = (uint *)((iVar6 * 0x140 + (DAT_0041ea00 >> 0x10)) * 4 + DAT_0041f1c4);
      uVar7 = *puVar13;
      uVar2 = CONCAT21(uVar9,~*(byte *)CONCAT22(uVar9,~CONCAT11((char)(0xffff - (DAT_0041ea00 &
                                                                                0xffff) >> 8),uVar3)
                                               ));
      uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 8));
      *puVar13 = CONCAT22((ushort)(uVar7 >> 0x18),
                          CONCAT11(*(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 0x10)),uVar3)) << 8
                 | CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar7)) & 0xff;
      uVar7 = puVar13[1];
      uVar2 = CONCAT21(uVar9,~*(byte *)CONCAT22(uVar9,~CONCAT11((char)(DAT_0041ea00 >> 8),
                                                                (char)((uint)DAT_0041e9f4 >> 0x10)))
                      );
      uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 8));
      puVar8 = (undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 0x10));
      puVar13[1] = CONCAT22((ushort)(uVar7 >> 0x18),CONCAT11(*puVar8,uVar3)) << 8 |
                   CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar7)) & 0xff;
    }
    else {
      puVar13 = (uint *)(((DAT_0041ea00 >> 0x10) * 0x140 + iVar6) * 4 + DAT_0041f1c4);
      uVar7 = *puVar13;
      uVar2 = CONCAT21(uVar9,~*(byte *)CONCAT22(uVar9,~CONCAT11((char)(0xffff - (DAT_0041ea00 &
                                                                                0xffff) >> 8),uVar3)
                                               ));
      uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 8));
      *puVar13 = CONCAT22((ushort)(uVar7 >> 0x18),
                          CONCAT11(*(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 0x10)),uVar3)) << 8
                 | CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar7)) & 0xff;
      uVar7 = puVar13[0x140];
      uVar2 = CONCAT21(uVar9,~*(byte *)CONCAT22(uVar9,~CONCAT11((char)(DAT_0041ea00 >> 8),
                                                                (char)((uint)DAT_0041e9f4 >> 0x10)))
                      );
      uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 8));
      puVar8 = (undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 0x10));
      puVar13[0x140] =
           CONCAT22((ushort)(uVar7 >> 0x18),CONCAT11(*puVar8,uVar3)) << 8 |
           CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar7)) & 0xff;
    }
    DAT_0041e9f4 = DAT_0041e9f4 + DAT_0041ea0c;
    DAT_0041ea00 = DAT_0041ea00 + DAT_0041e9e8;
    iVar6 = iVar6 + 1;
  } while (iVar6 < DAT_0041e9e4);
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00414257 @ 00414257 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_00414257(undefined4 param_1,undefined4 param_2,int param_3,int param_4,int param_5,int param_6,
            ushort param_7)

{
  longlong lVar1;
  undefined3 uVar2;
  undefined1 uVar3;
  ushort uVar4;
  undefined4 in_EAX;
  int iVar5;
  int iVar6;
  uint uVar7;
  undefined2 uVar9;
  undefined1 *puVar8;
  int iVar10;
  int iVar11;
  int iVar12;
  int iVar13;
  int iVar14;
  int iVar15;
  uint *puVar16;
  
  if (param_7 != 0) {
    DAT_0041ea08 = (uint)(param_7 >> 8) << 0x10;
    iVar5 = (param_7 & 0xff) << 0x10;
    iVar13 = param_4;
    iVar6 = param_3;
    DAT_0041e9f4 = iVar5;
    if (param_5 < param_3) {
      LOCK();
      UNLOCK();
      iVar13 = param_6;
      iVar6 = param_5;
      param_5 = param_3;
      param_6 = param_4;
      DAT_0041e9f4 = DAT_0041ea08;
      DAT_0041ea08 = iVar5;
    }
    if ((iVar6 < DAT_0041e9c8) && (DAT_0041e9c8 < param_5)) {
      DAT_0041e9d8 = (int)(CONCAT44(DAT_0041e9c8 - iVar6 >> 0x10,(DAT_0041e9c8 - iVar6) * 0x10000) /
                          (longlong)(param_5 - iVar6));
      lVar1 = (longlong)iVar13 * (longlong)(0x10000 - DAT_0041e9d8);
      iVar13 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
               ((uint)((longlong)param_6 * (longlong)DAT_0041e9d8) >> 0x10 |
               (int)((ulonglong)((longlong)param_6 * (longlong)DAT_0041e9d8) >> 0x20) << 0x10);
      lVar1 = (longlong)DAT_0041e9f4 * (longlong)(0x10000 - DAT_0041e9d8);
      DAT_0041e9f4 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
                     ((uint)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x10 |
                     (int)((ulonglong)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x20) <<
                     0x10);
      iVar6 = DAT_0041e9c8;
    }
    if ((iVar6 <= DAT_0041e9cc) && (DAT_0041e9cc < param_5)) {
      DAT_0041e9d8 = (int)(CONCAT44(DAT_0041e9cc - iVar6 >> 0x10,(DAT_0041e9cc - iVar6) * 0x10000) /
                          (longlong)(param_5 - iVar6));
      lVar1 = (longlong)iVar13 * (longlong)(0x10000 - DAT_0041e9d8);
      param_6 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
                ((uint)((longlong)param_6 * (longlong)DAT_0041e9d8) >> 0x10 |
                (int)((ulonglong)((longlong)param_6 * (longlong)DAT_0041e9d8) >> 0x20) << 0x10);
      lVar1 = (longlong)DAT_0041e9f4 * (longlong)(0x10000 - DAT_0041e9d8);
      DAT_0041ea08 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
                     ((uint)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x10 |
                     (int)((ulonglong)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x20) <<
                     0x10);
      param_5 = DAT_0041e9cc;
    }
    iVar5 = DAT_0041ea08;
    iVar10 = iVar13;
    iVar14 = iVar6;
    if (param_6 < iVar13) {
      LOCK();
      DAT_0041ea08 = DAT_0041e9f4;
      UNLOCK();
      DAT_0041e9f4 = iVar5;
      iVar10 = param_6;
      iVar14 = param_5;
      param_5 = iVar6;
      param_6 = iVar13;
    }
    if ((iVar10 < DAT_0041e9d0) && (DAT_0041e9d0 < param_6)) {
      DAT_0041e9d8 = (int)(CONCAT44(DAT_0041e9d0 - iVar10 >> 0x10,(DAT_0041e9d0 - iVar10) * 0x10000)
                          / (longlong)(param_6 - iVar10));
      lVar1 = (longlong)iVar14 * (longlong)(0x10000 - DAT_0041e9d8);
      iVar14 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
               ((uint)((longlong)DAT_0041e9d8 * (longlong)param_5) >> 0x10 |
               (int)((ulonglong)((longlong)DAT_0041e9d8 * (longlong)param_5) >> 0x20) << 0x10);
      lVar1 = (longlong)DAT_0041e9f4 * (longlong)(0x10000 - DAT_0041e9d8);
      DAT_0041e9f4 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
                     ((uint)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x10 |
                     (int)((ulonglong)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x20) <<
                     0x10);
      iVar10 = DAT_0041e9d0;
    }
    if ((DAT_0041e9d4 < param_6) && (iVar10 < DAT_0041e9d4)) {
      DAT_0041e9d8 = (int)(CONCAT44(DAT_0041e9d4 - iVar10 >> 0x10,(DAT_0041e9d4 - iVar10) * 0x10000)
                          / (longlong)(param_6 - iVar10));
      lVar1 = (longlong)iVar14 * (longlong)(0x10000 - DAT_0041e9d8);
      param_5 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
                ((uint)((longlong)DAT_0041e9d8 * (longlong)param_5) >> 0x10 |
                (int)((ulonglong)((longlong)DAT_0041e9d8 * (longlong)param_5) >> 0x20) << 0x10);
      lVar1 = (longlong)DAT_0041e9f4 * (longlong)(0x10000 - DAT_0041e9d8);
      DAT_0041ea08 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) +
                     ((uint)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x10 |
                     (int)((ulonglong)((longlong)DAT_0041ea08 * (longlong)DAT_0041e9d8) >> 0x20) <<
                     0x10);
      param_6 = DAT_0041e9d4;
    }
    if (((((DAT_0041e9c8 <= iVar14) && (iVar14 <= DAT_0041e9cc)) && (DAT_0041e9d0 <= iVar10)) &&
        ((iVar10 <= DAT_0041e9d4 && (DAT_0041e9c8 <= param_5)))) &&
       ((param_5 <= DAT_0041e9cc && ((DAT_0041e9d0 <= param_6 && (param_6 <= DAT_0041e9d4)))))) {
      uVar4 = CONCAT11(DAT_0041ea08._2_1_,DAT_0041e9f4._2_1_);
      DAT_0041ea08 = (uint)DAT_0041ea08._2_1_ << 0x10;
      iVar6 = (uVar4 & 0xff) << 0x10;
      DAT_0041e9f4 = iVar6;
      DAT_0041ea04 = 1;
      iVar5 = param_5 - iVar14;
      DAT_0041e9f8 = iVar5;
      DAT_0041e9fc = param_6 - iVar10;
      iVar13 = iVar5;
      if (iVar5 < 0) {
        iVar13 = -iVar5;
      }
      iVar12 = DAT_0041e9fc;
      if (DAT_0041e9fc < 0) {
        iVar12 = -DAT_0041e9fc;
      }
      if ((iVar13 == 0) && (iVar12 == 0)) {
        return CONCAT44(param_2,in_EAX);
      }
      iVar11 = iVar10;
      iVar15 = param_5;
      if (iVar13 <= iVar12) {
        LOCK();
        UNLOCK();
        iVar11 = iVar14;
        iVar14 = iVar10;
        iVar15 = param_6;
        param_6 = param_5;
        DAT_0041e9f8 = DAT_0041e9fc;
        DAT_0041e9fc = iVar5;
      }
      DAT_0041ea04 = (uint)(iVar13 > iVar12);
      iVar13 = iVar14;
      if (iVar15 < iVar14) {
        LOCK();
        UNLOCK();
        DAT_0041e9f8 = -DAT_0041e9f8;
        DAT_0041e9fc = -DAT_0041e9fc;
        iVar11 = param_6;
        iVar13 = iVar15;
        iVar15 = iVar14;
        DAT_0041e9f4 = DAT_0041ea08;
        DAT_0041ea08 = iVar6;
      }
      DAT_0041ea0c = 0;
      DAT_0041e9e8 = (int)(CONCAT44(DAT_0041e9fc >> 0x10,DAT_0041e9fc << 0x10) /
                          (longlong)DAT_0041e9f8);
      uVar7 = iVar13 + 0x8000U & 0xffff0000;
      _DAT_0041e9de = 0;
      DAT_0041e9e0._0_2_ = (undefined2)(uVar7 >> 0x10);
      lVar1 = (longlong)(int)(uVar7 - iVar13) * (longlong)DAT_0041e9e8;
      DAT_0041ea00 = ((uint)lVar1 >> 0x10 | (int)((ulonglong)lVar1 >> 0x20) << 0x10) + iVar11;
      DAT_0041e9e4 = iVar15 + 0x8000 >> 0x10;
      iVar13 = CONCAT22(DAT_0041e9e0._2_2_,(undefined2)DAT_0041e9e0);
      puVar8 = DAT_0041f1ac;
      do {
        uVar9 = (undefined2)((uint)puVar8 >> 0x10);
        uVar3 = (undefined1)((uint)DAT_0041e9f4 >> 0x10);
        if (DAT_0041ea04 == 0) {
          puVar16 = (uint *)((iVar13 * 0x140 + (DAT_0041ea00 >> 0x10)) * 4 + DAT_0041f1c4);
          uVar7 = ~*puVar16;
          uVar2 = CONCAT21(uVar9,*(undefined1 *)
                                  CONCAT22(uVar9,~CONCAT11((char)(0xffff - (DAT_0041ea00 & 0xffff)
                                                                 >> 8),uVar3)));
          uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 8));
          *puVar16 = CONCAT22((ushort)(uVar7 >> 0x18),
                              CONCAT11(*(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 0x10)),uVar3))
                     << 8 | CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar7)) & 0xff;
          uVar7 = ~puVar16[1];
          uVar2 = CONCAT21(uVar9,*(undefined1 *)
                                  CONCAT22(uVar9,~CONCAT11((char)(DAT_0041ea00 >> 8),
                                                           (char)((uint)DAT_0041e9f4 >> 0x10))));
          uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 8));
          puVar8 = (undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 0x10));
          puVar16[1] = CONCAT22((ushort)(uVar7 >> 0x18),CONCAT11(*puVar8,uVar3)) << 8 |
                       CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar7)) & 0xff;
        }
        else {
          puVar16 = (uint *)(((DAT_0041ea00 >> 0x10) * 0x140 + iVar13) * 4 + DAT_0041f1c4);
          uVar7 = ~*puVar16;
          uVar2 = CONCAT21(uVar9,*(undefined1 *)
                                  CONCAT22(uVar9,~CONCAT11((char)(0xffff - (DAT_0041ea00 & 0xffff)
                                                                 >> 8),uVar3)));
          uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 8));
          *puVar16 = CONCAT22((ushort)(uVar7 >> 0x18),
                              CONCAT11(*(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 0x10)),uVar3))
                     << 8 | CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar7)) & 0xff;
          uVar7 = ~puVar16[0x140];
          uVar2 = CONCAT21(uVar9,*(undefined1 *)
                                  CONCAT22(uVar9,~CONCAT11((char)(DAT_0041ea00 >> 8),
                                                           (char)((uint)DAT_0041e9f4 >> 0x10))));
          uVar3 = *(undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 8));
          puVar8 = (undefined1 *)CONCAT31(uVar2,(char)(uVar7 >> 0x10));
          puVar16[0x140] =
               CONCAT22((ushort)(uVar7 >> 0x18),CONCAT11(*puVar8,uVar3)) << 8 |
               CONCAT11(uVar3,*(undefined1 *)CONCAT31(uVar2,(char)uVar7)) & 0xff;
        }
        DAT_0041e9f4 = DAT_0041e9f4 + DAT_0041ea0c;
        DAT_0041ea00 = DAT_0041ea00 + DAT_0041e9e8;
        iVar13 = iVar13 + 1;
      } while (iVar13 < DAT_0041e9e4);
      return CONCAT44(param_2,in_EAX);
    }
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_0041479c @ 0041479c ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_0041479c(undefined4 param_1,undefined4 param_2,uint param_3,uint param_4,uint param_5,
            undefined4 param_6,int param_7)

{
  byte bVar1;
  uint uVar2;
  longlong lVar3;
  byte *pbVar4;
  undefined4 in_EAX;
  uint uVar5;
  uint uVar6;
  char cVar7;
  undefined1 uVar8;
  byte bVar11;
  int iVar10;
  char cVar12;
  uint uVar13;
  undefined2 uVar16;
  undefined3 uVar15;
  byte *pbVar14;
  short sVar17;
  uint uVar18;
  ushort uVar19;
  int iVar20;
  int iVar21;
  uint *puVar22;
  uint *puVar23;
  bool bVar24;
  ushort uVar9;
  
  DAT_0041ea24 = param_3;
  DAT_0041ea28 = param_4;
  DAT_0041ea2c = param_5;
  iVar10 = (int)param_5 >> 8;
  iVar21 = (int)param_3 >> 8;
  iVar20 = (int)param_4 >> 8;
  uVar16 = (undefined2)((uint)param_6 >> 0x10);
  if ((((-1 < iVar21 - iVar10) && ((iVar21 - iVar10) + iVar10 * 2 < 0x13f)) &&
      (-1 < iVar20 - iVar10)) && ((iVar20 - iVar10) + iVar10 * 2 < 199)) {
    puVar22 = (uint *)(iVar21 * 4 + iVar10 * -0x504 + iVar20 * 0x500 + param_7);
    uRam004148c6 = (undefined2)(iVar10 * 2);
    DAT_0041ea30 = (uint)(0x1000000 / (longlong)(int)(param_5 << 1));
    uVar18 = DAT_0041ea30 << 0x18;
    iRam004148ff = (iVar10 * -2 + 0x140) * 4;
    DAT_0041ea18 = ((0x7f - (param_3 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8;
    uVar5 = ((0x7f - (param_4 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30;
    DAT_0041ea1c = uVar5 >> 8;
    uVar15 = CONCAT21(uVar16,(char)(uVar5 >> 0x10));
    uVar5 = DAT_0041ea30 >> 8 | DAT_0041ea1c << 0x18;
    uVar13 = iVar10 * 2 & 0xffff;
    do {
      uVar18 = CONCAT22((short)(uVar18 >> 0x10),0x1111);
      uVar6 = DAT_0041ea18 << 0x18;
      pbVar4 = (byte *)CONCAT31(uVar15,(char)(DAT_0041ea18 >> 8));
      do {
        puVar23 = puVar22;
        pbVar14 = pbVar4;
        bVar1 = *pbVar14;
        cVar12 = (char)uVar5;
        uVar5 = CONCAT22((short)(uVar5 >> 0x10),CONCAT11(bVar1,cVar12));
        if (bVar1 != 0) {
          uVar2 = *puVar23;
          cVar7 = (byte)uVar2 + bVar1;
          if (CARRY1((byte)uVar2,bVar1)) {
            cVar7 = -1;
          }
          bVar11 = (byte)(uVar2 >> 8);
          uVar19 = CONCAT11(bVar11 + bVar1,cVar7);
          if (CARRY1(bVar11,bVar1)) {
            uVar19 = CONCAT11(0xff,cVar7);
          }
          bVar11 = (byte)(uVar2 >> 0x10);
          uVar8 = (undefined1)(uVar2 >> 0x18);
          uVar9 = CONCAT11(bVar11 + bVar1,uVar8);
          if (CARRY1(bVar11,bVar1)) {
            uVar9 = CONCAT11(0xff,uVar8);
          }
          *puVar23 = uVar19 & 0xff | (uint)(uVar19 >> 8) << 8 | (uVar9 & 0xff00) << 8 |
                     CONCAT22(uVar19 >> 8,uVar9) << 0x18;
        }
        bVar24 = CARRY4(uVar6,uVar18);
        uVar6 = uVar6 + uVar18;
        sVar17 = (short)uVar18 + -1;
        uVar18 = CONCAT22((short)(uVar18 >> 0x10),sVar17);
        pbVar4 = (byte *)CONCAT31((int3)((uint)pbVar14 >> 8),(char)pbVar14 + cVar12 + bVar24);
        puVar22 = puVar23 + 1;
      } while (sVar17 != 0);
      puVar22 = (uint *)((int)puVar23 + 0x11111115);
      bVar24 = CARRY4(uVar5,uVar18);
      uVar5 = uVar5 + uVar18;
      uVar15 = CONCAT21((short)((uint)pbVar14 >> 0x10),
                        (char)((uint)pbVar14 >> 8) + (char)uVar5 + bVar24);
      uVar19 = (short)uVar13 - 1;
      uVar13 = (uint)uVar19;
    } while (uVar19 != 0);
    return CONCAT44(param_2,in_EAX);
  }
  if (((iVar21 - iVar10 < 0x13f) && (-1 < (iVar21 - iVar10) + iVar10 * 2)) &&
     ((iVar20 - iVar10 < 199 && (-1 < (iVar20 - iVar10) + iVar10 * 2)))) {
    _DAT_0041ea20 = param_7;
    iVar21 = iVar21 - iVar10;
    iVar20 = iVar20 - iVar10;
    DAT_0041ea10 = iVar10 * 2;
    lVar3 = 0x1000000 / (longlong)(int)(param_5 << 1);
    DAT_0041ea30 = (uint)lVar3;
    DAT_0041ea18 = 0;
    DAT_0041ea1c = 0;
    DAT_0041ea14 = DAT_0041ea10;
    if (iVar21 < 0) {
      DAT_0041ea14 = DAT_0041ea10 + iVar21;
      DAT_0041ea18 = -iVar21 * DAT_0041ea30;
      iVar21 = 0;
    }
    if (0x13e < (int)(iVar21 + DAT_0041ea14)) {
      DAT_0041ea14 = 0x140 - iVar21;
    }
    if (iVar20 < 0) {
      DAT_0041ea10 = DAT_0041ea10 + iVar20;
      DAT_0041ea1c = -iVar20 * DAT_0041ea30;
      iVar20 = 0;
    }
    if (0xc6 < (int)(iVar20 + DAT_0041ea10)) {
      DAT_0041ea10 = 200 - iVar20;
    }
    uVar5 = DAT_0041ea30 << 0x18;
    if ((int)DAT_0041ea14 < 2) {
      DAT_0041ea14 = 2;
    }
    puVar22 = (uint *)((iVar21 + iVar20 * 0x140) * 4 + param_7);
    uRam00414ae6 = (undefined2)DAT_0041ea14;
    iRam00414b1f = (0x140 - DAT_0041ea14) * 4;
    DAT_0041ea18 = DAT_0041ea18 +
                   (((0x7f - (param_3 + 0x6400 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8);
    DAT_0041ea1c = DAT_0041ea1c +
                   (((0x7f - (param_4 + 0x6400 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8);
    uVar15 = CONCAT21(uVar16,(char)(DAT_0041ea1c >> 8));
    uVar13 = CONCAT22((short)(DAT_0041ea1c * 0x1000000 >> 0x10),(short)((ulonglong)lVar3 >> 8));
    uVar18 = DAT_0041ea10;
    if (0xf9 < (int)DAT_0041ea10) {
      uVar18 = 0xfa;
    }
    if ((int)uVar18 < 2) {
      uVar18 = 2;
    }
    do {
      uVar5 = CONCAT22((short)(uVar5 >> 0x10),0x1111);
      uVar6 = DAT_0041ea18 << 0x18;
      pbVar4 = (byte *)CONCAT31(uVar15,(char)(DAT_0041ea18 >> 8));
      do {
        puVar23 = puVar22;
        pbVar14 = pbVar4;
        bVar1 = *pbVar14;
        cVar12 = (char)uVar13;
        uVar13 = CONCAT22((short)(uVar13 >> 0x10),CONCAT11(bVar1,cVar12));
        if (bVar1 != 0) {
          uVar2 = *puVar23;
          cVar7 = (byte)uVar2 + bVar1;
          if (CARRY1((byte)uVar2,bVar1)) {
            cVar7 = -1;
          }
          bVar11 = (byte)(uVar2 >> 8);
          uVar19 = CONCAT11(bVar11 + bVar1,cVar7);
          if (CARRY1(bVar11,bVar1)) {
            uVar19 = CONCAT11(0xff,cVar7);
          }
          bVar11 = (byte)(uVar2 >> 0x10);
          uVar8 = (undefined1)(uVar2 >> 0x18);
          uVar9 = CONCAT11(bVar11 + bVar1,uVar8);
          if (CARRY1(bVar11,bVar1)) {
            uVar9 = CONCAT11(0xff,uVar8);
          }
          *puVar23 = uVar19 & 0xff | (uint)(uVar19 >> 8) << 8 | (uVar9 & 0xff00) << 8 |
                     CONCAT22(uVar19 >> 8,uVar9) << 0x18;
        }
        bVar24 = CARRY4(uVar6,uVar5);
        uVar6 = uVar6 + uVar5;
        sVar17 = (short)uVar5 + -1;
        uVar5 = CONCAT22((short)(uVar5 >> 0x10),sVar17);
        pbVar4 = (byte *)CONCAT31((int3)((uint)pbVar14 >> 8),(char)pbVar14 + cVar12 + bVar24);
        puVar22 = puVar23 + 1;
      } while (sVar17 != 0);
      puVar22 = (uint *)((int)puVar23 + 0x11111115);
      bVar24 = CARRY4(uVar13,uVar5);
      uVar13 = uVar13 + uVar5;
      uVar15 = CONCAT21((short)((uint)pbVar14 >> 0x10),
                        (char)((uint)pbVar14 >> 8) + (char)uVar13 + bVar24);
      uVar19 = (short)uVar18 - 1;
      uVar18 = (uint)uVar19;
    } while (uVar19 != 0);
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00414b2f @ 00414b2f ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_00414b2f(undefined4 param_1,undefined4 param_2,uint param_3,uint param_4,uint param_5,
            undefined4 param_6,int param_7)

{
  byte bVar1;
  uint uVar2;
  longlong lVar3;
  byte *pbVar4;
  undefined4 in_EAX;
  uint uVar5;
  uint uVar6;
  byte bVar7;
  byte bVar10;
  ushort uVar8;
  int iVar9;
  char cVar11;
  uint uVar12;
  undefined2 uVar15;
  undefined3 uVar14;
  byte *pbVar13;
  short sVar16;
  uint uVar17;
  ushort uVar18;
  int iVar19;
  int iVar20;
  uint *puVar21;
  uint *puVar22;
  bool bVar23;
  
  DAT_0041ea24 = param_3;
  DAT_0041ea28 = param_4;
  DAT_0041ea2c = param_5;
  iVar9 = (int)param_5 >> 8;
  iVar20 = (int)param_3 >> 8;
  iVar19 = (int)param_4 >> 8;
  uVar15 = (undefined2)((uint)param_6 >> 0x10);
  if ((((-1 < iVar20 - iVar9) && ((iVar20 - iVar9) + iVar9 * 2 < 0x13f)) && (-1 < iVar19 - iVar9))
     && ((iVar19 - iVar9) + iVar9 * 2 < 199)) {
    puVar21 = (uint *)(iVar20 * 4 + iVar9 * -0x504 + iVar19 * 0x500 + param_7);
    uRam00414c59 = (undefined2)(iVar9 * 2);
    DAT_0041ea30 = (uint)(0x1000000 / (longlong)(int)(param_5 << 1));
    uVar17 = DAT_0041ea30 << 0x18;
    iRam00414c92 = (iVar9 * -2 + 0x140) * 4;
    DAT_0041ea18 = ((0x7f - (param_3 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8;
    uVar5 = ((0x7f - (param_4 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30;
    DAT_0041ea1c = uVar5 >> 8;
    uVar14 = CONCAT21(uVar15,(char)(uVar5 >> 0x10));
    uVar5 = DAT_0041ea30 >> 8 | DAT_0041ea1c << 0x18;
    uVar12 = iVar9 * 2 & 0xffff;
    do {
      uVar17 = CONCAT22((short)(uVar17 >> 0x10),0x1111);
      uVar6 = DAT_0041ea18 << 0x18;
      pbVar4 = (byte *)CONCAT31(uVar14,(char)(DAT_0041ea18 >> 8));
      do {
        puVar22 = puVar21;
        pbVar13 = pbVar4;
        bVar1 = *pbVar13;
        cVar11 = (char)uVar5;
        uVar5 = CONCAT22((short)(uVar5 >> 0x10),CONCAT11(bVar1,cVar11));
        if (bVar1 != 0) {
          uVar2 = *puVar22;
          bVar7 = (byte)uVar2 - bVar1;
          if ((byte)uVar2 < bVar1) {
            bVar7 = 0;
          }
          bVar10 = (byte)(uVar2 >> 8);
          uVar18 = CONCAT11(bVar10 - bVar1,bVar7);
          if (bVar10 < bVar1) {
            uVar18 = (ushort)bVar7;
          }
          bVar7 = (byte)(uVar2 >> 0x10);
          bVar10 = (byte)(uVar2 >> 0x18);
          uVar8 = CONCAT11(bVar7 - bVar1,bVar10);
          if (bVar7 < bVar1) {
            uVar8 = (ushort)bVar10;
          }
          *puVar22 = uVar18 & 0xff | (uint)(uVar18 >> 8) << 8 | (uVar8 & 0xff00) << 8 |
                     CONCAT22(uVar18 >> 8,uVar8) << 0x18;
        }
        bVar23 = CARRY4(uVar6,uVar17);
        uVar6 = uVar6 + uVar17;
        sVar16 = (short)uVar17 + -1;
        uVar17 = CONCAT22((short)(uVar17 >> 0x10),sVar16);
        pbVar4 = (byte *)CONCAT31((int3)((uint)pbVar13 >> 8),(char)pbVar13 + cVar11 + bVar23);
        puVar21 = puVar22 + 1;
      } while (sVar16 != 0);
      puVar21 = (uint *)((int)puVar22 + 0x11111115);
      bVar23 = CARRY4(uVar5,uVar17);
      uVar5 = uVar5 + uVar17;
      uVar14 = CONCAT21((short)((uint)pbVar13 >> 0x10),
                        (char)((uint)pbVar13 >> 8) + (char)uVar5 + bVar23);
      uVar18 = (short)uVar12 - 1;
      uVar12 = (uint)uVar18;
    } while (uVar18 != 0);
    return CONCAT44(param_2,in_EAX);
  }
  if (((iVar20 - iVar9 < 0x13f) && (-1 < (iVar20 - iVar9) + iVar9 * 2)) &&
     ((iVar19 - iVar9 < 199 && (-1 < (iVar19 - iVar9) + iVar9 * 2)))) {
    _DAT_0041ea20 = param_7;
    iVar20 = iVar20 - iVar9;
    iVar19 = iVar19 - iVar9;
    DAT_0041ea10 = iVar9 * 2;
    lVar3 = 0x1000000 / (longlong)(int)(param_5 << 1);
    DAT_0041ea30 = (uint)lVar3;
    DAT_0041ea18 = 0;
    DAT_0041ea1c = 0;
    DAT_0041ea14 = DAT_0041ea10;
    if (iVar20 < 0) {
      DAT_0041ea14 = DAT_0041ea10 + iVar20;
      DAT_0041ea18 = -iVar20 * DAT_0041ea30;
      iVar20 = 0;
    }
    if (0x13e < (int)(iVar20 + DAT_0041ea14)) {
      DAT_0041ea14 = 0x140 - iVar20;
    }
    if (iVar19 < 0) {
      DAT_0041ea10 = DAT_0041ea10 + iVar19;
      DAT_0041ea1c = -iVar19 * DAT_0041ea30;
      iVar19 = 0;
    }
    if (0xc6 < (int)(iVar19 + DAT_0041ea10)) {
      DAT_0041ea10 = 200 - iVar19;
    }
    uVar5 = DAT_0041ea30 << 0x18;
    if ((int)DAT_0041ea14 < 2) {
      DAT_0041ea14 = 2;
    }
    puVar21 = (uint *)((iVar20 + iVar19 * 0x140) * 4 + param_7);
    uRam00414e79 = (undefined2)DAT_0041ea14;
    iRam00414eb2 = (0x140 - DAT_0041ea14) * 4;
    DAT_0041ea18 = DAT_0041ea18 +
                   (((0x7f - (param_3 + 0x6400 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8);
    DAT_0041ea1c = DAT_0041ea1c +
                   (((0x7f - (param_4 + 0x6400 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8);
    uVar14 = CONCAT21(uVar15,(char)(DAT_0041ea1c >> 8));
    uVar12 = CONCAT22((short)(DAT_0041ea1c * 0x1000000 >> 0x10),(short)((ulonglong)lVar3 >> 8));
    uVar17 = DAT_0041ea10;
    if (0xf9 < (int)DAT_0041ea10) {
      uVar17 = 0xfa;
    }
    if ((int)uVar17 < 2) {
      uVar17 = 2;
    }
    do {
      uVar5 = CONCAT22((short)(uVar5 >> 0x10),0x1111);
      uVar6 = DAT_0041ea18 << 0x18;
      pbVar4 = (byte *)CONCAT31(uVar14,(char)(DAT_0041ea18 >> 8));
      do {
        puVar22 = puVar21;
        pbVar13 = pbVar4;
        bVar1 = *pbVar13;
        cVar11 = (char)uVar12;
        uVar12 = CONCAT22((short)(uVar12 >> 0x10),CONCAT11(bVar1,cVar11));
        if (bVar1 != 0) {
          uVar2 = *puVar22;
          bVar7 = (byte)uVar2 - bVar1;
          if ((byte)uVar2 < bVar1) {
            bVar7 = 0;
          }
          bVar10 = (byte)(uVar2 >> 8);
          uVar18 = CONCAT11(bVar10 - bVar1,bVar7);
          if (bVar10 < bVar1) {
            uVar18 = (ushort)bVar7;
          }
          bVar7 = (byte)(uVar2 >> 0x10);
          bVar10 = (byte)(uVar2 >> 0x18);
          uVar8 = CONCAT11(bVar7 - bVar1,bVar10);
          if (bVar7 < bVar1) {
            uVar8 = (ushort)bVar10;
          }
          *puVar22 = uVar18 & 0xff | (uint)(uVar18 >> 8) << 8 | (uVar8 & 0xff00) << 8 |
                     CONCAT22(uVar18 >> 8,uVar8) << 0x18;
        }
        bVar23 = CARRY4(uVar6,uVar5);
        uVar6 = uVar6 + uVar5;
        sVar16 = (short)uVar5 + -1;
        uVar5 = CONCAT22((short)(uVar5 >> 0x10),sVar16);
        pbVar4 = (byte *)CONCAT31((int3)((uint)pbVar13 >> 8),(char)pbVar13 + cVar11 + bVar23);
        puVar21 = puVar22 + 1;
      } while (sVar16 != 0);
      puVar21 = (uint *)((int)puVar22 + 0x11111115);
      bVar23 = CARRY4(uVar12,uVar5);
      uVar12 = uVar12 + uVar5;
      uVar14 = CONCAT21((short)((uint)pbVar13 >> 0x10),
                        (char)((uint)pbVar13 >> 8) + (char)uVar12 + bVar23);
      uVar18 = (short)uVar17 - 1;
      uVar17 = (uint)uVar18;
    } while (uVar18 != 0);
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00414ec2 @ 00414ec2 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_00414ec2(undefined4 param_1,undefined4 param_2,uint param_3,uint param_4,uint param_5,
            char param_6,undefined4 param_7,int param_8)

{
  byte bVar1;
  uint uVar2;
  longlong lVar3;
  byte *pbVar4;
  char cVar5;
  undefined1 uVar6;
  ushort uVar7;
  undefined4 in_EAX;
  uint uVar9;
  int iVar11;
  undefined2 uVar12;
  undefined3 uVar14;
  byte *pbVar13;
  short sVar15;
  uint uVar16;
  int iVar17;
  int iVar18;
  uint *puVar19;
  uint *puVar20;
  bool bVar21;
  ushort uVar8;
  byte bVar10;
  
  if (param_6 != -1) {
    cRam00415036 = param_6;
    cRam004152a0 = param_6;
    DAT_0041ea24 = param_3;
    DAT_0041ea28 = param_4;
    DAT_0041ea2c = param_5;
    iVar11 = (int)param_5 >> 8;
    iVar18 = (int)param_3 >> 8;
    iVar17 = (int)param_4 >> 8;
    uVar12 = (undefined2)((uint)param_7 >> 0x10);
    if ((((-1 < iVar18 - iVar11) && ((iVar18 - iVar11) + iVar11 * 2 < 0x13f)) &&
        (-1 < iVar17 - iVar11)) && ((iVar17 - iVar11) + iVar11 * 2 < 199)) {
      puVar19 = (uint *)(iVar18 * 4 + iVar11 * -0x504 + iVar17 * 0x500 + param_8);
      sRam00415029 = (short)(param_5 >> 8) * 2;
      lVar3 = 0x1000000 / (longlong)(int)(param_5 << 1);
      DAT_0041ea30 = (int)lVar3;
      uRam0041505c = (undefined1)((ulonglong)lVar3 >> 8);
      iRam00415056 = DAT_0041ea30 << 0x18;
      iRam00415063 = (iVar11 * -2 + 0x140) * 4;
      DAT_0041ea18 = ((0x7f - (param_3 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8;
      uVar9 = ((0x7f - (param_4 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30;
      DAT_0041ea1c = uVar9 >> 8;
      uVar14 = CONCAT21(uVar12,(char)(uVar9 >> 0x10));
      uVar9 = CONCAT22((short)((DAT_0041ea1c << 0x18) >> 0x10),sRam00415029);
      iVar11 = DAT_0041f1ac;
      iRam00415069 = iRam00415056;
      uRam0041506f = uRam0041505c;
      do {
        uVar16 = CONCAT22((short)((DAT_0041ea18 << 0x18) >> 0x10),0x1111);
        iVar17 = iVar11;
        pbVar4 = (byte *)CONCAT31(uVar14,(char)(DAT_0041ea18 >> 8));
        do {
          puVar20 = puVar19;
          pbVar13 = pbVar4;
          bVar1 = *pbVar13;
          iVar11 = CONCAT31((int3)((uint)iVar17 >> 8),bVar1);
          if (bVar1 != 0) {
            uVar2 = *puVar20;
            uVar12 = (undefined2)((uint)iVar17 >> 0x10);
            bVar1 = *(byte *)CONCAT22(uVar12,CONCAT11(0x11,~bVar1));
            iVar11 = (uint)CONCAT21(uVar12,bVar1) << 8;
            cVar5 = (byte)uVar2 + bVar1;
            if (CARRY1((byte)uVar2,bVar1)) {
              cVar5 = -1;
            }
            bVar10 = (byte)(uVar2 >> 8);
            uVar7 = CONCAT11(bVar10 + bVar1,cVar5);
            if (CARRY1(bVar10,bVar1)) {
              uVar7 = CONCAT11(0xff,cVar5);
            }
            bVar10 = (byte)(uVar2 >> 0x10);
            uVar6 = (undefined1)(uVar2 >> 0x18);
            uVar8 = CONCAT11(bVar10 + bVar1,uVar6);
            if (CARRY1(bVar10,bVar1)) {
              uVar8 = CONCAT11(0xff,uVar6);
            }
            *puVar20 = uVar7 & 0xff | (uint)(uVar7 >> 8) << 8 | (uVar8 & 0xff00) << 8 |
                       CONCAT22(uVar7 >> 8,uVar8) << 0x18;
          }
          bVar21 = 0xeeeeeeee < uVar16;
          sVar15 = (short)(&DAT_11111111 + uVar16) + -1;
          uVar16 = CONCAT22((short)((uint)(&DAT_11111111 + uVar16) >> 0x10),sVar15);
          iVar17 = iVar11;
          pbVar4 = (byte *)CONCAT31((int3)((uint)pbVar13 >> 8),(char)pbVar13 + '\x11' + bVar21);
          puVar19 = puVar20 + 1;
        } while (sVar15 != 0);
        puVar19 = (uint *)((int)puVar20 + 0x11111115);
        uVar14 = CONCAT21((short)((uint)pbVar13 >> 0x10),
                          (char)((uint)pbVar13 >> 8) + '\x11' + (0xeeeeeeee < uVar9));
        sVar15 = (short)(&DAT_11111111 + uVar9) + -1;
        uVar9 = CONCAT22((short)((uint)(&DAT_11111111 + uVar9) >> 0x10),sVar15);
      } while (sVar15 != 0);
      return CONCAT44(param_2,in_EAX);
    }
    if (((iVar18 - iVar11 < 0x13f) && (-1 < (iVar18 - iVar11) + iVar11 * 2)) &&
       ((iVar17 - iVar11 < 199 && (0 < (iVar17 - iVar11) + iVar11 * 2)))) {
      _DAT_0041ea20 = param_8;
      iVar18 = iVar18 - iVar11;
      iVar17 = iVar17 - iVar11;
      DAT_0041ea10 = iVar11 * 2;
      lVar3 = 0x1000000 / (longlong)(int)(param_5 << 1);
      DAT_0041ea30 = (int)lVar3;
      DAT_0041ea18 = 0;
      DAT_0041ea1c = 0;
      DAT_0041ea14 = DAT_0041ea10;
      if (iVar18 < 0) {
        DAT_0041ea14 = DAT_0041ea10 + iVar18;
        DAT_0041ea18 = -iVar18 * DAT_0041ea30;
        iVar18 = 0;
      }
      if (0x13e < (int)(iVar18 + DAT_0041ea14)) {
        DAT_0041ea14 = 0x140 - iVar18;
      }
      if (iVar17 < 0) {
        DAT_0041ea10 = DAT_0041ea10 + iVar17;
        DAT_0041ea1c = -iVar17 * DAT_0041ea30;
        iVar17 = 0;
      }
      if (0xc6 < (int)(iVar17 + DAT_0041ea10)) {
        DAT_0041ea10 = 200 - iVar17;
      }
      uRam004152c6 = (undefined1)((ulonglong)lVar3 >> 8);
      iRam004152c0 = DAT_0041ea30 << 0x18;
      if ((int)DAT_0041ea14 < 2) {
        DAT_0041ea14 = 2;
      }
      puVar19 = (uint *)((iVar18 + iVar17 * 0x140) * 4 + param_8);
      uRam00415293 = (undefined2)DAT_0041ea14;
      iRam004152cd = (0x140 - DAT_0041ea14) * 4;
      DAT_0041ea18 = DAT_0041ea18 +
                     (((0x7f - (param_3 + 0x6400 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8);
      DAT_0041ea1c = DAT_0041ea1c +
                     (((0x7f - (param_4 + 0x6400 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8);
      uVar9 = DAT_0041ea10;
      if (0xf9 < (int)DAT_0041ea10) {
        uVar9 = 0xfa;
      }
      if ((int)uVar9 < 2) {
        uVar9 = 2;
      }
      uVar14 = CONCAT21(uVar12,(char)(DAT_0041ea1c >> 8));
      uVar9 = uVar9 | DAT_0041ea1c * 0x1000000;
      iVar11 = DAT_0041f1ac;
      iRam004152d3 = iRam004152c0;
      uRam004152d9 = uRam004152c6;
      do {
        uVar16 = CONCAT22((short)((DAT_0041ea18 << 0x18) >> 0x10),0x1111);
        iVar17 = iVar11;
        pbVar4 = (byte *)CONCAT31(uVar14,(char)(DAT_0041ea18 >> 8));
        do {
          puVar20 = puVar19;
          pbVar13 = pbVar4;
          bVar1 = *pbVar13;
          iVar11 = CONCAT31((int3)((uint)iVar17 >> 8),bVar1);
          if (bVar1 != 0) {
            uVar2 = *puVar20;
            uVar12 = (undefined2)((uint)iVar17 >> 0x10);
            bVar1 = *(byte *)CONCAT22(uVar12,CONCAT11(0x11,~bVar1));
            iVar11 = (uint)CONCAT21(uVar12,bVar1) << 8;
            cVar5 = (byte)uVar2 + bVar1;
            if (CARRY1((byte)uVar2,bVar1)) {
              cVar5 = -1;
            }
            bVar10 = (byte)(uVar2 >> 8);
            uVar7 = CONCAT11(bVar10 + bVar1,cVar5);
            if (CARRY1(bVar10,bVar1)) {
              uVar7 = CONCAT11(0xff,cVar5);
            }
            bVar10 = (byte)(uVar2 >> 0x10);
            uVar6 = (undefined1)(uVar2 >> 0x18);
            uVar8 = CONCAT11(bVar10 + bVar1,uVar6);
            if (CARRY1(bVar10,bVar1)) {
              uVar8 = CONCAT11(0xff,uVar6);
            }
            *puVar20 = uVar7 & 0xff | (uint)(uVar7 >> 8) << 8 | (uVar8 & 0xff00) << 8 |
                       CONCAT22(uVar7 >> 8,uVar8) << 0x18;
          }
          bVar21 = 0xeeeeeeee < uVar16;
          sVar15 = (short)(&DAT_11111111 + uVar16) + -1;
          uVar16 = CONCAT22((short)((uint)(&DAT_11111111 + uVar16) >> 0x10),sVar15);
          iVar17 = iVar11;
          pbVar4 = (byte *)CONCAT31((int3)((uint)pbVar13 >> 8),(char)pbVar13 + '\x11' + bVar21);
          puVar19 = puVar20 + 1;
        } while (sVar15 != 0);
        puVar19 = (uint *)((int)puVar20 + 0x11111115);
        uVar14 = CONCAT21((short)((uint)pbVar13 >> 0x10),
                          (char)((uint)pbVar13 >> 8) + '\x11' + (0xeeeeeeee < uVar9));
        sVar15 = (short)(&DAT_11111111 + uVar9) + -1;
        uVar9 = CONCAT22((short)((uint)(&DAT_11111111 + uVar9) >> 0x10),sVar15);
      } while (sVar15 != 0);
    }
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_004152e2 @ 004152e2 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_004152e2(undefined4 param_1,undefined4 param_2,uint param_3,uint param_4,uint param_5,
            char param_6,undefined4 param_7,int param_8)

{
  byte bVar1;
  uint uVar2;
  longlong lVar3;
  byte *pbVar4;
  byte bVar5;
  ushort uVar6;
  ushort uVar7;
  undefined4 in_EAX;
  uint uVar8;
  int iVar10;
  undefined2 uVar11;
  undefined3 uVar13;
  byte *pbVar12;
  short sVar14;
  uint uVar15;
  int iVar16;
  int iVar17;
  uint *puVar18;
  uint *puVar19;
  bool bVar20;
  byte bVar9;
  
  if (param_6 != -1) {
    cRam00415456 = param_6;
    cRam004156c0 = param_6;
    DAT_0041ea24 = param_3;
    DAT_0041ea28 = param_4;
    DAT_0041ea2c = param_5;
    iVar10 = (int)param_5 >> 8;
    iVar17 = (int)param_3 >> 8;
    iVar16 = (int)param_4 >> 8;
    uVar11 = (undefined2)((uint)param_7 >> 0x10);
    if ((((-1 < iVar17 - iVar10) && ((iVar17 - iVar10) + iVar10 * 2 < 0x13f)) &&
        (-1 < iVar16 - iVar10)) && ((iVar16 - iVar10) + iVar10 * 2 < 199)) {
      puVar18 = (uint *)(iVar17 * 4 + iVar10 * -0x504 + iVar16 * 0x500 + param_8);
      sRam00415449 = (short)(param_5 >> 8) * 2;
      lVar3 = 0x1000000 / (longlong)(int)(param_5 << 1);
      DAT_0041ea30 = (int)lVar3;
      uRam0041547c = (undefined1)((ulonglong)lVar3 >> 8);
      iRam00415476 = DAT_0041ea30 << 0x18;
      iRam00415483 = (iVar10 * -2 + 0x140) * 4;
      DAT_0041ea18 = ((0x7f - (param_3 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8;
      uVar8 = ((0x7f - (param_4 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30;
      DAT_0041ea1c = uVar8 >> 8;
      uVar13 = CONCAT21(uVar11,(char)(uVar8 >> 0x10));
      uVar8 = CONCAT22((short)((DAT_0041ea1c << 0x18) >> 0x10),sRam00415449);
      iVar10 = DAT_0041f1ac;
      iRam00415489 = iRam00415476;
      uRam0041548f = uRam0041547c;
      do {
        uVar15 = CONCAT22((short)((DAT_0041ea18 << 0x18) >> 0x10),0x1111);
        iVar16 = iVar10;
        pbVar4 = (byte *)CONCAT31(uVar13,(char)(DAT_0041ea18 >> 8));
        do {
          puVar19 = puVar18;
          pbVar12 = pbVar4;
          bVar1 = *pbVar12;
          iVar10 = CONCAT31((int3)((uint)iVar16 >> 8),bVar1);
          if (bVar1 != 0) {
            uVar2 = *puVar19;
            uVar11 = (undefined2)((uint)iVar16 >> 0x10);
            bVar1 = *(byte *)CONCAT22(uVar11,CONCAT11(0x11,~bVar1));
            iVar10 = (uint)CONCAT21(uVar11,bVar1) << 8;
            bVar5 = (byte)uVar2 - bVar1;
            if ((byte)uVar2 < bVar1) {
              bVar5 = 0;
            }
            bVar9 = (byte)(uVar2 >> 8);
            uVar6 = CONCAT11(bVar9 - bVar1,bVar5);
            if (bVar9 < bVar1) {
              uVar6 = (ushort)bVar5;
            }
            bVar5 = (byte)(uVar2 >> 0x10);
            bVar9 = (byte)(uVar2 >> 0x18);
            uVar7 = CONCAT11(bVar5 - bVar1,bVar9);
            if (bVar5 < bVar1) {
              uVar7 = (ushort)bVar9;
            }
            *puVar19 = uVar6 & 0xff | (uint)(uVar6 >> 8) << 8 | (uVar7 & 0xff00) << 8 |
                       CONCAT22(uVar6 >> 8,uVar7) << 0x18;
          }
          bVar20 = 0xeeeeeeee < uVar15;
          sVar14 = (short)(&DAT_11111111 + uVar15) + -1;
          uVar15 = CONCAT22((short)((uint)(&DAT_11111111 + uVar15) >> 0x10),sVar14);
          iVar16 = iVar10;
          pbVar4 = (byte *)CONCAT31((int3)((uint)pbVar12 >> 8),(char)pbVar12 + '\x11' + bVar20);
          puVar18 = puVar19 + 1;
        } while (sVar14 != 0);
        puVar18 = (uint *)((int)puVar19 + 0x11111115);
        uVar13 = CONCAT21((short)((uint)pbVar12 >> 0x10),
                          (char)((uint)pbVar12 >> 8) + '\x11' + (0xeeeeeeee < uVar8));
        sVar14 = (short)(&DAT_11111111 + uVar8) + -1;
        uVar8 = CONCAT22((short)((uint)(&DAT_11111111 + uVar8) >> 0x10),sVar14);
      } while (sVar14 != 0);
      return CONCAT44(param_2,in_EAX);
    }
    if (((iVar17 - iVar10 < 0x13f) && (-1 < (iVar17 - iVar10) + iVar10 * 2)) &&
       ((iVar16 - iVar10 < 199 && (0 < (iVar16 - iVar10) + iVar10 * 2)))) {
      _DAT_0041ea20 = param_8;
      iVar17 = iVar17 - iVar10;
      iVar16 = iVar16 - iVar10;
      DAT_0041ea10 = iVar10 * 2;
      lVar3 = 0x1000000 / (longlong)(int)(param_5 << 1);
      DAT_0041ea30 = (int)lVar3;
      DAT_0041ea18 = 0;
      DAT_0041ea1c = 0;
      DAT_0041ea14 = DAT_0041ea10;
      if (iVar17 < 0) {
        DAT_0041ea14 = DAT_0041ea10 + iVar17;
        DAT_0041ea18 = -iVar17 * DAT_0041ea30;
        iVar17 = 0;
      }
      if (0x13e < (int)(iVar17 + DAT_0041ea14)) {
        DAT_0041ea14 = 0x140 - iVar17;
      }
      if (iVar16 < 0) {
        DAT_0041ea10 = DAT_0041ea10 + iVar16;
        DAT_0041ea1c = -iVar16 * DAT_0041ea30;
        iVar16 = 0;
      }
      if (0xc6 < (int)(iVar16 + DAT_0041ea10)) {
        DAT_0041ea10 = 200 - iVar16;
      }
      uRam004156e6 = (undefined1)((ulonglong)lVar3 >> 8);
      iRam004156e0 = DAT_0041ea30 << 0x18;
      if ((int)DAT_0041ea14 < 2) {
        DAT_0041ea14 = 2;
      }
      puVar18 = (uint *)((iVar17 + iVar16 * 0x140) * 4 + param_8);
      uRam004156b3 = (undefined2)DAT_0041ea14;
      iRam004156ed = (0x140 - DAT_0041ea14) * 4;
      DAT_0041ea18 = DAT_0041ea18 +
                     (((0x7f - (param_3 + 0x6400 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8);
      DAT_0041ea1c = DAT_0041ea1c +
                     (((0x7f - (param_4 + 0x6400 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8);
      uVar8 = DAT_0041ea10;
      if (0xf9 < (int)DAT_0041ea10) {
        uVar8 = 0xfa;
      }
      if ((int)uVar8 < 2) {
        uVar8 = 2;
      }
      uVar13 = CONCAT21(uVar11,(char)(DAT_0041ea1c >> 8));
      uVar8 = uVar8 | DAT_0041ea1c * 0x1000000;
      iVar10 = DAT_0041f1ac;
      iRam004156f3 = iRam004156e0;
      uRam004156f9 = uRam004156e6;
      do {
        uVar15 = CONCAT22((short)((DAT_0041ea18 << 0x18) >> 0x10),0x1111);
        iVar16 = iVar10;
        pbVar4 = (byte *)CONCAT31(uVar13,(char)(DAT_0041ea18 >> 8));
        do {
          puVar19 = puVar18;
          pbVar12 = pbVar4;
          bVar1 = *pbVar12;
          iVar10 = CONCAT31((int3)((uint)iVar16 >> 8),bVar1);
          if (bVar1 != 0) {
            uVar2 = *puVar19;
            uVar11 = (undefined2)((uint)iVar16 >> 0x10);
            bVar1 = *(byte *)CONCAT22(uVar11,CONCAT11(0x11,~bVar1));
            iVar10 = (uint)CONCAT21(uVar11,bVar1) << 8;
            bVar5 = (byte)uVar2 - bVar1;
            if ((byte)uVar2 < bVar1) {
              bVar5 = 0;
            }
            bVar9 = (byte)(uVar2 >> 8);
            uVar6 = CONCAT11(bVar9 - bVar1,bVar5);
            if (bVar9 < bVar1) {
              uVar6 = (ushort)bVar5;
            }
            bVar5 = (byte)(uVar2 >> 0x10);
            bVar9 = (byte)(uVar2 >> 0x18);
            uVar7 = CONCAT11(bVar5 - bVar1,bVar9);
            if (bVar5 < bVar1) {
              uVar7 = (ushort)bVar9;
            }
            *puVar19 = uVar6 & 0xff | (uint)(uVar6 >> 8) << 8 | (uVar7 & 0xff00) << 8 |
                       CONCAT22(uVar6 >> 8,uVar7) << 0x18;
          }
          bVar20 = 0xeeeeeeee < uVar15;
          sVar14 = (short)(&DAT_11111111 + uVar15) + -1;
          uVar15 = CONCAT22((short)((uint)(&DAT_11111111 + uVar15) >> 0x10),sVar14);
          iVar16 = iVar10;
          pbVar4 = (byte *)CONCAT31((int3)((uint)pbVar12 >> 8),(char)pbVar12 + '\x11' + bVar20);
          puVar18 = puVar19 + 1;
        } while (sVar14 != 0);
        puVar18 = (uint *)((int)puVar19 + 0x11111115);
        uVar13 = CONCAT21((short)((uint)pbVar12 >> 0x10),
                          (char)((uint)pbVar12 >> 8) + '\x11' + (0xeeeeeeee < uVar8));
        sVar14 = (short)(&DAT_11111111 + uVar8) + -1;
        uVar8 = CONCAT22((short)((uint)(&DAT_11111111 + uVar8) >> 0x10),sVar14);
      } while (sVar14 != 0);
    }
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00415702 @ 00415702 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined8 __fastcall
FUN_00415702(undefined4 param_1,undefined4 param_2,uint param_3,uint param_4,uint param_5,
            undefined4 param_6,undefined4 param_7,int param_8)

{
  uint uVar1;
  longlong lVar2;
  byte *pbVar3;
  char cVar4;
  undefined1 uVar5;
  ushort uVar6;
  undefined4 in_EAX;
  uint uVar8;
  int iVar10;
  byte bVar11;
  byte *pbVar12;
  undefined2 uVar14;
  byte *pbVar13;
  undefined3 uVar16;
  byte *pbVar15;
  short sVar17;
  uint uVar18;
  int iVar19;
  int iVar20;
  uint *puVar21;
  uint *puVar22;
  bool bVar23;
  ushort uVar7;
  byte bVar9;
  
  uRam00415888 = (undefined1)param_6;
  uRam00415890 = (undefined1)((uint)param_6 >> 8);
  uRam0041589a = (undefined1)((uint)param_6 >> 0x10);
  DAT_0041ea24 = param_3;
  DAT_0041ea28 = param_4;
  DAT_0041ea2c = param_5;
  iVar10 = (int)param_5 >> 8;
  iVar20 = (int)param_3 >> 8;
  iVar19 = (int)param_4 >> 8;
  uVar14 = (undefined2)((uint)param_7 >> 0x10);
  uRam00415ae8 = uRam00415888;
  uRam00415af0 = uRam00415890;
  uRam00415afa = uRam0041589a;
  if ((((-1 < iVar20 - iVar10) && ((iVar20 - iVar10) + iVar10 * 2 < 0x13f)) &&
      (-1 < iVar19 - iVar10)) && ((iVar19 - iVar10) + iVar10 * 2 < 199)) {
    puVar21 = (uint *)(iVar20 * 4 + iVar10 * -0x504 + iVar19 * 0x500 + param_8);
    sRam0041587b = (short)(param_5 >> 8) * 2;
    lVar2 = 0x1000000 / (longlong)(int)(param_5 << 1);
    DAT_0041ea30 = (int)lVar2;
    uRam004158b0 = (undefined1)((ulonglong)lVar2 >> 8);
    iRam004158aa = DAT_0041ea30 << 0x18;
    iRam004158b7 = (iVar10 * -2 + 0x140) * 4;
    DAT_0041ea18 = ((0x7f - (param_3 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8;
    uVar8 = ((0x7f - (param_4 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30;
    DAT_0041ea1c = uVar8 >> 8;
    uVar16 = CONCAT21(uVar14,(char)(uVar8 >> 0x10));
    uVar8 = CONCAT22((short)((DAT_0041ea1c << 0x18) >> 0x10),sRam0041587b);
    pbVar12 = DAT_0041f1ac;
    iRam004158bd = iRam004158aa;
    uRam004158c3 = uRam004158b0;
    do {
      uVar18 = CONCAT22((short)((DAT_0041ea18 << 0x18) >> 0x10),0x1111);
      pbVar13 = pbVar12;
      pbVar3 = (byte *)CONCAT31(uVar16,(char)(DAT_0041ea18 >> 8));
      do {
        puVar22 = puVar21;
        pbVar15 = pbVar3;
        bVar11 = *pbVar15;
        pbVar12 = (byte *)CONCAT31((int3)((uint)pbVar13 >> 8),bVar11);
        if (bVar11 != 0) {
          bVar11 = ~bVar11;
          uVar1 = *puVar22;
          uVar14 = (undefined2)((uint)pbVar13 >> 0x10);
          pbVar12 = (byte *)CONCAT22(uVar14,CONCAT11(0x11,bVar11));
          cVar4 = (byte)uVar1 + *pbVar12;
          if (CARRY1((byte)uVar1,*pbVar12)) {
            cVar4 = -1;
          }
          pbVar12 = (byte *)CONCAT22(uVar14,CONCAT11(0x11,bVar11));
          bVar9 = (byte)(uVar1 >> 8);
          uVar6 = CONCAT11(bVar9 + *pbVar12,cVar4);
          if (CARRY1(bVar9,*pbVar12)) {
            uVar6 = CONCAT11(0xff,cVar4);
          }
          bVar9 = (byte)(uVar1 >> 0x10);
          pbVar12 = (byte *)CONCAT22(uVar14,CONCAT11(0x11,bVar11));
          uVar5 = (undefined1)(uVar1 >> 0x18);
          uVar7 = CONCAT11(bVar9 + *pbVar12,uVar5);
          if (CARRY1(bVar9,*pbVar12)) {
            uVar7 = CONCAT11(0xff,uVar5);
          }
          *puVar22 = uVar6 & 0xff | (uint)(uVar6 >> 8) << 8 | (uVar7 & 0xff00) << 8 |
                     CONCAT22(uVar6 >> 8,uVar7) << 0x18;
        }
        bVar23 = 0xeeeeeeee < uVar18;
        sVar17 = (short)(&DAT_11111111 + uVar18) + -1;
        uVar18 = CONCAT22((short)((uint)(&DAT_11111111 + uVar18) >> 0x10),sVar17);
        pbVar13 = pbVar12;
        pbVar3 = (byte *)CONCAT31((int3)((uint)pbVar15 >> 8),(char)pbVar15 + '\x11' + bVar23);
        puVar21 = puVar22 + 1;
      } while (sVar17 != 0);
      puVar21 = (uint *)((int)puVar22 + 0x11111115);
      uVar16 = CONCAT21((short)((uint)pbVar15 >> 0x10),
                        (char)((uint)pbVar15 >> 8) + '\x11' + (0xeeeeeeee < uVar8));
      sVar17 = (short)(&DAT_11111111 + uVar8) + -1;
      uVar8 = CONCAT22((short)((uint)(&DAT_11111111 + uVar8) >> 0x10),sVar17);
    } while (sVar17 != 0);
    return CONCAT44(param_2,in_EAX);
  }
  if (((iVar20 - iVar10 < 0x13f) && (-1 < (iVar20 - iVar10) + iVar10 * 2)) &&
     ((iVar19 - iVar10 < 199 && (0 < (iVar19 - iVar10) + iVar10 * 2)))) {
    _DAT_0041ea20 = param_8;
    iVar20 = iVar20 - iVar10;
    iVar19 = iVar19 - iVar10;
    DAT_0041ea10 = iVar10 * 2;
    lVar2 = 0x1000000 / (longlong)(int)(param_5 << 1);
    DAT_0041ea30 = (int)lVar2;
    DAT_0041ea18 = 0;
    DAT_0041ea1c = 0;
    DAT_0041ea14 = DAT_0041ea10;
    if (iVar20 < 0) {
      DAT_0041ea14 = DAT_0041ea10 + iVar20;
      DAT_0041ea18 = -iVar20 * DAT_0041ea30;
      iVar20 = 0;
    }
    if (0x13e < (int)(iVar20 + DAT_0041ea14)) {
      DAT_0041ea14 = 0x140 - iVar20;
    }
    if (iVar19 < 0) {
      DAT_0041ea10 = DAT_0041ea10 + iVar19;
      DAT_0041ea1c = -iVar19 * DAT_0041ea30;
      iVar19 = 0;
    }
    if (0xc6 < (int)(iVar19 + DAT_0041ea10)) {
      DAT_0041ea10 = 200 - iVar19;
    }
    uRam00415b10 = (undefined1)((ulonglong)lVar2 >> 8);
    iRam00415b0a = DAT_0041ea30 << 0x18;
    if ((int)DAT_0041ea14 < 2) {
      DAT_0041ea14 = 2;
    }
    puVar21 = (uint *)((iVar20 + iVar19 * 0x140) * 4 + param_8);
    uRam00415adb = (undefined2)DAT_0041ea14;
    iRam00415b17 = (0x140 - DAT_0041ea14) * 4;
    DAT_0041ea18 = DAT_0041ea18 +
                   (((0x7f - (param_3 + 0x6400 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8);
    DAT_0041ea1c = DAT_0041ea1c +
                   (((0x7f - (param_4 + 0x6400 & 0xff)) + (param_5 & 0xff)) * DAT_0041ea30 >> 8);
    uVar8 = DAT_0041ea10;
    if (0xf9 < (int)DAT_0041ea10) {
      uVar8 = 0xfa;
    }
    if ((int)uVar8 < 2) {
      uVar8 = 2;
    }
    uVar16 = CONCAT21(uVar14,(char)(DAT_0041ea1c >> 8));
    uVar8 = uVar8 | DAT_0041ea1c * 0x1000000;
    pbVar12 = DAT_0041f1ac;
    iRam00415b1d = iRam00415b0a;
    uRam00415b23 = uRam00415b10;
    do {
      uVar18 = CONCAT22((short)((DAT_0041ea18 << 0x18) >> 0x10),0x1111);
      pbVar13 = pbVar12;
      pbVar3 = (byte *)CONCAT31(uVar16,(char)(DAT_0041ea18 >> 8));
      do {
        puVar22 = puVar21;
        pbVar15 = pbVar3;
        bVar11 = *pbVar15;
        pbVar12 = (byte *)CONCAT31((int3)((uint)pbVar13 >> 8),bVar11);
        if (bVar11 != 0) {
          bVar11 = ~bVar11;
          uVar1 = *puVar22;
          uVar14 = (undefined2)((uint)pbVar13 >> 0x10);
          pbVar12 = (byte *)CONCAT22(uVar14,CONCAT11(0x11,bVar11));
          cVar4 = (byte)uVar1 + *pbVar12;
          if (CARRY1((byte)uVar1,*pbVar12)) {
            cVar4 = -1;
          }
          pbVar12 = (byte *)CONCAT22(uVar14,CONCAT11(0x11,bVar11));
          bVar9 = (byte)(uVar1 >> 8);
          uVar6 = CONCAT11(bVar9 + *pbVar12,cVar4);
          if (CARRY1(bVar9,*pbVar12)) {
            uVar6 = CONCAT11(0xff,cVar4);
          }
          bVar9 = (byte)(uVar1 >> 0x10);
          pbVar12 = (byte *)CONCAT22(uVar14,CONCAT11(0x11,bVar11));
          uVar5 = (undefined1)(uVar1 >> 0x18);
          uVar7 = CONCAT11(bVar9 + *pbVar12,uVar5);
          if (CARRY1(bVar9,*pbVar12)) {
            uVar7 = CONCAT11(0xff,uVar5);
          }
          *puVar22 = uVar6 & 0xff | (uint)(uVar6 >> 8) << 8 | (uVar7 & 0xff00) << 8 |
                     CONCAT22(uVar6 >> 8,uVar7) << 0x18;
        }
        bVar23 = 0xeeeeeeee < uVar18;
        sVar17 = (short)(&DAT_11111111 + uVar18) + -1;
        uVar18 = CONCAT22((short)((uint)(&DAT_11111111 + uVar18) >> 0x10),sVar17);
        pbVar13 = pbVar12;
        pbVar3 = (byte *)CONCAT31((int3)((uint)pbVar15 >> 8),(char)pbVar15 + '\x11' + bVar23);
        puVar21 = puVar22 + 1;
      } while (sVar17 != 0);
      puVar21 = (uint *)((int)puVar22 + 0x11111115);
      uVar16 = CONCAT21((short)((uint)pbVar15 >> 0x10),
                        (char)((uint)pbVar15 >> 8) + '\x11' + (0xeeeeeeee < uVar8));
      sVar17 = (short)(&DAT_11111111 + uVar8) + -1;
      uVar8 = CONCAT22((short)((uint)(&DAT_11111111 + uVar8) >> 0x10),sVar17);
    } while (sVar17 != 0);
  }
  return CONCAT44(param_2,in_EAX);
}


// ==== FUN_00415f2d @ 00415f2d ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00415f2d(uint *param_1)

{
  double dVar1;
  uint uVar2;
  uint *puVar3;
  float10 fVar4;
  float10 fVar5;
  float10 fVar6;
  float10 fVar7;
  int local_8;
  
  fVar4 = (float10)_DAT_0041f190;
  dVar1 = (double)(fVar4 * (float10)_DAT_0041d278);
  fVar5 = (float10)fsin(fVar4 * (float10)_DAT_0041d278);
  fVar5 = (float10)fsin(fVar4 * (float10)_DAT_0041d540 + fVar5);
  fcos(fVar5 * (float10)_DAT_0041d500);
  fsin(fVar5 * (float10)_DAT_0041d500);
  fVar5 = fVar4 * (float10)_DAT_0041d300;
  fVar6 = (float10)fsin(fVar4 * (float10)_DAT_0041d2e8);
  fsin(fVar5 - (float10)(double)fVar6);
  fVar7 = (float10)fsin(fVar4 * (float10)_DAT_0041d620);
  fcos((float10)dVar1 - (float10)(double)fVar7);
  fsin(fVar4 * (float10)_DAT_0041d1c0);
  fsin(fVar4 * (float10)_DAT_0041d4e8);
  fsin((fVar5 + (float10)_DAT_0041d2b8) - (float10)(double)fVar6);
  fcos(((float10)dVar1 + (float10)_DAT_0041d2b8) - (float10)(double)fVar7);
  fsin(fVar4 * (float10)_DAT_0041d250);
  fsin(fVar4 * (float10)_DAT_0041d1e0);
  fVar5 = (float10)fsin(fVar5);
  local_8 = -0xd;
  fsin((fVar4 * (float10)_DAT_0041d2e8 + (float10)_DAT_0041d2b8) - fVar5);
  fVar4 = (float10)fsin(fVar4 * (float10)_DAT_0041d610);
  fcos((fVar4 * (float10)_DAT_0041d518 + (float10)_DAT_0041d2b8) - fVar4);
  puVar3 = param_1;
  do {
    param_1 = (uint *)0xffffffec;
    do {
      uVar2 = ftol();
      *puVar3 = uVar2 & 0xffffff;
      uVar2 = ftol();
      puVar3[1] = uVar2 & 0xffffff;
      puVar3[2] = 0;
      puVar3 = puVar3 + 3;
      param_1 = (uint *)((int)param_1 + 1);
    } while ((int)param_1 < 0x15);
    local_8 = local_8 + 1;
  } while (local_8 < 0xd);
  return;
}


// ==== FUN_004161ab @ 004161ab ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_004161ab(uint *param_1)

{
  uint uVar1;
  uint *puVar2;
  float10 fVar3;
  float10 fVar4;
  int local_8;
  
  fVar3 = (float10)_DAT_0041f190;
  local_8 = -0xd;
  fVar4 = (float10)fsin(fVar3 * (float10)_DAT_0041d278);
  fVar4 = (float10)fsin(fVar3 * (float10)_DAT_0041d540 + fVar4);
  fcos(fVar4 * (float10)_DAT_0041d500);
  fsin(fVar4 * (float10)_DAT_0041d500);
  fsin(fVar3 * (float10)_DAT_0041d1b8);
  fVar4 = (float10)fsin(fVar3 * (float10)_DAT_0041d2e8);
  fsin(fVar3 * (float10)_DAT_0041d250 - fVar4);
  fVar4 = (float10)fsin(fVar3 * (float10)_DAT_0041d620);
  fcos(fVar3 * (float10)_DAT_0041d638 - fVar4);
  fsin(fVar3 * (float10)_DAT_0041d1c0);
  fsin(fVar3 * (float10)_DAT_0041d4e8);
  puVar2 = param_1;
  do {
    param_1 = (uint *)0xffffffec;
    do {
      uVar1 = ftol();
      *puVar2 = uVar1 & 0xffffff;
      uVar1 = ftol();
      puVar2[1] = uVar1 & 0xffffff;
      puVar2[2] = 0;
      puVar2 = puVar2 + 3;
      param_1 = (uint *)((int)param_1 + 1);
    } while ((int)param_1 < 0x15);
    local_8 = local_8 + 1;
  } while (local_8 < 0xd);
  return;
}


// ==== FUN_00416322 @ 00416322 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00416322(uint *param_1)

{
  uint uVar1;
  uint *puVar2;
  float10 fVar3;
  float10 fVar4;
  int local_8;
  
  fVar3 = (float10)_DAT_0041f190;
  local_8 = -0xd;
  fVar4 = (float10)fsin(fVar3 * (float10)_DAT_0041d278);
  fVar4 = (float10)fsin(fVar3 * (float10)_DAT_0041d540 + fVar4);
  fcos(fVar4 * (float10)_DAT_0041d500);
  fsin(fVar4 * (float10)_DAT_0041d500);
  fsin(fVar3 * (float10)_DAT_0041d1b8);
  fVar4 = (float10)fsin(fVar3 * (float10)_DAT_0041d2e8);
  fsin(fVar3 * (float10)_DAT_0041d2e8 - fVar4);
  fVar4 = (float10)fsin(fVar3 * (float10)_DAT_0041d620);
  fcos(fVar3 * (float10)_DAT_0041d518 - fVar4);
  fsin(fVar3 * (float10)_DAT_0041d1c0);
  fsin(fVar3 * (float10)_DAT_0041d4e8);
  fVar4 = (float10)fsin(fVar3 * (float10)_DAT_0041d218);
  fsin(fVar3 * (float10)_DAT_0041d1e0 - fVar4);
  fVar4 = (float10)fsin(fVar3 * (float10)_DAT_0041d648);
  fcos(fVar3 * (float10)_DAT_0041d650 - fVar4);
  fsin(fVar3 * (float10)_DAT_0041d250);
  puVar2 = param_1;
  do {
    param_1 = (uint *)0xffffffec;
    do {
      uVar1 = ftol();
      *puVar2 = uVar1 & 0xffffff;
      uVar1 = ftol();
      puVar2[1] = uVar1 & 0xffffff;
      puVar2[2] = 0;
      puVar2 = puVar2 + 3;
      param_1 = (uint *)((int)param_1 + 1);
    } while ((int)param_1 < 0x15);
    local_8 = local_8 + 1;
  } while (local_8 < 0xd);
  return;
}


// ==== FUN_00416610 @ 00416610 ====

int __cdecl FUN_00416610(undefined4 param_1,undefined4 *param_2,int param_3,undefined4 param_4)

{
  int iVar1;
  int local_38;
  undefined4 local_34;
  undefined4 local_2c;
  undefined4 local_28;
  undefined4 local_24;
  undefined4 local_18;
  undefined4 local_14;
  
  local_34 = param_4;
  local_38 = param_3;
  local_28 = *param_2;
  local_2c = param_1;
  local_18 = 0;
  local_14 = 0;
  iVar1 = FUN_004178e0((int)&local_38,s_1_0_4_0041ea34,0x38);
  if (iVar1 == 0) {
    iVar1 = FUN_00417900(&local_38,4);
    if (iVar1 != 1) {
      FUN_00417780((int)&local_38);
      return iVar1;
    }
    *param_2 = local_24;
    iVar1 = FUN_00417780((int)&local_38);
  }
  return iVar1;
}


// ==== FUN_00416bf0 @ 00416bf0 ====

void __cdecl FUN_00416bf0(int param_1)

{
  int iVar1;
  uint uVar2;
  uint uVar3;
  undefined4 *puVar4;
  undefined4 *puVar5;
  
  uVar3 = *(uint *)(*(int *)(param_1 + 0x1c) + 0x10);
  if (*(uint *)(param_1 + 0x10) < uVar3) {
    uVar3 = *(uint *)(param_1 + 0x10);
  }
  if (uVar3 != 0) {
    puVar4 = *(undefined4 **)(*(int *)(param_1 + 0x1c) + 0xc);
    puVar5 = *(undefined4 **)(param_1 + 0xc);
    for (uVar2 = uVar3 >> 2; uVar2 != 0; uVar2 = uVar2 - 1) {
      *puVar5 = *puVar4;
      puVar4 = puVar4 + 1;
      puVar5 = puVar5 + 1;
    }
    for (uVar2 = uVar3 & 3; uVar2 != 0; uVar2 = uVar2 - 1) {
      *(undefined1 *)puVar5 = *(undefined1 *)puVar4;
      puVar4 = (undefined4 *)((int)puVar4 + 1);
      puVar5 = (undefined4 *)((int)puVar5 + 1);
    }
    *(uint *)(param_1 + 0xc) = *(int *)(param_1 + 0xc) + uVar3;
    *(uint *)(*(int *)(param_1 + 0x1c) + 0xc) = *(int *)(*(int *)(param_1 + 0x1c) + 0xc) + uVar3;
    *(uint *)(param_1 + 0x14) = *(int *)(param_1 + 0x14) + uVar3;
    *(uint *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) - uVar3;
    *(uint *)(*(int *)(param_1 + 0x1c) + 0x10) = *(int *)(*(int *)(param_1 + 0x1c) + 0x10) - uVar3;
    iVar1 = *(int *)(param_1 + 0x1c);
    if (*(int *)(iVar1 + 0x10) == 0) {
      *(undefined4 *)(iVar1 + 0xc) = *(undefined4 *)(iVar1 + 8);
    }
  }
  return;
}


// ==== FUN_00416eb0 @ 00416eb0 ====

void __cdecl FUN_00416eb0(int *param_1)

{
  uint uVar1;
  ushort uVar2;
  uint uVar3;
  ushort *puVar4;
  uint uVar5;
  uint uVar6;
  undefined4 *puVar7;
  int iVar8;
  undefined4 *puVar9;
  
  uVar1 = param_1[8];
  do {
    uVar3 = param_1[0x18];
    uVar5 = (param_1[0xc] - uVar3) - param_1[0x1a];
    if (uVar5 == 0) {
      if ((uVar3 != 0) || (uVar6 = uVar1, param_1[0x1a] != 0)) {
LAB_00416ee5:
        uVar6 = uVar5;
        if (param_1[8] + -0x106 + uVar1 <= uVar3) {
          puVar7 = (undefined4 *)(param_1[0xb] + uVar1);
          puVar9 = (undefined4 *)param_1[0xb];
          for (uVar3 = uVar1 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
            *puVar9 = *puVar7;
            puVar7 = puVar7 + 1;
            puVar9 = puVar9 + 1;
          }
          for (uVar3 = uVar1 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
            *(undefined1 *)puVar9 = *(undefined1 *)puVar7;
            puVar7 = (undefined4 *)((int)puVar7 + 1);
            puVar9 = (undefined4 *)((int)puVar9 + 1);
          }
          param_1[0x19] = param_1[0x19] - uVar1;
          iVar8 = param_1[0x10];
          param_1[0x18] = param_1[0x18] - uVar1;
          param_1[0x14] = param_1[0x14] - uVar1;
          puVar4 = (ushort *)(param_1[0xe] + iVar8 * 2);
          do {
            puVar4 = puVar4 + -1;
            if (*puVar4 < uVar1) {
              uVar2 = 0;
            }
            else {
              uVar2 = *puVar4 - (short)uVar1;
            }
            iVar8 = iVar8 + -1;
            *puVar4 = uVar2;
          } while (iVar8 != 0);
          puVar4 = (ushort *)(param_1[0xd] + uVar1 * 2);
          uVar3 = uVar1;
          do {
            puVar4 = puVar4 + -1;
            if (*puVar4 < uVar1) {
              uVar2 = 0;
            }
            else {
              uVar2 = *puVar4 - (short)uVar1;
            }
            uVar3 = uVar3 - 1;
            *puVar4 = uVar2;
          } while (uVar3 != 0);
          uVar6 = uVar5 + uVar1;
        }
      }
    }
    else {
      if (uVar5 != 0xffffffff) goto LAB_00416ee5;
      uVar6 = 0xfffffffe;
    }
    if (((int *)*param_1)[1] == 0) {
      return;
    }
    uVar3 = FUN_00416fe0((int *)*param_1,
                         (undefined4 *)(param_1[0x1a] + param_1[0x18] + param_1[0xb]),uVar6);
    uVar3 = param_1[0x1a] + uVar3;
    param_1[0x1a] = uVar3;
    if (2 < uVar3) {
      uVar5 = (uint)*(byte *)(param_1[0x18] + param_1[0xb]);
      param_1[0xf] = uVar5;
      param_1[0xf] = (uVar5 << ((byte)param_1[0x13] & 0x1f) ^
                     (uint)((byte *)(param_1[0x18] + param_1[0xb]))[1]) & param_1[0x12];
    }
    if (0x105 < uVar3) {
      return;
    }
    if (*(int *)(*param_1 + 4) == 0) {
      return;
    }
  } while( true );
}


// ==== FUN_00416fe0 @ 00416fe0 ====

uint __cdecl FUN_00416fe0(int *param_1,undefined4 *param_2,uint param_3)

{
  uint uVar1;
  uint uVar2;
  undefined4 *puVar3;
  
  uVar1 = param_1[1];
  uVar2 = uVar1;
  if (param_3 < uVar1) {
    uVar2 = param_3;
  }
  if (uVar2 == 0) {
    return 0;
  }
  param_1[1] = uVar1 - uVar2;
  if (*(int *)(param_1[7] + 0x14) == 0) {
    uVar1 = FUN_00417d40(param_1[0xc],(byte *)*param_1,uVar2);
    param_1[0xc] = uVar1;
  }
  puVar3 = (undefined4 *)*param_1;
  for (uVar1 = uVar2 >> 2; uVar1 != 0; uVar1 = uVar1 - 1) {
    *param_2 = *puVar3;
    puVar3 = puVar3 + 1;
    param_2 = param_2 + 1;
  }
  for (uVar1 = uVar2 & 3; uVar1 != 0; uVar1 = uVar1 - 1) {
    *(undefined1 *)param_2 = *(undefined1 *)puVar3;
    puVar3 = (undefined4 *)((int)puVar3 + 1);
    param_2 = (undefined4 *)((int)param_2 + 1);
  }
  *param_1 = *param_1 + uVar2;
  param_1[2] = param_1[2] + uVar2;
  return uVar2;
}


// ==== FUN_00417060 @ 00417060 ====

uint __cdecl FUN_00417060(int *param_1,int param_2)

{
  byte *pbVar1;
  ushort uVar2;
  int iVar3;
  bool bVar4;
  char *pcVar5;
  undefined3 extraout_var;
  undefined3 extraout_var_00;
  undefined1 *puVar7;
  uint uVar8;
  uint uVar9;
  int iVar6;
  
  uVar9 = 0;
  do {
    uVar8 = param_1[0x1a];
    if (uVar8 < 0x106) {
      FUN_00416eb0(param_1);
      uVar8 = param_1[0x1a];
      if ((uVar8 < 0x106) && (param_2 == 0)) {
        return 0;
      }
      if (uVar8 == 0) {
        iVar6 = param_1[0x14];
        if (iVar6 < 0) {
          puVar7 = (undefined1 *)0x0;
        }
        else {
          puVar7 = (undefined1 *)(param_1[0xb] + iVar6);
        }
        FUN_00418540(param_1,puVar7,param_1[0x18] - iVar6,(uint)(param_2 == 4));
        param_1[0x14] = param_1[0x18];
        FUN_00416bf0(*param_1);
        if (*(int *)(*param_1 + 0x10) == 0) {
          return (param_2 != 4) - 1 & 2;
        }
        return (-(uint)(param_2 != 4) & 0xfffffffe) + 3;
      }
    }
    if (2 < uVar8) {
      uVar9 = (param_1[0xf] << ((byte)param_1[0x13] & 0x1f) ^
              (uint)*(byte *)(param_1[0xb] + 2 + param_1[0x18])) & param_1[0x12];
      param_1[0xf] = uVar9;
      uVar2 = *(ushort *)(param_1[0xe] + uVar9 * 2);
      uVar9 = (uint)uVar2;
      *(ushort *)(param_1[0xd] + (param_1[10] & param_1[0x18]) * 2) = uVar2;
      *(short *)(param_1[0xe] + param_1[0xf] * 2) = (short)param_1[0x18];
    }
    if (((uVar9 != 0) && (param_1[0x18] - uVar9 <= param_1[8] - 0x106U)) && (param_1[0x1f] != 2)) {
      pcVar5 = FUN_004172b0((int)param_1,uVar9);
      param_1[0x15] = (int)pcVar5;
    }
    if ((uint)param_1[0x15] < 3) {
      bVar4 = FUN_00419600((int)param_1,0,(uint)*(byte *)(param_1[0x18] + param_1[0xb]));
      iVar6 = CONCAT31(extraout_var_00,bVar4);
      param_1[0x1a] = param_1[0x1a] + -1;
LAB_004171ee:
      param_1[0x18] = param_1[0x18] + 1;
    }
    else {
      bVar4 = FUN_00419600((int)param_1,param_1[0x18] - param_1[0x19],param_1[0x15] - 3);
      iVar6 = CONCAT31(extraout_var,bVar4);
      uVar8 = param_1[0x15];
      iVar3 = param_1[0x1a];
      param_1[0x1a] = iVar3 - uVar8;
      if ((uVar8 <= (uint)param_1[0x1d]) && (2 < iVar3 - uVar8)) {
        param_1[0x15] = uVar8 - 1;
        do {
          iVar3 = param_1[0x18];
          uVar8 = iVar3 + 1;
          param_1[0x18] = uVar8;
          uVar9 = ((uint)*(byte *)(iVar3 + 3 + param_1[0xb]) ^
                  param_1[0xf] << ((byte)param_1[0x13] & 0x1f)) & param_1[0x12];
          param_1[0xf] = uVar9;
          uVar2 = *(ushort *)(param_1[0xe] + uVar9 * 2);
          uVar9 = (uint)uVar2;
          *(ushort *)(param_1[0xd] + (param_1[10] & uVar8) * 2) = uVar2;
          *(short *)(param_1[0xe] + param_1[0xf] * 2) = (short)param_1[0x18];
          iVar3 = param_1[0x15];
          param_1[0x15] = iVar3 + -1;
        } while (iVar3 + -1 != 0);
        goto LAB_004171ee;
      }
      iVar3 = param_1[0x18];
      param_1[0x15] = 0;
      param_1[0x18] = iVar3 + uVar8;
      pbVar1 = (byte *)(iVar3 + uVar8 + param_1[0xb]);
      uVar8 = (uint)*pbVar1;
      param_1[0xf] = uVar8;
      param_1[0xf] = (uVar8 << ((byte)param_1[0x13] & 0x1f) ^ (uint)pbVar1[1]) & param_1[0x12];
    }
    if (iVar6 != 0) {
      iVar6 = param_1[0x14];
      if (iVar6 < 0) {
        puVar7 = (undefined1 *)0x0;
      }
      else {
        puVar7 = (undefined1 *)(iVar6 + param_1[0xb]);
      }
      FUN_00418540(param_1,puVar7,param_1[0x18] - iVar6,0);
      param_1[0x14] = param_1[0x18];
      FUN_00416bf0(*param_1);
      if (*(int *)(*param_1 + 0x10) == 0) {
        return 0;
      }
    }
  } while( true );
}


// ==== FUN_004172b0 @ 004172b0 ====

char * __cdecl FUN_004172b0(int param_1,uint param_2)

{
  undefined4 *puVar1;
  char *pcVar2;
  uint uVar3;
  int iVar4;
  char *pcVar5;
  char *pcVar6;
  char *pcVar7;
  char *pcVar8;
  char *pcVar9;
  char *pcVar10;
  char local_11;
  uint local_10;
  char *local_c;
  uint local_8;
  
  iVar4 = param_1;
  local_10 = *(uint *)(param_1 + 0x70);
  uVar3 = *(uint *)(param_1 + 0x60);
  pcVar10 = *(char **)(param_1 + 0x6c);
  puVar1 = (undefined4 *)(param_1 + 0x84);
  pcVar6 = (char *)(*(int *)(param_1 + 0x2c) + uVar3);
  if (*(int *)(param_1 + 0x20) - 0x106U < uVar3) {
    local_8 = (uVar3 - *(int *)(param_1 + 0x20)) + 0x106;
  }
  else {
    local_8 = 0;
  }
  pcVar2 = pcVar6 + 0x102;
  param_1 = (int)(byte)(pcVar6 + -1)[(int)pcVar10];
  local_11 = pcVar6[(int)pcVar10];
  if (*(char **)(iVar4 + 0x80) <= pcVar10) {
    local_10 = local_10 >> 2;
  }
  pcVar5 = *(char **)(iVar4 + 0x68);
  local_c = (char *)*puVar1;
  if (pcVar5 < (char *)*puVar1) {
    local_c = pcVar5;
  }
  do {
    pcVar9 = (char *)(*(int *)(iVar4 + 0x2c) + param_2);
    if ((((pcVar9[(int)pcVar10] == local_11) && ((pcVar9 + -1)[(int)pcVar10] == (char)param_1)) &&
        (*pcVar9 == *pcVar6)) && (pcVar9[1] == pcVar6[1])) {
      pcVar9 = pcVar9 + 2;
      pcVar7 = pcVar6 + 2;
      while (((((pcVar8 = pcVar7 + 1, pcVar7[1] == pcVar9[1] &&
                (pcVar8 = pcVar7 + 2, pcVar7[2] == pcVar9[2])) &&
               ((pcVar8 = pcVar7 + 3, pcVar7[3] == pcVar9[3] &&
                ((pcVar8 = pcVar7 + 4, pcVar7[4] == pcVar9[4] &&
                 (pcVar8 = pcVar7 + 5, pcVar7[5] == pcVar9[5])))))) &&
              (pcVar8 = pcVar7 + 6, pcVar7[6] == pcVar9[6])) &&
             (pcVar8 = pcVar7 + 7, pcVar7[7] == pcVar9[7]))) {
        pcVar8 = pcVar7 + 8;
        pcVar9 = pcVar9 + 8;
        if ((pcVar7[8] != *pcVar9) || (pcVar7 = pcVar8, pcVar2 <= pcVar8)) break;
      }
      pcVar9 = pcVar8 + (0x102 - (int)pcVar2);
      if ((int)pcVar10 < (int)pcVar9) {
        *(uint *)(iVar4 + 100) = param_2;
        if ((int)local_c <= (int)pcVar9) {
LAB_0041740d:
          if (pcVar9 <= pcVar5) {
            pcVar5 = pcVar9;
          }
          return pcVar5;
        }
        local_11 = pcVar9[(int)pcVar6];
        param_1 = (int)(byte)pcVar6[(int)(pcVar8 + (0x101 - (int)pcVar2))];
        pcVar10 = pcVar9;
      }
    }
    pcVar9 = pcVar10;
    param_2 = (uint)*(ushort *)(*(int *)(iVar4 + 0x34) + (*(uint *)(iVar4 + 0x28) & param_2) * 2);
    if ((param_2 <= local_8) || (local_10 = local_10 - 1, pcVar10 = pcVar9, local_10 == 0))
    goto LAB_0041740d;
  } while( true );
}


// ==== FUN_00417420 @ 00417420 ====

uint __cdecl FUN_00417420(int *param_1,int param_2)

{
  ushort uVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  bool bVar5;
  char *pcVar6;
  undefined3 extraout_var;
  undefined1 *puVar7;
  undefined3 extraout_var_00;
  uint uVar8;
  uint uVar9;
  
  uVar9 = 0;
  do {
    uVar8 = param_1[0x1a];
    if (uVar8 < 0x106) {
      FUN_00416eb0(param_1);
      uVar8 = param_1[0x1a];
      if ((uVar8 < 0x106) && (param_2 == 0)) {
        return 0;
      }
      if (uVar8 == 0) {
        if (param_1[0x17] != 0) {
          FUN_00419600((int)param_1,0,(uint)*(byte *)(param_1[0x18] + -1 + param_1[0xb]));
          param_1[0x17] = 0;
        }
        iVar2 = param_1[0x14];
        if (iVar2 < 0) {
          puVar7 = (undefined1 *)0x0;
        }
        else {
          puVar7 = (undefined1 *)(param_1[0xb] + iVar2);
        }
        FUN_00418540(param_1,puVar7,param_1[0x18] - iVar2,(uint)(param_2 == 4));
        param_1[0x14] = param_1[0x18];
        FUN_00416bf0(*param_1);
        if (*(int *)(*param_1 + 0x10) == 0) {
          return (param_2 != 4) - 1 & 2;
        }
        return (-(uint)(param_2 != 4) & 0xfffffffe) + 3;
      }
    }
    if (2 < uVar8) {
      uVar9 = (param_1[0xf] << ((byte)param_1[0x13] & 0x1f) ^
              (uint)*(byte *)(param_1[0xb] + 2 + param_1[0x18])) & param_1[0x12];
      param_1[0xf] = uVar9;
      uVar1 = *(ushort *)(param_1[0xe] + uVar9 * 2);
      uVar9 = (uint)uVar1;
      *(ushort *)(param_1[0xd] + (param_1[10] & param_1[0x18]) * 2) = uVar1;
      *(short *)(param_1[0xe] + param_1[0xf] * 2) = (short)param_1[0x18];
    }
    uVar8 = param_1[0x15];
    param_1[0x1b] = uVar8;
    param_1[0x16] = param_1[0x19];
    param_1[0x15] = 2;
    if (((uVar9 != 0) && (uVar8 < (uint)param_1[0x1d])) &&
       (param_1[0x18] - uVar9 <= param_1[8] - 0x106U)) {
      if (param_1[0x1f] != 2) {
        pcVar6 = FUN_004172b0((int)param_1,uVar9);
        param_1[0x15] = (int)pcVar6;
      }
      if (((uint)param_1[0x15] < 6) &&
         ((param_1[0x1f] == 1 ||
          ((param_1[0x15] == 3 && (0x1000 < (uint)(param_1[0x18] - param_1[0x19]))))))) {
        param_1[0x15] = 2;
      }
    }
    uVar8 = param_1[0x1b];
    if ((uVar8 < 3) || (uVar8 < (uint)param_1[0x15])) {
      if (param_1[0x17] == 0) {
        param_1[0x17] = 1;
        param_1[0x18] = param_1[0x18] + 1;
        param_1[0x1a] = param_1[0x1a] + -1;
      }
      else {
        bVar5 = FUN_00419600((int)param_1,0,(uint)*(byte *)(param_1[0x18] + -1 + param_1[0xb]));
        if (CONCAT31(extraout_var_00,bVar5) != 0) {
          iVar2 = param_1[0x14];
          if (iVar2 < 0) {
            puVar7 = (undefined1 *)0x0;
          }
          else {
            puVar7 = (undefined1 *)(iVar2 + param_1[0xb]);
          }
          FUN_00418540(param_1,puVar7,param_1[0x18] - iVar2,0);
          param_1[0x14] = param_1[0x18];
          FUN_00416bf0(*param_1);
        }
        param_1[0x18] = param_1[0x18] + 1;
        param_1[0x1a] = param_1[0x1a] + -1;
        if (*(int *)(*param_1 + 0x10) == 0) {
          return 0;
        }
      }
    }
    else {
      iVar2 = param_1[0x18];
      iVar3 = param_1[0x1a];
      bVar5 = FUN_00419600((int)param_1,(iVar2 - param_1[0x16]) + -1,uVar8 - 3);
      param_1[0x1a] = param_1[0x1a] + (1 - param_1[0x1b]);
      param_1[0x1b] = param_1[0x1b] + -2;
      do {
        uVar8 = param_1[0x18] + 1;
        param_1[0x18] = uVar8;
        if (uVar8 <= (uint)(iVar2 + -3 + iVar3)) {
          uVar9 = (param_1[0xf] << ((byte)param_1[0x13] & 0x1f) ^
                  (uint)*(byte *)(param_1[0xb] + 2 + uVar8)) & param_1[0x12];
          param_1[0xf] = uVar9;
          uVar1 = *(ushort *)(param_1[0xe] + uVar9 * 2);
          uVar9 = (uint)uVar1;
          *(ushort *)(param_1[0xd] + (param_1[10] & uVar8) * 2) = uVar1;
          *(short *)(param_1[0xe] + param_1[0xf] * 2) = (short)param_1[0x18];
        }
        iVar4 = param_1[0x1b];
        param_1[0x1b] = iVar4 + -1;
      } while (iVar4 + -1 != 0);
      iVar2 = param_1[0x18];
      param_1[0x17] = 0;
      param_1[0x15] = 2;
      param_1[0x18] = iVar2 + 1;
      if (CONCAT31(extraout_var,bVar5) != 0) {
        iVar3 = param_1[0x14];
        if (iVar3 < 0) {
          puVar7 = (undefined1 *)0x0;
        }
        else {
          puVar7 = (undefined1 *)(param_1[0xb] + iVar3);
        }
        FUN_00418540(param_1,puVar7,(iVar2 + 1) - iVar3,0);
        param_1[0x14] = param_1[0x18];
        FUN_00416bf0(*param_1);
        if (*(int *)(*param_1 + 0x10) == 0) {
          return 0;
        }
      }
    }
  } while( true );
}


// ==== FUN_00417730 @ 00417730 ====

undefined4 __cdecl FUN_00417730(int param_1)

{
  uint *puVar1;
  
  if ((param_1 != 0) && (puVar1 = *(uint **)(param_1 + 0x1c), puVar1 != (uint *)0x0)) {
    *(undefined4 *)(param_1 + 0x14) = 0;
    *(undefined4 *)(param_1 + 8) = 0;
    *(undefined4 *)(param_1 + 0x18) = 0;
    *puVar1 = -(uint)(puVar1[3] != 0) & 7;
    FUN_00419dc0(*(int **)(*(int *)(param_1 + 0x1c) + 0x14),param_1,&param_1);
    return 0;
  }
  return 0xfffffffe;
}


// ==== FUN_00417780 @ 00417780 ====

undefined4 __cdecl FUN_00417780(int param_1)

{
  int *piVar1;
  int iVar2;
  
  iVar2 = param_1;
  if (((param_1 != 0) && (*(int *)(param_1 + 0x1c) != 0)) && (*(int *)(param_1 + 0x24) != 0)) {
    piVar1 = *(int **)(*(int *)(param_1 + 0x1c) + 0x14);
    if (piVar1 != (int *)0x0) {
      FUN_0041ac00(piVar1,param_1,&param_1);
    }
    (**(code **)(iVar2 + 0x24))(*(undefined4 *)(iVar2 + 0x28),*(undefined4 *)(iVar2 + 0x1c));
    *(undefined4 *)(iVar2 + 0x1c) = 0;
    return 0;
  }
  return 0xfffffffe;
}


// ==== FUN_004177d0 @ 004177d0 ====

undefined4 __cdecl FUN_004177d0(int param_1,int param_2,char *param_3,int param_4)

{
  int iVar1;
  int *piVar2;
  
  if (((param_3 == (char *)0x0) || (*param_3 != s_1_0_4_0041ea34[0])) || (param_4 != 0x38)) {
    return 0xfffffffa;
  }
  if (param_1 == 0) {
    return 0xfffffffe;
  }
  *(undefined4 *)(param_1 + 0x18) = 0;
  if (*(int *)(param_1 + 0x20) == 0) {
    *(code **)(param_1 + 0x20) = FUN_00417d10;
    *(undefined4 *)(param_1 + 0x28) = 0;
  }
  if (*(int *)(param_1 + 0x24) == 0) {
    *(undefined1 **)(param_1 + 0x24) = &LAB_00417d30;
  }
  iVar1 = (**(code **)(param_1 + 0x20))(*(undefined4 *)(param_1 + 0x28),1,0x18);
  *(int *)(param_1 + 0x1c) = iVar1;
  if (iVar1 == 0) {
    return 0xfffffffc;
  }
  *(undefined4 *)(iVar1 + 0x14) = 0;
  *(undefined4 *)(*(int *)(param_1 + 0x1c) + 0xc) = 0;
  if (param_2 < 0) {
    param_2 = -param_2;
    *(undefined4 *)(*(int *)(param_1 + 0x1c) + 0xc) = 1;
  }
  if ((7 < param_2) && (param_2 < 0x10)) {
    *(int *)(*(int *)(param_1 + 0x1c) + 0x10) = param_2;
    piVar2 = FUN_00419e60(param_1,~-(uint)(*(int *)(*(int *)(param_1 + 0x1c) + 0xc) != 0) & 0x417d40
                          ,1 << ((byte)param_2 & 0x1f));
    *(int **)(*(int *)(param_1 + 0x1c) + 0x14) = piVar2;
    if (*(int *)(*(int *)(param_1 + 0x1c) + 0x14) == 0) {
      FUN_00417780(param_1);
      return 0xfffffffc;
    }
    FUN_00417730(param_1);
    return 0;
  }
  FUN_00417780(param_1);
  return 0xfffffffe;
}


// ==== FUN_004178e0 @ 004178e0 ====

void __cdecl FUN_004178e0(int param_1,char *param_2,int param_3)

{
  FUN_004177d0(param_1,0xf,param_2,param_3);
  return;
}


// ==== FUN_00417900 @ 00417900 ====

int __cdecl FUN_00417900(int *param_1,int param_2)

{
  byte bVar1;
  undefined4 *puVar2;
  undefined4 uVar3;
  int iVar4;
  
  if ((((param_1 == (int *)0x0) || (param_1[7] == 0)) || (*param_1 == 0)) || (param_2 < 0)) {
switchD_00417948_default:
    return -2;
  }
  iVar4 = -5;
  do {
    puVar2 = (undefined4 *)param_1[7];
    switch(*puVar2) {
    case 0:
      if (param_1[1] == 0) {
        return iVar4;
      }
      iVar4 = 0;
      param_1[1] = param_1[1] + -1;
      param_1[2] = param_1[2] + 1;
      puVar2[1] = (uint)*(byte *)*param_1;
      puVar2 = (undefined4 *)param_1[7];
      uVar3 = puVar2[1];
      *param_1 = *param_1 + 1;
      if (((byte)uVar3 & 0xf) != 8) {
        *puVar2 = 0xd;
        param_1[6] = (int)s_unknown_compression_method_0041eb44;
        *(undefined4 *)(param_1[7] + 4) = 5;
        break;
      }
      if ((uint)puVar2[4] < ((uint)puVar2[1] >> 4) + 8) {
        *puVar2 = 0xd;
        param_1[6] = (int)s_invalid_window_size_0041eb30;
        *(undefined4 *)(param_1[7] + 4) = 5;
        break;
      }
      *puVar2 = 1;
    case 1:
      if (param_1[1] == 0) {
        return iVar4;
      }
      iVar4 = 0;
      param_1[1] = param_1[1] + -1;
      puVar2 = (undefined4 *)param_1[7];
      param_1[2] = param_1[2] + 1;
      bVar1 = *(byte *)*param_1;
      *param_1 = (int)((byte *)*param_1 + 1);
      if ((puVar2[1] * 0x100 + (uint)bVar1) % 0x1f == 0) {
        if ((bVar1 & 0x20) != 0) {
          *(undefined4 *)param_1[7] = 2;
          goto switchD_00417948_caseD_2;
        }
        *puVar2 = 7;
      }
      else {
        *puVar2 = 0xd;
        param_1[6] = (int)s_incorrect_header_check_0041eb18;
        *(undefined4 *)(param_1[7] + 4) = 5;
      }
      break;
    case 2:
switchD_00417948_caseD_2:
      if (param_1[1] == 0) {
        return iVar4;
      }
      iVar4 = 0;
      param_1[1] = param_1[1] + -1;
      param_1[2] = param_1[2] + 1;
      *(uint *)(param_1[7] + 8) = (uint)*(byte *)*param_1 << 0x18;
      *param_1 = *param_1 + 1;
      *(undefined4 *)param_1[7] = 3;
switchD_00417948_caseD_3:
      if (param_1[1] == 0) {
        return iVar4;
      }
      iVar4 = 0;
      param_1[1] = param_1[1] + -1;
      param_1[2] = param_1[2] + 1;
      *(uint *)(param_1[7] + 8) = *(int *)(param_1[7] + 8) + (uint)*(byte *)*param_1 * 0x10000;
      *param_1 = *param_1 + 1;
      *(undefined4 *)param_1[7] = 4;
switchD_00417948_caseD_4:
      if (param_1[1] == 0) {
        return iVar4;
      }
      iVar4 = 0;
      param_1[1] = param_1[1] + -1;
      param_1[2] = param_1[2] + 1;
      *(uint *)(param_1[7] + 8) = *(int *)(param_1[7] + 8) + (uint)*(byte *)*param_1 * 0x100;
      *param_1 = *param_1 + 1;
      *(undefined4 *)param_1[7] = 5;
switchD_00417948_caseD_5:
      if (param_1[1] == 0) {
        return iVar4;
      }
      param_1[1] = param_1[1] + -1;
      param_1[2] = param_1[2] + 1;
      *(uint *)(param_1[7] + 8) = *(int *)(param_1[7] + 8) + (uint)*(byte *)*param_1;
      *param_1 = *param_1 + 1;
      param_1[0xc] = ((undefined4 *)param_1[7])[2];
      *(undefined4 *)param_1[7] = 6;
      return 2;
    case 3:
      goto switchD_00417948_caseD_3;
    case 4:
      goto switchD_00417948_caseD_4;
    case 5:
      goto switchD_00417948_caseD_5;
    case 6:
      *(undefined4 *)param_1[7] = 0xd;
      param_1[6] = (int)s_need_dictionary_0041eaf0;
      *(undefined4 *)(param_1[7] + 4) = 0;
      return -2;
    case 7:
      iVar4 = FUN_00419ed0((uint *)puVar2[5],param_1,iVar4);
      if (iVar4 == -3) {
        *(undefined4 *)param_1[7] = 0xd;
        *(undefined4 *)(param_1[7] + 4) = 0;
        iVar4 = -3;
      }
      else {
        if (iVar4 != 1) {
          return iVar4;
        }
        iVar4 = 0;
        FUN_00419dc0(*(int **)(param_1[7] + 0x14),(int)param_1,(int *)(param_1[7] + 4));
        puVar2 = (undefined4 *)param_1[7];
        if (puVar2[3] == 0) {
          *puVar2 = 8;
          goto switchD_00417948_caseD_8;
        }
        *puVar2 = 0xc;
      }
      break;
    case 8:
switchD_00417948_caseD_8:
      if (param_1[1] == 0) {
        return iVar4;
      }
      iVar4 = 0;
      param_1[1] = param_1[1] + -1;
      param_1[2] = param_1[2] + 1;
      *(uint *)(param_1[7] + 8) = (uint)*(byte *)*param_1 << 0x18;
      *param_1 = *param_1 + 1;
      *(undefined4 *)param_1[7] = 9;
switchD_00417948_caseD_9:
      if (param_1[1] == 0) {
        return iVar4;
      }
      iVar4 = 0;
      param_1[1] = param_1[1] + -1;
      param_1[2] = param_1[2] + 1;
      *(uint *)(param_1[7] + 8) = *(int *)(param_1[7] + 8) + (uint)*(byte *)*param_1 * 0x10000;
      *param_1 = *param_1 + 1;
      *(undefined4 *)param_1[7] = 10;
switchD_00417948_caseD_a:
      if (param_1[1] == 0) {
        return iVar4;
      }
      iVar4 = 0;
      param_1[1] = param_1[1] + -1;
      param_1[2] = param_1[2] + 1;
      *(uint *)(param_1[7] + 8) = *(int *)(param_1[7] + 8) + (uint)*(byte *)*param_1 * 0x100;
      *param_1 = *param_1 + 1;
      *(undefined4 *)param_1[7] = 0xb;
switchD_00417948_caseD_b:
      if (param_1[1] == 0) {
        return iVar4;
      }
      iVar4 = 0;
      param_1[1] = param_1[1] + -1;
      param_1[2] = param_1[2] + 1;
      *(uint *)(param_1[7] + 8) = *(int *)(param_1[7] + 8) + (uint)*(byte *)*param_1;
      puVar2 = (undefined4 *)param_1[7];
      *param_1 = *param_1 + 1;
      if (puVar2[1] == puVar2[2]) {
        *(undefined4 *)param_1[7] = 0xc;
switchD_00417948_caseD_c:
        return 1;
      }
      *puVar2 = 0xd;
      param_1[6] = (int)s_incorrect_data_check_0041eb00;
      *(undefined4 *)(param_1[7] + 4) = 5;
      break;
    case 9:
      goto switchD_00417948_caseD_9;
    case 10:
      goto switchD_00417948_caseD_a;
    case 0xb:
      goto switchD_00417948_caseD_b;
    case 0xc:
      goto switchD_00417948_caseD_c;
    case 0xd:
      return -3;
    default:
      goto switchD_00417948_default;
    }
  } while( true );
}


// ==== FUN_00417d10 @ 00417d10 ====

void __cdecl FUN_00417d10(undefined4 param_1,size_t param_2,size_t param_3)

{
  calloc(param_2,param_3);
  return;
}


// ==== FUN_00417d40 @ 00417d40 ====

uint __cdecl FUN_00417d40(uint param_1,byte *param_2,uint param_3)

{
  uint uVar1;
  uint uVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  int iVar6;
  int iVar7;
  int iVar8;
  int iVar9;
  int iVar10;
  int iVar11;
  int iVar12;
  int iVar13;
  int iVar14;
  int iVar15;
  int iVar16;
  int iVar17;
  uint uVar18;
  byte *pbVar19;
  uint uVar20;
  
  uVar2 = param_1 & 0xffff;
  uVar20 = param_1 >> 0x10;
  if (param_2 == (byte *)0x0) {
    return 1;
  }
  while (param_3 != 0) {
    uVar1 = param_3;
    if (0x15af < param_3) {
      uVar1 = 0x15b0;
    }
    param_3 = param_3 - uVar1;
    if (0xf < (int)uVar1) {
      uVar18 = uVar1 >> 4;
      uVar1 = uVar1 + uVar18 * -0x10;
      pbVar19 = param_2;
      do {
        param_2 = pbVar19 + 0x10;
        iVar3 = uVar2 + *pbVar19;
        iVar4 = iVar3 + (uint)pbVar19[1];
        iVar5 = iVar4 + (uint)pbVar19[2];
        iVar6 = iVar5 + (uint)pbVar19[3];
        iVar7 = iVar6 + (uint)pbVar19[4];
        iVar8 = iVar7 + (uint)pbVar19[5];
        iVar9 = iVar8 + (uint)pbVar19[6];
        iVar10 = iVar9 + (uint)pbVar19[7];
        iVar11 = iVar10 + (uint)pbVar19[8];
        iVar12 = iVar11 + (uint)pbVar19[9];
        iVar13 = iVar12 + (uint)pbVar19[10];
        iVar14 = iVar13 + (uint)pbVar19[0xb];
        iVar15 = iVar14 + (uint)pbVar19[0xc];
        iVar16 = iVar15 + (uint)pbVar19[0xd];
        iVar17 = iVar16 + (uint)pbVar19[0xe];
        uVar2 = iVar17 + (uint)pbVar19[0xf];
        uVar20 = uVar20 + iVar3 + iVar4 + iVar5 + iVar6 + iVar7 + iVar8 + iVar9 + iVar10 + iVar11 +
                 iVar12 + iVar13 + iVar14 + iVar15 + iVar16 + iVar17 + uVar2;
        uVar18 = uVar18 - 1;
        pbVar19 = param_2;
      } while (uVar18 != 0);
    }
    for (; uVar1 != 0; uVar1 = uVar1 - 1) {
      uVar2 = uVar2 + *param_2;
      param_2 = param_2 + 1;
      uVar20 = uVar20 + uVar2;
    }
    uVar2 = uVar2 % 0xfff1;
    uVar20 = uVar20 % 0xfff1;
  }
  return uVar20 << 0x10 | uVar2;
}


// ==== FUN_00418110 @ 00418110 ====

void __cdecl FUN_00418110(int param_1)

{
  undefined2 *puVar1;
  int iVar2;
  
  iVar2 = 0x11e;
  puVar1 = (undefined2 *)(param_1 + 0x88);
  do {
    *puVar1 = 0;
    puVar1 = puVar1 + 2;
    iVar2 = iVar2 + -1;
  } while (iVar2 != 0);
  puVar1 = (undefined2 *)(param_1 + 0x97c);
  iVar2 = 0x1e;
  do {
    *puVar1 = 0;
    puVar1 = puVar1 + 2;
    iVar2 = iVar2 + -1;
  } while (iVar2 != 0);
  puVar1 = (undefined2 *)(param_1 + 0xa70);
  iVar2 = 0x13;
  do {
    *puVar1 = 0;
    puVar1 = puVar1 + 2;
    iVar2 = iVar2 + -1;
  } while (iVar2 != 0);
  *(undefined4 *)(param_1 + 0x16a0) = 0;
  *(undefined4 *)(param_1 + 0x169c) = 0;
  *(undefined4 *)(param_1 + 0x16a8) = 0;
  *(undefined4 *)(param_1 + 0x1694) = 0;
  *(undefined2 *)(param_1 + 0x488) = 1;
  return;
}


// ==== FUN_00418180 @ 00418180 ====

/* WARNING: Type propagation algorithm not settling */

void __cdecl FUN_00418180(undefined2 *param_1,int param_2,int param_3)

{
  ushort uVar1;
  uint uVar2;
  ushort *puVar3;
  int iVar4;
  ushort auStack_20 [16];
  
  uVar1 = 0;
  puVar3 = auStack_20;
  iVar4 = 0xf;
  do {
    puVar3 = (ushort *)((int)puVar3 + 2);
    uVar1 = (*(short *)((param_3 - (int)(auStack_20 + 1)) + (int)puVar3) + uVar1) * 2;
    iVar4 = iVar4 + -1;
    *puVar3 = uVar1;
  } while (iVar4 != 0);
  if (-1 < param_2) {
    iVar4 = param_2 + 1;
    do {
      uVar2 = (uint)(ushort)param_1[1];
      if (uVar2 != 0) {
        uVar1 = auStack_20[uVar2];
        auStack_20[uVar2] = uVar1 + 1;
        uVar2 = FUN_00419bf0((uint)uVar1,uVar2);
        *param_1 = (short)uVar2;
      }
      param_1 = param_1 + 2;
      iVar4 = iVar4 + -1;
    } while (iVar4 != 0);
  }
  return;
}


// ==== FUN_00418200 @ 00418200 ====

void __cdecl FUN_00418200(int param_1,undefined1 *param_2,int param_3,int param_4)

{
  int iVar1;
  
  iVar1 = *(int *)(param_1 + 0x16b4);
  if (iVar1 < 0xe) {
    *(ushort *)(param_1 + 0x16b0) =
         *(ushort *)(param_1 + 0x16b0) | (ushort)(param_4 << ((byte)iVar1 & 0x1f));
    *(int *)(param_1 + 0x16b4) = iVar1 + 3;
  }
  else {
    *(ushort *)(param_1 + 0x16b0) =
         *(ushort *)(param_1 + 0x16b0) | (ushort)(param_4 << ((byte)iVar1 & 0x1f));
    *(undefined1 *)(*(int *)(param_1 + 8) + *(int *)(param_1 + 0x10)) =
         *(undefined1 *)(param_1 + 0x16b0);
    iVar1 = *(int *)(param_1 + 0x10) + 1;
    *(int *)(param_1 + 0x10) = iVar1;
    *(undefined1 *)(*(int *)(param_1 + 8) + iVar1) = *(undefined1 *)(param_1 + 0x16b1);
    iVar1 = *(int *)(param_1 + 0x16b4);
    *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
    *(int *)(param_1 + 0x16b4) = iVar1 + -0xd;
    *(ushort *)(param_1 + 0x16b0) = (ushort)param_4 >> (0x10U - (char)iVar1 & 0x1f);
  }
  *(uint *)(param_1 + 0x16a4) = (*(int *)(param_1 + 0x16a4) + 10U & 0xfffffff8) + 0x20 + param_3 * 8
  ;
  FUN_00419d20(param_1,param_2,param_3,1);
  return;
}


// ==== FUN_00418540 @ 00418540 ====

uint __cdecl FUN_00418540(int *param_1,undefined1 *param_2,int param_3,int param_4)

{
  int iVar1;
  int iVar2;
  int iVar3;
  byte bVar4;
  uint uVar5;
  uint uVar6;
  
  iVar3 = 0;
  if (param_1[0x1e] < 1) {
    uVar5 = param_3 + 5;
  }
  else {
    if ((char)param_1[6] == '\x02') {
      FUN_00419b70((int)param_1);
    }
    FUN_00418770(param_1,param_1 + 0x2c3);
    FUN_00418770(param_1,param_1 + 0x2c6);
    iVar3 = FUN_00418cb0(param_1);
    uVar6 = param_1[0x5a7] + 10U >> 3;
    uVar5 = param_1[0x5a8] + 10U >> 3;
    if (uVar6 < uVar5) goto LAB_004185aa;
  }
  uVar6 = uVar5;
LAB_004185aa:
  if ((uVar6 < param_3 + 4U) || (param_2 == (undefined1 *)0x0)) {
    iVar2 = param_1[0x5ad];
    bVar4 = (byte)iVar2;
    if (uVar5 == uVar6) {
      iVar3 = param_4 + 2;
      if (iVar2 < 0xe) {
        *(ushort *)(param_1 + 0x5ac) =
             *(ushort *)(param_1 + 0x5ac) | (ushort)(iVar3 << (bVar4 & 0x1f));
        param_1[0x5ad] = iVar2 + 3;
      }
      else {
        *(ushort *)(param_1 + 0x5ac) =
             *(ushort *)(param_1 + 0x5ac) | (ushort)(iVar3 << (bVar4 & 0x1f));
        *(char *)(param_1[2] + param_1[4]) = (char)param_1[0x5ac];
        iVar2 = param_1[4];
        param_1[4] = iVar2 + 1;
        *(undefined1 *)(param_1[2] + iVar2 + 1) = *(undefined1 *)((int)param_1 + 0x16b1);
        iVar2 = param_1[0x5ad];
        param_1[4] = param_1[4] + 1;
        param_1[0x5ad] = iVar2 + -0xd;
        *(ushort *)(param_1 + 0x5ac) = (ushort)iVar3 >> (0x10U - (char)iVar2 & 0x1f);
      }
      FUN_00419730((int)param_1,0x420470,0x4208f0);
      iVar3 = param_1[0x5a8];
    }
    else {
      iVar1 = param_4 + 4;
      if (iVar2 < 0xe) {
        *(ushort *)(param_1 + 0x5ac) =
             *(ushort *)(param_1 + 0x5ac) | (ushort)(iVar1 << (bVar4 & 0x1f));
        param_1[0x5ad] = iVar2 + 3;
      }
      else {
        *(ushort *)(param_1 + 0x5ac) =
             *(ushort *)(param_1 + 0x5ac) | (ushort)(iVar1 << (bVar4 & 0x1f));
        *(char *)(param_1[4] + param_1[2]) = (char)param_1[0x5ac];
        iVar2 = param_1[4];
        param_1[4] = iVar2 + 1;
        *(undefined1 *)(iVar2 + 1 + param_1[2]) = *(undefined1 *)((int)param_1 + 0x16b1);
        iVar2 = param_1[0x5ad];
        param_1[4] = param_1[4] + 1;
        param_1[0x5ad] = iVar2 + -0xd;
        *(ushort *)(param_1 + 0x5ac) = (ushort)iVar1 >> (0x10U - (char)iVar2 & 0x1f);
      }
      FUN_00418e10((int)param_1,param_1[0x2c4] + 1,param_1[0x2c7] + 1,iVar3 + 1);
      FUN_00419730((int)param_1,(int)(param_1 + 0x22),(int)(param_1 + 0x25f));
      iVar3 = param_1[0x5a7];
    }
    param_1[0x5a9] = param_1[0x5a9] + iVar3 + 3;
  }
  else {
    FUN_00418200((int)param_1,param_2,param_3,param_4);
  }
  FUN_00418110((int)param_1);
  if (param_4 != 0) {
    FUN_00419ca0((int)param_1);
    param_1[0x5a9] = param_1[0x5a9] + 7;
  }
  return (uint)param_1[0x5a9] >> 3;
}


// ==== FUN_00418770 @ 00418770 ====

void __cdecl FUN_00418770(int *param_1,int *param_2)

{
  byte bVar1;
  short *psVar2;
  int *piVar3;
  int iVar4;
  byte bVar5;
  short *psVar6;
  int iVar7;
  int iVar8;
  int iVar9;
  int local_8;
  int local_4;
  
  piVar3 = param_1;
  psVar2 = (short *)*param_2;
  iVar8 = -1;
  iVar7 = *(int *)param_2[2];
  local_4 = ((int *)param_2[2])[3];
  iVar4 = 0;
  local_8 = -1;
  param_1[0x511] = 0;
  param_1[0x512] = 0x23d;
  psVar6 = psVar2;
  if (0 < local_4) {
    do {
      if (*psVar6 == 0) {
        psVar6[1] = 0;
      }
      else {
        iVar8 = param_1[0x511];
        param_1[0x511] = iVar8 + 1;
        param_1[iVar8 + 0x2d5] = iVar4;
        *(undefined1 *)(iVar4 + 0x144c + (int)param_1) = 0;
        iVar8 = iVar4;
        local_8 = iVar4;
      }
      iVar4 = iVar4 + 1;
      psVar6 = psVar6 + 2;
    } while (iVar4 < local_4);
  }
  iVar4 = param_1[0x511];
  while (iVar4 < 2) {
    if (iVar8 < 2) {
      iVar9 = iVar8 + 1;
      iVar8 = iVar9;
    }
    else {
      iVar9 = 0;
    }
    param_1[0x511] = iVar4 + 1;
    param_1[iVar4 + 0x2d5] = iVar9;
    psVar2[iVar9 * 2] = 1;
    *(undefined1 *)((int)param_1 + iVar9 + 0x144c) = 0;
    param_1[0x5a7] = param_1[0x5a7] + -1;
    if (iVar7 != 0) {
      param_1[0x5a8] = param_1[0x5a8] - (uint)*(ushort *)(iVar7 + 2 + iVar9 * 4);
    }
    local_8 = iVar8;
    iVar4 = param_1[0x511];
  }
  param_2[1] = iVar8;
  for (iVar7 = param_1[0x511] / 2; 0 < iVar7; iVar7 = iVar7 + -1) {
    FUN_004189a0((int)param_1,(int)psVar2,iVar7);
  }
  param_1 = (int *)(psVar2 + local_4 * 2);
  do {
    iVar7 = piVar3[0x2d5];
    piVar3[0x2d5] = piVar3[piVar3[0x511] + 0x2d4];
    piVar3[0x511] = piVar3[0x511] + -1;
    FUN_004189a0((int)piVar3,(int)psVar2,1);
    iVar8 = piVar3[0x512];
    iVar4 = piVar3[0x2d5];
    piVar3[0x512] = iVar8 + -1;
    piVar3[iVar8 + 0x2d3] = iVar7;
    iVar8 = piVar3[0x512];
    piVar3[0x512] = iVar8 + -1;
    piVar3[iVar8 + 0x2d3] = iVar4;
    *(short *)param_1 = psVar2[iVar4 * 2] + psVar2[iVar7 * 2];
    bVar1 = *(byte *)((int)piVar3 + iVar7 + 0x144c);
    bVar5 = *(byte *)((int)piVar3 + iVar4 + 0x144c);
    if (bVar5 <= bVar1) {
      bVar5 = bVar1;
    }
    *(byte *)((int)piVar3 + local_4 + 0x144c) = bVar5 + 1;
    psVar2[iVar4 * 2 + 1] = (short)local_4;
    psVar2[iVar7 * 2 + 1] = (short)local_4;
    piVar3[0x2d5] = local_4;
    local_4 = local_4 + 1;
    param_1 = param_1 + 1;
    FUN_004189a0((int)piVar3,(int)psVar2,1);
  } while (1 < piVar3[0x511]);
  iVar7 = piVar3[0x512];
  piVar3[0x512] = iVar7 + -1;
  piVar3[iVar7 + 0x2d3] = piVar3[0x2d5];
  FUN_00418a80(piVar3,param_2);
  FUN_00418180(psVar2,local_8,(int)(piVar3 + 0x2cc));
  return;
}


// ==== FUN_004189a0 @ 004189a0 ====

void __cdecl FUN_004189a0(int param_1,int param_2,int param_3)

{
  ushort uVar1;
  ushort uVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  int iVar6;
  int iVar7;
  bool bVar8;
  
  iVar6 = *(int *)(param_1 + 0x1444);
  iVar3 = *(int *)(param_1 + 0xb50 + param_3 * 4);
  iVar7 = param_3 * 2;
  bVar8 = SBORROW4(iVar7,iVar6);
  iVar5 = iVar7 - iVar6;
  if (iVar6 < iVar7) {
    *(int *)(param_1 + 0xb50 + param_3 * 4) = iVar3;
    return;
  }
  do {
    iVar6 = iVar7;
    if (bVar8 != iVar5 < 0) {
      iVar5 = *(int *)(param_1 + 0xb54 + iVar7 * 4);
      iVar4 = *(int *)(param_1 + 0xb50 + iVar7 * 4);
      uVar1 = *(ushort *)(param_2 + iVar5 * 4);
      uVar2 = *(ushort *)(param_2 + iVar4 * 4);
      if ((uVar1 < uVar2) ||
         ((uVar1 == uVar2 &&
          (*(byte *)(iVar5 + 0x144c + param_1) <= *(byte *)(param_1 + 0x144c + iVar4))))) {
        iVar6 = iVar7 + 1;
      }
    }
    iVar5 = *(int *)(param_1 + 0xb50 + iVar6 * 4);
    uVar1 = *(ushort *)(param_2 + iVar3 * 4);
    uVar2 = *(ushort *)(param_2 + iVar5 * 4);
    if (uVar1 < uVar2) break;
    if ((uVar1 == uVar2) &&
       (*(byte *)(param_1 + 0x144c + iVar3) <= *(byte *)(iVar5 + 0x144c + param_1))) {
      *(int *)(param_1 + 0xb50 + param_3 * 4) = iVar3;
      return;
    }
    iVar7 = iVar6 * 2;
    *(int *)(param_1 + 0xb50 + param_3 * 4) = iVar5;
    iVar4 = *(int *)(param_1 + 0x1444);
    bVar8 = SBORROW4(iVar7,iVar4);
    iVar5 = iVar7 - iVar4;
    param_3 = iVar6;
  } while (iVar5 == 0 || iVar7 < iVar4);
  *(int *)(param_1 + 0xb50 + param_3 * 4) = iVar3;
  return;
}


// ==== FUN_00418a80 @ 00418a80 ====

void __cdecl FUN_00418a80(int *param_1,int *param_2)

{
  ushort *puVar1;
  short sVar2;
  int iVar3;
  int iVar4;
  int iVar5;
  int iVar6;
  int *piVar7;
  uint uVar8;
  int iVar9;
  int *piVar10;
  int iVar11;
  short *psVar12;
  ushort *puVar13;
  int *piVar14;
  int *piVar15;
  uint uVar16;
  int iVar17;
  uint uVar18;
  int local_1c;
  int local_14;
  
  piVar7 = param_1;
  iVar3 = *param_2;
  iVar4 = param_2[1];
  piVar15 = (int *)param_2[2];
  iVar9 = *piVar15;
  iVar5 = piVar15[1];
  uVar18 = piVar15[4];
  iVar6 = piVar15[2];
  local_1c = 0;
  piVar15 = param_1 + 0x2cc;
  for (iVar11 = 8; iVar11 != 0; iVar11 = iVar11 + -1) {
    *piVar15 = 0;
    piVar15 = piVar15 + 1;
  }
  *(undefined2 *)(iVar3 + 2 + param_1[param_1[0x512] + 0x2d4] * 4) = 0;
  iVar11 = param_1[0x512] + 1;
  if (iVar11 < 0x23d) {
    param_1 = param_1 + param_1[0x512] + 0x2d5;
    local_14 = 0x23d - iVar11;
    piVar15 = (int *)(iVar11 + local_14);
    do {
      iVar11 = *param_1;
      uVar8 = *(ushort *)(iVar3 + 2 + (uint)*(ushort *)(iVar3 + 2 + iVar11 * 4) * 4) + 1;
      if ((int)uVar18 < (int)uVar8) {
        local_1c = local_1c + 1;
        uVar8 = uVar18;
      }
      *(short *)(iVar3 + 2 + iVar11 * 4) = (short)uVar8;
      if (iVar11 <= iVar4) {
        psVar12 = (short *)((int)piVar7 + uVar8 * 2 + 0xb30);
        *psVar12 = *psVar12 + 1;
        iVar17 = 0;
        if (iVar6 <= iVar11) {
          iVar17 = *(int *)(iVar5 + (iVar11 - iVar6) * 4);
        }
        uVar16 = (uint)*(ushort *)(iVar3 + iVar11 * 4);
        piVar7[0x5a7] = piVar7[0x5a7] + (uVar8 + iVar17) * uVar16;
        if (iVar9 != 0) {
          piVar7[0x5a8] =
               piVar7[0x5a8] + ((uint)*(ushort *)(iVar9 + 2 + iVar11 * 4) + iVar17) * uVar16;
        }
      }
      param_1 = param_1 + 1;
      local_14 = local_14 + -1;
    } while (local_14 != 0);
    if (local_1c != 0) {
      do {
        iVar9 = uVar18 - 1;
        psVar12 = (short *)((int)piVar7 + iVar9 * 2 + 0xb30);
        sVar2 = *(short *)((int)piVar7 + iVar9 * 2 + 0xb30);
        while (sVar2 == 0) {
          psVar12 = psVar12 + -1;
          iVar9 = iVar9 + -1;
          sVar2 = *psVar12;
        }
        psVar12 = (short *)((int)piVar7 + iVar9 * 2 + 0xb30);
        *psVar12 = *psVar12 + -1;
        psVar12 = (short *)((int)piVar7 + iVar9 * 2 + 0xb32);
        *psVar12 = *psVar12 + 2;
        psVar12 = (short *)((int)piVar7 + uVar18 * 2 + 0xb30);
        *psVar12 = *psVar12 + -1;
        local_1c = local_1c + -2;
      } while (0 < local_1c);
      if (uVar18 != 0) {
        puVar13 = (ushort *)((int)piVar7 + uVar18 * 2 + 0xb30);
        param_2 = piVar15;
        do {
          piVar10 = (int *)(uint)*puVar13;
          if (piVar10 != (int *)0x0) {
            piVar14 = piVar7 + (int)(piVar15 + 0xb5);
            param_1 = piVar10;
            do {
              iVar9 = piVar14[-1];
              piVar15 = (int *)((int)param_2 + -1);
              piVar14 = piVar14 + -1;
              if (iVar9 <= iVar4) {
                puVar1 = (ushort *)(iVar3 + 2 + iVar9 * 4);
                uVar8 = (uint)*puVar1;
                if (uVar8 != uVar18) {
                  piVar7[0x5a7] =
                       piVar7[0x5a7] + (uVar18 - uVar8) * (uint)*(ushort *)(iVar3 + iVar9 * 4);
                  *puVar1 = (ushort)uVar18;
                }
                piVar10 = (int *)((int)param_1 - 1);
                param_1 = piVar10;
              }
              param_2 = piVar15;
            } while (piVar10 != (int *)0x0);
          }
          uVar18 = uVar18 - 1;
          puVar13 = puVar13 + -1;
        } while (uVar18 != 0);
      }
    }
  }
  return;
}


// ==== FUN_00418cb0 @ 00418cb0 ====

void __cdecl FUN_00418cb0(int *param_1)

{
  int iVar1;
  
  FUN_00418d20((int)param_1,(int)(param_1 + 0x22),param_1[0x2c4]);
  FUN_00418d20((int)param_1,(int)(param_1 + 0x25f),param_1[0x2c7]);
  FUN_00418770(param_1,param_1 + 0x2c9);
  iVar1 = 0x12;
  do {
    if (*(short *)((int)param_1 + (uint)(byte)(&DAT_0041ed30)[iVar1] * 4 + 0xa72) != 0) break;
    iVar1 = iVar1 + -1;
  } while (2 < iVar1);
  param_1[0x5a7] = param_1[0x5a7] + iVar1 * 3 + 0x11;
  return;
}


// ==== FUN_00418d20 @ 00418d20 ====

void __cdecl FUN_00418d20(int param_1,int param_2,int param_3)

{
  short *psVar1;
  ushort uVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  ushort *puVar6;
  int iVar7;
  int iVar8;
  uint local_4;
  
  uVar2 = *(ushort *)(param_2 + 2);
  iVar8 = 0;
  local_4 = 0xffffffff;
  iVar5 = 7;
  iVar7 = 4;
  if (uVar2 == 0) {
    iVar5 = 0x8a;
    iVar7 = 3;
  }
  *(undefined2 *)(param_2 + 6 + param_3 * 4) = 0xffff;
  if (-1 < param_3) {
    puVar6 = (ushort *)(param_2 + 6);
    uVar3 = (uint)uVar2;
    param_2 = param_3 + 1;
    do {
      uVar4 = (uint)*puVar6;
      iVar8 = iVar8 + 1;
      if ((iVar5 <= iVar8) || (uVar3 != uVar4)) {
        if (iVar8 < iVar7) {
          psVar1 = (short *)(param_1 + 0xa70 + uVar3 * 4);
          *psVar1 = *psVar1 + (short)iVar8;
        }
        else if (uVar3 == 0) {
          if (iVar8 < 0xb) {
            *(short *)(param_1 + 0xab4) = *(short *)(param_1 + 0xab4) + 1;
          }
          else {
            *(short *)(param_1 + 0xab8) = *(short *)(param_1 + 0xab8) + 1;
          }
        }
        else {
          if (uVar3 != local_4) {
            psVar1 = (short *)(param_1 + 0xa70 + uVar3 * 4);
            *psVar1 = *psVar1 + 1;
          }
          *(short *)(param_1 + 0xab0) = *(short *)(param_1 + 0xab0) + 1;
        }
        iVar8 = 0;
        local_4 = uVar3;
        if (uVar4 == 0) {
          iVar5 = 0x8a;
          iVar7 = 3;
        }
        else if (uVar3 == uVar4) {
          iVar5 = 6;
          iVar7 = 3;
        }
        else {
          iVar5 = 7;
          iVar7 = 4;
        }
      }
      puVar6 = puVar6 + 2;
      param_2 = param_2 + -1;
      uVar3 = uVar4;
    } while (param_2 != 0);
  }
  return;
}


// ==== FUN_00418e10 @ 00418e10 ====

void __cdecl FUN_00418e10(int param_1,int param_2,int param_3,int param_4)

{
  ushort uVar1;
  int iVar2;
  int iVar3;
  
  iVar2 = *(int *)(param_1 + 0x16b4);
  if (iVar2 < 0xc) {
    *(ushort *)(param_1 + 0x16b0) =
         *(ushort *)(param_1 + 0x16b0) | (ushort)(param_2 + -0x101 << ((byte)iVar2 & 0x1f));
    *(int *)(param_1 + 0x16b4) = iVar2 + 5;
  }
  else {
    *(ushort *)(param_1 + 0x16b0) =
         *(ushort *)(param_1 + 0x16b0) | (ushort)(param_2 + -0x101 << ((byte)iVar2 & 0x1f));
    *(undefined1 *)(*(int *)(param_1 + 0x10) + *(int *)(param_1 + 8)) =
         *(undefined1 *)(param_1 + 0x16b0);
    iVar2 = *(int *)(param_1 + 0x10) + 1;
    *(int *)(param_1 + 0x10) = iVar2;
    *(undefined1 *)(iVar2 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
    iVar2 = *(int *)(param_1 + 0x16b4);
    *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
    *(int *)(param_1 + 0x16b4) = iVar2 + -0xb;
    *(ushort *)(param_1 + 0x16b0) = (ushort)(param_2 + -0x101) >> (0x10U - (char)iVar2 & 0x1f);
  }
  iVar2 = *(int *)(param_1 + 0x16b4);
  if (iVar2 < 0xc) {
    *(ushort *)(param_1 + 0x16b0) =
         *(ushort *)(param_1 + 0x16b0) | (ushort)(param_3 + -1 << ((byte)iVar2 & 0x1f));
    *(int *)(param_1 + 0x16b4) = iVar2 + 5;
  }
  else {
    *(ushort *)(param_1 + 0x16b0) =
         *(ushort *)(param_1 + 0x16b0) | (ushort)(param_3 + -1 << ((byte)iVar2 & 0x1f));
    *(undefined1 *)(*(int *)(param_1 + 0x10) + *(int *)(param_1 + 8)) =
         *(undefined1 *)(param_1 + 0x16b0);
    iVar2 = *(int *)(param_1 + 0x10) + 1;
    *(int *)(param_1 + 0x10) = iVar2;
    *(undefined1 *)(iVar2 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
    iVar2 = *(int *)(param_1 + 0x16b4);
    *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
    *(int *)(param_1 + 0x16b4) = iVar2 + -0xb;
    *(ushort *)(param_1 + 0x16b0) = (ushort)(param_3 + -1) >> (0x10U - (char)iVar2 & 0x1f);
  }
  iVar3 = *(int *)(param_1 + 0x16b4);
  iVar2 = param_4 + -4;
  if (iVar3 < 0xd) {
    *(ushort *)(param_1 + 0x16b0) =
         *(ushort *)(param_1 + 0x16b0) | (ushort)(iVar2 << ((byte)iVar3 & 0x1f));
    *(int *)(param_1 + 0x16b4) = iVar3 + 4;
  }
  else {
    *(ushort *)(param_1 + 0x16b0) =
         *(ushort *)(param_1 + 0x16b0) | (ushort)(iVar2 << ((byte)iVar3 & 0x1f));
    *(undefined1 *)(*(int *)(param_1 + 0x10) + *(int *)(param_1 + 8)) =
         *(undefined1 *)(param_1 + 0x16b0);
    iVar3 = *(int *)(param_1 + 0x10) + 1;
    *(int *)(param_1 + 0x10) = iVar3;
    *(undefined1 *)(iVar3 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
    iVar3 = *(int *)(param_1 + 0x16b4);
    *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
    *(int *)(param_1 + 0x16b4) = iVar3 + -0xc;
    *(ushort *)(param_1 + 0x16b0) = (ushort)iVar2 >> (0x10U - (char)iVar3 & 0x1f);
  }
  iVar2 = 0;
  if (0 < param_4) {
    do {
      iVar3 = *(int *)(param_1 + 0x16b4);
      if (iVar3 < 0xe) {
        *(ushort *)(param_1 + 0x16b0) =
             *(ushort *)(param_1 + 0x16b0) |
             *(short *)(param_1 + 0xa72 + (uint)(byte)(&DAT_0041ed30)[iVar2] * 4) <<
             ((byte)iVar3 & 0x1f);
        *(int *)(param_1 + 0x16b4) = iVar3 + 3;
      }
      else {
        uVar1 = *(ushort *)(param_1 + 0xa72 + (uint)(byte)(&DAT_0041ed30)[iVar2] * 4);
        *(ushort *)(param_1 + 0x16b0) =
             *(ushort *)(param_1 + 0x16b0) | uVar1 << ((byte)iVar3 & 0x1f);
        *(undefined1 *)(*(int *)(param_1 + 0x10) + *(int *)(param_1 + 8)) =
             *(undefined1 *)(param_1 + 0x16b0);
        iVar3 = *(int *)(param_1 + 0x10) + 1;
        *(int *)(param_1 + 0x10) = iVar3;
        *(undefined1 *)(iVar3 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
        iVar3 = *(int *)(param_1 + 0x16b4);
        *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
        *(int *)(param_1 + 0x16b4) = iVar3 + -0xd;
        *(ushort *)(param_1 + 0x16b0) = uVar1 >> (0x10U - (char)iVar3 & 0x1f);
      }
      iVar2 = iVar2 + 1;
    } while (iVar2 < param_4);
  }
  FUN_00419080(param_1,param_1 + 0x88,(ushort *)(param_2 + -1));
  FUN_00419080(param_1,param_1 + 0x97c,(ushort *)(param_3 + -1));
  return;
}


// ==== FUN_00419080 @ 00419080 ====

void __cdecl FUN_00419080(int param_1,int param_2,ushort *param_3)

{
  ushort uVar1;
  int iVar2;
  int iVar3;
  int iVar4;
  uint uVar5;
  uint uVar6;
  int iVar7;
  uint uVar8;
  uint local_8;
  int local_4;
  
  local_8 = 0xffffffff;
  iVar2 = 7;
  iVar7 = 4;
  if (*(ushort *)(param_2 + 2) == 0) {
    iVar2 = 0x8a;
    iVar7 = 3;
  }
  if (-1 < (int)param_3) {
    local_4 = (int)param_3 + 1;
    iVar3 = 0;
    uVar5 = (uint)*(ushort *)(param_2 + 2);
    param_3 = (ushort *)(param_2 + 6);
    do {
      iVar4 = iVar3 + 1;
      uVar6 = (uint)*param_3;
      if ((iVar2 <= iVar4) || (uVar5 != uVar6)) {
        if (iVar4 < iVar7) {
          do {
            iVar2 = *(int *)(param_1 + 0x16b4);
            uVar8 = (uint)*(ushort *)(param_1 + 0xa72 + uVar5 * 4);
            if ((int)(0x10 - uVar8) < iVar2) {
              uVar1 = *(ushort *)(param_1 + 0xa70 + uVar5 * 4);
              *(ushort *)(param_1 + 0x16b0) =
                   *(ushort *)(param_1 + 0x16b0) | uVar1 << ((byte)iVar2 & 0x1f);
              *(undefined1 *)(*(int *)(param_1 + 8) + *(int *)(param_1 + 0x10)) =
                   *(undefined1 *)(param_1 + 0x16b0);
              iVar2 = *(int *)(param_1 + 0x10) + 1;
              *(int *)(param_1 + 0x10) = iVar2;
              *(undefined1 *)(iVar2 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
              *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
              *(ushort *)(param_1 + 0x16b0) =
                   uVar1 >> (0x10U - (char)*(int *)(param_1 + 0x16b4) & 0x1f);
              *(uint *)(param_1 + 0x16b4) = *(int *)(param_1 + 0x16b4) + -0x10 + uVar8;
            }
            else {
              *(ushort *)(param_1 + 0x16b0) =
                   *(ushort *)(param_1 + 0x16b0) |
                   *(short *)(param_1 + 0xa70 + uVar5 * 4) << ((byte)iVar2 & 0x1f);
              *(uint *)(param_1 + 0x16b4) = iVar2 + uVar8;
            }
            iVar4 = iVar4 + -1;
          } while (iVar4 != 0);
        }
        else if (uVar5 == 0) {
          if (iVar4 < 0xb) {
            iVar2 = *(int *)(param_1 + 0x16b4);
            uVar8 = (uint)*(ushort *)(param_1 + 0xab6);
            if ((int)(0x10 - uVar8) < iVar2) {
              uVar1 = *(ushort *)(param_1 + 0xab4);
              *(ushort *)(param_1 + 0x16b0) =
                   *(ushort *)(param_1 + 0x16b0) | uVar1 << ((byte)iVar2 & 0x1f);
              *(undefined1 *)(*(int *)(param_1 + 8) + *(int *)(param_1 + 0x10)) =
                   *(undefined1 *)(param_1 + 0x16b0);
              iVar2 = *(int *)(param_1 + 0x10) + 1;
              *(int *)(param_1 + 0x10) = iVar2;
              *(undefined1 *)(iVar2 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
              *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
              *(ushort *)(param_1 + 0x16b0) =
                   uVar1 >> (0x10U - (char)*(int *)(param_1 + 0x16b4) & 0x1f);
              *(uint *)(param_1 + 0x16b4) = *(int *)(param_1 + 0x16b4) + -0x10 + uVar8;
            }
            else {
              *(ushort *)(param_1 + 0x16b0) =
                   *(ushort *)(param_1 + 0x16b0) |
                   *(short *)(param_1 + 0xab4) << ((byte)iVar2 & 0x1f);
              *(uint *)(param_1 + 0x16b4) = iVar2 + uVar8;
            }
            iVar2 = *(int *)(param_1 + 0x16b4);
            if (iVar2 < 0xe) {
              *(ushort *)(param_1 + 0x16b0) =
                   *(ushort *)(param_1 + 0x16b0) | (ushort)(iVar3 + -2 << ((byte)iVar2 & 0x1f));
              iVar2 = iVar2 + 3;
LAB_00419599:
              *(int *)(param_1 + 0x16b4) = iVar2;
            }
            else {
              *(ushort *)(param_1 + 0x16b0) =
                   *(ushort *)(param_1 + 0x16b0) | (ushort)(iVar3 + -2 << ((byte)iVar2 & 0x1f));
              *(undefined1 *)(*(int *)(param_1 + 8) + *(int *)(param_1 + 0x10)) =
                   *(undefined1 *)(param_1 + 0x16b0);
              iVar2 = *(int *)(param_1 + 0x10) + 1;
              *(int *)(param_1 + 0x10) = iVar2;
              *(undefined1 *)(iVar2 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
              iVar2 = *(int *)(param_1 + 0x16b4);
              *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
              *(int *)(param_1 + 0x16b4) = iVar2 + -0xd;
              *(ushort *)(param_1 + 0x16b0) = (ushort)(iVar3 + -2) >> (0x10U - (char)iVar2 & 0x1f);
            }
          }
          else {
            iVar2 = *(int *)(param_1 + 0x16b4);
            uVar8 = (uint)*(ushort *)(param_1 + 0xaba);
            if ((int)(0x10 - uVar8) < iVar2) {
              uVar1 = *(ushort *)(param_1 + 0xab8);
              *(ushort *)(param_1 + 0x16b0) =
                   *(ushort *)(param_1 + 0x16b0) | uVar1 << ((byte)iVar2 & 0x1f);
              *(undefined1 *)(*(int *)(param_1 + 8) + *(int *)(param_1 + 0x10)) =
                   *(undefined1 *)(param_1 + 0x16b0);
              iVar2 = *(int *)(param_1 + 0x10) + 1;
              *(int *)(param_1 + 0x10) = iVar2;
              *(undefined1 *)(iVar2 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
              *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
              *(ushort *)(param_1 + 0x16b0) =
                   uVar1 >> (0x10U - (char)*(int *)(param_1 + 0x16b4) & 0x1f);
              *(uint *)(param_1 + 0x16b4) = *(int *)(param_1 + 0x16b4) + -0x10 + uVar8;
            }
            else {
              *(ushort *)(param_1 + 0x16b0) =
                   *(ushort *)(param_1 + 0x16b0) |
                   *(short *)(param_1 + 0xab8) << ((byte)iVar2 & 0x1f);
              *(uint *)(param_1 + 0x16b4) = iVar2 + uVar8;
            }
            iVar2 = *(int *)(param_1 + 0x16b4);
            if (iVar2 < 10) {
              *(ushort *)(param_1 + 0x16b0) =
                   *(ushort *)(param_1 + 0x16b0) | (ushort)(iVar3 + -10 << ((byte)iVar2 & 0x1f));
              iVar2 = iVar2 + 7;
              goto LAB_00419599;
            }
            *(ushort *)(param_1 + 0x16b0) =
                 *(ushort *)(param_1 + 0x16b0) | (ushort)(iVar3 + -10 << ((byte)iVar2 & 0x1f));
            *(undefined1 *)(*(int *)(param_1 + 8) + *(int *)(param_1 + 0x10)) =
                 *(undefined1 *)(param_1 + 0x16b0);
            iVar2 = *(int *)(param_1 + 0x10) + 1;
            *(int *)(param_1 + 0x10) = iVar2;
            *(undefined1 *)(iVar2 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
            iVar2 = *(int *)(param_1 + 0x16b4);
            *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
            *(int *)(param_1 + 0x16b4) = iVar2 + -9;
            *(ushort *)(param_1 + 0x16b0) = (ushort)(iVar3 + -10) >> (0x10U - (char)iVar2 & 0x1f);
          }
        }
        else {
          if (uVar5 != local_8) {
            iVar2 = *(int *)(param_1 + 0x16b4);
            uVar8 = (uint)*(ushort *)(param_1 + 0xa72 + uVar5 * 4);
            iVar4 = iVar3;
            if ((int)(0x10 - uVar8) < iVar2) {
              uVar1 = *(ushort *)(param_1 + 0xa70 + uVar5 * 4);
              *(ushort *)(param_1 + 0x16b0) =
                   *(ushort *)(param_1 + 0x16b0) | uVar1 << ((byte)iVar2 & 0x1f);
              *(undefined1 *)(*(int *)(param_1 + 8) + *(int *)(param_1 + 0x10)) =
                   *(undefined1 *)(param_1 + 0x16b0);
              iVar2 = *(int *)(param_1 + 0x10) + 1;
              *(int *)(param_1 + 0x10) = iVar2;
              *(undefined1 *)(iVar2 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
              *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
              *(ushort *)(param_1 + 0x16b0) =
                   uVar1 >> (0x10U - (char)*(int *)(param_1 + 0x16b4) & 0x1f);
              *(uint *)(param_1 + 0x16b4) = *(int *)(param_1 + 0x16b4) + -0x10 + uVar8;
            }
            else {
              *(ushort *)(param_1 + 0x16b0) =
                   *(ushort *)(param_1 + 0x16b0) |
                   *(short *)(param_1 + 0xa70 + uVar5 * 4) << ((byte)iVar2 & 0x1f);
              *(uint *)(param_1 + 0x16b4) = iVar2 + uVar8;
            }
          }
          iVar2 = *(int *)(param_1 + 0x16b4);
          uVar8 = (uint)*(ushort *)(param_1 + 0xab2);
          if ((int)(0x10 - uVar8) < iVar2) {
            uVar1 = *(ushort *)(param_1 + 0xab0);
            *(ushort *)(param_1 + 0x16b0) =
                 *(ushort *)(param_1 + 0x16b0) | uVar1 << ((byte)iVar2 & 0x1f);
            *(undefined1 *)(*(int *)(param_1 + 8) + *(int *)(param_1 + 0x10)) =
                 *(undefined1 *)(param_1 + 0x16b0);
            iVar2 = *(int *)(param_1 + 0x10) + 1;
            *(int *)(param_1 + 0x10) = iVar2;
            *(undefined1 *)(iVar2 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
            *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
            *(ushort *)(param_1 + 0x16b0) =
                 uVar1 >> (0x10U - (char)*(int *)(param_1 + 0x16b4) & 0x1f);
            *(uint *)(param_1 + 0x16b4) = *(int *)(param_1 + 0x16b4) + -0x10 + uVar8;
          }
          else {
            *(ushort *)(param_1 + 0x16b0) =
                 *(ushort *)(param_1 + 0x16b0) | *(short *)(param_1 + 0xab0) << ((byte)iVar2 & 0x1f)
            ;
            *(uint *)(param_1 + 0x16b4) = iVar2 + uVar8;
          }
          iVar2 = *(int *)(param_1 + 0x16b4);
          if (iVar2 < 0xf) {
            *(ushort *)(param_1 + 0x16b0) =
                 *(ushort *)(param_1 + 0x16b0) | (ushort)(iVar4 + -3 << ((byte)iVar2 & 0x1f));
            iVar2 = iVar2 + 2;
            goto LAB_00419599;
          }
          *(ushort *)(param_1 + 0x16b0) =
               *(ushort *)(param_1 + 0x16b0) | (ushort)(iVar4 + -3 << ((byte)iVar2 & 0x1f));
          *(undefined1 *)(*(int *)(param_1 + 8) + *(int *)(param_1 + 0x10)) =
               *(undefined1 *)(param_1 + 0x16b0);
          iVar2 = *(int *)(param_1 + 0x10) + 1;
          *(int *)(param_1 + 0x10) = iVar2;
          *(undefined1 *)(iVar2 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
          iVar2 = *(int *)(param_1 + 0x16b4);
          *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
          *(int *)(param_1 + 0x16b4) = iVar2 + -0xe;
          *(ushort *)(param_1 + 0x16b0) = (ushort)(iVar4 + -3) >> (0x10U - (char)iVar2 & 0x1f);
        }
        iVar4 = 0;
        local_8 = uVar5;
        if (uVar6 == 0) {
          iVar2 = 0x8a;
          iVar7 = 3;
        }
        else if (uVar5 == uVar6) {
          iVar2 = 6;
          iVar7 = 3;
        }
        else {
          iVar2 = 7;
          iVar7 = 4;
        }
      }
      param_3 = param_3 + 2;
      local_4 = local_4 + -1;
      iVar3 = iVar4;
      uVar5 = uVar6;
    } while (local_4 != 0);
  }
  return;
}


// ==== FUN_00419600 @ 00419600 ====

bool __cdecl FUN_00419600(int param_1,int param_2,int param_3)

{
  short *psVar1;
  byte bVar2;
  uint uVar3;
  int iVar4;
  int *piVar5;
  ushort *puVar6;
  uint uVar7;
  
  *(short *)(*(int *)(param_1 + 0x1698) + *(int *)(param_1 + 0x1694) * 2) = (short)param_2;
  *(char *)(*(int *)(param_1 + 0x168c) + *(int *)(param_1 + 0x1694)) = (char)param_3;
  *(int *)(param_1 + 0x1694) = *(int *)(param_1 + 0x1694) + 1;
  if (param_2 == 0) {
    psVar1 = (short *)(param_1 + 0x88 + param_3 * 4);
    *psVar1 = *psVar1 + 1;
  }
  else {
    *(int *)(param_1 + 0x16a8) = *(int *)(param_1 + 0x16a8) + 1;
    psVar1 = (short *)(param_1 + 0x48c + (uint)(byte)(&DAT_004200fc)[param_3] * 4);
    *psVar1 = *psVar1 + 1;
    if (param_2 - 1U < 0x100) {
      bVar2 = (&DAT_0042026f)[param_2];
    }
    else {
      bVar2 = (&DAT_00420370)[param_2 - 1U >> 7];
    }
    psVar1 = (short *)(param_1 + 0x97c + (uint)bVar2 * 4);
    *psVar1 = *psVar1 + 1;
  }
  if (2 < *(int *)(param_1 + 0x78)) {
    uVar3 = *(uint *)(param_1 + 0x1694);
    if ((uVar3 & 0xfff) == 0) {
      uVar7 = uVar3 * 8;
      piVar5 = &DAT_0041ec6c;
      puVar6 = (ushort *)(param_1 + 0x97c);
      do {
        iVar4 = *piVar5;
        piVar5 = piVar5 + 1;
        uVar7 = uVar7 + (iVar4 + 5) * (uint)*puVar6;
        puVar6 = puVar6 + 2;
      } while ((int)piVar5 < 0x41ece4);
      if ((*(uint *)(param_1 + 0x16a8) < uVar3 >> 1) &&
         ((uVar7 >> 2 & 0x3ffffffe) <
          (*(int *)(param_1 + 0x60) - *(int *)(param_1 + 0x50) & 0xfffffffeU))) {
        return true;
      }
    }
  }
  return *(int *)(param_1 + 0x1694) == *(int *)(param_1 + 0x1690) + -1;
}


// ==== FUN_00419730 @ 00419730 ====

void __cdecl FUN_00419730(int param_1,int param_2,int param_3)

{
  byte bVar1;
  ushort uVar2;
  uint uVar3;
  int iVar4;
  uint uVar5;
  int iVar6;
  int iVar7;
  uint uVar8;
  uint uVar9;
  uint uVar10;
  
  uVar3 = 0;
  if (*(int *)(param_1 + 0x1694) != 0) {
    do {
      uVar9 = (uint)*(ushort *)(*(int *)(param_1 + 0x1698) + uVar3 * 2);
      uVar10 = (uint)*(byte *)(uVar3 + *(int *)(param_1 + 0x168c));
      uVar3 = uVar3 + 1;
      if (uVar9 == 0) {
        uVar9 = (uint)*(ushort *)(param_2 + 2 + uVar10 * 4);
        iVar4 = *(int *)(param_1 + 0x16b4);
        if ((int)(0x10 - uVar9) < iVar4) {
          uVar2 = *(ushort *)(param_2 + uVar10 * 4);
          *(ushort *)(param_1 + 0x16b0) =
               *(ushort *)(param_1 + 0x16b0) | uVar2 << ((byte)iVar4 & 0x1f);
          *(undefined1 *)(*(int *)(param_1 + 8) + *(int *)(param_1 + 0x10)) =
               *(undefined1 *)(param_1 + 0x16b0);
          iVar6 = *(int *)(param_1 + 0x10) + 1;
          *(int *)(param_1 + 0x10) = iVar6;
          *(undefined1 *)(iVar6 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
          *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
          iVar4 = *(int *)(param_1 + 0x16b4) + -0x10 + uVar9;
          *(ushort *)(param_1 + 0x16b0) = uVar2 >> (0x10U - (char)*(int *)(param_1 + 0x16b4) & 0x1f)
          ;
        }
        else {
          *(ushort *)(param_1 + 0x16b0) =
               *(ushort *)(param_1 + 0x16b0) |
               *(short *)(param_2 + uVar10 * 4) << ((byte)iVar4 & 0x1f);
          iVar4 = iVar4 + uVar9;
        }
LAB_00419a9f:
        *(int *)(param_1 + 0x16b4) = iVar4;
      }
      else {
        uVar8 = (uint)(byte)(&DAT_004200fc)[uVar10];
        uVar5 = (uint)*(ushort *)(param_2 + 0x406 + uVar8 * 4);
        iVar6 = *(int *)(param_1 + 0x16b4);
        if ((int)(0x10 - uVar5) < iVar6) {
          uVar2 = *(ushort *)(param_2 + 0x404 + uVar8 * 4);
          *(ushort *)(param_1 + 0x16b0) =
               *(ushort *)(param_1 + 0x16b0) | uVar2 << ((byte)iVar6 & 0x1f);
          *(undefined1 *)(*(int *)(param_1 + 0x10) + *(int *)(param_1 + 8)) =
               *(undefined1 *)(param_1 + 0x16b0);
          iVar6 = *(int *)(param_1 + 0x10) + 1;
          *(int *)(param_1 + 0x10) = iVar6;
          *(undefined1 *)(*(int *)(param_1 + 8) + iVar6) = *(undefined1 *)(param_1 + 0x16b1);
          *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
          *(ushort *)(param_1 + 0x16b0) = uVar2 >> (0x10U - (char)*(int *)(param_1 + 0x16b4) & 0x1f)
          ;
          *(uint *)(param_1 + 0x16b4) = *(int *)(param_1 + 0x16b4) + -0x10 + uVar5;
        }
        else {
          *(ushort *)(param_1 + 0x16b0) =
               *(ushort *)(param_1 + 0x16b0) |
               *(short *)(param_2 + 0x404 + uVar8 * 4) << ((byte)iVar6 & 0x1f);
          *(uint *)(param_1 + 0x16b4) = iVar6 + uVar5;
        }
        iVar6 = *(int *)(&DAT_0041ebf8 + uVar8 * 4);
        if (iVar6 != 0) {
          iVar7 = uVar10 - *(int *)(&DAT_004201fc + uVar8 * 4);
          iVar4 = *(int *)(param_1 + 0x16b4);
          if (0x10 - iVar6 < iVar4) {
            *(ushort *)(param_1 + 0x16b0) =
                 *(ushort *)(param_1 + 0x16b0) | (ushort)(iVar7 << ((byte)iVar4 & 0x1f));
            *(undefined1 *)(*(int *)(param_1 + 0x10) + *(int *)(param_1 + 8)) =
                 *(undefined1 *)(param_1 + 0x16b0);
            iVar4 = *(int *)(param_1 + 0x10) + 1;
            *(int *)(param_1 + 0x10) = iVar4;
            *(undefined1 *)(*(int *)(param_1 + 8) + iVar4) = *(undefined1 *)(param_1 + 0x16b1);
            *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
            *(ushort *)(param_1 + 0x16b0) =
                 (ushort)iVar7 >> (0x10U - (char)*(int *)(param_1 + 0x16b4) & 0x1f);
            *(int *)(param_1 + 0x16b4) = *(int *)(param_1 + 0x16b4) + -0x10 + iVar6;
          }
          else {
            *(ushort *)(param_1 + 0x16b0) =
                 *(ushort *)(param_1 + 0x16b0) | (ushort)(iVar7 << ((byte)iVar4 & 0x1f));
            *(int *)(param_1 + 0x16b4) = iVar4 + iVar6;
          }
        }
        uVar10 = uVar9 - 1;
        if (uVar10 < 0x100) {
          bVar1 = (&DAT_0042026f)[uVar9];
        }
        else {
          bVar1 = (&DAT_00420370)[uVar10 >> 7];
        }
        uVar9 = (uint)bVar1;
        iVar6 = *(int *)(param_1 + 0x16b4);
        uVar5 = (uint)*(ushort *)(param_3 + 2 + uVar9 * 4);
        if ((int)(0x10 - uVar5) < iVar6) {
          uVar2 = *(ushort *)(param_3 + uVar9 * 4);
          *(ushort *)(param_1 + 0x16b0) =
               *(ushort *)(param_1 + 0x16b0) | uVar2 << ((byte)iVar6 & 0x1f);
          *(undefined1 *)(*(int *)(param_1 + 0x10) + *(int *)(param_1 + 8)) =
               *(undefined1 *)(param_1 + 0x16b0);
          iVar6 = *(int *)(param_1 + 0x10) + 1;
          *(int *)(param_1 + 0x10) = iVar6;
          *(undefined1 *)(*(int *)(param_1 + 8) + iVar6) = *(undefined1 *)(param_1 + 0x16b1);
          *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
          *(ushort *)(param_1 + 0x16b0) = uVar2 >> (0x10U - (char)*(int *)(param_1 + 0x16b4) & 0x1f)
          ;
          *(uint *)(param_1 + 0x16b4) = *(int *)(param_1 + 0x16b4) + -0x10 + uVar5;
        }
        else {
          *(ushort *)(param_1 + 0x16b0) =
               *(ushort *)(param_1 + 0x16b0) |
               *(short *)(param_3 + uVar9 * 4) << ((byte)iVar6 & 0x1f);
          *(uint *)(param_1 + 0x16b4) = iVar6 + uVar5;
        }
        iVar6 = (&DAT_0041ec6c)[uVar9];
        if (iVar6 != 0) {
          iVar7 = uVar10 - *(int *)(&DAT_00420968 + uVar9 * 4);
          iVar4 = *(int *)(param_1 + 0x16b4);
          if (iVar4 <= 0x10 - iVar6) {
            *(ushort *)(param_1 + 0x16b0) =
                 *(ushort *)(param_1 + 0x16b0) | (ushort)(iVar7 << ((byte)iVar4 & 0x1f));
            iVar4 = iVar4 + iVar6;
            goto LAB_00419a9f;
          }
          *(ushort *)(param_1 + 0x16b0) =
               *(ushort *)(param_1 + 0x16b0) | (ushort)(iVar7 << ((byte)iVar4 & 0x1f));
          *(undefined1 *)(*(int *)(param_1 + 8) + *(int *)(param_1 + 0x10)) =
               *(undefined1 *)(param_1 + 0x16b0);
          iVar4 = *(int *)(param_1 + 0x10) + 1;
          *(int *)(param_1 + 0x10) = iVar4;
          *(undefined1 *)(iVar4 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
          iVar4 = *(int *)(param_1 + 0x16b4);
          *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
          *(int *)(param_1 + 0x16b4) = iVar4 + -0x10 + iVar6;
          *(ushort *)(param_1 + 0x16b0) = (ushort)iVar7 >> (0x10U - (char)iVar4 & 0x1f);
        }
      }
    } while (uVar3 < *(uint *)(param_1 + 0x1694));
  }
  iVar6 = *(int *)(param_1 + 0x16b4);
  uVar3 = (uint)*(ushort *)(param_2 + 0x402);
  if ((int)(0x10 - uVar3) < iVar6) {
    uVar2 = *(ushort *)(param_2 + 0x400);
    *(ushort *)(param_1 + 0x16b0) = *(ushort *)(param_1 + 0x16b0) | uVar2 << ((byte)iVar6 & 0x1f);
    *(undefined1 *)(*(int *)(param_1 + 8) + *(int *)(param_1 + 0x10)) =
         *(undefined1 *)(param_1 + 0x16b0);
    iVar6 = *(int *)(param_1 + 0x10) + 1;
    *(int *)(param_1 + 0x10) = iVar6;
    *(undefined1 *)(iVar6 + *(int *)(param_1 + 8)) = *(undefined1 *)(param_1 + 0x16b1);
    *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
    *(ushort *)(param_1 + 0x16b0) = uVar2 >> (0x10U - (char)*(int *)(param_1 + 0x16b4) & 0x1f);
    *(uint *)(param_1 + 0x16b4) = *(int *)(param_1 + 0x16b4) + -0x10 + uVar3;
  }
  else {
    *(ushort *)(param_1 + 0x16b0) =
         *(ushort *)(param_1 + 0x16b0) | *(short *)(param_2 + 0x400) << ((byte)iVar6 & 0x1f);
    *(uint *)(param_1 + 0x16b4) = iVar6 + uVar3;
  }
  *(uint *)(param_1 + 0x16ac) = (uint)*(ushort *)(param_2 + 0x402);
  return;
}


// ==== FUN_00419b70 @ 00419b70 ====

void __cdecl FUN_00419b70(int param_1)

{
  ushort uVar1;
  ushort *puVar2;
  int iVar3;
  uint uVar4;
  uint uVar5;
  
  uVar5 = 0;
  uVar4 = 0;
  puVar2 = (ushort *)(param_1 + 0x88);
  iVar3 = 7;
  do {
    uVar1 = *puVar2;
    puVar2 = puVar2 + 2;
    uVar4 = uVar4 + uVar1;
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  puVar2 = (ushort *)(param_1 + 0xa4);
  iVar3 = 0x79;
  do {
    uVar1 = *puVar2;
    puVar2 = puVar2 + 2;
    uVar5 = uVar5 + uVar1;
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  puVar2 = (ushort *)(param_1 + 0x288);
  iVar3 = 0x80;
  do {
    uVar1 = *puVar2;
    puVar2 = puVar2 + 2;
    uVar4 = uVar4 + uVar1;
    iVar3 = iVar3 + -1;
  } while (iVar3 != 0);
  *(bool *)(param_1 + 0x18) = uVar4 <= uVar5 >> 2;
  return;
}


// ==== FUN_00419bf0 @ 00419bf0 ====

uint __cdecl FUN_00419bf0(uint param_1,int param_2)

{
  uint uVar1;
  uint uVar2;
  uint uVar3;
  
  uVar1 = 0;
  do {
    uVar2 = uVar1;
    uVar3 = param_1 & 1;
    param_1 = param_1 >> 1;
    param_2 = param_2 + -1;
    uVar1 = (uVar2 | uVar3) << 1;
  } while (0 < param_2);
  return uVar2 & 0x7fffffff | uVar3;
}


// ==== FUN_00419ca0 @ 00419ca0 ====

void __cdecl FUN_00419ca0(int param_1)

{
  int iVar1;
  
  if (8 < *(int *)(param_1 + 0x16b4)) {
    *(undefined1 *)(*(int *)(param_1 + 8) + *(int *)(param_1 + 0x10)) =
         *(undefined1 *)(param_1 + 0x16b0);
    iVar1 = *(int *)(param_1 + 0x10) + 1;
    *(int *)(param_1 + 0x10) = iVar1;
    *(undefined1 *)(*(int *)(param_1 + 8) + iVar1) = *(undefined1 *)(param_1 + 0x16b1);
    *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
    *(undefined2 *)(param_1 + 0x16b0) = 0;
    *(undefined4 *)(param_1 + 0x16b4) = 0;
    return;
  }
  if (0 < *(int *)(param_1 + 0x16b4)) {
    *(undefined1 *)(*(int *)(param_1 + 8) + *(int *)(param_1 + 0x10)) =
         *(undefined1 *)(param_1 + 0x16b0);
    *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
  }
  *(undefined2 *)(param_1 + 0x16b0) = 0;
  *(undefined4 *)(param_1 + 0x16b4) = 0;
  return;
}


// ==== FUN_00419d20 @ 00419d20 ====

void __cdecl FUN_00419d20(int param_1,undefined1 *param_2,int param_3,int param_4)

{
  byte bVar1;
  int iVar2;
  
  FUN_00419ca0(param_1);
  *(undefined4 *)(param_1 + 0x16ac) = 8;
  if (param_4 != 0) {
    *(byte *)(*(int *)(param_1 + 0x10) + *(int *)(param_1 + 8)) = (byte)param_3;
    iVar2 = *(int *)(param_1 + 0x10) + 1;
    *(int *)(param_1 + 0x10) = iVar2;
    bVar1 = (byte)((uint)param_3 >> 8);
    *(byte *)(iVar2 + *(int *)(param_1 + 8)) = bVar1;
    iVar2 = *(int *)(param_1 + 0x10) + 1;
    *(int *)(param_1 + 0x10) = iVar2;
    *(byte *)(iVar2 + *(int *)(param_1 + 8)) = ~(byte)param_3;
    iVar2 = *(int *)(param_1 + 0x10) + 1;
    *(int *)(param_1 + 0x10) = iVar2;
    *(byte *)(iVar2 + *(int *)(param_1 + 8)) = ~bVar1;
    *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
  }
  for (; param_3 != 0; param_3 = param_3 + -1) {
    *(undefined1 *)(*(int *)(param_1 + 0x10) + *(int *)(param_1 + 8)) = *param_2;
    param_2 = param_2 + 1;
    *(int *)(param_1 + 0x10) = *(int *)(param_1 + 0x10) + 1;
  }
  return;
}


// ==== FUN_00419dc0 @ 00419dc0 ====

void __cdecl FUN_00419dc0(int *param_1,int param_2,int *param_3)

{
  int iVar1;
  
  if (param_1[0xd] != 0) {
    *param_3 = param_1[0xe];
  }
  if ((*param_1 == 4) || (*param_1 == 5)) {
    (**(code **)(param_2 + 0x24))(*(undefined4 *)(param_2 + 0x28),param_1[3]);
  }
  if (*param_1 == 6) {
    FUN_0041bbc0(param_1[3],param_2);
    FUN_0041b3b0(param_1[2],param_2);
    FUN_0041b3b0(param_1[1],param_2);
  }
  *param_1 = 0;
  param_1[0xc] = param_1[9];
  param_1[0xb] = param_1[9];
  param_1[7] = 0;
  param_1[8] = 0;
  if ((code *)param_1[0xd] != (code *)0x0) {
    iVar1 = (*(code *)param_1[0xd])(0,0,0);
    param_1[0xe] = iVar1;
    *(int *)(param_2 + 0x30) = iVar1;
  }
  return;
}


// ==== FUN_00419e60 @ 00419e60 ====

int * __cdecl FUN_00419e60(int param_1,int param_2,int param_3)

{
  int *piVar1;
  int iVar2;
  
  piVar1 = (int *)(**(code **)(param_1 + 0x20))(*(undefined4 *)(param_1 + 0x28),1,0x3c);
  if (piVar1 == (int *)0x0) {
    return (int *)0x0;
  }
  iVar2 = (**(code **)(param_1 + 0x20))(*(undefined4 *)(param_1 + 0x28),1,param_3);
  piVar1[9] = iVar2;
  if (iVar2 == 0) {
    (**(code **)(param_1 + 0x24))(*(undefined4 *)(param_1 + 0x28),piVar1);
    return (int *)0x0;
  }
  piVar1[10] = iVar2 + param_3;
  piVar1[0xd] = param_2;
  *piVar1 = 0;
  FUN_00419dc0(piVar1,param_1,piVar1 + 0xe);
  return piVar1;
}


// ==== FUN_00419ed0 @ 00419ed0 ====

void __cdecl FUN_00419ed0(uint *param_1,int *param_2,int param_3)

{
  byte bVar1;
  int iVar2;
  uint *puVar3;
  uint uVar4;
  int iVar5;
  undefined4 uVar6;
  uint *puVar7;
  uint *puVar8;
  uint *puVar9;
  uint uVar10;
  uint local_30;
  uint *local_2c;
  uint local_28;
  uint local_24;
  uint local_20;
  uint local_1c;
  undefined4 local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  uint *local_8;
  uint local_4;
  
  puVar3 = param_1;
  local_2c = (uint *)*param_2;
  local_30 = param_2[1];
  local_28 = param_1[8];
  puVar7 = (uint *)param_1[7];
  puVar8 = (uint *)param_1[0xc];
  if (puVar8 < (uint *)param_1[0xb]) {
    local_24 = (int)param_1[0xb] + (-1 - (int)puVar8);
    param_1 = puVar8;
  }
  else {
    local_24 = param_1[10] - (int)puVar8;
    param_1 = puVar8;
  }
switchD_00419f81_default:
  uVar10 = local_28;
  switch(*puVar3) {
  case 0:
    goto switchD_00419f1d_caseD_0;
  case 1:
    for (; puVar7 < (uint *)0x20; puVar7 = puVar7 + 2) {
      if (local_30 == 0) {
        puVar3[8] = uVar10;
        puVar3[7] = (uint)puVar7;
        iVar5 = *param_2;
        param_2[1] = 0;
        *param_2 = (int)local_2c;
        param_2[2] = (int)((int)local_2c + (param_2[2] - iVar5));
        puVar3[0xc] = (uint)param_1;
        FUN_0041bbe0((int)puVar3,(int)param_2,param_3);
        return;
      }
      param_3 = 0;
      local_30 = local_30 - 1;
      uVar10 = uVar10 | (uint)(byte)*local_2c << ((byte)puVar7 & 0x1f);
      local_2c = (uint *)((int)local_2c + 1);
    }
    uVar4 = uVar10 & 0xffff;
    if (~uVar10 >> 0x10 != uVar4) {
      *puVar3 = 9;
      param_2[6] = (int)s_invalid_stored_block_lengths_0041ee18;
      puVar3[8] = uVar10;
      puVar3[7] = (uint)puVar7;
      iVar5 = *param_2;
      *param_2 = (int)local_2c;
      param_2[1] = local_30;
      param_2[2] = (int)((int)local_2c + (param_2[2] - iVar5));
      puVar3[0xc] = (uint)param_1;
      FUN_0041bbe0((int)puVar3,(int)param_2,-3);
      return;
    }
    puVar7 = (uint *)0x0;
    puVar3[1] = uVar4;
    local_28 = 0;
    if (uVar4 != 0) {
      *puVar3 = 2;
      goto switchD_00419f81_default;
    }
    break;
  case 2:
    if (local_30 == 0) {
      puVar3[8] = local_28;
      puVar3[7] = (uint)puVar7;
      iVar5 = *param_2;
      *param_2 = (int)local_2c;
      param_2[1] = 0;
      param_2[2] = (int)((int)local_2c + (param_2[2] - iVar5));
      puVar3[0xc] = (uint)param_1;
      FUN_0041bbe0((int)puVar3,(int)param_2,param_3);
      return;
    }
    if (local_24 == 0) {
      if (param_1 == (uint *)puVar3[10]) {
        puVar8 = (uint *)puVar3[0xb];
        puVar9 = (uint *)puVar3[9];
        if (puVar8 != puVar9) {
          if (puVar9 < puVar8) {
            local_24 = (int)puVar8 + (-1 - (int)puVar9);
          }
          else {
            local_24 = (int)puVar3[10] - (int)puVar9;
          }
          param_1 = puVar9;
          if (local_24 != 0) goto LAB_0041a145;
        }
      }
      puVar3[0xc] = (uint)param_1;
      iVar5 = FUN_0041bbe0((int)puVar3,(int)param_2,param_3);
      param_1 = (uint *)puVar3[0xc];
      puVar8 = (uint *)puVar3[0xb];
      if (param_1 < puVar8) {
        local_24 = (int)puVar8 + (-1 - (int)param_1);
      }
      else {
        local_24 = puVar3[10] - (int)param_1;
      }
      local_8 = (uint *)puVar3[10];
      if ((param_1 == local_8) && (puVar9 = (uint *)puVar3[9], puVar8 != puVar9)) {
        param_1 = puVar9;
        if (puVar9 < puVar8) {
          local_24 = (int)puVar8 + (-1 - (int)puVar9);
        }
        else {
          local_24 = (int)local_8 - (int)puVar9;
        }
      }
      if (local_24 == 0) {
        puVar3[8] = local_28;
        puVar3[7] = (uint)puVar7;
        iVar2 = *param_2;
        param_2[1] = local_30;
        *param_2 = (int)local_2c;
        param_2[2] = (int)((int)local_2c + (param_2[2] - iVar2));
        puVar3[0xc] = (uint)param_1;
        FUN_0041bbe0((int)puVar3,(int)param_2,iVar5);
        return;
      }
    }
LAB_0041a145:
    param_3 = 0;
    uVar10 = puVar3[1];
    if (local_30 < puVar3[1]) {
      uVar10 = local_30;
    }
    if (local_24 < uVar10) {
      uVar10 = local_24;
    }
    puVar8 = local_2c;
    puVar9 = param_1;
    for (uVar4 = uVar10 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *puVar9 = *puVar8;
      puVar8 = puVar8 + 1;
      puVar9 = puVar9 + 1;
    }
    local_24 = local_24 - uVar10;
    for (uVar4 = uVar10 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(byte *)puVar9 = (byte)*puVar8;
      puVar8 = (uint *)((int)puVar8 + 1);
      puVar9 = (uint *)((int)puVar9 + 1);
    }
    local_2c = (uint *)((int)local_2c + uVar10);
    uVar4 = puVar3[1];
    local_30 = local_30 - uVar10;
    param_1 = (uint *)((int)param_1 + uVar10);
    puVar3[1] = uVar4 - uVar10;
    if (uVar4 - uVar10 != 0) goto switchD_00419f81_default;
    break;
  case 3:
    for (; puVar7 < (uint *)0xe; puVar7 = puVar7 + 2) {
      if (local_30 == 0) {
        puVar3[8] = uVar10;
        puVar3[7] = (uint)puVar7;
        iVar5 = *param_2;
        *param_2 = (int)local_2c;
        param_2[1] = 0;
        param_2[2] = (int)((int)local_2c + (param_2[2] - iVar5));
        puVar3[0xc] = (uint)param_1;
        FUN_0041bbe0((int)puVar3,(int)param_2,param_3);
        return;
      }
      local_30 = local_30 - 1;
      param_3 = 0;
      uVar10 = uVar10 | (uint)(byte)*local_2c << ((byte)puVar7 & 0x1f);
      local_2c = (uint *)((int)local_2c + 1);
    }
    puVar3[1] = uVar10 & 0x3fff;
    if ((0x1d < (uVar10 & 0x1f)) || (0x3a0 < (uVar10 & 0x3e0))) {
      *puVar3 = 9;
      param_2[6] = (int)s_too_many_length_or_distance_symb_0041edf4;
      puVar3[8] = uVar10;
      puVar3[7] = (uint)puVar7;
      iVar5 = *param_2;
      param_2[1] = local_30;
      *param_2 = (int)local_2c;
      param_2[2] = (int)((int)local_2c + (param_2[2] - iVar5));
      puVar3[0xc] = (uint)param_1;
      FUN_0041bbe0((int)puVar3,(int)param_2,-3);
      return;
    }
    uVar4 = ((uVar10 & 0x3fff) >> 5 & 0x1f) + 0x102 + (uVar10 & 0x1f);
    if (uVar4 < 0x13) {
      uVar4 = 0x13;
    }
    uVar4 = (*(code *)param_2[8])(param_2[10],uVar4,4);
    puVar3[3] = uVar4;
    if (uVar4 == 0) {
      puVar3[8] = uVar10;
      puVar3[7] = (uint)puVar7;
      iVar5 = *param_2;
      param_2[1] = local_30;
      *param_2 = (int)local_2c;
      param_2[2] = (int)((int)local_2c + (param_2[2] - iVar5));
      puVar3[0xc] = (uint)param_1;
      FUN_0041bbe0((int)puVar3,(int)param_2,-4);
      return;
    }
    uVar10 = uVar10 >> 0xe;
    puVar7 = (uint *)((int)puVar7 - 0xe);
    puVar3[2] = 0;
    *puVar3 = 4;
    goto LAB_0041a276;
  case 4:
LAB_0041a276:
    if (puVar3[2] < (puVar3[1] >> 10) + 4) {
      do {
        for (; puVar7 < (uint *)0x3; puVar7 = puVar7 + 2) {
          if (local_30 == 0) {
LAB_0041a950:
            puVar3[8] = uVar10;
            puVar3[7] = (uint)puVar7;
            iVar5 = *param_2;
            *param_2 = (int)local_2c;
            param_2[2] = (int)((int)local_2c + (param_2[2] - iVar5));
            param_2[1] = 0;
            puVar3[0xc] = (uint)param_1;
            FUN_0041bbe0((int)puVar3,(int)param_2,param_3);
            return;
          }
          local_30 = local_30 - 1;
          param_3 = 0;
          uVar10 = uVar10 | (uint)(byte)*local_2c << ((byte)puVar7 & 0x1f);
          local_2c = (uint *)((int)local_2c + 1);
        }
        uVar4 = uVar10 & 7;
        puVar7 = (uint *)((int)puVar7 - 3);
        uVar10 = uVar10 >> 3;
        *(uint *)(puVar3[3] + *(int *)(&DAT_0041ed8c + puVar3[2] * 4) * 4) = uVar4;
        uVar4 = puVar3[2];
        puVar3[2] = uVar4 + 1;
      } while (uVar4 + 1 < (puVar3[1] >> 10) + 4);
    }
    uVar4 = puVar3[2];
    while (uVar4 < 0x13) {
      *(undefined4 *)(puVar3[3] + *(int *)(&DAT_0041ed8c + puVar3[2] * 4) * 4) = 0;
      uVar4 = puVar3[2] + 1;
      puVar3[2] = uVar4;
    }
    puVar3[4] = 7;
    iVar5 = FUN_0041ac40((int *)puVar3[3],puVar3 + 4,puVar3 + 5,(int)param_2);
    if (iVar5 != 0) {
      if (iVar5 == -3) {
        *puVar3 = 9;
      }
      puVar3[8] = uVar10;
      puVar3[7] = (uint)puVar7;
      iVar2 = *param_2;
      param_2[1] = local_30;
      *param_2 = (int)local_2c;
      param_2[2] = (int)((int)local_2c + (param_2[2] - iVar2));
      puVar3[0xc] = (uint)param_1;
      FUN_0041bbe0((int)puVar3,(int)param_2,iVar5);
      return;
    }
    puVar3[2] = 0;
    *puVar3 = 5;
LAB_0041a355:
    if (puVar3[2] < (puVar3[1] >> 5 & 0x1f) + 0x102 + (puVar3[1] & 0x1f)) {
      do {
        for (; puVar7 < (uint *)puVar3[4]; puVar7 = puVar7 + 2) {
          if (local_30 == 0) goto LAB_0041a950;
          local_30 = local_30 - 1;
          param_3 = 0;
          uVar10 = uVar10 | (uint)(byte)*local_2c << ((byte)puVar7 & 0x1f);
          local_2c = (uint *)((int)local_2c + 1);
        }
        bVar1 = *(byte *)(puVar3[5] + 1 +
                         (*(uint *)(&DAT_0041f128 + (int)puVar3[4] * 4) & uVar10) * 8);
        uVar4 = (uint)bVar1;
        local_4 = *(uint *)(puVar3[5] + (*(uint *)(&DAT_0041f128 + (int)puVar3[4] * 4) & uVar10) * 8
                           + 4);
        local_28 = uVar4;
        if (local_4 < 0x10) {
          puVar7 = (uint *)((int)puVar7 - uVar4);
          uVar10 = uVar10 >> (bVar1 & 0x1f);
          *(uint *)(puVar3[3] + puVar3[2] * 4) = local_4;
          uVar4 = puVar3[2] + 1;
        }
        else {
          local_24 = 7;
          if (local_4 != 0x12) {
            local_24 = local_4 - 0xe;
          }
          local_8 = (uint *)(local_24 + uVar4);
          for (; puVar7 < local_8; puVar7 = puVar7 + 2) {
            if (local_30 == 0) goto LAB_0041a950;
            local_30 = local_30 - 1;
            param_3 = 0;
            uVar10 = uVar10 | (uint)(byte)*local_2c << ((byte)puVar7 & 0x1f);
            local_2c = (uint *)((int)local_2c + 1);
          }
          uVar10 = uVar10 >> (bVar1 & 0x1f);
          local_28 = (-(uint)(local_4 != 0x12) & 0xfffffff8) + 0xb +
                     (*(uint *)(&DAT_0041f128 + local_24 * 4) & uVar10);
          uVar10 = uVar10 >> ((byte)local_24 & 0x1f);
          puVar7 = (uint *)((int)puVar7 - (local_24 + uVar4));
          local_24 = puVar3[2];
          if ((puVar3[1] >> 5 & 0x1f) + 0x102 + (puVar3[1] & 0x1f) < local_28 + local_24) {
LAB_0041a98f:
            *puVar3 = 9;
            param_2[6] = (int)s_invalid_bit_length_repeat_0041edd8;
            puVar3[8] = uVar10;
            puVar3[7] = (uint)puVar7;
            param_2[1] = local_30;
            param_2[2] = (int)((int)local_2c + (param_2[2] - *param_2));
            *param_2 = (int)local_2c;
            puVar3[0xc] = (uint)param_1;
            FUN_0041bbe0((int)puVar3,(int)param_2,-3);
            return;
          }
          uVar4 = local_24;
          if (local_4 == 0x10) {
            if (local_24 == 0) goto LAB_0041a98f;
            uVar6 = *(undefined4 *)((puVar3[3] - 4) + local_24 * 4);
          }
          else {
            uVar6 = 0;
          }
          do {
            uVar4 = uVar4 + 1;
            *(undefined4 *)((puVar3[3] - 4) + uVar4 * 4) = uVar6;
            local_28 = local_28 - 1;
          } while (local_28 != 0);
        }
        puVar3[2] = uVar4;
      } while (puVar3[2] < (puVar3[1] >> 5 & 0x1f) + 0x102 + (puVar3[1] & 0x1f));
    }
    FUN_0041b3b0(puVar3[5],(int)param_2);
    puVar3[5] = 0;
    local_28 = 9;
    local_24 = 6;
    iVar5 = FUN_0041b160((puVar3[1] & 0x1f) + 0x101,(puVar3[1] >> 5 & 0x1f) + 1,(int *)puVar3[3],
                         &local_28,&local_24,&local_1c,&local_20,(int)param_2);
    if (iVar5 != 0) {
      if (iVar5 == -3) {
        *puVar3 = 9;
      }
      puVar3[8] = uVar10;
      puVar3[7] = (uint)puVar7;
      iVar2 = *param_2;
      param_2[1] = local_30;
      *param_2 = (int)local_2c;
      param_2[2] = (int)((int)local_2c + (param_2[2] - iVar2));
      puVar3[0xc] = (uint)param_1;
      FUN_0041bbe0((int)puVar3,(int)param_2,iVar5);
      return;
    }
    local_4 = FUN_0041b3f0((char)local_28,(char)local_24,local_1c,local_20,(int)param_2);
    if (local_4 == 0) {
      FUN_0041b3b0(local_20,(int)param_2);
      FUN_0041b3b0(local_1c,(int)param_2);
      puVar3[8] = uVar10;
      puVar3[7] = (uint)puVar7;
      iVar5 = *param_2;
      param_2[1] = local_30;
      *param_2 = (int)local_2c;
      param_2[2] = (int)((int)local_2c + (param_2[2] - iVar5));
      puVar3[0xc] = (uint)param_1;
      FUN_0041bbe0((int)puVar3,(int)param_2,-4);
      return;
    }
    (*(code *)param_2[9])(param_2[10],puVar3[3]);
    puVar3[3] = local_4;
    puVar3[1] = local_1c;
    puVar3[2] = local_20;
    *puVar3 = 6;
LAB_0041a5bc:
    puVar3[8] = uVar10;
    puVar3[7] = (uint)puVar7;
    iVar5 = *param_2;
    param_2[1] = local_30;
    *param_2 = (int)local_2c;
    param_2[2] = (int)((int)local_2c + (param_2[2] - iVar5));
    puVar3[0xc] = (uint)param_1;
    iVar5 = FUN_0041b430((uint)puVar3,param_2,param_3);
    if (iVar5 == 1) {
      param_3 = 0;
      FUN_0041bbc0(puVar3[3],(int)param_2);
      FUN_0041b3b0(puVar3[2],(int)param_2);
      FUN_0041b3b0(puVar3[1],(int)param_2);
      local_30 = param_2[1];
      local_2c = (uint *)*param_2;
      local_28 = puVar3[8];
      puVar7 = (uint *)puVar3[7];
      param_1 = (uint *)puVar3[0xc];
      if (param_1 < (uint *)puVar3[0xb]) {
        local_24 = (int)puVar3[0xb] + (-1 - (int)param_1);
      }
      else {
        local_24 = puVar3[10] - (int)param_1;
      }
      if (puVar3[6] == 0) {
        *puVar3 = 0;
        goto switchD_00419f81_default;
      }
      if ((uint *)0x7 < puVar7) {
        puVar7 = puVar7 + -2;
        local_30 = local_30 + 1;
        local_2c = (uint *)((int)local_2c + -1);
      }
      *puVar3 = 7;
LAB_0041aa96:
      puVar3[0xc] = (uint)param_1;
      iVar5 = FUN_0041bbe0((int)puVar3,(int)param_2,param_3);
      param_1 = (uint *)puVar3[0xc];
      if ((uint *)puVar3[0xb] == param_1) {
        *puVar3 = 8;
LAB_0041aafd:
        puVar3[8] = local_28;
        puVar3[7] = (uint)puVar7;
        param_2[1] = local_30;
        param_2[2] = (int)((int)local_2c + (param_2[2] - *param_2));
        *param_2 = (int)local_2c;
        puVar3[0xc] = (uint)param_1;
        FUN_0041bbe0((int)puVar3,(int)param_2,1);
        return;
      }
      puVar3[7] = (uint)puVar7;
      puVar3[8] = local_28;
      iVar2 = *param_2;
      param_2[1] = local_30;
      *param_2 = (int)local_2c;
      param_2[2] = (int)((int)local_2c + (param_2[2] - iVar2));
      puVar3[0xc] = (uint)param_1;
    }
    FUN_0041bbe0((int)puVar3,(int)param_2,iVar5);
    return;
  case 5:
    goto LAB_0041a355;
  case 6:
    goto LAB_0041a5bc;
  case 7:
    goto LAB_0041aa96;
  case 8:
    goto LAB_0041aafd;
  case 9:
    puVar3[8] = local_28;
    puVar3[7] = (uint)puVar7;
    iVar5 = *param_2;
    param_2[1] = local_30;
    *param_2 = (int)local_2c;
    param_2[2] = (int)((int)local_2c + (param_2[2] - iVar5));
    puVar3[0xc] = (uint)param_1;
    FUN_0041bbe0((int)puVar3,(int)param_2,-3);
    return;
  default:
    puVar3[8] = local_28;
    puVar3[7] = (uint)puVar7;
    iVar5 = *param_2;
    param_2[1] = local_30;
    *param_2 = (int)local_2c;
    param_2[2] = (int)((int)local_2c + (param_2[2] - iVar5));
    puVar3[0xc] = (uint)param_1;
    FUN_0041bbe0((int)puVar3,(int)param_2,-2);
    return;
  }
  *puVar3 = -(uint)(puVar3[6] != 0) & 7;
  goto switchD_00419f81_default;
switchD_00419f1d_caseD_0:
  for (; local_28 = uVar10, puVar7 < (uint *)0x3; puVar7 = puVar7 + 2) {
    if (local_30 == 0) {
      puVar3[8] = uVar10;
      puVar3[7] = (uint)puVar7;
      param_2[1] = 0;
      param_2[2] = (int)((int)local_2c + (param_2[2] - *param_2));
      *param_2 = (int)local_2c;
      puVar3[0xc] = (uint)param_1;
      FUN_0041bbe0((int)puVar3,(int)param_2,param_3);
      return;
    }
    local_30 = local_30 - 1;
    param_3 = 0;
    uVar10 = uVar10 | (uint)(byte)*local_2c << ((byte)puVar7 & 0x1f);
    local_2c = (uint *)((int)local_2c + 1);
  }
  puVar3[6] = uVar10 & 1;
  switch((uVar10 & 7) >> 1) {
  case 0:
    *puVar3 = 1;
    uVar4 = (int)puVar7 - 3U & 7;
    local_28 = (uVar10 >> 3) >> (sbyte)uVar4;
    puVar7 = (uint *)(((int)puVar7 - 3U) - uVar4);
    break;
  case 1:
    FUN_0041b250(&local_c,&local_10,&local_14,&local_18);
    uVar4 = FUN_0041b3f0((char)local_c,(char)local_10,local_14,local_18,(int)param_2);
    puVar3[3] = uVar4;
    if (uVar4 == 0) {
      puVar3[8] = uVar10;
      puVar3[7] = (uint)puVar7;
      param_2[1] = local_30;
      param_2[2] = (int)((int)local_2c + (param_2[2] - *param_2));
      *param_2 = (int)local_2c;
      puVar3[0xc] = (uint)param_1;
      FUN_0041bbe0((int)puVar3,(int)param_2,-4);
      return;
    }
    *puVar3 = 6;
    local_28 = uVar10 >> 3;
    puVar3[1] = 0;
    puVar3[2] = 0;
    puVar7 = (uint *)((int)puVar7 - 3);
    break;
  case 2:
    local_28 = uVar10 >> 3;
    puVar7 = (uint *)((int)puVar7 - 3);
    *puVar3 = 3;
    break;
  case 3:
    *puVar3 = 9;
    param_2[6] = (int)s_invalid_block_type_0041ee38;
    puVar3[8] = uVar10 >> 3;
    puVar3[7] = (int)puVar7 - 3;
    param_2[1] = local_30;
    param_2[2] = (int)((int)local_2c + (param_2[2] - *param_2));
    *param_2 = (int)local_2c;
    puVar3[0xc] = (uint)param_1;
    FUN_0041bbe0((int)puVar3,(int)param_2,-3);
    return;
  }
  goto switchD_00419f81_default;
}


// ==== FUN_0041ac00 @ 0041ac00 ====

undefined4 __cdecl FUN_0041ac00(int *param_1,int param_2,int *param_3)

{
  FUN_00419dc0(param_1,param_2,param_3);
  (**(code **)(param_2 + 0x24))(*(undefined4 *)(param_2 + 0x28),param_1[9]);
  (**(code **)(param_2 + 0x24))(*(undefined4 *)(param_2 + 0x28),param_1);
  return 0;
}


// ==== FUN_0041ac40 @ 0041ac40 ====

int __cdecl FUN_0041ac40(int *param_1,uint *param_2,uint *param_3,int param_4)

{
  int iVar1;
  
  iVar1 = FUN_0041aca0(param_1,0x13,0x13,0,0,param_3,param_2,param_4);
  if (iVar1 == -3) {
    *(char **)(param_4 + 0x18) = s_oversubscribed_dynamic_bit_lengt_0041f088;
    return -3;
  }
  if (iVar1 == -5) {
    FUN_0041b3b0(*param_3,param_4);
    *(char **)(param_4 + 0x18) = s_incomplete_dynamic_bit_lengths_t_0041f064;
    iVar1 = -3;
  }
  return iVar1;
}


// ==== FUN_0041aca0 @ 0041aca0 ====

undefined4 __cdecl
FUN_0041aca0(int *param_1,uint param_2,uint param_3,int param_4,int param_5,uint *param_6,
            uint *param_7,int param_8)

{
  uint *puVar1;
  undefined4 uVar2;
  undefined2 uVar3;
  byte bVar4;
  int iVar5;
  uint uVar6;
  int iVar7;
  uint uVar8;
  int *piVar9;
  uint uVar10;
  int iVar11;
  int iVar12;
  undefined4 *puVar13;
  uint uVar14;
  uint uVar15;
  uint *puVar16;
  int iVar17;
  uint uVar18;
  uint local_578;
  uint local_574;
  int local_570;
  uint *local_56c;
  undefined4 uStack_568;
  uint uStack_564;
  uint local_560;
  uint *local_558;
  uint local_554;
  int local_548;
  uint local_544;
  uint local_53c [31];
  uint auStack_4c0 [16];
  uint local_480 [288];
  
  uVar18 = 0;
  local_53c[0] = 0;
  local_53c[1] = 0;
  local_53c[2] = 0;
  local_53c[3] = 0;
  local_53c[4] = 0;
  local_53c[5] = 0;
  local_53c[6] = 0;
  local_53c[7] = 0;
  local_53c[8] = 0;
  local_53c[9] = 0;
  local_53c[10] = 0;
  local_53c[0xb] = 0;
  local_53c[0xc] = 0;
  local_53c[0xd] = 0;
  local_53c[0xe] = 0;
  local_53c[0xf] = 0;
  piVar9 = param_1;
  uVar14 = param_2;
  do {
    iVar17 = *piVar9;
    piVar9 = piVar9 + 1;
    uVar14 = uVar14 - 1;
    local_53c[iVar17] = local_53c[iVar17] + 1;
  } while (uVar14 != 0);
  if (local_53c[0] == param_2) {
    *param_6 = 0;
    *param_7 = 0;
  }
  else {
    local_574 = 1;
    puVar16 = local_53c;
    do {
      puVar16 = puVar16 + 1;
      if (*puVar16 != 0) break;
      local_574 = local_574 + 1;
    } while (local_574 < 0x10);
    local_578 = *param_7;
    if (*param_7 < local_574) {
      local_578 = local_574;
    }
    uVar14 = 0xf;
    puVar16 = local_53c + 0xf;
    do {
      if (*puVar16 != 0) break;
      uVar14 = uVar14 - 1;
      puVar16 = puVar16 + -1;
    } while (uVar14 != 0);
    if (uVar14 < local_578) {
      local_578 = uVar14;
    }
    *param_7 = local_578;
    iVar17 = 1 << ((byte)local_574 & 0x1f);
    if (local_574 < uVar14) {
      puVar16 = local_53c + local_574;
      uVar10 = local_574;
      do {
        uVar15 = *puVar16;
        if ((int)(iVar17 - uVar15) < 0) {
          return 0xfffffffd;
        }
        uVar10 = uVar10 + 1;
        puVar16 = puVar16 + 1;
        iVar17 = (iVar17 - uVar15) * 2;
      } while (uVar10 < uVar14);
    }
    iVar17 = iVar17 - local_53c[uVar14];
    if (iVar17 < 0) {
      return 0xfffffffd;
    }
    local_53c[0x11] = 0;
    local_53c[uVar14] = local_53c[uVar14] + iVar17;
    iVar11 = 0;
    iVar5 = uVar14 - 1;
    if (iVar5 != 0) {
      iVar12 = 0;
      do {
        iVar11 = iVar11 + *(int *)((int)local_53c + iVar12 + 4);
        iVar5 = iVar5 + -1;
        *(int *)((int)local_53c + iVar12 + 0x48) = iVar11;
        iVar12 = iVar12 + 4;
      } while (iVar5 != 0);
    }
    uVar10 = 0;
    do {
      iVar5 = *param_1;
      param_1 = param_1 + 1;
      if (iVar5 != 0) {
        uVar15 = local_53c[iVar5 + 0x10];
        local_480[uVar15] = uVar10;
        local_53c[iVar5 + 0x10] = uVar15 + 1;
      }
      uVar10 = uVar10 + 1;
    } while (uVar10 < param_2);
    local_56c = local_480;
    uVar10 = 0;
    iVar5 = -local_578;
    local_560 = 0;
    local_53c[0x10] = 0;
    local_570 = -1;
    auStack_4c0[1] = 0;
    local_544 = 0;
    if ((int)local_574 <= (int)uVar14) {
      local_548 = local_574 - 1;
      local_558 = local_53c + local_574;
      do {
        uVar15 = *local_558;
        uVar2 = uStack_568;
        while (uVar15 != 0) {
          uStack_568._2_2_ = (undefined2)((uint)uVar2 >> 0x10);
          local_554 = uVar15 - 1;
          uVar3 = uStack_568._2_2_;
          iVar11 = iVar5;
          while (uStack_568 = uVar2, iVar11 = iVar11 + local_578, iVar11 < (int)local_574) {
            iVar5 = iVar5 + local_578;
            iVar12 = local_570 + 1;
            uVar18 = uVar14 - iVar5;
            if (local_578 < uVar14 - iVar5) {
              uVar18 = local_578;
            }
            uVar10 = local_574 - iVar5;
            uVar6 = 1 << ((byte)uVar10 & 0x1f);
            if ((uVar15 < uVar6) &&
               (iVar7 = uVar6 + (-1 - local_554), puVar16 = local_558, uVar10 < uVar18)) {
              while (uVar10 = uVar10 + 1, uVar10 < uVar18) {
                uVar6 = puVar16[1];
                uVar8 = iVar7 * 2;
                if (uVar8 < uVar6 || uVar8 - uVar6 == 0) break;
                iVar7 = uVar8 - uVar6;
                puVar16 = puVar16 + 1;
              }
            }
            uVar18 = 1 << ((byte)uVar10 & 0x1f);
            iVar7 = (**(code **)(param_8 + 0x20))(*(undefined4 *)(param_8 + 0x28),uVar18 + 1,8);
            if (iVar7 == 0) {
              if (iVar12 != 0) {
                FUN_0041b3b0(auStack_4c0[1],param_8);
              }
              return 0xfffffffc;
            }
            local_544 = iVar7 + 8;
            *param_6 = local_544;
            *(uint *)(iVar7 + 4) = 0;
            auStack_4c0[local_570 + 2] = local_544;
            if (iVar12 != 0) {
              local_53c[local_570 + 0x11] = local_560;
              uStack_568._2_2_ = (undefined2)((uint)uStack_568 >> 0x10);
              uStack_568._0_2_ = CONCAT11((char)local_578,(byte)uVar10);
              uVar10 = auStack_4c0[iVar12];
              uVar6 = local_560 >> ((char)iVar5 - (char)local_578 & 0x1fU);
              *(undefined4 *)(uVar10 + uVar6 * 8) = uStack_568;
              *(uint *)(uVar10 + 4 + uVar6 * 8) = local_544;
              uStack_564 = local_544;
            }
            uVar10 = local_560;
            param_6 = (uint *)(iVar7 + 4);
            local_570 = iVar12;
            uVar2 = uStack_568;
            uVar3 = uStack_568._2_2_;
          }
          bVar4 = (byte)iVar5;
          if (local_56c < local_480 + param_2) {
            uStack_564 = *local_56c;
            if (uStack_564 < param_3) {
              uStack_568._0_1_ = (-(uStack_564 < 0x100) & 0xa0U) + 0x60;
            }
            else {
              iVar11 = (uStack_564 - param_3) * 4;
              uStack_568._0_1_ = *(char *)(iVar11 + param_5) + 'P';
              uStack_564 = *(uint *)(iVar11 + param_4);
            }
            local_56c = local_56c + 1;
          }
          else {
            uStack_568._0_1_ = -0x40;
          }
          uStack_568 = CONCAT31(CONCAT21(uVar3,(char)local_574 - bVar4),(char)uStack_568);
          iVar11 = 1 << ((char)local_574 - bVar4 & 0x1f);
          uVar15 = uVar10 >> (bVar4 & 0x1f);
          if (uVar15 < uVar18) {
            puVar13 = (undefined4 *)(local_544 + uVar15 * 8);
            do {
              uVar15 = uVar15 + iVar11;
              *puVar13 = uStack_568;
              puVar13[1] = uStack_564;
              puVar13 = puVar13 + iVar11 * 2;
              uVar10 = local_560;
            } while (uVar15 < uVar18);
          }
          uVar6 = 1 << ((byte)local_548 & 0x1f);
          uVar15 = uVar10 & uVar6;
          while (uVar15 != 0) {
            uVar10 = uVar10 ^ uVar6;
            uVar6 = uVar6 >> 1;
            uVar15 = uVar10 & uVar6;
          }
          uVar10 = uVar10 ^ uVar6;
          puVar16 = local_53c + local_570 + 0x10;
          uVar15 = local_554;
          uVar2 = uStack_568;
          local_560 = uVar10;
          if (((1 << (bVar4 & 0x1f)) - 1U & uVar10) != local_53c[local_570 + 0x10]) {
            do {
              iVar5 = iVar5 - local_578;
              local_570 = local_570 + -1;
              puVar1 = puVar16 + -1;
              puVar16 = puVar16 + -1;
            } while (((1 << ((byte)iVar5 & 0x1f)) - 1U & uVar10) != *puVar1);
          }
        }
        local_558 = local_558 + 1;
        local_574 = local_574 + 1;
        local_548 = local_548 + 1;
        uStack_568 = uVar2;
      } while ((int)local_574 <= (int)uVar14);
    }
    if ((iVar17 != 0) && (uVar14 != 1)) {
      return 0xfffffffb;
    }
  }
  return 0;
}


// ==== FUN_0041b160 @ 0041b160 ====

int __cdecl
FUN_0041b160(uint param_1,uint param_2,int *param_3,uint *param_4,uint *param_5,uint *param_6,
            uint *param_7,int param_8)

{
  int iVar1;
  
  iVar1 = FUN_0041aca0(param_3,param_1,0x101,0x41ee7c,0x41eef8,param_6,param_4,param_8);
  if (iVar1 == 0) {
    iVar1 = FUN_0041aca0(param_3 + param_1,param_2,0,0x41ef74,0x41efec,param_7,param_5,param_8);
    if (iVar1 != 0) {
      if (iVar1 == -3) {
        *(char **)(param_8 + 0x18) = s_oversubscribed_literal_length_tr_0041f0d0;
      }
      else if (iVar1 == -5) {
        FUN_0041b3b0(*param_7,param_8);
        *(char **)(param_8 + 0x18) = s_incomplete_literal_length_tree_0041f0b0;
        iVar1 = -3;
      }
      FUN_0041b3b0(*param_6,param_8);
      return iVar1;
    }
    iVar1 = 0;
  }
  else {
    if (iVar1 == -3) {
      *(char **)(param_8 + 0x18) = s_oversubscribed_literal_length_tr_0041f0d0;
      return -3;
    }
    if (iVar1 == -5) {
      FUN_0041b3b0(*param_6,param_8);
      *(char **)(param_8 + 0x18) = s_incomplete_literal_length_tree_0041f0b0;
      return -3;
    }
  }
  return iVar1;
}


// ==== FUN_0041b250 @ 0041b250 ====

undefined4 __cdecl
FUN_0041b250(undefined4 *param_1,undefined4 *param_2,undefined4 *param_3,undefined4 *param_4)

{
  int iVar1;
  undefined4 *puVar2;
  int *piVar3;
  undefined4 local_4bc;
  undefined1 local_4b8 [32];
  undefined1 *local_498;
  undefined4 local_494;
  undefined1 *local_490;
  int local_480 [144];
  undefined4 local_240 [112];
  undefined4 local_80 [24];
  undefined4 local_20 [8];
  
  local_490 = (undefined1 *)&local_4bc;
  if (DAT_00421a88 == 0) {
    piVar3 = local_480;
    for (iVar1 = 0x90; iVar1 != 0; iVar1 = iVar1 + -1) {
      *piVar3 = 8;
      piVar3 = piVar3 + 1;
    }
    puVar2 = local_240;
    for (iVar1 = 0x70; iVar1 != 0; iVar1 = iVar1 + -1) {
      *puVar2 = 9;
      puVar2 = puVar2 + 1;
    }
    local_4bc = 0x212;
    puVar2 = local_80;
    for (iVar1 = 0x18; iVar1 != 0; iVar1 = iVar1 + -1) {
      *puVar2 = 7;
      puVar2 = puVar2 + 1;
    }
    local_498 = &LAB_0041b390;
    puVar2 = local_20;
    for (iVar1 = 8; iVar1 != 0; iVar1 = iVar1 + -1) {
      *puVar2 = 8;
      puVar2 = puVar2 + 1;
    }
    local_494 = 0;
    DAT_00421a84 = 7;
    FUN_0041aca0(local_480,0x120,0x101,0x41ee7c,0x41eef8,&DAT_004209ec,&DAT_00421a84,(int)local_4b8)
    ;
    DAT_00421a80 = 5;
    piVar3 = local_480;
    for (iVar1 = 0x1e; iVar1 != 0; iVar1 = iVar1 + -1) {
      *piVar3 = 5;
      piVar3 = piVar3 + 1;
    }
    FUN_0041aca0(local_480,0x1e,0,0x41ef74,0x41efec,&DAT_004209e8,&DAT_00421a80,(int)local_4b8);
    DAT_00421a88 = 1;
  }
  *param_1 = DAT_00421a84;
  *param_2 = DAT_00421a80;
  *param_3 = DAT_004209ec;
  *param_4 = DAT_004209e8;
  return 0;
}


// ==== FUN_0041b3b0 @ 0041b3b0 ====

undefined4 __cdecl FUN_0041b3b0(int param_1,int param_2)

{
  int iVar1;
  int iVar2;
  
  iVar1 = 0;
  if (param_1 != 0) {
    do {
      iVar2 = param_1;
      param_1 = *(int *)(iVar2 + -4);
      *(int *)(iVar2 + -4) = iVar1;
      iVar1 = iVar2;
    } while (param_1 != 0);
    if (iVar2 != 0) {
      do {
        iVar1 = *(int *)(iVar2 + -4);
        (**(code **)(param_2 + 0x24))(*(undefined4 *)(param_2 + 0x28),iVar2 + -8);
        iVar2 = iVar1;
      } while (iVar1 != 0);
      return 0;
    }
  }
  return 0;
}


// ==== FUN_0041b3f0 @ 0041b3f0 ====

void __cdecl
FUN_0041b3f0(undefined1 param_1,undefined1 param_2,undefined4 param_3,undefined4 param_4,int param_5
            )

{
  undefined4 *puVar1;
  
  puVar1 = (undefined4 *)(**(code **)(param_5 + 0x20))(*(undefined4 *)(param_5 + 0x28),1,0x1c);
  if (puVar1 != (undefined4 *)0x0) {
    *(undefined1 *)(puVar1 + 4) = param_1;
    *(undefined1 *)((int)puVar1 + 0x11) = param_2;
    *puVar1 = 0;
    puVar1[5] = param_3;
    puVar1[6] = param_4;
  }
  return;
}


// ==== FUN_0041b430 @ 0041b430 ====

void __cdecl FUN_0041b430(uint param_1,int *param_2,int param_3)

{
  byte bVar1;
  int *piVar2;
  undefined1 *puVar3;
  uint uVar4;
  int *piVar5;
  int iVar6;
  uint uVar7;
  undefined1 *puVar8;
  undefined1 *puVar9;
  uint uVar10;
  byte *pbVar11;
  uint local_c;
  byte *local_8;
  undefined1 *local_4;
  
  piVar5 = param_2;
  uVar4 = param_1;
  piVar2 = *(int **)(param_1 + 0xc);
  local_c = param_2[1];
  pbVar11 = (byte *)*param_2;
  uVar10 = *(uint *)(param_1 + 0x1c);
  puVar9 = *(undefined1 **)(param_1 + 0x30);
  if (puVar9 < *(undefined1 **)(param_1 + 0x2c)) {
    param_2 = (int *)(*(undefined1 **)(param_1 + 0x2c) + (-1 - (int)puVar9));
    param_1 = *(uint *)(param_1 + 0x20);
  }
  else {
    param_2 = (int *)(*(int *)(param_1 + 0x28) - (int)puVar9);
    param_1 = *(uint *)(param_1 + 0x20);
  }
  do {
    switch(*piVar2) {
    case 0:
      if (((int *)0x101 < param_2) && (9 < local_c)) {
        *(uint *)(uVar4 + 0x20) = param_1;
        *(uint *)(uVar4 + 0x1c) = uVar10;
        iVar6 = *piVar5;
        piVar5[1] = local_c;
        *piVar5 = (int)pbVar11;
        piVar5[2] = (int)(pbVar11 + (piVar5[2] - iVar6));
        *(undefined1 **)(uVar4 + 0x30) = puVar9;
        param_3 = FUN_0041bd20((uint)*(byte *)(piVar2 + 4),(uint)*(byte *)((int)piVar2 + 0x11),
                               piVar2[5],piVar2[6],uVar4,piVar5);
        local_c = piVar5[1];
        param_1 = *(uint *)(uVar4 + 0x20);
        pbVar11 = (byte *)*piVar5;
        uVar10 = *(uint *)(uVar4 + 0x1c);
        puVar9 = *(undefined1 **)(uVar4 + 0x30);
        if (puVar9 < *(undefined1 **)(uVar4 + 0x2c)) {
          param_2 = (int *)(*(undefined1 **)(uVar4 + 0x2c) + (-1 - (int)puVar9));
        }
        else {
          param_2 = (int *)(*(int *)(uVar4 + 0x28) - (int)puVar9);
        }
        if (param_3 != 0) {
          *piVar2 = (-(uint)(param_3 != 1) & 2) + 7;
          break;
        }
      }
      *piVar2 = 1;
      piVar2[3] = (uint)*(byte *)(piVar2 + 4);
      piVar2[2] = piVar2[5];
    case 1:
      for (; uVar10 < (uint)piVar2[3]; uVar10 = uVar10 + 8) {
        if (local_c == 0) {
LAB_0041b9d2:
          *(uint *)(uVar4 + 0x1c) = uVar10;
          *(uint *)(uVar4 + 0x20) = param_1;
          iVar6 = *piVar5;
          piVar5[1] = 0;
          *piVar5 = (int)pbVar11;
          piVar5[2] = (int)(pbVar11 + (piVar5[2] - iVar6));
          *(undefined1 **)(uVar4 + 0x30) = puVar9;
          FUN_0041bbe0(uVar4,(int)piVar5,param_3);
          return;
        }
        local_c = local_c - 1;
        param_3 = 0;
        param_1 = param_1 | (uint)*pbVar11 << ((byte)uVar10 & 0x1f);
        pbVar11 = pbVar11 + 1;
      }
      local_8 = (byte *)(piVar2[2] + (*(uint *)(&DAT_0041f128 + piVar2[3] * 4) & param_1) * 8);
      param_1 = param_1 >> (local_8[1] & 0x1f);
      uVar10 = uVar10 - local_8[1];
      bVar1 = *local_8;
      uVar7 = (uint)bVar1;
      if (uVar7 == 0) {
        piVar2[2] = *(int *)(local_8 + 4);
        *piVar2 = 6;
      }
      else if ((bVar1 & 0x10) == 0) {
        if ((bVar1 & 0x40) == 0) {
LAB_0041b604:
          piVar2[3] = uVar7;
          piVar2[2] = *(int *)(local_8 + 4);
        }
        else {
          if ((bVar1 & 0x20) == 0) {
            *piVar2 = 9;
            piVar5[6] = (int)s_invalid_literal_length_code_0041f10c;
LAB_0041ba1e:
            *(uint *)(uVar4 + 0x20) = param_1;
            *(uint *)(uVar4 + 0x1c) = uVar10;
            piVar5[1] = local_c;
            piVar5[2] = (int)(pbVar11 + (piVar5[2] - *piVar5));
            *piVar5 = (int)pbVar11;
            *(undefined1 **)(uVar4 + 0x30) = puVar9;
            FUN_0041bbe0(uVar4,(int)piVar5,-3);
            return;
          }
          *piVar2 = 7;
        }
      }
      else {
        piVar2[2] = bVar1 & 0xf;
        iVar6 = *(int *)(local_8 + 4);
        *piVar2 = 2;
        piVar2[1] = iVar6;
      }
      break;
    case 2:
      uVar7 = piVar2[2];
      for (; uVar10 < uVar7; uVar10 = uVar10 + 8) {
        if (local_c == 0) goto LAB_0041b9d2;
        local_c = local_c - 1;
        param_3 = 0;
        param_1 = param_1 | (uint)*pbVar11 << ((byte)uVar10 & 0x1f);
        pbVar11 = pbVar11 + 1;
      }
      piVar2[1] = piVar2[1] + (*(uint *)(&DAT_0041f128 + uVar7 * 4) & param_1);
      param_1 = param_1 >> ((byte)uVar7 & 0x1f);
      uVar10 = uVar10 - uVar7;
      *piVar2 = 3;
      piVar2[3] = (uint)*(byte *)((int)piVar2 + 0x11);
      piVar2[2] = piVar2[6];
    case 3:
      for (; uVar10 < (uint)piVar2[3]; uVar10 = uVar10 + 8) {
        if (local_c == 0) goto LAB_0041b9d2;
        local_c = local_c - 1;
        param_3 = 0;
        param_1 = param_1 | (uint)*pbVar11 << ((byte)uVar10 & 0x1f);
        pbVar11 = pbVar11 + 1;
      }
      local_8 = (byte *)(piVar2[2] + (*(uint *)(&DAT_0041f128 + piVar2[3] * 4) & param_1) * 8);
      param_1 = param_1 >> (local_8[1] & 0x1f);
      uVar10 = uVar10 - local_8[1];
      bVar1 = *local_8;
      uVar7 = (uint)bVar1;
      if ((bVar1 & 0x10) == 0) {
        if ((bVar1 & 0x40) != 0) {
          *piVar2 = 9;
          piVar5[6] = (int)s_invalid_distance_code_0041f0f4;
          goto LAB_0041ba1e;
        }
        goto LAB_0041b604;
      }
      piVar2[2] = bVar1 & 0xf;
      iVar6 = *(int *)(local_8 + 4);
      *piVar2 = 4;
      piVar2[3] = iVar6;
      break;
    case 4:
      uVar7 = piVar2[2];
      for (; uVar10 < uVar7; uVar10 = uVar10 + 8) {
        if (local_c == 0) goto LAB_0041b9d2;
        local_c = local_c - 1;
        param_3 = 0;
        param_1 = param_1 | (uint)*pbVar11 << ((byte)uVar10 & 0x1f);
        pbVar11 = pbVar11 + 1;
      }
      piVar2[3] = piVar2[3] + (*(uint *)(&DAT_0041f128 + uVar7 * 4) & param_1);
      param_1 = param_1 >> ((byte)uVar7 & 0x1f);
      uVar10 = uVar10 - uVar7;
      *piVar2 = 5;
    case 5:
      if ((uint)((int)puVar9 - *(int *)(uVar4 + 0x24)) < (uint)piVar2[3]) {
        iVar6 = (*(int *)(uVar4 + 0x28) - *(int *)(uVar4 + 0x24)) - piVar2[3];
      }
      else {
        iVar6 = -piVar2[3];
      }
      local_4 = puVar9 + iVar6;
      iVar6 = piVar2[1];
      while (iVar6 != 0) {
        puVar8 = puVar9;
        if (param_2 == (int *)0x0) {
          if (puVar9 == *(undefined1 **)(uVar4 + 0x28)) {
            puVar3 = *(undefined1 **)(uVar4 + 0x2c);
            puVar8 = *(undefined1 **)(uVar4 + 0x24);
            if (puVar3 != puVar8) {
              if (puVar8 < puVar3) {
                param_2 = (int *)(puVar3 + (-1 - (int)puVar8));
              }
              else {
                param_2 = (int *)(*(undefined1 **)(uVar4 + 0x28) + -(int)puVar8);
              }
              puVar9 = puVar8;
              if (param_2 != (int *)0x0) goto LAB_0041b8b4;
            }
          }
          *(undefined1 **)(uVar4 + 0x30) = puVar9;
          param_3 = FUN_0041bbe0(uVar4,(int)piVar5,param_3);
          puVar8 = *(undefined1 **)(uVar4 + 0x30);
          puVar9 = *(undefined1 **)(uVar4 + 0x2c);
          if (puVar8 < puVar9) {
            param_2 = (int *)(puVar9 + (-1 - (int)puVar8));
          }
          else {
            param_2 = (int *)(*(int *)(uVar4 + 0x28) - (int)puVar8);
          }
          if ((puVar8 == *(undefined1 **)(uVar4 + 0x28)) &&
             (puVar3 = *(undefined1 **)(uVar4 + 0x24), puVar9 != puVar3)) {
            puVar8 = puVar3;
            if (puVar3 < puVar9) {
              param_2 = (int *)(puVar9 + (-1 - (int)puVar3));
            }
            else {
              param_2 = (int *)(*(undefined1 **)(uVar4 + 0x28) + -(int)puVar3);
            }
          }
          if (param_2 == (int *)0x0) goto LAB_0041ba56;
        }
LAB_0041b8b4:
        puVar9 = puVar8 + 1;
        param_3 = 0;
        *puVar8 = *local_4;
        local_4 = local_4 + 1;
        param_2 = (int *)((int)param_2 + -1);
        if (local_4 == *(undefined1 **)(uVar4 + 0x28)) {
          local_4 = *(undefined1 **)(uVar4 + 0x24);
        }
        iVar6 = piVar2[1] + -1;
        piVar2[1] = iVar6;
      }
      *piVar2 = 0;
      break;
    case 6:
      puVar8 = puVar9;
      if (param_2 == (int *)0x0) {
        if (puVar9 == *(undefined1 **)(uVar4 + 0x28)) {
          puVar3 = *(undefined1 **)(uVar4 + 0x2c);
          puVar8 = *(undefined1 **)(uVar4 + 0x24);
          if (puVar3 != puVar8) {
            if (puVar8 < puVar3) {
              param_2 = (int *)(puVar3 + (-1 - (int)puVar8));
            }
            else {
              param_2 = (int *)(*(undefined1 **)(uVar4 + 0x28) + -(int)puVar8);
            }
            puVar9 = puVar8;
            if (param_2 != (int *)0x0) goto LAB_0041b9a1;
          }
        }
        *(undefined1 **)(uVar4 + 0x30) = puVar9;
        param_3 = FUN_0041bbe0(uVar4,(int)piVar5,param_3);
        puVar8 = *(undefined1 **)(uVar4 + 0x30);
        puVar9 = *(undefined1 **)(uVar4 + 0x2c);
        if (puVar8 < puVar9) {
          param_2 = (int *)(puVar9 + (-1 - (int)puVar8));
        }
        else {
          param_2 = (int *)(*(int *)(uVar4 + 0x28) - (int)puVar8);
        }
        if ((puVar8 == *(undefined1 **)(uVar4 + 0x28)) &&
           (puVar3 = *(undefined1 **)(uVar4 + 0x24), puVar9 != puVar3)) {
          puVar8 = puVar3;
          if (puVar3 < puVar9) {
            param_2 = (int *)(puVar9 + (-1 - (int)puVar3));
          }
          else {
            param_2 = (int *)(*(undefined1 **)(uVar4 + 0x28) + -(int)puVar3);
          }
        }
        if (param_2 == (int *)0x0) {
LAB_0041ba56:
          *(uint *)(uVar4 + 0x20) = param_1;
          *(uint *)(uVar4 + 0x1c) = uVar10;
          iVar6 = *piVar5;
          piVar5[1] = local_c;
          *piVar5 = (int)pbVar11;
          piVar5[2] = (int)(pbVar11 + (piVar5[2] - iVar6));
          *(undefined1 **)(uVar4 + 0x30) = puVar8;
          FUN_0041bbe0(uVar4,(int)piVar5,param_3);
          return;
        }
      }
LAB_0041b9a1:
      param_3 = 0;
      *puVar8 = (char)piVar2[2];
      puVar9 = puVar8 + 1;
      param_2 = (int *)((int)param_2 + -1);
      *piVar2 = 0;
      break;
    case 7:
      *(undefined1 **)(uVar4 + 0x30) = puVar9;
      iVar6 = FUN_0041bbe0(uVar4,(int)piVar5,param_3);
      puVar9 = *(undefined1 **)(uVar4 + 0x30);
      if (*(undefined1 **)(uVar4 + 0x2c) != puVar9) {
        *(uint *)(uVar4 + 0x1c) = uVar10;
        *(uint *)(uVar4 + 0x20) = param_1;
        piVar5[1] = local_c;
        piVar5[2] = (int)(pbVar11 + (piVar5[2] - *piVar5));
        *piVar5 = (int)pbVar11;
        *(undefined1 **)(uVar4 + 0x30) = puVar9;
        FUN_0041bbe0(uVar4,(int)piVar5,iVar6);
        return;
      }
      *piVar2 = 8;
    case 8:
      goto switchD_0041b47c_caseD_8;
    case 9:
      *(uint *)(uVar4 + 0x20) = param_1;
      *(uint *)(uVar4 + 0x1c) = uVar10;
      piVar5[1] = local_c;
      piVar5[2] = (int)(pbVar11 + (piVar5[2] - *piVar5));
      *piVar5 = (int)pbVar11;
      *(undefined1 **)(uVar4 + 0x30) = puVar9;
      FUN_0041bbe0(uVar4,(int)piVar5,-3);
      return;
    default:
      *(uint *)(uVar4 + 0x20) = param_1;
      *(uint *)(uVar4 + 0x1c) = uVar10;
      piVar5[1] = local_c;
      piVar5[2] = (int)(pbVar11 + (piVar5[2] - *piVar5));
      *piVar5 = (int)pbVar11;
      *(undefined1 **)(uVar4 + 0x30) = puVar9;
      FUN_0041bbe0(uVar4,(int)piVar5,-2);
      return;
    }
  } while( true );
switchD_0041b47c_caseD_8:
  *(uint *)(uVar4 + 0x20) = param_1;
  *(uint *)(uVar4 + 0x1c) = uVar10;
  piVar5[1] = local_c;
  piVar5[2] = (int)(pbVar11 + (piVar5[2] - *piVar5));
  *piVar5 = (int)pbVar11;
  *(undefined1 **)(uVar4 + 0x30) = puVar9;
  FUN_0041bbe0(uVar4,(int)piVar5,1);
  return;
}


// ==== FUN_0041bbc0 @ 0041bbc0 ====

void __cdecl FUN_0041bbc0(undefined4 param_1,int param_2)

{
  (**(code **)(param_2 + 0x24))(*(undefined4 *)(param_2 + 0x28),param_1);
  return;
}


// ==== FUN_0041bbe0 @ 0041bbe0 ====

int __cdecl FUN_0041bbe0(int param_1,int param_2,int param_3)

{
  undefined4 uVar1;
  undefined1 *puVar2;
  uint uVar3;
  undefined4 *puVar4;
  uint uVar5;
  undefined4 *puVar6;
  undefined4 *puVar7;
  undefined4 *local_4;
  
  puVar4 = *(undefined4 **)(param_1 + 0x30);
  puVar6 = *(undefined4 **)(param_1 + 0x2c);
  local_4 = *(undefined4 **)(param_2 + 0xc);
  if (puVar4 < puVar6) {
    puVar4 = *(undefined4 **)(param_1 + 0x28);
  }
  uVar3 = *(uint *)(param_2 + 0x10);
  uVar5 = (int)puVar4 - (int)puVar6;
  if (uVar3 < (uint)((int)puVar4 - (int)puVar6)) {
    uVar5 = uVar3;
  }
  if ((uVar5 != 0) && (param_3 == -5)) {
    param_3 = 0;
  }
  *(uint *)(param_2 + 0x10) = uVar3 - uVar5;
  *(uint *)(param_2 + 0x14) = *(int *)(param_2 + 0x14) + uVar5;
  if (*(code **)(param_1 + 0x34) != (code *)0x0) {
    uVar1 = (**(code **)(param_1 + 0x34))(*(undefined4 *)(param_1 + 0x38),puVar6,uVar5);
    *(undefined4 *)(param_1 + 0x38) = uVar1;
    *(undefined4 *)(param_2 + 0x30) = uVar1;
  }
  puVar4 = puVar6;
  puVar7 = local_4;
  for (uVar3 = uVar5 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
    *puVar7 = *puVar4;
    puVar4 = puVar4 + 1;
    puVar7 = puVar7 + 1;
  }
  puVar2 = (undefined1 *)((int)puVar6 + uVar5);
  for (uVar3 = uVar5 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
    *(undefined1 *)puVar7 = *(undefined1 *)puVar4;
    puVar4 = (undefined4 *)((int)puVar4 + 1);
    puVar7 = (undefined4 *)((int)puVar7 + 1);
  }
  local_4 = (undefined4 *)((int)local_4 + uVar5);
  if (puVar2 == *(undefined1 **)(param_1 + 0x28)) {
    puVar4 = *(undefined4 **)(param_1 + 0x24);
    if (*(undefined1 **)(param_1 + 0x30) == *(undefined1 **)(param_1 + 0x28)) {
      *(undefined4 **)(param_1 + 0x30) = puVar4;
    }
    uVar5 = *(int *)(param_1 + 0x30) - (int)puVar4;
    uVar3 = *(uint *)(param_2 + 0x10);
    if (uVar3 < uVar5) {
      uVar5 = uVar3;
    }
    if ((uVar5 != 0) && (param_3 == -5)) {
      param_3 = 0;
    }
    *(uint *)(param_2 + 0x10) = uVar3 - uVar5;
    *(uint *)(param_2 + 0x14) = *(int *)(param_2 + 0x14) + uVar5;
    if (*(code **)(param_1 + 0x34) != (code *)0x0) {
      uVar1 = (**(code **)(param_1 + 0x34))(*(undefined4 *)(param_1 + 0x38),puVar4,uVar5);
      *(undefined4 *)(param_1 + 0x38) = uVar1;
      *(undefined4 *)(param_2 + 0x30) = uVar1;
    }
    puVar6 = puVar4;
    puVar7 = local_4;
    for (uVar3 = uVar5 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
      *puVar7 = *puVar6;
      puVar6 = puVar6 + 1;
      puVar7 = puVar7 + 1;
    }
    local_4 = (undefined4 *)((int)local_4 + uVar5);
    puVar2 = (undefined1 *)((int)puVar4 + uVar5);
    for (uVar5 = uVar5 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
      *(undefined1 *)puVar7 = *(undefined1 *)puVar6;
      puVar6 = (undefined4 *)((int)puVar6 + 1);
      puVar7 = (undefined4 *)((int)puVar7 + 1);
    }
  }
  *(undefined4 **)(param_2 + 0xc) = local_4;
  *(undefined1 **)(param_1 + 0x2c) = puVar2;
  return param_3;
}


// ==== FUN_0041bd20 @ 0041bd20 ====

undefined4 __cdecl
FUN_0041bd20(uint param_1,int param_2,int param_3,int param_4,int param_5,int *param_6)

{
  int *piVar1;
  byte bVar2;
  uint uVar3;
  uint uVar4;
  uint uVar5;
  uint uVar6;
  uint uVar7;
  uint uVar8;
  byte *pbVar9;
  int iVar10;
  undefined1 *puVar11;
  undefined1 *puVar12;
  int iVar13;
  uint local_14;
  undefined1 *local_10;
  undefined1 *local_c;
  
  local_10 = *(undefined1 **)(param_5 + 0x30);
  uVar6 = *(uint *)(param_5 + 0x20);
  local_14 = param_6[1];
  pbVar9 = (byte *)*param_6;
  uVar5 = *(uint *)(param_5 + 0x1c);
  if (local_10 < *(undefined1 **)(param_5 + 0x2c)) {
    local_c = *(undefined1 **)(param_5 + 0x2c) + (-1 - (int)local_10);
  }
  else {
    local_c = (undefined1 *)(*(int *)(param_5 + 0x28) - (int)local_10);
  }
  uVar3 = *(uint *)(&DAT_0041f128 + param_1 * 4);
  uVar4 = *(uint *)(&DAT_0041f128 + param_2 * 4);
  do {
    for (; uVar5 < 0x14; uVar5 = uVar5 + 8) {
      local_14 = local_14 - 1;
      uVar6 = uVar6 | (uint)*pbVar9 << ((byte)uVar5 & 0x1f);
      pbVar9 = pbVar9 + 1;
    }
    bVar2 = *(byte *)(param_3 + (uVar3 & uVar6) * 8);
    uVar8 = (uint)bVar2;
    iVar13 = param_3 + (uVar3 & uVar6) * 8;
    if (uVar8 == 0) {
LAB_0041bf54:
      uVar6 = uVar6 >> (*(byte *)(iVar13 + 1) & 0x1f);
      uVar5 = uVar5 - *(byte *)(iVar13 + 1);
      *local_10 = *(undefined1 *)(iVar13 + 4);
      local_10 = local_10 + 1;
      local_c = local_c + -1;
    }
    else {
      uVar6 = uVar6 >> (*(byte *)(iVar13 + 1) & 0x1f);
      uVar5 = uVar5 - *(byte *)(iVar13 + 1);
      while ((bVar2 & 0x10) == 0) {
        if ((uVar8 & 0x40) != 0) {
          if ((uVar8 & 0x20) != 0) {
            *(uint *)(param_5 + 0x20) = uVar6;
            iVar10 = (int)pbVar9 - (uVar5 >> 3);
            *(uint *)(param_5 + 0x1c) = uVar5 & 7;
            iVar13 = *param_6;
            param_6[1] = (uVar5 >> 3) + local_14;
            *param_6 = iVar10;
            param_6[2] = param_6[2] + (iVar10 - iVar13);
            *(undefined1 **)(param_5 + 0x30) = local_10;
            return 1;
          }
          param_6[6] = (int)s_invalid_literal_length_code_0041f10c;
          goto LAB_0041c021;
        }
        iVar10 = uVar8 * 4;
        bVar2 = *(byte *)(*(int *)(iVar13 + 4) + (*(uint *)(&DAT_0041f128 + iVar10) & uVar6) * 8);
        uVar8 = (uint)bVar2;
        iVar13 = *(int *)(iVar13 + 4) + (*(uint *)(&DAT_0041f128 + iVar10) & uVar6) * 8;
        if (uVar8 == 0) goto LAB_0041bf54;
        uVar6 = uVar6 >> (*(byte *)(iVar13 + 1) & 0x1f);
        uVar5 = uVar5 - *(byte *)(iVar13 + 1);
      }
      uVar8 = uVar8 & 0xf;
      param_1 = (*(uint *)(&DAT_0041f128 + uVar8 * 4) & uVar6) + *(int *)(iVar13 + 4);
      uVar7 = uVar6 >> (sbyte)uVar8;
      for (uVar5 = uVar5 - uVar8; uVar5 < 0xf; uVar5 = uVar5 + 8) {
        local_14 = local_14 - 1;
        uVar7 = uVar7 | (uint)*pbVar9 << ((byte)uVar5 & 0x1f);
        pbVar9 = pbVar9 + 1;
      }
      iVar13 = param_4 + (uVar4 & uVar7) * 8;
      uVar6 = uVar7 >> (*(byte *)(iVar13 + 1) & 0x1f);
      uVar5 = uVar5 - *(byte *)(iVar13 + 1);
      bVar2 = *(byte *)(param_4 + (uVar4 & uVar7) * 8);
      while ((bVar2 & 0x10) == 0) {
        if ((bVar2 & 0x40) != 0) {
          param_6[6] = (int)s_invalid_distance_code_0041f0f4;
LAB_0041c021:
          *(uint *)(param_5 + 0x20) = uVar6;
          iVar10 = (int)pbVar9 - (uVar5 >> 3);
          *(uint *)(param_5 + 0x1c) = uVar5 & 7;
          iVar13 = *param_6;
          param_6[1] = (uVar5 >> 3) + local_14;
          *param_6 = iVar10;
          param_6[2] = param_6[2] + (iVar10 - iVar13);
          *(undefined1 **)(param_5 + 0x30) = local_10;
          return 0xfffffffd;
        }
        piVar1 = (int *)(iVar13 + 4);
        uVar8 = *(uint *)(&DAT_0041f128 + (uint)bVar2 * 4) & uVar6;
        iVar13 = *piVar1 + uVar8 * 8;
        uVar6 = uVar6 >> (*(byte *)(iVar13 + 1) & 0x1f);
        uVar5 = uVar5 - *(byte *)(iVar13 + 1);
        bVar2 = *(byte *)(*piVar1 + uVar8 * 8);
      }
      uVar8 = bVar2 & 0xf;
      for (; uVar5 < uVar8; uVar5 = uVar5 + 8) {
        local_14 = local_14 - 1;
        uVar6 = uVar6 | (uint)*pbVar9 << ((byte)uVar5 & 0x1f);
        pbVar9 = pbVar9 + 1;
      }
      uVar7 = (*(uint *)(&DAT_0041f128 + uVar8 * 4) & uVar6) + *(int *)(iVar13 + 4);
      uVar6 = uVar6 >> (sbyte)uVar8;
      uVar5 = uVar5 - uVar8;
      local_c = local_c + -param_1;
      if ((uint)((int)local_10 - *(int *)(param_5 + 0x24)) < uVar7) {
        uVar7 = (*(int *)(param_5 + 0x24) - (int)local_10) + uVar7;
        puVar12 = (undefined1 *)(*(int *)(param_5 + 0x28) - uVar7);
        if (uVar7 < param_1) {
          param_1 = param_1 - uVar7;
          do {
            *local_10 = *puVar12;
            local_10 = local_10 + 1;
            puVar12 = puVar12 + 1;
            uVar7 = uVar7 - 1;
          } while (uVar7 != 0);
          puVar12 = *(undefined1 **)(param_5 + 0x24);
        }
      }
      else {
        puVar11 = local_10 + -uVar7;
        *local_10 = *puVar11;
        puVar12 = puVar11 + 2;
        local_10[1] = puVar11[1];
        param_1 = param_1 - 2;
        local_10 = local_10 + 2;
      }
      do {
        *local_10 = *puVar12;
        local_10 = local_10 + 1;
        puVar12 = puVar12 + 1;
        param_1 = param_1 - 1;
      } while (param_1 != 0);
    }
    if ((local_c < (undefined1 *)0x102) || (local_14 < 10)) {
      *(uint *)(param_5 + 0x20) = uVar6;
      iVar10 = (int)pbVar9 - (uVar5 >> 3);
      *(uint *)(param_5 + 0x1c) = uVar5 & 7;
      iVar13 = *param_6;
      param_6[1] = (uVar5 >> 3) + local_14;
      *param_6 = iVar10;
      param_6[2] = param_6[2] + (iVar10 - iVar13);
      *(undefined1 **)(param_5 + 0x30) = local_10;
      return 0;
    }
  } while( true );
}


