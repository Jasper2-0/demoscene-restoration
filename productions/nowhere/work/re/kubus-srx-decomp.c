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
  undefined4 uVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  undefined4 *puVar4;
  undefined4 *puVar5;
  void *local_c;
  code *pcStack_8;
  int local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_10007ea7;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  FUN_10001d50(param_1);
  local_4 = 0;
  *param_1 = &PTR_FUN_10009118;
  cAxStr::operator=((cAxStr *)(param_1 + 3),s_Here_you_type_your_description_o_1000b1ac);
  cAxStr::operator=((cAxStr *)(param_1 + 1),(char *)&DAT_1000b1a4);
  puVar4 = param_1 + 0x32d;
  uVar3 = 0;
  puVar5 = param_1 + 0x32e;
  param_1[5] = 0x41f00000;
  *puVar4 = 0x3c23d70a;
  *puVar5 = 100;
  param_1[0x32f] = 0x3f800000;
  param_1[0x330] = 0x3f000000;
  param_1[0x331] = 0x3dcccccd;
  param_1[0x332] = 0x3dcccccd;
  uVar2 = extraout_ECX;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_standaard_0_05___hoeveel_de_kubu_1000b164);
  local_4._0_1_ = 1;
  uVar1 = extraout_ECX_00;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_rotation_1000b158);
  local_4._0_1_ = 0;
  FUN_100020c0(param_1,uVar1,uVar2,uVar3,puVar4);
  uVar3 = 1;
  uVar2 = extraout_ECX_01;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_het_aantal_cubes_dat_getekend_wo_1000b134);
  local_4._0_1_ = 2;
  uVar1 = extraout_ECX_02;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_cubes_1000b12c);
  local_4._0_1_ = 0;
  FUN_100020c0(param_1,uVar1,uVar2,uVar3,puVar5);
  puVar4 = param_1 + 0x32f;
  uVar3 = 0;
  uVar2 = extraout_ECX_03;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_De_kleur_van_de_plaat_alpha_van_0_1000b0fc);
  local_4._0_1_ = 3;
  uVar1 = extraout_ECX_04;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_colora_1000b0f4);
  local_4._0_1_ = 0;
  FUN_100020c0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x330;
  uVar3 = 0;
  uVar2 = extraout_ECX_05;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_De_kleur_van_de_plaat_rood__van_0_1000b0c4);
  local_4._0_1_ = 4;
  uVar1 = extraout_ECX_06;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_colorr_1000b0bc);
  local_4._0_1_ = 0;
  FUN_100020c0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x331;
  uVar3 = 0;
  uVar2 = extraout_ECX_07;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_De_kleur_van_de_plaat_groen__van_1000b08c);
  local_4._0_1_ = 5;
  uVar1 = extraout_ECX_08;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_colorg_1000b084);
  local_4._0_1_ = 0;
  FUN_100020c0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x332;
  uVar3 = 0;
  uVar2 = extraout_ECX_09;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_De_kleur_van_de_plaat_blauw__van_1000b054);
  local_4._0_1_ = 6;
  uVar1 = extraout_ECX_10;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_colorb_1000b04c);
  local_4._0_1_ = 0;
  FUN_100020c0(param_1,uVar1,uVar2,uVar3,puVar4);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd4,s_Resets_the_effect_1000b038);
  local_4._0_1_ = 7;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd0,s_reset_1000b030);
  local_4 = (uint)local_4._1_3_ << 8;
  FUN_10002170((int)param_1);
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10001210 @ 10001210 ====

undefined4 * __thiscall FUN_10001210(void *this,byte param_1)

{
  FUN_10001230(this);
  if ((param_1 & 1) != 0) {
    FUN_100028d6(this);
  }
  return this;
}


// ==== FUN_10001230 @ 10001230 ====

void __fastcall FUN_10001230(undefined4 *param_1)

{
  *param_1 = &PTR_FUN_10009118;
  FUN_10002320(param_1);
  return;
}


// ==== FUN_10001240 @ 10001240 ====

undefined4 __fastcall FUN_10001240(int param_1)

{
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_10007ec9;
  pvStack_c = ExceptionList;
  uStack_4 = 0;
  ExceptionList = &pvStack_c;
  cAxStr::operator=((cAxStr *)(param_1 + 8),(cAxStr *)&stack0x00000004);
  uStack_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  ExceptionList = pvStack_c;
  return 1;
}


// ==== FUN_10001290 @ 10001290 ====

undefined1 FUN_10001290(void)

{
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

void FUN_100012c0(void)

{
  int *piVar1;
  int iVar2;
  float10 fVar3;
  float10 fVar4;
  longlong lVar5;
  longlong lVar6;
  longlong lVar7;
  longlong lVar8;
  float fStack_e4;
  int *piStack_e0;
  undefined4 uStack_dc;
  undefined4 *puStack_d8;
  undefined4 local_80;
  undefined4 local_7c;
  undefined4 local_78;
  undefined4 local_74;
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
  undefined4 uStack_40;
  undefined4 uStack_3c;
  undefined4 uStack_38;
  undefined4 uStack_34;
  undefined4 uStack_30;
  undefined4 uStack_2c;
  undefined4 uStack_28;
  undefined4 uStack_24;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  
  local_48 = 0;
  local_4c = 0;
  local_50 = 0;
  local_54 = 0;
  local_5c = 0;
  local_60 = 0;
  local_64 = 0;
  local_68 = 0;
  local_70 = 0;
  local_74 = 0;
  local_78 = 0;
  local_7c = 0;
  local_44 = 0x3f800000;
  local_58 = 0x3f800000;
  local_6c = 0x3f800000;
  local_80 = 0x3f800000;
  piStack_e0 = *(int **)d3ddev_exref;
  puStack_d8 = &local_80;
  uStack_dc = 1;
  fStack_e4 = 2.5258502e-29;
  (**(code **)(*piStack_e0 + 0x2c))();
  piVar1 = *(int **)d3dx_exref;
  iVar2 = *piVar1;
  fStack_e4 = 2.525858e-29;
  lVar5 = __ftol();
  fStack_e4 = 2.5258646e-29;
  lVar6 = __ftol();
  fStack_e4 = 2.5258713e-29;
  lVar7 = __ftol();
  fStack_e4 = 2.525878e-29;
  lVar8 = __ftol();
  fStack_e4 = (float)((int)lVar8 + (((int)lVar5 * 0x100 + (int)lVar6) * 0x100 + (int)lVar7) * -0x100
                     );
  (**(code **)(iVar2 + 0x58))(piVar1);
  uStack_20 = 0;
  uStack_24 = 0;
  uStack_28 = 0;
  uStack_30 = 0;
  uStack_34 = 0;
  uStack_38 = 0;
  uStack_3c = 0;
  local_44 = 0;
  local_48 = 0;
  local_4c = 0;
  local_50 = 0;
  uStack_18 = 0x3f800000;
  uStack_2c = 0x3f800000;
  uStack_40 = 0x3f800000;
  local_54 = 0x3f800000;
  uStack_1c = 0x43c80000;
  (**(code **)(**(int **)d3ddev_exref + 0x2c))(*(int **)d3ddev_exref,2,&local_54);
  fVar3 = (float10)fcos((float10)_DAT_10009150);
  fVar4 = (float10)fsin((float10)_DAT_10009150);
  puStack_d8 = (undefined4 *)0x0;
  uStack_dc = 0;
  piStack_e0 = (int *)0x0;
  fStack_e4 = (float)(fVar3 / fVar4);
  (**(code **)(**(int **)d3ddev_exref + 0x2c))(*(int **)d3ddev_exref,3,&fStack_e4);
  return;
}


// ==== FUN_100015e0 @ 100015e0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_100015e0(int *param_1)

{
  uint uVar1;
  undefined4 *puVar2;
  int iVar3;
  int iVar4;
  int **ppiVar5;
  float10 fVar6;
  float10 fVar7;
  float fVar8;
  float fVar9;
  float fVar10;
  float fVar11;
  int *piStack_1f0;
  float fStack_1b0;
  float fStack_1ac;
  undefined4 uStack_1a8;
  undefined4 uStack_1a4;
  float fStack_1a0;
  float fStack_19c;
  undefined4 uStack_198;
  undefined4 uStack_194;
  undefined4 uStack_190;
  undefined4 uStack_18c;
  undefined4 uStack_188;
  undefined4 uStack_184;
  undefined4 uStack_180;
  undefined4 uStack_17c;
  undefined4 uStack_178;
  undefined4 uStack_174;
  cMatrix acStack_170 [20];
  float fStack_15c;
  float fStack_158;
  float fStack_14c;
  float fStack_148;
  float afStack_130 [2];
  float fStack_128;
  float fStack_110;
  float fStack_108;
  float afStack_f0 [16];
  float afStack_b0 [16];
  float afStack_70 [28];
  
  if ((char)param_1[6] != '\0') {
    if ((char)param_1[4] == '\0') {
      (**(code **)(*param_1 + 0x10))();
    }
    uVar1 = AxGetTimer();
    iVar4 = 0;
    param_1[0xb] = (int)((float)(uVar1 - param_1[10]) * _DAT_10009164 * (float)param_1[5] +
                        (float)param_1[0xb]);
    uVar1 = AxGetTimer();
    param_1[10] = uVar1;
    piStack_1f0 = (int *)0x1000163c;
    Set('\x05','\x01');
    piStack_1f0 = *(int **)d3ddev_exref;
    (**(code **)(*piStack_1f0 + 0x50))();
    (**(code **)(**(int **)d3ddev_exref + 0x50))(*(int **)d3ddev_exref,0x1b,1);
    (**(code **)(**(int **)d3ddev_exref + 0x50))(*(int **)d3ddev_exref,0x13,2);
    (**(code **)(**(int **)d3ddev_exref + 0x50))(*(int **)d3ddev_exref,0x14,2);
    FUN_100012c0();
    fVar9 = (float)param_1[0xb] * _DAT_10009160;
    if (0 < param_1[0x32e]) {
      do {
        piStack_1f0 = (int *)0x3f800000;
        cMatrix::Identity(acStack_170);
        fVar6 = (float10)fcos((float10)fVar9);
        fVar8 = (float)fVar6;
        fStack_15c = (float)fVar6;
        fVar7 = (float10)fsin((float10)fVar9);
        fVar10 = (float)fVar7;
        fStack_158 = (float)fVar7;
        fVar11 = (float)-fVar7;
        fStack_14c = (float)-fVar7;
        fStack_148 = (float)fVar6;
        puVar2 = (undefined4 *)FUN_10001c20(afStack_f0,(float *)&piStack_1f0,(float *)acStack_170);
        ppiVar5 = &piStack_1f0;
        for (iVar3 = 0x10; iVar3 != 0; iVar3 = iVar3 + -1) {
          *ppiVar5 = (int *)*puVar2;
          puVar2 = puVar2 + 1;
          ppiVar5 = ppiVar5 + 1;
        }
        cMatrix::Identity((cMatrix *)afStack_130);
        afStack_130[0] = fVar8;
        fStack_128 = fVar11;
        fStack_110 = fVar10;
        fStack_108 = fVar8;
        puVar2 = (undefined4 *)FUN_10001c20(afStack_b0,(float *)&piStack_1f0,afStack_130);
        uStack_178 = 0;
        ppiVar5 = &piStack_1f0;
        for (iVar3 = 0x10; iVar3 != 0; iVar3 = iVar3 + -1) {
          *ppiVar5 = (int *)*puVar2;
          puVar2 = puVar2 + 1;
          ppiVar5 = ppiVar5 + 1;
        }
        uStack_17c = 0;
        uStack_180 = 0;
        uStack_184 = 0;
        uStack_18c = 0;
        uStack_190 = 0;
        uStack_194 = 0;
        uStack_198 = 0;
        uStack_1a4 = 0;
        uStack_1a8 = 0;
        uStack_174 = 0x3f800000;
        uStack_188 = 0x3f800000;
        fStack_1b0 = fVar8;
        fStack_1ac = fVar10;
        fStack_1a0 = fVar11;
        fStack_19c = fVar8;
        puVar2 = (undefined4 *)FUN_10001c20(afStack_70,(float *)&piStack_1f0,&fStack_1b0);
        ppiVar5 = &piStack_1f0;
        for (iVar3 = 0x10; iVar3 != 0; iVar3 = iVar3 + -1) {
          *ppiVar5 = (int *)*puVar2;
          puVar2 = puVar2 + 1;
          ppiVar5 = ppiVar5 + 1;
        }
        (**(code **)(**(int **)d3ddev_exref + 0x2c))(*(int **)d3ddev_exref,1,&piStack_1f0);
        iVar4 = iVar4 + 1;
        FUN_100019a0(iVar4);
        fVar9 = fVar9 + (float)param_1[0x32d];
      } while (iVar4 < param_1[0x32e]);
    }
  }
  return;
}


// ==== FUN_10001950 @ 10001950 ====

void __thiscall FUN_10001950(int *param_1,int param_2)

{
  int *piStack_8;
  
  piStack_8 = param_1;
  cAxStr::cAxStr((cAxStr *)&piStack_8,(cAxStr *)(param_1 + param_2 * 3 + 0x201));
  (**(code **)(*param_1 + 0x24))();
  return;
}


// ==== FUN_10001980 @ 10001980 ====

void FUN_10001980(void)

{
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  return;
}


// ==== FUN_10001990 @ 10001990 ====

void FUN_10001990(void)

{
  return;
}


// ==== FUN_100019a0 @ 100019a0 ====

void FUN_100019a0(int param_1)

{
  undefined4 **ppuVar1;
  int iVar2;
  longlong lVar3;
  longlong lVar4;
  longlong lVar5;
  longlong lVar6;
  undefined4 *puVar7;
  undefined4 ***pppuVar8;
  undefined4 **ppuStack_190;
  undefined4 **ppuStack_18c;
  undefined4 **ppuStack_188;
  undefined4 uStack_184;
  undefined4 uStack_180;
  undefined4 **ppuStack_17c;
  undefined4 **ppuStack_178;
  undefined4 **ppuStack_174;
  undefined4 **local_160;
  undefined4 *local_15c;
  undefined4 *local_158;
  undefined4 local_14c;
  undefined4 **local_148;
  undefined4 local_144;
  float local_138;
  undefined4 **local_134;
  undefined4 **local_130;
  undefined4 *local_12c;
  undefined4 uStack_120;
  undefined4 uStack_11c;
  undefined4 uStack_118;
  float fStack_10c;
  undefined4 **local_108;
  float local_104;
  undefined4 *local_100;
  undefined4 **ppuStack_f4;
  undefined4 uStack_f0;
  undefined4 uStack_ec;
  float fStack_e0;
  undefined4 *local_dc;
  undefined4 **local_d8;
  undefined4 *local_d4;
  undefined4 **ppuStack_c8;
  undefined4 **ppuStack_c4;
  undefined4 uStack_c0;
  float fStack_b4;
  undefined4 *local_b0;
  undefined4 *local_ac;
  undefined4 *local_a8;
  undefined4 **ppuStack_88;
  float fStack_84;
  undefined4 **ppuStack_80;
  undefined4 **ppuStack_5c;
  float fStack_58;
  float fStack_54;
  
  ppuStack_174 = (undefined4 **)0x100019bb;
  lVar3 = __ftol();
  ppuStack_174 = (undefined4 **)0x100019d1;
  lVar4 = __ftol();
  ppuStack_174 = (undefined4 **)0x100019e7;
  lVar5 = __ftol();
  ppuStack_174 = (undefined4 **)0x100019fd;
  lVar6 = __ftol();
  ppuVar1 = &local_15c;
  iVar2 = 8;
  do {
    ppuVar1[1] = (undefined4 *)0x0;
    *ppuVar1 = (undefined4 *)0x0;
    ppuVar1[-1] = (undefined4 *)0x0;
    ppuVar1[3] = (undefined4 *)0x0;
    ppuVar1[2] = (undefined4 *)0x0;
    ppuVar1[4] = (undefined4 *)0xc1300000;
    ppuVar1[5] = (undefined4 *)
                 ((int)lVar6 + (((int)lVar3 * 0x100 + (int)lVar4) * 0x100 + (int)lVar5) * -0x100);
    ppuVar1[9] = (undefined4 *)0x0;
    ppuVar1[8] = (undefined4 *)0x0;
    ppuVar1[7] = (undefined4 *)0x0;
    ppuVar1[6] = (undefined4 *)0x0;
    ppuVar1 = ppuVar1 + 0xb;
    iVar2 = iVar2 + -1;
  } while (iVar2 != 0);
  ppuStack_174 = (undefined4 **)0x0;
  local_160 = (undefined4 **)(float)-param_1;
  ppuStack_178 = (undefined4 **)0x5;
  local_134 = (undefined4 **)(float)param_1;
  ppuStack_188 = *(undefined4 ***)d3ddev_exref;
  ppuStack_17c = &local_160;
  uStack_180 = 0x252;
  uStack_184 = 3;
  ppuStack_18c = (undefined4 **)0x10001ac8;
  local_15c = local_160;
  local_158 = local_160;
  local_130 = local_160;
  local_12c = local_160;
  local_108 = local_134;
  local_104 = (float)local_134;
  local_100 = local_160;
  local_dc = local_160;
  local_d8 = local_134;
  local_d4 = local_160;
  local_b0 = local_160;
  local_ac = local_160;
  local_a8 = local_160;
  (**(code **)((int)*ppuStack_188 + 100))();
  ppuStack_178 = ppuStack_17c;
  ppuStack_174 = ppuStack_17c;
  local_148 = ppuStack_17c;
  local_14c = uStack_180;
  uStack_120 = uStack_180;
  ppuStack_f4 = ppuStack_17c;
  uStack_11c = uStack_180;
  uStack_f0 = uStack_180;
  ppuStack_c8 = ppuStack_17c;
  local_144 = uStack_180;
  uStack_118 = uStack_180;
  uStack_ec = uStack_180;
  ppuStack_c4 = ppuStack_17c;
  uStack_c0 = uStack_180;
  ppuStack_18c = (undefined4 **)0x0;
  pppuVar8 = &ppuStack_178;
  ppuStack_190 = (undefined4 **)0x5;
  puVar7 = (undefined4 *)0x252;
  (**(code **)(**(int **)d3ddev_exref + 100))(*(int **)d3ddev_exref,3,0x252,pppuVar8);
  ppuStack_190 = pppuVar8;
  ppuStack_18c = pppuVar8;
  ppuStack_188 = pppuVar8;
  local_160 = pppuVar8;
  local_15c = puVar7;
  local_138 = (float)puVar7;
  local_134 = pppuVar8;
  local_130 = pppuVar8;
  fStack_10c = (float)puVar7;
  local_108 = pppuVar8;
  local_104 = (float)puVar7;
  fStack_e0 = (float)puVar7;
  local_dc = puVar7;
  local_d8 = pppuVar8;
  fStack_b4 = (float)puVar7;
  local_b0 = puVar7;
  local_ac = puVar7;
  ppuStack_88 = pppuVar8;
  fStack_84 = (float)puVar7;
  ppuStack_80 = pppuVar8;
  ppuStack_5c = pppuVar8;
  fStack_58 = (float)puVar7;
  fStack_54 = (float)puVar7;
  (**(code **)(**(int **)d3ddev_exref + 100))(*(int **)d3ddev_exref,2,0x252,&ppuStack_190,8,0);
  return;
}


// ==== FUN_10001c20 @ 10001c20 ====

void __cdecl FUN_10001c20(float *param_1,float *param_2,float *param_3)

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


// ==== FUN_10001d50 @ 10001d50 ====

undefined4 * __fastcall FUN_10001d50(undefined4 *param_1)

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
  pcStack_8 = FUN_10007f3d;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 1));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 2));
  local_4._0_1_ = 1;
  cAxStr::cAxStr((cAxStr *)(param_1 + 3));
  local_4._0_1_ = 2;
  FUN_100029e9(param_1 + 0xc,0x14,100,FUN_10001f80);
  local_4 = CONCAT31(local_4._1_3_,3);
  FUN_100029e9(param_1 + 0x200,0xc,100,FUN_10002020);
  local_4 = 4;
  *param_1 = &PTR_FUN_10009168;
  cAxStr::operator=((cAxStr *)(param_1 + 1),s_NONE_DEFINED_1000b2d4);
  cAxStr::operator=((cAxStr *)(param_1 + 2),s_NONE_DEFINED_1000b2d4);
  cAxStr::operator=((cAxStr *)(param_1 + 3),s_No_help_available_1000b2c0);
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
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Speed_of_the_effect__normal_spee_1000b26c);
  local_4._0_1_ = 5;
  uVar1 = extraout_ECX;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_SPEED_1000b264);
  local_4._0_1_ = 4;
  FUN_100020c0(param_1,uVar1,uVar2,uVar3,puVar4);
  uVar3 = 3;
  uVar2 = extraout_ECX_00;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Show_the_effect_on_the_screen__t_1000b234);
  local_4._0_1_ = 6;
  uVar1 = extraout_ECX_01;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,&DAT_1000b230);
  local_4._0_1_ = 4;
  FUN_100020c0(param_1,uVar1,uVar2,uVar3,puVar5);
  uVar3 = 1;
  uVar2 = extraout_ECX_02;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Which_layer_does_the_effect_run__1000b1e4);
  local_4._0_1_ = 7;
  uVar1 = extraout_ECX_03;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_LAYER_1000b1dc);
  local_4 = CONCAT31(local_4._1_3_,4);
  FUN_100020c0(param_1,uVar1,uVar2,uVar3,puVar6);
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10001ed0 @ 10001ed0 ====

undefined4 * __thiscall FUN_10001ed0(void *this,byte param_1)

{
  FUN_10002320(this);
  if ((param_1 & 1) != 0) {
    FUN_100028d6(this);
  }
  return this;
}


// ==== FUN_10001ef0 @ 10001ef0 ====

void __fastcall FUN_10001ef0(int param_1)

{
  void *local_c;
  code *pcStack_8;
  int local_4;
  
  pcStack_8 = FUN_10007f8a;
  local_c = ExceptionList;
  local_4 = 3;
  ExceptionList = &local_c;
  FUN_1000290b(param_1 + 0x800,0xc,100,FUN_10002070);
  local_4._0_1_ = 2;
  FUN_1000290b(param_1 + 0x30,0x14,100,FUN_10001fd0);
  local_4._0_1_ = 1;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 0xc));
  local_4 = (uint)local_4._1_3_ << 8;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10001f80 @ 10001f80 ====

int __fastcall FUN_10001f80(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_10007fac;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 4));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 8));
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10001fd0 @ 10001fd0 ====

void __fastcall FUN_10001fd0(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_10007fcc;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002020 @ 10002020 ====

int __fastcall FUN_10002020(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_10007fec;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 4));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 8));
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10002070 @ 10002070 ====

void __fastcall FUN_10002070(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_1000800c;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_100020c0 @ 100020c0 ====

void __thiscall
FUN_100020c0(void *this,undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4)

{
  void *local_c;
  code *pcStack_8;
  uint local_4;
  
  pcStack_8 = FUN_10008032;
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


// ==== FUN_10002170 @ 10002170 ====

void __fastcall FUN_10002170(int param_1)

{
  void *local_c;
  code *pcStack_8;
  uint local_4;
  
  pcStack_8 = FUN_10008052;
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


// ==== FUN_10002210 @ 10002210 ====

void __thiscall FUN_10002210(int *param_1,undefined4 param_2,undefined4 param_3)

{
  int iVar1;
  cAxStr *this;
  int iVar2;
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_10008069;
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


// ==== FUN_10002290 @ 10002290 ====

void __thiscall FUN_10002290(int param_1,int param_2,cAxStr *param_3)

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


// ==== FUN_10002320 @ 10002320 ====

void __fastcall FUN_10002320(undefined4 *param_1)

{
  void *local_c;
  code *pcStack_8;
  int local_4;
  
  pcStack_8 = FUN_100080ba;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *param_1 = &PTR_FUN_10009168;
  local_4 = 3;
  FUN_1000290b(param_1 + 0x200,0xc,100,FUN_10002070);
  local_4._0_1_ = 2;
  FUN_1000290b(param_1 + 0xc,0x14,100,FUN_10001fd0);
  local_4._0_1_ = 1;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 3));
  local_4 = (uint)local_4._1_3_ << 8;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 2));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 1));
  ExceptionList = local_c;
  return;
}


// ==== FUN_100023b0 @ 100023b0 ====

undefined1 FUN_100023b0(void)

{
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  return 1;
}


// ==== FUN_100023c0 @ 100023c0 ====

void FUN_100023c0(void)

{
  return;
}


// ==== FUN_100023d0 @ 100023d0 ====

void FUN_100023d0(void)

{
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_100080d9;
  pvStack_c = ExceptionList;
  uStack_4 = 0xffffffff;
  ExceptionList = &pvStack_c;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  ExceptionList = pvStack_c;
  return;
}


// ==== FUN_10002410 @ 10002410 ====

void FUN_10002410(void)

{
  return;
}


// ==== GetEffectInterface @ 10002420 ====

undefined4 __cdecl GetEffectInterface(int *param_1)

{
  uint in_EAX;
  undefined4 *puVar1;
  
                    /* 0x2420  2  GetEffectInterface */
  if (*param_1 != 0) {
    return in_EAX & 0xffffff00;
  }
  puVar1 = operator_new(0xccc);
  if (puVar1 != (undefined4 *)0x0) {
    puVar1 = FUN_10001000(puVar1);
    *param_1 = (int)puVar1;
    return CONCAT31((int3)((uint)puVar1 >> 8),1);
  }
  *param_1 = 0;
  return 1;
}


// ==== FreeEffectInterface @ 10002460 ====

uint __cdecl FreeEffectInterface(int *param_1)

{
  uint in_EAX;
  undefined4 uVar1;
  
                    /* 0x2460  1  FreeEffectInterface */
  if ((int *)*param_1 == (int *)0x0) {
    return in_EAX & 0xffffff00;
  }
  uVar1 = (**(code **)(*(int *)*param_1 + 0x30))(1);
  *param_1 = 0;
  return CONCAT31((int3)((uint)uVar1 >> 8),1);
}


// ==== GetName @ 10002480 ====

void __cdecl GetName(undefined4 *param_1)

{
  char cVar1;
  uint uVar2;
  uint uVar3;
  undefined4 *puVar4;
  char *pcVar5;
  
                    /* 0x2480  3  GetName */
  uVar2 = 0xffffffff;
  pcVar5 = (char *)&DAT_1000b1a4;
  do {
    if (uVar2 == 0) break;
    uVar2 = uVar2 - 1;
    cVar1 = *pcVar5;
    pcVar5 = pcVar5 + 1;
  } while (cVar1 != '\0');
  puVar4 = &DAT_1000b1a4;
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


// ==== FUN_100024b0 @ 100024b0 ====

void FUN_100024b0(undefined *UNRECOVERED_JUMPTABLE)

{
  ExceptionList = *(void **)ExceptionList;
                    /* WARNING: Could not recover jumptable at 0x100024db. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_100024e4 @ 100024e4 ====

void FUN_100024e4(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x100024e9. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_100024eb @ 100024eb ====

void FUN_100024eb(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x100024f0. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_100024f2 @ 100024f2 ====

void FUN_100024f2(PVOID param_1,PEXCEPTION_RECORD param_2)

{
  void *pvVar1;
  
  pvVar1 = ExceptionList;
  RtlUnwind(param_1,(PVOID)0x1000251a,param_2,(PVOID)0x0);
  param_2->ExceptionFlags = param_2->ExceptionFlags & 0xfffffffd;
  *(void **)pvVar1 = ExceptionList;
  ExceptionList = pvVar1;
  return;
}


// ==== FUN_10002541 @ 10002541 ====

undefined4 __cdecl
FUN_10002541(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  int *in_EAX;
  undefined4 uVar1;
  
  uVar1 = FUN_10002c22(param_1,param_2,param_3,param_4,in_EAX,0,(PVOID)0x0,'\0');
  return uVar1;
}


// ==== FUN_10002577 @ 10002577 ====

undefined4 __cdecl
FUN_10002577(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4,int param_5)

{
  undefined4 uVar1;
  void *local_18;
  code *local_14;
  undefined4 local_10;
  undefined4 local_c;
  int local_8;
  
  local_10 = param_2;
  local_14 = FUN_100025cb;
  local_8 = param_4 + 1;
  local_c = param_1;
  local_18 = ExceptionList;
  ExceptionList = &local_18;
  uVar1 = __CallSettingFrame_12(param_3,param_1,param_5);
  ExceptionList = local_18;
  return uVar1;
}


// ==== FUN_100025cb @ 100025cb ====

void __cdecl FUN_100025cb(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3)

{
  FUN_10002c22(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),param_2,'\0');
  return;
}


// ==== FUN_100025f0 @ 100025f0 ====

undefined4 __cdecl
FUN_100025f0(undefined4 *param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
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
  local_28 = FUN_100026a6;
  local_24 = param_5;
  local_20 = param_2;
  local_1c = param_6;
  local_18 = param_7;
  local_8 = 0;
  local_14 = 0x10002678;
  local_2c = ExceptionList;
  ExceptionList = &local_2c;
  local_34 = param_1;
  local_30 = param_3;
  ppuVar3 = &local_34;
  uVar2 = *param_1;
  pDVar1 = FUN_10003511();
  (*(code *)pDVar1[0x1a])(uVar2,ppuVar3);
  if (local_8 != 0) {
    *local_2c = *(undefined4 *)ExceptionList;
  }
  ExceptionList = local_2c;
  return 0;
}


// ==== FUN_100026a6 @ 100026a6 ====

undefined4 __cdecl FUN_100026a6(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3)

{
  undefined4 uVar1;
  
  if ((param_1->ExceptionFlags & 0x66) != 0) {
    *(undefined4 *)((int)param_2 + 0x24) = 1;
    return 1;
  }
  FUN_10002c22(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),*(PVOID *)((int)param_2 + 0x14),'\x01');
  if (*(int *)((int)param_2 + 0x24) == 0) {
    FUN_100024f2(param_2,param_1);
  }
                    /* WARNING: Could not recover jumptable at 0x10002710. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  uVar1 = (**(code **)((int)param_2 + 0x18))();
  return uVar1;
}


// ==== FUN_1000271b @ 1000271b ====

int __cdecl FUN_1000271b(int param_1,int param_2,int param_3,uint *param_4,uint *param_5)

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
      FUN_10003679();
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
    FUN_10003679();
  }
  return iVar1 + uVar5 * 0x14;
}


// ==== FUN_10002796 @ 10002796 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10002796(void)

{
  void *extraout_ECX;
  
  FUN_100027ae();
  _DAT_1000bfe4 = FUN_1000371f();
  FUN_100036cf(extraout_ECX);
  return;
}


// ==== FUN_100027ad @ 100027ad ====

void FUN_100027ad(void)

{
  return;
}


// ==== FUN_100027ae @ 100027ae ====

void FUN_100027ae(void)

{
  PTR_FUN_1000b31c = FUN_100037a2;
  PTR_FUN_1000b318 = __cfltcvt;
  PTR_FUN_1000b320 = __fassign;
  PTR_FUN_1000b324 = FUN_10003748;
  PTR_FUN_1000b328 = FUN_100037f0;
  PTR_FUN_1000b32c = __cfltcvt;
  return;
}


// ==== __global_unwind2 @ 100027e8 ====

/* Library Function - Single Match
    __global_unwind2
   
   Library: Visual Studio */

void __cdecl __global_unwind2(PVOID param_1)

{
  RtlUnwind(param_1,(PVOID)0x10002800,(PEXCEPTION_RECORD)0x0,(PVOID)0x0);
  return;
}


// ==== FUN_10002808 @ 10002808 ====

undefined4 FUN_10002808(int param_1,undefined4 param_2,undefined4 param_3,undefined4 *param_4)

{
  undefined4 uVar1;
  
  uVar1 = 1;
  if ((*(uint *)(param_1 + 4) & 6) != 0) {
    *param_4 = param_2;
    uVar1 = 3;
  }
  return uVar1;
}


// ==== __local_unwind2 @ 1000282a ====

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
  pcStack_18 = FUN_10002808;
  pvStack_1c = ExceptionList;
  ExceptionList = &pvStack_1c;
  while( true ) {
    iVar1 = *(int *)(param_1 + 8);
    iVar2 = *(int *)(param_1 + 0xc);
    if ((iVar2 == -1) || (iVar2 == param_2)) break;
    local_14 = *(undefined4 *)(iVar1 + iVar2 * 0xc);
    *(undefined4 *)(param_1 + 0xc) = local_14;
    if (*(int *)(iVar1 + 4 + iVar2 * 0xc) == 0) {
      FUN_100028be();
      (**(code **)(iVar1 + 8 + iVar2 * 0xc))();
    }
  }
  ExceptionList = pvStack_1c;
  return;
}


// ==== __abnormal_termination @ 10002892 ====

/* Library Function - Single Match
    __abnormal_termination
   
   Library: Visual Studio */

int __cdecl __abnormal_termination(void)

{
  int iVar1;
  
  iVar1 = 0;
  if ((*(code **)((int)ExceptionList + 4) == FUN_10002808) &&
     (*(int *)((int)ExceptionList + 8) == *(int *)(*(int *)((int)ExceptionList + 0xc) + 0xc))) {
    iVar1 = 1;
  }
  return iVar1;
}


// ==== __NLG_Notify1 @ 100028b5 ====

/* Library Function - Single Match
    __NLG_Notify1
   
   Libraries: Visual Studio 2017 Debug, Visual Studio 2017 Release, Visual Studio 2019 Debug, Visual
   Studio 2019 Release */

void __fastcall __NLG_Notify1(undefined4 param_1)

{
  undefined4 in_EAX;
  undefined4 unaff_EBP;
  
  DAT_1000b300 = param_1;
  DAT_1000b2fc = in_EAX;
  DAT_1000b304 = unaff_EBP;
  return;
}


// ==== FUN_100028be @ 100028be ====

void FUN_100028be(void)

{
  undefined4 in_EAX;
  int unaff_EBP;
  
  DAT_1000b300 = *(undefined4 *)(unaff_EBP + 8);
  DAT_1000b2fc = in_EAX;
  DAT_1000b304 = unaff_EBP;
  return;
}


// ==== FUN_100028d6 @ 100028d6 ====

void __cdecl FUN_100028d6(LPVOID param_1)

{
  FUN_10003b6e(param_1);
  return;
}


// ==== __ftol @ 100028e4 ====

/* Library Function - Single Match
    __ftol
   
   Library: Visual Studio */

longlong __ftol(void)

{
  float10 in_ST0;
  
  return (longlong)ROUND(in_ST0);
}


// ==== FUN_1000290b @ 1000290b ====

void FUN_1000290b(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100091a0;
  pcStack_10 = FUN_10003bc0;
  local_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &local_14;
  while( true ) {
    param_3 = param_3 + -1;
    if (param_3 < 0) break;
    (*(code *)param_4)();
  }
  local_8 = 0xffffffff;
  FUN_10002973();
  ExceptionList = local_14;
  return;
}


// ==== FUN_10002973 @ 10002973 ====

void FUN_10002973(void)

{
  int unaff_EBP;
  
  if (*(int *)(unaff_EBP + -0x1c) == 0) {
    FUN_1000298b(*(undefined4 *)(unaff_EBP + 8),*(undefined4 *)(unaff_EBP + 0xc),
                 *(int *)(unaff_EBP + 0x10),*(undefined **)(unaff_EBP + 0x14));
  }
  return;
}


// ==== FUN_1000298b @ 1000298b ====

void FUN_1000298b(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100091b0;
  pcStack_10 = FUN_10003bc0;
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


// ==== FUN_100029c7 @ 100029c7 ====

void FUN_100029c7(void)

{
  int unaff_EBP;
  
  FUN_10003015(*(undefined4 **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_100029d1 @ 100029d1 ====

void FUN_100029d1(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return;
}


// ==== FUN_100029e9 @ 100029e9 ====

void FUN_100029e9(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  int local_20;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100091c0;
  pcStack_10 = FUN_10003bc0;
  local_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &local_14;
  for (local_20 = 0; local_20 < param_3; local_20 = local_20 + 1) {
    (*(code *)param_4)();
  }
  local_8 = 0xffffffff;
  FUN_10002a53();
  ExceptionList = local_14;
  return;
}


// ==== FUN_10002a53 @ 10002a53 ====

void FUN_10002a53(void)

{
  int unaff_EBP;
  
  if (*(int *)(unaff_EBP + -0x20) == 0) {
    FUN_1000298b(*(undefined4 *)(unaff_EBP + 8),*(undefined4 *)(unaff_EBP + 0xc),
                 *(int *)(unaff_EBP + -0x1c),*(undefined **)(unaff_EBP + 0x18));
  }
  return;
}


// ==== operator_new @ 10002a6b ====

/* Library Function - Single Match
    void * __cdecl operator new(unsigned int)
   
   Library: Visual Studio 2003 Release */

void * __cdecl operator_new(uint param_1)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(param_1,1);
  return pvVar1;
}


// ==== FUN_10002a79 @ 10002a79 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_10002a79(undefined4 param_1,int param_2)

{
  int iVar1;
  undefined4 uVar2;
  
  if (param_2 == 1) {
    DAT_1000c000 = GetVersion();
    iVar1 = FUN_1000448a(1);
    if (iVar1 != 0) {
      _DAT_1000c00c = DAT_1000c000 >> 8 & 0xff;
      _DAT_1000c008 = DAT_1000c000 & 0xff;
      DAT_1000c000 = DAT_1000c000 >> 0x10;
      _DAT_1000c004 = _DAT_1000c008 * 0x100 + _DAT_1000c00c;
      iVar1 = FUN_1000348c();
      if (iVar1 != 0) {
        DAT_1000c6d4 = GetCommandLineA();
        DAT_1000bfec = FUN_10004358();
        FUN_10003e42();
        FUN_1000410b();
        FUN_10004052();
        FUN_10003d24();
        DAT_1000bfe8 = DAT_1000bfe8 + 1;
        goto LAB_10002b4c;
      }
      FUN_100044c6();
    }
LAB_10002ad9:
    uVar2 = 0;
  }
  else {
    if (param_2 == 0) {
      if (DAT_1000bfe8 < 1) goto LAB_10002ad9;
      DAT_1000bfe8 = DAT_1000bfe8 + -1;
      if (DAT_1000c038 == 0) {
        FUN_10003d62();
      }
      FUN_10003ffe();
      FUN_100034e0();
      FUN_100044c6();
    }
    else if (param_2 == 3) {
      FUN_10003578((LPVOID)0x0);
    }
LAB_10002b4c:
    uVar2 = 1;
  }
  return uVar2;
}


// ==== entry @ 10002b52 ====

int entry(undefined4 param_1,int param_2,undefined4 param_3)

{
  int iVar1;
  int iVar2;
  int iVar3;
  
  iVar1 = param_2;
  iVar2 = DAT_1000bfe8;
  if (param_2 != 0) {
    if ((param_2 != 1) && (param_2 != 2)) goto LAB_10002b9a;
    if ((DAT_1000c6d8 != (code *)0x0) &&
       (iVar2 = (*DAT_1000c6d8)(param_1,param_2,param_3), iVar2 == 0)) {
      return 0;
    }
    iVar2 = FUN_10002a79(param_1,param_2);
  }
  if (iVar2 == 0) {
    return 0;
  }
LAB_10002b9a:
  iVar2 = FUN_1000453b();
  if (param_2 == 1) {
    if (iVar2 != 0) {
      return iVar2;
    }
    FUN_10002a79(param_1,0);
  }
  if ((param_2 != 0) && (param_2 != 3)) {
    return iVar2;
  }
  iVar3 = FUN_10002a79(param_1,param_2);
  param_2 = iVar2;
  if (iVar3 == 0) {
    param_2 = 0;
  }
  if (param_2 != 0) {
    if (DAT_1000c6d8 != (code *)0x0) {
      iVar2 = (*DAT_1000c6d8)(param_1,iVar1,param_3);
      return iVar2;
    }
    return param_2;
  }
  return 0;
}


// ==== __amsg_exit @ 10002bef ====

/* Library Function - Single Match
    __amsg_exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __amsg_exit(int param_1)

{
  if ((DAT_1000bff4 == 1) || ((DAT_1000bff4 == 0 && (DAT_1000bff8 == 1)))) {
    FUN_10004541();
  }
  FUN_1000457a(param_1);
  (*(code *)PTR___exit_1000b308)(0xff);
  return;
}


// ==== FUN_10002c22 @ 10002c22 ====

undefined4 __cdecl
FUN_10002c22(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int *param_5,
            int param_6,PVOID param_7,char param_8)

{
  code *pcVar1;
  undefined4 uVar2;
  
  if (*param_5 != 0x19930520) {
    FUN_10003679();
  }
  if ((param_1->ExceptionFlags & 0x66) == 0) {
    if (param_5[3] != 0) {
      if (((param_1->ExceptionCode == 0xe06d7363) && (0x19930520 < param_1->ExceptionInformation[0])
          ) && (pcVar1 = *(code **)(param_1->ExceptionInformation[2] + 8), pcVar1 != (code *)0x0)) {
        uVar2 = (*pcVar1)(param_1,param_2,param_3,param_4,param_5,param_6,param_7,param_8);
        return uVar2;
      }
      FUN_10002cbd(param_1,param_2,param_3,param_4,(int)param_5,param_8,param_6,param_7);
    }
  }
  else if ((param_5[1] != 0) && (param_6 == 0)) {
    FUN_10002f77((int)param_2,param_4,(int)param_5,-1);
  }
  return 1;
}


// ==== FUN_10002cbd @ 10002cbd ====

void __cdecl
FUN_10002cbd(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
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
    FUN_10003679();
  }
  if (param_1->ExceptionCode == 0xe06d7363) {
    if (((param_1->NumberParameters == 3) && (param_1->ExceptionInformation[0] == 0x19930520)) &&
       (param_1->ExceptionInformation[2] == 0)) {
      pDVar3 = FUN_10003511();
      if (pDVar3[0x1b] == 0) {
        return;
      }
      pDVar3 = FUN_10003511();
      param_1 = (PEXCEPTION_RECORD)pDVar3[0x1b];
      pDVar3 = FUN_10003511();
      param_3 = pDVar3[0x1c];
      local_18 = CONCAT31(local_18._1_3_,1);
      bVar2 = FUN_10004731(param_1,1);
      if (CONCAT31(extraout_var,bVar2) == 0) {
        FUN_10003679();
      }
      if (param_1->ExceptionCode != 0xe06d7363) goto LAB_10002e45;
      if (((param_1->NumberParameters == 3) && (param_1->ExceptionInformation[0] == 0x19930520)) &&
         (param_1->ExceptionInformation[2] == 0)) {
        FUN_10003679();
      }
    }
    iVar5 = local_14;
    if (((param_1->ExceptionCode == 0xe06d7363) && (param_1->NumberParameters == 3)) &&
       (param_1->ExceptionInformation[0] == 0x19930520)) {
      piVar4 = (int *)FUN_1000271b(param_5,param_7,local_14,&local_8,&local_1c);
      do {
        if (local_1c <= local_8) {
          if (param_6 == '\0') {
            return;
          }
          FUN_100033af((int)param_1);
          return;
        }
        if ((*piVar4 <= iVar5) && (iVar5 <= piVar4[1])) {
          pbVar1 = (byte *)piVar4[4];
          for (local_10 = piVar4[3]; iVar5 = local_14, 0 < local_10; local_10 = local_10 + -1) {
            piVar6 = *(int **)(param_1->ExceptionInformation[2] + 0xc);
            for (local_c = *piVar6; 0 < local_c; local_c = local_c + -1) {
              piVar6 = piVar6 + 1;
              iVar5 = FUN_10002f1a(pbVar1,(byte *)*piVar6,(uint *)param_1->ExceptionInformation[2]);
              if (iVar5 != 0) {
                FUN_1000302b(param_1,param_2,param_3,param_4,param_5,pbVar1,(byte *)*piVar6,piVar4,
                             param_7,param_8);
                iVar5 = local_14;
                goto LAB_10002e25;
              }
            }
            pbVar1 = pbVar1 + 0x10;
          }
        }
LAB_10002e25:
        local_8 = local_8 + 1;
        piVar4 = piVar4 + 5;
      } while( true );
    }
  }
LAB_10002e45:
  if (param_6 == '\0') {
    FUN_10002e70(param_1,param_2,param_3,param_4,param_5,local_14,param_7,param_8);
    return;
  }
  FUN_10003618();
  return;
}


// ==== FUN_10002e70 @ 10002e70 ====

void __cdecl
FUN_10002e70(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
            int param_6,int param_7,PVOID param_8)

{
  DWORD *pDVar1;
  int iVar2;
  int *piVar3;
  int iVar4;
  uint local_c;
  uint local_8;
  
  pDVar1 = FUN_10003511();
  if ((pDVar1[0x1a] != 0) &&
     (iVar2 = FUN_100025f0(&param_1->ExceptionCode,param_2,param_3,param_4,param_5,param_7,param_8),
     iVar2 != 0)) {
    return;
  }
  piVar3 = (int *)FUN_1000271b(param_5,param_7,param_6,&local_8,&local_c);
  for (; local_8 < local_c; local_8 = local_8 + 1) {
    if ((*piVar3 <= param_6) && (param_6 <= piVar3[1])) {
      iVar4 = piVar3[3] * 0x10 + piVar3[4];
      iVar2 = *(int *)(iVar4 + -0xc);
      if ((iVar2 == 0) || (*(char *)(iVar2 + 8) == '\0')) {
        FUN_1000302b(param_1,param_2,param_3,param_4,param_5,(byte *)(iVar4 + -0x10),(byte *)0x0,
                     piVar3,param_7,param_8);
      }
    }
    piVar3 = piVar3 + 5;
  }
  return;
}


// ==== FUN_10002f1a @ 10002f1a ====

undefined4 __cdecl FUN_10002f1a(byte *param_1,byte *param_2,uint *param_3)

{
  int iVar1;
  undefined4 uVar2;
  
  iVar1 = *(int *)(param_1 + 4);
  if ((iVar1 == 0) || (*(char *)(iVar1 + 8) == '\0')) {
LAB_10002f71:
    uVar2 = 1;
  }
  else {
    if (iVar1 == *(int *)(param_2 + 4)) {
LAB_10002f4b:
      if (((((*param_2 & 2) == 0) || ((*param_1 & 8) != 0)) &&
          (((*param_3 & 1) == 0 || ((*param_1 & 1) != 0)))) &&
         (((*param_3 & 2) == 0 || ((*param_1 & 2) != 0)))) goto LAB_10002f71;
    }
    else {
      iVar1 = _strcmp((char *)(iVar1 + 8),(char *)(*(int *)(param_2 + 4) + 8));
      if (iVar1 == 0) goto LAB_10002f4b;
    }
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_10002f77 @ 10002f77 ====

void __cdecl FUN_10002f77(int param_1,undefined4 param_2,int param_3,int param_4)

{
  int iVar1;
  int iVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100091d0;
  pcStack_10 = FUN_10003bc0;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  for (iVar2 = *(int *)(param_1 + 8); local_8 = 0xffffffff, iVar2 != param_4;
      iVar2 = *(int *)(*(int *)(param_3 + 8) + iVar2 * 8)) {
    if ((iVar2 < 0) || (*(int *)(param_3 + 4) <= iVar2)) {
      FUN_10003679();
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


// ==== FUN_10002fde @ 10002fde ====

void FUN_10002fde(void)

{
  int unaff_EBP;
  
  FUN_10003015(*(undefined4 **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_10002fe8 @ 10002fe8 ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_10002fe8(void)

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
      *(undefined4 *)(iVar2 + -4) = 0x10002fbd;
      FUN_10003679();
    }
    *(undefined4 *)(unaff_EBP + -4) = 0;
    iVar1 = *(int *)(*(int *)(iVar3 + 8) + 4 + iVar5 * 8);
    if (iVar1 != 0) {
      *(undefined4 *)(iVar2 + -4) = 0x103;
      *(int *)(iVar2 + -8) = iVar4;
      *(int *)(iVar2 + -0xc) = iVar1;
      *(undefined4 *)(iVar2 + -0x10) = 0x10002fd8;
      __CallSettingFrame_12
                (*(undefined4 *)(iVar2 + -0xc),*(undefined4 *)(iVar2 + -8),*(int *)(iVar2 + -4));
    }
    *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  }
  *(int *)(iVar4 + 8) = iVar5;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return;
}


// ==== FUN_10003015 @ 10003015 ====

undefined4 __cdecl FUN_10003015(undefined4 *param_1)

{
  undefined4 uVar1;
  
  if (*(int *)*param_1 != -0x1f928c9d) {
    return 0;
  }
  uVar1 = FUN_10003618();
  return uVar1;
}


// ==== FUN_1000302b @ 1000302b ====

void __cdecl
FUN_1000302b(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
            byte *param_6,byte *param_7,int *param_8,int param_9,PVOID param_10)

{
  undefined *UNRECOVERED_JUMPTABLE;
  
  if (param_7 != (byte *)0x0) {
    FUN_100031eb((int)param_1,(int)param_2,param_6,param_7);
  }
  if (param_10 == (PVOID)0x0) {
    param_10 = param_2;
  }
  FUN_100024f2(param_10,param_1);
  FUN_10002f77((int)param_2,param_4,param_5,*param_8);
  *(int *)((int)param_2 + 8) = param_8[1] + 1;
  UNRECOVERED_JUMPTABLE =
       (undefined *)
       FUN_100030a6((DWORD)param_1,param_2,param_3,param_5,*(undefined4 *)(param_6 + 0xc),param_9,
                    0x100);
  if (UNRECOVERED_JUMPTABLE != (undefined *)0x0) {
    FUN_100024b0(UNRECOVERED_JUMPTABLE);
  }
  return;
}


// ==== FUN_100030a6 @ 100030a6 ====

undefined4 __cdecl
FUN_100030a6(DWORD param_1,undefined4 param_2,DWORD param_3,undefined4 param_4,undefined4 param_5,
            int param_6,int param_7)

{
  DWORD *pDVar1;
  undefined4 uVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_100091e0;
  pcStack_10 = FUN_10003bc0;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  FUN_10003511();
  FUN_10003511();
  pDVar1 = FUN_10003511();
  pDVar1[0x1b] = param_1;
  pDVar1 = FUN_10003511();
  pDVar1[0x1c] = param_3;
  local_8 = 1;
  uVar2 = FUN_10002577(param_2,param_4,param_5,param_6,param_7);
  local_8 = 0xffffffff;
  FUN_10003173();
  ExceptionList = local_14;
  return uVar2;
}


// ==== FUN_1000314b @ 1000314b ====

void FUN_1000314b(void)

{
  int unaff_EBP;
  
  FUN_100031c1(*(int **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_10003155 @ 10003155 ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

undefined4 FUN_10003155(void)

{
  int iVar1;
  int unaff_EBP;
  
  iVar1 = *(int *)(unaff_EBP + -0x18);
  *(undefined4 *)(unaff_EBP + -0x2c) = 0;
  *(undefined4 *)(iVar1 + -4) = 0xffffffff;
  *(int *)(iVar1 + -8) = unaff_EBP + -0x10;
  *(undefined4 *)(iVar1 + -0xc) = 0x10003167;
  __local_unwind2(*(int *)(iVar1 + -8),*(int *)(iVar1 + -4));
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_10003173 @ 10003173 ====

void FUN_10003173(void)

{
  DWORD *pDVar1;
  int unaff_EBP;
  int unaff_ESI;
  int *unaff_EDI;
  
  *(undefined4 *)(unaff_ESI + -4) = *(undefined4 *)(unaff_EBP + -0x28);
  pDVar1 = FUN_10003511();
  pDVar1[0x1b] = *(DWORD *)(unaff_EBP + -0x1c);
  pDVar1 = FUN_10003511();
  pDVar1[0x1c] = *(DWORD *)(unaff_EBP + -0x20);
  if ((((*unaff_EDI == -0x1f928c9d) && (unaff_EDI[4] == 3)) && (unaff_EDI[5] == 0x19930520)) &&
     ((*(int *)(unaff_EBP + -0x24) == 0 && (*(int *)(unaff_EBP + -0x2c) != 0)))) {
    __abnormal_termination();
    FUN_100033af((int)unaff_EDI);
  }
  return;
}


// ==== FUN_100031c1 @ 100031c1 ====

undefined4 __cdecl FUN_100031c1(int *param_1)

{
  int *piVar1;
  
  piVar1 = (int *)*param_1;
  if ((((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) &&
     (piVar1[7] == 0)) {
    return 1;
  }
  return 0;
}


// ==== FUN_100031eb @ 100031eb ====

void __cdecl FUN_100031eb(int param_1,int param_2,byte *param_3,byte *param_4)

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
  
  puStack_c = &DAT_100091f8;
  pcStack_10 = FUN_10003bc0;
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
        bVar2 = FUN_10004731(*(void **)(param_1 + 0x18),1);
        if ((CONCAT31(extraout_var_03,bVar2) != 0) &&
           (bVar2 = FUN_1000474d(piVar1,1), CONCAT31(extraout_var_04,bVar2) != 0)) {
          uVar5 = *(uint *)(param_4 + 0x14);
          puVar4 = (undefined4 *)FUN_10003416(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_10004820(piVar1,puVar4,uVar5);
          ExceptionList = local_14;
          return;
        }
      }
      else {
        ExceptionList = &local_14;
        bVar2 = FUN_10004731(*(void **)(param_1 + 0x18),1);
        if (((CONCAT31(extraout_var_05,bVar2) != 0) &&
            (bVar2 = FUN_1000474d(piVar1,1), CONCAT31(extraout_var_06,bVar2) != 0)) &&
           (bVar2 = FUN_10004769(*(FARPROC *)(param_4 + 0x18)), CONCAT31(extraout_var_07,bVar2) != 0
           )) {
          if ((*param_4 & 4) != 0) {
            FUN_10003416(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
            FUN_100024eb(piVar1,*(undefined **)(param_4 + 0x18));
            ExceptionList = local_14;
            return;
          }
          FUN_10003416(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_100024e4(piVar1,*(undefined **)(param_4 + 0x18));
          ExceptionList = local_14;
          return;
        }
      }
    }
    else {
      ExceptionList = &local_14;
      bVar2 = FUN_10004731(*(void **)(param_1 + 0x18),1);
      if ((CONCAT31(extraout_var_01,bVar2) != 0) &&
         (bVar2 = FUN_1000474d(piVar1,1), CONCAT31(extraout_var_02,bVar2) != 0)) {
        FUN_10004820(piVar1,*(undefined4 **)(param_1 + 0x18),*(uint *)(param_4 + 0x14));
        if (*(int *)(param_4 + 0x14) != 4) {
          ExceptionList = local_14;
          return;
        }
        iVar3 = *piVar1;
        if (iVar3 == 0) {
          ExceptionList = local_14;
          return;
        }
        goto LAB_10003279;
      }
    }
  }
  else {
    ExceptionList = &local_14;
    bVar2 = FUN_10004731(*(void **)(param_1 + 0x18),1);
    if ((CONCAT31(extraout_var,bVar2) != 0) &&
       (bVar2 = FUN_1000474d(piVar1,1), CONCAT31(extraout_var_00,bVar2) != 0)) {
      iVar3 = *(int *)(param_1 + 0x18);
      *piVar1 = iVar3;
LAB_10003279:
      iVar3 = FUN_10003416(iVar3,(int *)(param_4 + 8));
      *piVar1 = iVar3;
      ExceptionList = local_14;
      return;
    }
  }
  FUN_10003679();
  ExceptionList = local_14;
  return;
}


// ==== FUN_100033a3 @ 100033a3 ====

undefined4 FUN_100033a3(void)

{
  return 1;
}


// ==== FUN_100033a7 @ 100033a7 ====

void FUN_100033a7(void)

{
  FUN_10003618();
  return;
}


// ==== FUN_100033af @ 100033af ====

void __cdecl FUN_100033af(int param_1)

{
  undefined *UNRECOVERED_JUMPTABLE;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009208;
  pcStack_10 = FUN_10003bc0;
  local_14 = ExceptionList;
  if ((param_1 != 0) &&
     (UNRECOVERED_JUMPTABLE = *(undefined **)(*(int *)(param_1 + 0x1c) + 4),
     UNRECOVERED_JUMPTABLE != (undefined *)0x0)) {
    local_8 = 0;
    ExceptionList = &local_14;
    FUN_100024e4(*(undefined4 *)(param_1 + 0x18),UNRECOVERED_JUMPTABLE);
  }
  ExceptionList = local_14;
  return;
}


// ==== FUN_10003405 @ 10003405 ====

bool FUN_10003405(void)

{
  int unaff_EBP;
  
  return *(char *)(unaff_EBP + 0xc) != '\0';
}


// ==== FUN_1000340e @ 1000340e ====

void FUN_1000340e(void)

{
  FUN_10003618();
  return;
}


// ==== FUN_10003416 @ 10003416 ====

int __cdecl FUN_10003416(int param_1,int *param_2)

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


// ==== __CallSettingFrame@12 @ 10003440 ====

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


// ==== FUN_1000348c @ 1000348c ====

undefined4 FUN_1000348c(void)

{
  DWORD *lpTlsValue;
  BOOL BVar1;
  DWORD DVar2;
  
  FUN_10004be2();
  DAT_1000b310 = TlsAlloc();
  if (DAT_1000b310 != 0xffffffff) {
    lpTlsValue = (DWORD *)FUN_10004b55(1,0x74);
    if (lpTlsValue != (DWORD *)0x0) {
      BVar1 = TlsSetValue(DAT_1000b310,lpTlsValue);
      if (BVar1 != 0) {
        FUN_100034fe((int)lpTlsValue);
        DVar2 = GetCurrentThreadId();
        lpTlsValue[1] = 0xffffffff;
        *lpTlsValue = DVar2;
        return 1;
      }
    }
  }
  return 0;
}


// ==== FUN_100034e0 @ 100034e0 ====

void FUN_100034e0(void)

{
  FUN_10004c0b();
  if (DAT_1000b310 != 0xffffffff) {
    TlsFree(DAT_1000b310);
    DAT_1000b310 = 0xffffffff;
  }
  return;
}


// ==== FUN_100034fe @ 100034fe ====

void __cdecl FUN_100034fe(int param_1)

{
  *(undefined **)(param_1 + 0x50) = &DAT_1000b4b0;
  *(undefined4 *)(param_1 + 0x14) = 1;
  return;
}


// ==== FUN_10003511 @ 10003511 ====

DWORD * FUN_10003511(void)

{
  DWORD dwErrCode;
  DWORD *lpTlsValue;
  BOOL BVar1;
  DWORD DVar2;
  
  dwErrCode = GetLastError();
  lpTlsValue = TlsGetValue(DAT_1000b310);
  if (lpTlsValue == (DWORD *)0x0) {
    lpTlsValue = (DWORD *)FUN_10004b55(1,0x74);
    if (lpTlsValue != (DWORD *)0x0) {
      BVar1 = TlsSetValue(DAT_1000b310,lpTlsValue);
      if (BVar1 != 0) {
        FUN_100034fe((int)lpTlsValue);
        DVar2 = GetCurrentThreadId();
        lpTlsValue[1] = 0xffffffff;
        *lpTlsValue = DVar2;
        goto LAB_1000356c;
      }
    }
    __amsg_exit(0x10);
  }
LAB_1000356c:
  SetLastError(dwErrCode);
  return lpTlsValue;
}


// ==== FUN_10003578 @ 10003578 ====

void __cdecl FUN_10003578(LPVOID param_1)

{
  if (DAT_1000b310 != 0xffffffff) {
    if ((param_1 != (LPVOID)0x0) || (param_1 = TlsGetValue(DAT_1000b310), param_1 != (LPVOID)0x0)) {
      if (*(LPVOID *)((int)param_1 + 0x24) != (LPVOID)0x0) {
        FUN_10003b6e(*(LPVOID *)((int)param_1 + 0x24));
      }
      if (*(LPVOID *)((int)param_1 + 0x28) != (LPVOID)0x0) {
        FUN_10003b6e(*(LPVOID *)((int)param_1 + 0x28));
      }
      if (*(LPVOID *)((int)param_1 + 0x30) != (LPVOID)0x0) {
        FUN_10003b6e(*(LPVOID *)((int)param_1 + 0x30));
      }
      if (*(LPVOID *)((int)param_1 + 0x38) != (LPVOID)0x0) {
        FUN_10003b6e(*(LPVOID *)((int)param_1 + 0x38));
      }
      if (*(LPVOID *)((int)param_1 + 0x40) != (LPVOID)0x0) {
        FUN_10003b6e(*(LPVOID *)((int)param_1 + 0x40));
      }
      if (*(LPVOID *)((int)param_1 + 0x44) != (LPVOID)0x0) {
        FUN_10003b6e(*(LPVOID *)((int)param_1 + 0x44));
      }
      if (*(undefined **)((int)param_1 + 0x50) != &DAT_1000b4b0) {
        FUN_10003b6e(*(undefined **)((int)param_1 + 0x50));
      }
      FUN_10003b6e(param_1);
    }
    TlsSetValue(DAT_1000b310,(LPVOID)0x0);
    return;
  }
  return;
}


// ==== FUN_10003618 @ 10003618 ====

void FUN_10003618(void)

{
  DWORD *pDVar1;
  void *pvStack_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009218;
  pcStack_10 = FUN_10003bc0;
  pvStack_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &pvStack_14;
  pDVar1 = FUN_10003511();
  if (pDVar1[0x18] != 0) {
    local_8 = 1;
    pDVar1 = FUN_10003511();
    (*(code *)pDVar1[0x18])();
  }
  local_8 = 0xffffffff;
  FUN_10004ced();
  return;
}


// ==== FUN_10003660 @ 10003660 ====

undefined4 FUN_10003660(void)

{
  return 1;
}


// ==== FUN_10003664 @ 10003664 ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_10003664(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  *(undefined4 *)(*(int *)(unaff_EBP + -0x18) + -4) = 0x10003674;
  FUN_10004ced();
  return;
}


// ==== FUN_10003679 @ 10003679 ====

void FUN_10003679(void)

{
  void *pvStack_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009230;
  pcStack_10 = FUN_10003bc0;
  pvStack_14 = ExceptionList;
  ExceptionList = &pvStack_14;
  if (PTR_FUN_1000b314 != (undefined *)0x0) {
    local_8 = 1;
    ExceptionList = &pvStack_14;
    (*(code *)PTR_FUN_1000b314)();
  }
  local_8 = 0xffffffff;
  FUN_10003618();
  return;
}


// ==== FUN_100036b6 @ 100036b6 ====

undefined4 FUN_100036b6(void)

{
  return 1;
}


// ==== FUN_100036ba @ 100036ba ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_100036ba(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  *(undefined4 *)(*(int *)(unaff_EBP + -0x18) + -4) = 0x100036ca;
  FUN_10003618();
  return;
}


// ==== FUN_100036cf @ 100036cf ====

void __fastcall FUN_100036cf(void *param_1)

{
  FUN_10004d39(param_1,0x10000,0x30000);
  return;
}


// ==== FUN_100036e1 @ 100036e1 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_100036e1(void)

{
  if (_DAT_10009248 < _DAT_10009250 - (_DAT_10009250 / _DAT_10009258) * _DAT_10009258) {
    return 1;
  }
  return 0;
}


// ==== FUN_1000371f @ 1000371f ====

void FUN_1000371f(void)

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
  FUN_100036e1();
  return;
}


// ==== FUN_10003748 @ 10003748 ====

void __cdecl FUN_10003748(char *param_1)

{
  char cVar1;
  char cVar2;
  undefined *this;
  uint uVar3;
  undefined *puVar4;
  
  this = (undefined *)(int)*param_1;
  uVar3 = FUN_10004edf((uint)this);
  if (uVar3 != 0x65) {
    do {
      param_1 = param_1 + 1;
      if (DAT_1000b538 < 2) {
        uVar3 = (byte)PTR_DAT_1000b544[*param_1 * 2] & 4;
        this = PTR_DAT_1000b544;
      }
      else {
        puVar4 = (undefined *)0x4;
        uVar3 = FUN_10004e6a(this,(int)*param_1,4);
        this = puVar4;
      }
    } while (uVar3 != 0);
  }
  cVar2 = *param_1;
  *param_1 = DAT_1000b53c;
  do {
    param_1 = param_1 + 1;
    cVar1 = *param_1;
    *param_1 = cVar2;
    cVar2 = cVar1;
  } while (*param_1 != '\0');
  return;
}


// ==== FUN_100037a2 @ 100037a2 ====

void FUN_100037a2(char *param_1)

{
  char cVar1;
  char *pcVar2;
  char *pcVar3;
  
  cVar1 = *param_1;
  while ((cVar1 != '\0' && (cVar1 != DAT_1000b53c))) {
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
    if (*pcVar2 == DAT_1000b53c) {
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


// ==== FUN_100037f0 @ 100037f0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_100037f0(double *param_1)

{
  if (_DAT_10009288 <= *param_1) {
    return 1;
  }
  return 0;
}


// ==== __fassign @ 10003808 ====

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
    FUN_100053ab(in_ECX,(uint *)&local_c,(byte *)number);
    *(void **)argument = local_c;
    *(void **)(argument + 4) = local_8;
    return;
  }
  FUN_100053d8(in_ECX,(uint *)&number,(byte *)number);
  *(char **)argument = number;
  return;
}


// ==== FUN_10003846 @ 10003846 ====

undefined1 * __cdecl FUN_10003846(undefined8 *param_1,undefined1 *param_2,int param_3,int param_4)

{
  uint local_2c [6];
  int local_14 [4];
  
  FUN_1000547c((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),local_14,local_2c);
  FUN_10005405(param_2 + (uint)(0 < param_3) + (uint)(local_14[0] == 0x2d),param_3 + 1,(int)local_14
              );
  FUN_100038a7(param_2,param_3,param_4,local_14,'\0');
  return param_2;
}


// ==== FUN_100038a7 @ 100038a7 ====

undefined1 * __cdecl
FUN_100038a7(undefined1 *param_1,int param_2,int param_3,int *param_4,char param_5)

{
  undefined1 *puVar1;
  undefined1 *puVar2;
  uint *puVar3;
  int iVar4;
  
  if (param_5 != '\0') {
    FUN_10003b49(param_1 + (*param_4 == 0x2d),(uint)(0 < param_2));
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
    *puVar2 = DAT_1000b53c;
  }
  puVar3 = FUN_10005590((uint *)(puVar2 + param_2 + (uint)(param_5 == '\0')),(uint *)"e+000");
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


// ==== FUN_10003969 @ 10003969 ====

char * __cdecl FUN_10003969(undefined8 *param_1,char *param_2,size_t param_3)

{
  uint local_2c [6];
  int local_14;
  int local_10;
  
  FUN_1000547c((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),&local_14,local_2c);
  FUN_10005405(param_2 + (local_14 == 0x2d),local_10 + param_3,(int)&local_14);
  FUN_100039be(param_2,param_3,&local_14,'\0');
  return param_2;
}


// ==== FUN_100039be @ 100039be ====

char * __cdecl FUN_100039be(char *param_1,size_t param_2,int *param_3,char param_4)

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
    FUN_10003b49(pcVar3,1);
    *pcVar3 = '0';
    pcVar3 = pcVar3 + 1;
  }
  else {
    pcVar3 = pcVar3 + param_3[1];
  }
  if (0 < (int)param_2) {
    FUN_10003b49(pcVar3,1);
    *pcVar3 = DAT_1000b53c;
    iVar1 = param_3[1];
    if (iVar1 < 0) {
      if ((param_4 != '\0') || (-iVar1 <= (int)param_2)) {
        param_2 = -iVar1;
      }
      FUN_10003b49(pcVar3 + 1,param_2);
      _memset(pcVar3 + 1,0x30,param_2);
    }
  }
  return param_1;
}


// ==== FUN_10003a65 @ 10003a65 ====

void __cdecl FUN_10003a65(undefined8 *param_1,char *param_2,size_t param_3,int param_4)

{
  int iVar1;
  char *pcVar2;
  char *pcVar3;
  uint local_2c [6];
  int local_14;
  int local_10;
  
  FUN_1000547c((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),&local_14,local_2c);
  iVar1 = local_10 + -1;
  FUN_10005405(param_2 + (local_14 == 0x2d),param_3,(int)&local_14);
  local_10 = local_10 + -1;
  if ((local_10 < -4) || ((int)param_3 <= local_10)) {
    FUN_100038a7(param_2,param_3,param_4,&local_14,'\x01');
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
    FUN_100039be(param_2,param_3,&local_14,'\x01');
  }
  return;
}


// ==== __cfltcvt @ 10003af8 ====

/* Library Function - Single Match
    __cfltcvt
   
   Library: Visual Studio 2003 Release */

errno_t __cdecl
__cfltcvt(double *arg,char *buffer,size_t sizeInBytes,int format,int precision,int caps)

{
  char *pcVar1;
  undefined1 *puVar2;
  
  if ((sizeInBytes == 0x65) || (sizeInBytes == 0x45)) {
    puVar2 = FUN_10003846(arg,buffer,format,precision);
  }
  else {
    if (sizeInBytes == 0x66) {
      pcVar1 = FUN_10003969(arg,buffer,format);
      return (errno_t)pcVar1;
    }
    puVar2 = (undefined1 *)FUN_10003a65(arg,buffer,format,precision);
  }
  return (errno_t)puVar2;
}


// ==== FUN_10003b49 @ 10003b49 ====

void __cdecl FUN_10003b49(char *param_1,int param_2)

{
  size_t sVar1;
  
  if (param_2 != 0) {
    sVar1 = _strlen(param_1);
    FUN_10004820((undefined4 *)(param_1 + param_2),(undefined4 *)param_1,sVar1 + 1);
  }
  return;
}


// ==== FUN_10003b6e @ 10003b6e ====

void __cdecl FUN_10003b6e(LPVOID param_1)

{
  uint *puVar1;
  
  if (param_1 != (LPVOID)0x0) {
    FUN_10004c77(9);
    puVar1 = (uint *)FUN_100057a2((int)param_1);
    if (puVar1 != (uint *)0x0) {
      FUN_100057cd(puVar1,(uint)param_1);
      FUN_10004cd8(9);
      return;
    }
    FUN_10004cd8(9);
    HeapFree(DAT_1000c5a0,0,param_1);
  }
  return;
}


// ==== FUN_10003bc0 @ 10003bc0 ====

undefined4 FUN_10003bc0(int param_1,PVOID param_2,undefined4 param_3)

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
          FUN_100028be();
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


// ==== FUN_10003c7d @ 10003c7d ====

void FUN_10003c7d(int param_1)

{
  __local_unwind2(*(int *)(param_1 + 0x18),*(int *)(param_1 + 0x1c));
  return;
}


// ==== _malloc @ 10003c98 ====

/* Library Function - Single Match
    _malloc
   
   Library: Visual Studio 2003 Release */

void * __cdecl _malloc(size_t _Size)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(_Size,DAT_1000c1b0);
  return pvVar1;
}


// ==== __nh_malloc @ 10003caa ====

/* Library Function - Single Match
    __nh_malloc
   
   Library: Visual Studio 2003 Release */

void * __cdecl __nh_malloc(size_t _Size,int _NhFlag)

{
  int *piVar1;
  int iVar2;
  
  if (_Size < 0xffffffe1) {
    do {
      piVar1 = FUN_10003cd6((uint *)_Size);
      if (piVar1 != (int *)0x0) {
        return piVar1;
      }
      if (_NhFlag == 0) {
        return (void *)0x0;
      }
      iVar2 = FUN_10005fad(_Size);
    } while (iVar2 != 0);
  }
  return (void *)0x0;
}


// ==== FUN_10003cd6 @ 10003cd6 ====

int * __cdecl FUN_10003cd6(uint *param_1)

{
  int *piVar1;
  
  if (param_1 <= DAT_1000b780) {
    FUN_10004c77(9);
    piVar1 = FUN_10005af8(param_1);
    FUN_10004cd8(9);
    if (piVar1 != (int *)0x0) {
      return piVar1;
    }
  }
  if (param_1 == (uint *)0x0) {
    param_1 = (uint *)0x1;
  }
  piVar1 = HeapAlloc(DAT_1000c5a0,0,(int)param_1 + 0xfU & 0xfffffff0);
  return piVar1;
}


// ==== FUN_10003d24 @ 10003d24 ====

void FUN_10003d24(void)

{
  if (PTR_FUN_1000b2ec != (undefined *)0x0) {
    (*(code *)PTR_FUN_1000b2ec)();
  }
  FUN_10003e28((undefined4 *)&DAT_1000b008,(undefined4 *)&DAT_1000b014);
  FUN_10003e28((undefined4 *)&DAT_1000b000,(undefined4 *)&DAT_1000b004);
  return;
}


// ==== __exit @ 10003d51 ====

/* Library Function - Single Match
    __exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __exit(int _Code)

{
  FUN_10003d71(_Code,1,0);
  return;
}


// ==== FUN_10003d62 @ 10003d62 ====

void FUN_10003d62(void)

{
  FUN_10003d71(0,0,1);
  return;
}


// ==== FUN_10003d71 @ 10003d71 ====

void __cdecl FUN_10003d71(UINT param_1,int param_2,int param_3)

{
  HANDLE hProcess;
  undefined4 *puVar1;
  UINT uExitCode;
  
  FUN_10003e16();
  if (DAT_1000c03c == 1) {
    uExitCode = param_1;
    hProcess = GetCurrentProcess();
    TerminateProcess(hProcess,uExitCode);
  }
  DAT_1000c038 = 1;
  DAT_1000c034 = (undefined1)param_3;
  if (param_2 == 0) {
    if ((DAT_1000c6d0 != (undefined4 *)0x0) &&
       (puVar1 = (undefined4 *)(DAT_1000c6cc - 4), DAT_1000c6d0 <= puVar1)) {
      do {
        if ((code *)*puVar1 != (code *)0x0) {
          (*(code *)*puVar1)();
        }
        puVar1 = puVar1 + -1;
      } while (DAT_1000c6d0 <= puVar1);
    }
    FUN_10003e28((undefined4 *)&DAT_1000b018,(undefined4 *)&DAT_1000b01c);
  }
  FUN_10003e28((undefined4 *)&DAT_1000b020,(undefined4 *)&DAT_1000b028);
  if (param_3 == 0) {
    DAT_1000c03c = 1;
                    /* WARNING: Subroutine does not return */
    ExitProcess(param_1);
  }
  FUN_10003e1f();
  return;
}


// ==== FUN_10003e16 @ 10003e16 ====

void FUN_10003e16(void)

{
  FUN_10004c77(0xd);
  return;
}


// ==== FUN_10003e1f @ 10003e1f ====

void FUN_10003e1f(void)

{
  FUN_10004cd8(0xd);
  return;
}


// ==== FUN_10003e28 @ 10003e28 ====

void __cdecl FUN_10003e28(undefined4 *param_1,undefined4 *param_2)

{
  for (; param_1 < param_2; param_1 = param_1 + 1) {
    if ((code *)*param_1 != (code *)0x0) {
      (*(code *)*param_1)();
    }
  }
  return;
}


// ==== FUN_10003e42 @ 10003e42 ====

void FUN_10003e42(void)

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
  DAT_1000c6c0 = 0x20;
  DAT_1000c5c0 = puVar2;
  for (; puVar2 < DAT_1000c5c0 + 0x120; puVar2 = puVar2 + 9) {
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
    if ((int)DAT_1000c6c0 < (int)UVar8) {
      puVar2 = &DAT_1000c5c4;
      do {
        puVar3 = _malloc(0x480);
        UVar9 = DAT_1000c6c0;
        if (puVar3 == (undefined4 *)0x0) break;
        DAT_1000c6c0 = DAT_1000c6c0 + 0x20;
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
      } while ((int)DAT_1000c6c0 < (int)UVar8);
    }
    uVar7 = 0;
    if (0 < (int)UVar9) {
      do {
        if (((*(HANDLE *)local_8 != (HANDLE)0xffffffff) && ((*pUVar5 & 1) != 0)) &&
           (((*pUVar5 & 8) != 0 || (DVar4 = GetFileType(*(HANDLE *)local_8), DVar4 != 0)))) {
          puVar2 = (undefined4 *)((int)(&DAT_1000c5c0)[(int)uVar7 >> 5] + (uVar7 & 0x1f) * 0x24);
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
    puVar2 = DAT_1000c5c0 + iVar6 * 9;
    if (DAT_1000c5c0[iVar6 * 9] == -1) {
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
          goto LAB_10003fe7;
        }
      }
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x40;
    }
    else {
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x80;
    }
LAB_10003fe7:
    iVar6 = iVar6 + 1;
    if (2 < iVar6) {
      SetHandleCount(DAT_1000c6c0);
      return;
    }
  } while( true );
}


// ==== FUN_10003ffe @ 10003ffe ====

void FUN_10003ffe(void)

{
  LPCRITICAL_SECTION lpCriticalSection;
  uint *puVar1;
  uint uVar2;
  
  puVar1 = &DAT_1000c5c0;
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
      FUN_10003b6e((LPVOID)*puVar1);
      *puVar1 = 0;
    }
    puVar1 = puVar1 + 1;
  } while ((int)puVar1 < 0x1000c6c0);
  return;
}


// ==== FUN_10004052 @ 10004052 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10004052(void)

{
  char cVar1;
  size_t sVar2;
  undefined4 *puVar3;
  void *pvVar4;
  int iVar5;
  uint *puVar6;
  
  if (DAT_1000c6c8 == 0) {
    FUN_100063a0();
  }
  iVar5 = 0;
  for (puVar6 = DAT_1000bfec; (char)*puVar6 != '\0'; puVar6 = (uint *)((int)puVar6 + sVar2 + 1)) {
    if ((char)*puVar6 != '=') {
      iVar5 = iVar5 + 1;
    }
    sVar2 = _strlen((char *)puVar6);
  }
  puVar3 = _malloc(iVar5 * 4 + 4);
  _DAT_1000c01c = puVar3;
  if (puVar3 == (undefined4 *)0x0) {
    __amsg_exit(9);
  }
  cVar1 = (char)*DAT_1000bfec;
  puVar6 = DAT_1000bfec;
  while (cVar1 != '\0') {
    sVar2 = _strlen((char *)puVar6);
    if ((char)*puVar6 != '=') {
      pvVar4 = _malloc(sVar2 + 1);
      *puVar3 = pvVar4;
      if (pvVar4 == (void *)0x0) {
        __amsg_exit(9);
      }
      FUN_10005590((uint *)*puVar3,puVar6);
      puVar3 = puVar3 + 1;
    }
    puVar6 = (uint *)((int)puVar6 + sVar2 + 1);
    cVar1 = (char)*puVar6;
  }
  FUN_10003b6e(DAT_1000bfec);
  DAT_1000bfec = (uint *)0x0;
  *puVar3 = 0;
  _DAT_1000c6c4 = 1;
  return;
}


// ==== FUN_1000410b @ 1000410b ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_1000410b(void)

{
  undefined4 *puVar1;
  byte *pbVar2;
  int local_c;
  int local_8;
  
  if (DAT_1000c6c8 == 0) {
    FUN_100063a0();
  }
  GetModuleFileNameA((HMODULE)0x0,&DAT_1000c040,0x104);
  _DAT_1000c02c = &DAT_1000c040;
  pbVar2 = &DAT_1000c040;
  if (*DAT_1000c6d4 != 0) {
    pbVar2 = DAT_1000c6d4;
  }
  FUN_100041a4(pbVar2,(undefined4 *)0x0,(byte *)0x0,&local_8,&local_c);
  puVar1 = _malloc(local_c + local_8 * 4);
  if (puVar1 == (undefined4 *)0x0) {
    __amsg_exit(8);
  }
  FUN_100041a4(pbVar2,puVar1,(byte *)(puVar1 + local_8),&local_8,&local_c);
  _DAT_1000c014 = puVar1;
  _DAT_1000c010 = local_8 + -1;
  return;
}


// ==== FUN_100041a4 @ 100041a4 ====

void __cdecl FUN_100041a4(byte *param_1,undefined4 *param_2,byte *param_3,int *param_4,int *param_5)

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
      if (((*(byte *)((int)&DAT_1000c480 + bVar1 + 1) & 4) != 0) &&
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
      if ((*(byte *)((int)&DAT_1000c480 + bVar1 + 1) & 4) != 0) {
        *param_5 = *param_5 + 1;
        if (param_3 != (byte *)0x0) {
          *param_3 = *pbVar4;
          param_3 = param_3 + 1;
        }
        pbVar4 = param_1 + 2;
      }
      if (bVar1 == 0x20) break;
      if (bVar1 == 0) goto LAB_1000424f;
      param_1 = pbVar4;
    } while (bVar1 != 9);
    if (bVar1 == 0) {
LAB_1000424f:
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
          if ((*(byte *)((int)&DAT_1000c480 + bVar1 + 1) & 4) != 0) {
            pbVar4 = pbVar4 + 1;
            *param_5 = *param_5 + 1;
          }
        }
        else {
          if ((*(byte *)((int)&DAT_1000c480 + bVar1 + 1) & 4) != 0) {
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


// ==== FUN_10004358 @ 10004358 ====

LPSTR FUN_10004358(void)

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
  if (DAT_1000c144 == 0) {
    lpWideCharStr = GetEnvironmentStringsW();
    if (lpWideCharStr != (LPWCH)0x0) {
      DAT_1000c144 = 1;
LAB_100043af:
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
        FUN_10003b6e(pCVar6);
        local_8 = (LPSTR)0x0;
      }
      FreeEnvironmentStringsW(lpWideCharStr);
      return local_8;
    }
    pCVar9 = GetEnvironmentStrings();
    if (pCVar9 == (LPCH)0x0) {
      return (LPSTR)0x0;
    }
    DAT_1000c144 = 2;
  }
  else {
    if (DAT_1000c144 == 1) goto LAB_100043af;
    if (DAT_1000c144 != 2) {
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
    FUN_100063c0((undefined4 *)pCVar6,(undefined4 *)pCVar9,(uint)(pcVar7 + (1 - (int)pCVar9)));
  }
  FreeEnvironmentStringsA(pCVar9);
  return pCVar6;
}


// ==== FUN_1000448a @ 1000448a ====

undefined4 __cdecl FUN_1000448a(int param_1)

{
  int iVar1;
  
  DAT_1000c5a0 = HeapCreate((uint)(param_1 == 0),0x1000,0);
  if (DAT_1000c5a0 != (HANDLE)0x0) {
    iVar1 = FUN_10005764();
    if (iVar1 != 0) {
      return 1;
    }
    HeapDestroy(DAT_1000c5a0);
  }
  return 0;
}


// ==== FUN_100044c6 @ 100044c6 ====

void FUN_100044c6(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  iVar1 = 0;
  if (0 < DAT_1000c598) {
    puVar2 = (undefined4 *)((int)DAT_1000c59c + 0xc);
    do {
      VirtualFree((LPVOID)*puVar2,0x100000,0x4000);
      VirtualFree((LPVOID)*puVar2,0,0x8000);
      HeapFree(DAT_1000c5a0,0,(LPVOID)puVar2[1]);
      puVar2 = puVar2 + 5;
      iVar1 = iVar1 + 1;
    } while (iVar1 < DAT_1000c598);
  }
  HeapFree(DAT_1000c5a0,0,DAT_1000c59c);
  HeapDestroy(DAT_1000c5a0);
  return;
}


// ==== FUN_1000453b @ 1000453b ====

undefined4 FUN_1000453b(void)

{
  return 1;
}


// ==== FUN_10004541 @ 10004541 ====

void FUN_10004541(void)

{
  if ((DAT_1000bff4 == 1) || ((DAT_1000bff4 == 0 && (DAT_1000bff8 == 1)))) {
    FUN_1000457a(0xfc);
    if (DAT_1000c148 != (code *)0x0) {
      (*DAT_1000c148)();
    }
    FUN_1000457a(0xff);
  }
  return;
}


// ==== FUN_1000457a @ 1000457a ====

void __cdecl FUN_1000457a(DWORD param_1)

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
  pDVar2 = &DAT_1000b358;
  do {
    if (param_1 == *pDVar2) break;
    pDVar2 = pDVar2 + 2;
    iVar5 = iVar5 + 1;
  } while ((int)pDVar2 < 0x1000b3e8);
  if (param_1 == (&DAT_1000b358)[iVar5 * 2]) {
    if ((DAT_1000bff4 == 1) || ((DAT_1000bff4 == 0 && (DAT_1000bff8 == 1)))) {
      pDVar2 = &param_1;
      puVar1 = (undefined4 *)(iVar5 * 8 + 0x1000b35c);
      lpOverlapped = (LPOVERLAPPED)0x0;
      sVar4 = _strlen((char *)*puVar1);
      lpBuffer = (LPCVOID)*puVar1;
      hFile = GetStdHandle(0xfffffff4);
      WriteFile(hFile,lpBuffer,sVar4,pDVar2,lpOverlapped);
    }
    else if (param_1 != 0xfc) {
      DVar3 = GetModuleFileNameA((HMODULE)0x0,(LPSTR)local_1a8,0x104);
      if (DVar3 == 0) {
        FUN_10005590(local_1a8,(uint *)"<program name unknown>");
      }
      _Dest = local_1a8;
      sVar4 = _strlen((char *)local_1a8);
      if (0x3c < sVar4 + 1) {
        sVar4 = _strlen((char *)local_1a8);
        _Dest = (uint *)(auStackY_1e3 + sVar4);
        _strncpy((char *)_Dest,"...",3);
      }
      FUN_10005590(local_a4,(uint *)"Runtime Error!\n\nProgram: ");
      FUN_100055a0(local_a4,_Dest);
      FUN_100055a0(local_a4,(uint *)&DAT_1000954c);
      FUN_100055a0(local_a4,*(uint **)(iVar5 * 8 + 0x1000b35c));
      auStackY_1e3._3_4_ = 0x1000469e;
      FUN_100066f5(local_a4,"Microsoft Visual C++ Runtime Library",0x12010);
    }
  }
  return;
}


// ==== FUN_100046cd @ 100046cd ====

int FUN_100046cd(int *param_1)

{
  int *piVar1;
  bool bVar2;
  int iVar3;
  undefined3 extraout_var;
  
  piVar1 = (int *)*param_1;
  if (((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) {
    iVar3 = FUN_10003618();
    return iVar3;
  }
  if ((DAT_1000c14c != (FARPROC)0x0) &&
     (bVar2 = FUN_10004769(DAT_1000c14c), CONCAT31(extraout_var,bVar2) != 0)) {
    iVar3 = (*DAT_1000c14c)(param_1);
    return iVar3;
  }
  return 0;
}


// ==== FUN_10004713 @ 10004713 ====

void FUN_10004713(void)

{
  DAT_1000c14c = SetUnhandledExceptionFilter(FUN_100046cd);
  return;
}


// ==== FUN_10004731 @ 10004731 ====

bool __cdecl FUN_10004731(void *param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadReadPtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_1000474d @ 1000474d ====

bool __cdecl FUN_1000474d(LPVOID param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadWritePtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_10004769 @ 10004769 ====

bool __cdecl FUN_10004769(FARPROC param_1)

{
  BOOL BVar1;
  
  BVar1 = IsBadCodePtr(param_1);
  return BVar1 == 0;
}


// ==== _strcmp @ 10004790 ====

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
      if (bVar4 != *_Str2) goto LAB_100047d4;
      _Str2 = _Str2 + 1;
      if (bVar4 == 0) {
        return 0;
      }
      if (((uint)_Str1 & 2) == 0) goto LAB_100047a0;
    }
    uVar1 = *(undefined2 *)_Str1;
    _Str1 = _Str1 + 2;
    bVar4 = (byte)uVar1;
    bVar5 = bVar4 < (byte)*_Str2;
    if (bVar4 != *_Str2) goto LAB_100047d4;
    if (bVar4 == 0) {
      return 0;
    }
    bVar4 = (byte)((ushort)uVar1 >> 8);
    bVar5 = bVar4 < (byte)_Str2[1];
    if (bVar4 != _Str2[1]) goto LAB_100047d4;
    if (bVar4 == 0) {
      return 0;
    }
    _Str2 = _Str2 + 2;
  }
LAB_100047a0:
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
LAB_100047d4:
  return (uint)bVar5 * -2 + 1;
}


// ==== FUN_10004820 @ 10004820 ====

undefined4 * __cdecl FUN_10004820(undefined4 *param_1,undefined4 *param_2,uint param_3)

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
          goto switchD_100049d7_caseD_2;
        case 3:
          goto switchD_100049d7_caseD_3;
        }
        goto switchD_100049d7_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_100049d7_caseD_0;
      case 1:
        goto switchD_100049d7_caseD_1;
      case 2:
        goto switchD_100049d7_caseD_2;
      case 3:
        goto switchD_100049d7_caseD_3;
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
              goto switchD_100049d7_caseD_2;
            case 3:
              goto switchD_100049d7_caseD_3;
            }
            goto switchD_100049d7_caseD_1;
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
              goto switchD_100049d7_caseD_2;
            case 3:
              goto switchD_100049d7_caseD_3;
            }
            goto switchD_100049d7_caseD_1;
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
              goto switchD_100049d7_caseD_2;
            case 3:
              goto switchD_100049d7_caseD_3;
            }
            goto switchD_100049d7_caseD_1;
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
switchD_100049d7_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_100049d7_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_100049d7_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_100049d7_caseD_0:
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
        goto switchD_10004855_caseD_2;
      case 3:
        goto switchD_10004855_caseD_3;
      }
      goto switchD_10004855_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_10004855_caseD_0;
    case 1:
      goto switchD_10004855_caseD_1;
    case 2:
      goto switchD_10004855_caseD_2;
    case 3:
      goto switchD_10004855_caseD_3;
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
            goto switchD_10004855_caseD_2;
          case 3:
            goto switchD_10004855_caseD_3;
          }
          goto switchD_10004855_caseD_1;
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
            goto switchD_10004855_caseD_2;
          case 3:
            goto switchD_10004855_caseD_3;
          }
          goto switchD_10004855_caseD_1;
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
            goto switchD_10004855_caseD_2;
          case 3:
            goto switchD_10004855_caseD_3;
          }
          goto switchD_10004855_caseD_1;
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
switchD_10004855_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_10004855_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_10004855_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_10004855_caseD_0:
  return param_1;
}


// ==== FUN_10004b55 @ 10004b55 ====

int * __cdecl FUN_10004b55(int param_1,int param_2)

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
      if (_Size < DAT_1000b780 || (int)_Size - (int)DAT_1000b780 == 0) {
        FUN_10004c77(9);
        piVar1 = FUN_10005af8(_Size);
        FUN_10004cd8(9);
        if (piVar1 != (int *)0x0) {
          _memset(piVar1,0,(size_t)_Size);
          return piVar1;
        }
      }
      piVar1 = HeapAlloc(DAT_1000c5a0,8,(SIZE_T)puVar3);
      if (piVar1 != (int *)0x0) {
        return piVar1;
      }
    }
    if (DAT_1000c1b0 == 0) {
      return (int *)0x0;
    }
    iVar2 = FUN_10005fad(puVar3);
  } while (iVar2 != 0);
  return (int *)0x0;
}


// ==== FUN_10004be2 @ 10004be2 ====

void FUN_10004be2(void)

{
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b434);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b424);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b414);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b3f4);
  return;
}


// ==== FUN_10004c0b @ 10004c0b ====

void FUN_10004c0b(void)

{
  undefined **ppuVar1;
  
  ppuVar1 = (undefined **)&DAT_1000b3f0;
  do {
    if (((((LPCRITICAL_SECTION)*ppuVar1 != (LPCRITICAL_SECTION)0x0) &&
         (ppuVar1 != &PTR_DAT_1000b434)) && (ppuVar1 != &PTR_DAT_1000b424)) &&
       ((ppuVar1 != &PTR_DAT_1000b414 && (ppuVar1 != &PTR_DAT_1000b3f4)))) {
      DeleteCriticalSection((LPCRITICAL_SECTION)*ppuVar1);
      FUN_10003b6e(*ppuVar1);
    }
    ppuVar1 = ppuVar1 + 1;
  } while ((int)ppuVar1 < 0x1000b4b0);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b414);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b424);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b434);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000b3f4);
  return;
}


// ==== FUN_10004c77 @ 10004c77 ====

void __cdecl FUN_10004c77(int param_1)

{
  int *piVar1;
  LPCRITICAL_SECTION lpCriticalSection;
  
  piVar1 = &DAT_1000b3f0 + param_1;
  if ((&DAT_1000b3f0)[param_1] == 0) {
    lpCriticalSection = _malloc(0x18);
    if (lpCriticalSection == (LPCRITICAL_SECTION)0x0) {
      __amsg_exit(0x11);
    }
    FUN_10004c77(0x11);
    if (*piVar1 == 0) {
      InitializeCriticalSection(lpCriticalSection);
      *piVar1 = (int)lpCriticalSection;
    }
    else {
      FUN_10003b6e(lpCriticalSection);
    }
    FUN_10004cd8(0x11);
  }
  EnterCriticalSection((LPCRITICAL_SECTION)*piVar1);
  return;
}


// ==== FUN_10004cd8 @ 10004cd8 ====

void __cdecl FUN_10004cd8(int param_1)

{
  LeaveCriticalSection((LPCRITICAL_SECTION)(&DAT_1000b3f0)[param_1]);
  return;
}


// ==== FUN_10004ced @ 10004ced ====

void FUN_10004ced(void)

{
  FUN_1000457a(10);
  FUN_1000687e((DWORD *)0x16);
                    /* WARNING: Subroutine does not return */
  __exit(3);
}


// ==== FUN_10004d04 @ 10004d04 ====

uint __thiscall FUN_10004d04(void *this,uint param_1,uint param_2)

{
  uint uVar1;
  undefined2 in_FPUControlWord;
  undefined4 local_8;
  
  local_8 = CONCAT22((short)((uint)this >> 0x10),in_FPUControlWord);
  uVar1 = FUN_10004d4f(local_8);
  uVar1 = uVar1 & ~param_2 | param_1 & param_2;
  FUN_10004de1(uVar1);
  return uVar1;
}


// ==== FUN_10004d39 @ 10004d39 ====

void __thiscall FUN_10004d39(void *this,uint param_1,uint param_2)

{
  FUN_10004d04(this,param_1,param_2 & 0xfff7ffff);
  return;
}


// ==== FUN_10004d4f @ 10004d4f ====

uint __cdecl FUN_10004d4f(uint param_1)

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


// ==== FUN_10004de1 @ 10004de1 ====

uint __cdecl FUN_10004de1(uint param_1)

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


// ==== FUN_10004e6a @ 10004e6a ====

uint __thiscall FUN_10004e6a(void *this,int param_1,uint param_2)

{
  BOOL BVar1;
  int iVar2;
  undefined4 local_8;
  
  if (param_1 + 1U < 0x101) {
    param_1._2_2_ = *(ushort *)(PTR_DAT_1000b544 + param_1 * 2);
  }
  else {
    if ((PTR_DAT_1000b544[(param_1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      local_8 = CONCAT31((int3)((uint)this >> 8),(char)param_1) & 0xffff00ff;
      iVar2 = 1;
    }
    else {
      local_8._0_2_ = CONCAT11((char)param_1,(char)((uint)param_1 >> 8));
      local_8 = CONCAT22((short)((uint)this >> 0x10),(undefined2)local_8) & 0xff00ffff;
      iVar2 = 2;
    }
    BVar1 = FUN_10006a3d(1,(LPCSTR)&local_8,iVar2,(LPWORD)((int)&param_1 + 2),0,0,1);
    if (BVar1 == 0) {
      return 0;
    }
  }
  return param_1._2_2_ & param_2;
}


// ==== FUN_10004edf @ 10004edf ====

uint __cdecl FUN_10004edf(uint param_1)

{
  void *extraout_ECX;
  bool bVar1;
  void *this;
  
  if (DAT_1000c1f4 == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      return param_1 + 0x20;
    }
  }
  else {
    InterlockedIncrement((LONG *)&DAT_1000c354);
    bVar1 = DAT_1000c350 != 0;
    this = extraout_ECX;
    if (bVar1) {
      InterlockedDecrement((LONG *)&DAT_1000c354);
      this = (void *)0x13;
      FUN_10004c77(0x13);
    }
    param_1 = FUN_10004f4e(this,param_1);
    if (bVar1) {
      FUN_10004cd8(0x13);
    }
    else {
      InterlockedDecrement((LONG *)&DAT_1000c354);
    }
  }
  return param_1;
}


// ==== FUN_10004f4e @ 10004f4e ====

uint __thiscall FUN_10004f4e(void *this,uint param_1)

{
  uint uVar1;
  uint uVar2;
  int iVar3;
  void *local_8;
  
  uVar1 = param_1;
  if (DAT_1000c1f4 == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      uVar1 = param_1 + 0x20;
    }
  }
  else {
    iVar3 = 1;
    local_8 = this;
    if ((int)param_1 < 0x100) {
      if (DAT_1000b538 < 2) {
        uVar2 = (byte)PTR_DAT_1000b544[param_1 * 2] & 1;
      }
      else {
        uVar2 = FUN_10004e6a(this,param_1,1);
      }
      if (uVar2 == 0) {
        return uVar1;
      }
    }
    if ((PTR_DAT_1000b544[((int)uVar1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      param_1 = CONCAT31((int3)(param_1 >> 8),(char)uVar1) & 0xffff00ff;
    }
    else {
      uVar2 = param_1 >> 0x10;
      param_1._0_2_ = CONCAT11((char)uVar1,(char)(uVar1 >> 8));
      param_1 = CONCAT22((short)uVar2,(undefined2)param_1) & 0xff00ffff;
      iVar3 = 2;
    }
    iVar3 = FUN_10006b86(DAT_1000c1f4,0x100,(char *)&param_1,iVar3,(LPWSTR)&local_8,3,0,1);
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


// ==== FUN_10005019 @ 10005019 ====

undefined4 __cdecl FUN_10005019(int param_1,int param_2)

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


// ==== FUN_10005062 @ 10005062 ====

void __cdecl FUN_10005062(int param_1,int param_2)

{
  int iVar1;
  int iVar2;
  uint *puVar3;
  
  puVar3 = (uint *)(param_1 + (param_2 / 0x20) * 4);
  iVar1 = FUN_10006dd5(*puVar3,1 << (0x1fU - (char)(param_2 % 0x20) & 0x1f),puVar3);
  iVar2 = param_2 / 0x20 + -1;
  if (-1 < iVar2) {
    puVar3 = (uint *)(param_1 + iVar2 * 4);
    do {
      if (iVar1 == 0) {
        return;
      }
      iVar1 = FUN_10006dd5(*puVar3,1,puVar3);
      iVar2 = iVar2 + -1;
      puVar3 = puVar3 + -1;
    } while (-1 < iVar2);
  }
  return;
}


// ==== FUN_100050b8 @ 100050b8 ====

undefined4 __cdecl FUN_100050b8(int param_1,int param_2)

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
     (iVar2 = FUN_10005019(param_1,param_2 + 1), iVar2 == 0)) {
    local_8 = FUN_10005062(param_1,param_2 + -1);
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


// ==== FUN_10005144 @ 10005144 ====

void __cdecl FUN_10005144(int param_1,undefined4 *param_2)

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


// ==== FUN_1000515f @ 1000515f ====

void __cdecl FUN_1000515f(undefined4 *param_1)

{
  *param_1 = 0;
  param_1[1] = 0;
  param_1[2] = 0;
  return;
}


// ==== FUN_1000516b @ 1000516b ====

undefined4 __cdecl FUN_1000516b(int *param_1)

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


// ==== FUN_10005186 @ 10005186 ====

void __cdecl FUN_10005186(uint *param_1,uint param_2)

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


// ==== FUN_10005213 @ 10005213 ====

undefined4 __cdecl FUN_10005213(ushort *param_1,uint *param_2,int *param_3)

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
    iVar2 = FUN_1000516b((int *)&local_10);
    if (iVar2 != 0) {
LAB_1000533f:
      uVar5 = 0;
      goto LAB_10005341;
    }
    FUN_1000515f(&local_10);
  }
  else {
    FUN_10005144((int)local_1c,&local_10);
    iVar2 = FUN_100050b8((int)&local_10,param_3[2]);
    if (iVar2 != 0) {
      iVar4 = uVar3 - 0x3ffe;
    }
    iVar2 = param_3[1];
    if (iVar4 < iVar2 - param_3[2]) {
      FUN_1000515f(&local_10);
    }
    else {
      if (iVar2 < iVar4) {
        if (*param_3 <= iVar4) {
          FUN_1000515f(&local_10);
          local_10 = local_10 | 0x80000000;
          FUN_10005186(&local_10,param_3[3]);
          iVar4 = param_3[5] + *param_3;
          uVar5 = 1;
          goto LAB_10005341;
        }
        local_10 = local_10 & 0x7fffffff;
        iVar4 = param_3[5] + iVar4;
        FUN_10005186(&local_10,param_3[3]);
        goto LAB_1000533f;
      }
      FUN_10005144((int)&local_10,local_1c);
      FUN_10005186(&local_10,iVar2 - iVar4);
      FUN_100050b8((int)&local_10,param_3[2]);
      FUN_10005186(&local_10,param_3[3] + 1);
    }
  }
  iVar4 = 0;
  uVar5 = 2;
LAB_10005341:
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


// ==== FUN_1000537f @ 1000537f ====

void __cdecl FUN_1000537f(ushort *param_1,uint *param_2)

{
  FUN_10005213(param_1,param_2,(int *)&DAT_1000b750);
  return;
}


// ==== FUN_10005395 @ 10005395 ====

void __cdecl FUN_10005395(ushort *param_1,uint *param_2)

{
  FUN_10005213(param_1,param_2,(int *)&DAT_1000b768);
  return;
}


// ==== FUN_100053ab @ 100053ab ====

void __thiscall FUN_100053ab(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_10006f76(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_1000537f(local_10,param_1);
  return;
}


// ==== FUN_100053d8 @ 100053d8 ====

void __thiscall FUN_100053d8(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_10006f76(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_10005395(local_10,param_1);
  return;
}


// ==== FUN_10005405 @ 10005405 ====

void __cdecl FUN_10005405(char *param_1,int param_2,int param_3)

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
    FUN_10004820((undefined4 *)pcVar1,(undefined4 *)_Str,sVar3 + 1);
  }
  return;
}


// ==== FUN_1000547c @ 1000547c ====

int * __cdecl FUN_1000547c(undefined4 param_1,undefined4 param_2,int *param_3,uint *param_4)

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
  FUN_100054d8(&local_10,&param_1);
  iVar3 = FUN_10007447(local_10,uStack_c,CONCAT22(uVar4,uStack_8),0x11,0,&local_2c);
  puVar2 = param_4;
  piVar1 = param_3;
  param_3[2] = iVar3;
  *param_3 = (int)local_2a;
  param_3[1] = (int)local_2c;
  FUN_10005590(param_4,local_28);
  piVar1[3] = (int)puVar2;
  return piVar1;
}


// ==== FUN_100054d8 @ 100054d8 ====

void __cdecl FUN_100054d8(uint *param_1,uint *param_2)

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


// ==== FUN_10005590 @ 10005590 ====

uint * __cdecl FUN_10005590(uint *param_1,uint *param_2)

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
    if (bVar1 == 0) goto LAB_10005678;
    *(byte *)puVar4 = bVar1;
    puVar4 = (uint *)((int)puVar4 + 1);
  }
  do {
    uVar2 = *param_2;
    uVar3 = *param_2;
    param_2 = param_2 + 1;
    if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
      if ((char)uVar3 == '\0') {
LAB_10005678:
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


// ==== FUN_100055a0 @ 100055a0 ====

uint * __cdecl FUN_100055a0(uint *param_1,uint *param_2)

{
  byte bVar1;
  uint uVar2;
  uint *puVar3;
  uint uVar4;
  uint *puVar5;
  
  puVar3 = param_1;
  do {
    if (((uint)puVar3 & 3) == 0) goto LAB_100055bc;
    uVar4 = *puVar3;
    puVar3 = (uint *)((int)puVar3 + 1);
  } while ((byte)uVar4 != 0);
  goto LAB_100055ef;
  while( true ) {
    if ((uVar4 & 0xff0000) == 0) {
      puVar5 = (uint *)((int)puVar5 + 2);
      goto joined_r0x1000560b;
    }
    if ((uVar4 & 0xff000000) == 0) break;
LAB_100055bc:
    do {
      puVar5 = puVar3;
      puVar3 = puVar5 + 1;
    } while (((*puVar5 ^ 0xffffffff ^ *puVar5 + 0x7efefeff) & 0x81010100) == 0);
    uVar4 = *puVar5;
    if ((char)uVar4 == '\0') goto joined_r0x1000560b;
    if ((char)(uVar4 >> 8) == '\0') {
      puVar5 = (uint *)((int)puVar5 + 1);
      goto joined_r0x1000560b;
    }
  }
LAB_100055ef:
  puVar5 = (uint *)((int)puVar3 + -1);
joined_r0x1000560b:
  do {
    if (((uint)param_2 & 3) == 0) {
      do {
        uVar2 = *param_2;
        uVar4 = *param_2;
        param_2 = param_2 + 1;
        if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
          if ((char)uVar4 == '\0') {
LAB_10005678:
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
    if (bVar1 == 0) goto LAB_10005678;
    *(byte *)puVar5 = bVar1;
    puVar5 = (uint *)((int)puVar5 + 1);
  } while( true );
}


// ==== _memset @ 10005680 ====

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


// ==== _strlen @ 100056e0 ====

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
    if (((uint)puVar2 & 3) == 0) goto LAB_10005700;
    uVar1 = *puVar2;
    puVar2 = (uint *)((int)puVar2 + 1);
  } while ((char)uVar1 != '\0');
LAB_10005733:
  return (size_t)((int)puVar2 + (-1 - (int)_Str));
LAB_10005700:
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
  goto LAB_10005733;
}


// ==== FUN_1000575b @ 1000575b ====

void FUN_1000575b(void)

{
  __amsg_exit(2);
  return;
}


// ==== FUN_10005764 @ 10005764 ====

undefined4 FUN_10005764(void)

{
  DAT_1000c59c = HeapAlloc(DAT_1000c5a0,0,0x140);
  if (DAT_1000c59c == (LPVOID)0x0) {
    return 0;
  }
  DAT_1000c594 = 0;
  DAT_1000c598 = 0;
  DAT_1000c590 = DAT_1000c59c;
  DAT_1000c588 = 0x10;
  return 1;
}


// ==== FUN_100057a2 @ 100057a2 ====

uint __cdecl FUN_100057a2(int param_1)

{
  uint uVar1;
  
  uVar1 = DAT_1000c59c;
  while( true ) {
    if (DAT_1000c59c + DAT_1000c598 * 0x14 <= uVar1) {
      return 0;
    }
    if ((uint)(param_1 - *(int *)(uVar1 + 0xc)) < 0x100000) break;
    uVar1 = uVar1 + 0x14;
  }
  return uVar1;
}


// ==== FUN_100057cd @ 100057cd ====

void __cdecl FUN_100057cd(uint *param_1,uint param_2)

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
  uVar5 = DAT_1000c58c;
  puVar2 = DAT_1000c594;
  if ((*piVar3 == 0) && (uVar5 = uVar10, puVar2 = param_1, DAT_1000c594 != (uint *)0x0)) {
    VirtualFree((LPVOID)(DAT_1000c58c * 0x8000 + DAT_1000c594[3]),0x8000,0x4000);
    DAT_1000c594[2] = DAT_1000c594[2] | 0x80000000U >> ((byte)DAT_1000c58c & 0x1f);
    *(undefined4 *)(DAT_1000c594[4] + 0xc4 + DAT_1000c58c * 4) = 0;
    *(char *)(DAT_1000c594[4] + 0x43) = *(char *)(DAT_1000c594[4] + 0x43) + -1;
    if (*(char *)(DAT_1000c594[4] + 0x43) == '\0') {
      DAT_1000c594[1] = DAT_1000c594[1] & 0xfffffffe;
    }
    puVar2 = param_1;
    if (DAT_1000c594[2] == 0xffffffff) {
      VirtualFree((LPVOID)DAT_1000c594[3],0,0x8000);
      HeapFree(DAT_1000c5a0,0,(LPVOID)DAT_1000c594[4]);
      FUN_10004820(DAT_1000c594,DAT_1000c594 + 5,
                   (DAT_1000c598 * 0x14 - (int)DAT_1000c594) + -0x14 + DAT_1000c59c);
      DAT_1000c598 = DAT_1000c598 + -1;
      if (DAT_1000c594 < param_1) {
        param_1 = param_1 + -5;
      }
      DAT_1000c590 = DAT_1000c59c;
      puVar2 = param_1;
    }
  }
  DAT_1000c594 = puVar2;
  DAT_1000c58c = uVar5;
  return;
}


// ==== FUN_10005af8 @ 10005af8 ====

int * __cdecl FUN_10005af8(uint *param_1)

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
  
  puVar8 = DAT_1000c59c + DAT_1000c598 * 5;
  uVar6 = (int)param_1 + 0x17U & 0xfffffff0;
  iVar7 = ((int)((int)param_1 + 0x17U) >> 4) + -1;
  bVar5 = (byte)iVar7;
  param_1 = DAT_1000c590;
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
  puVar11 = DAT_1000c59c;
  if (param_1 == puVar8) {
    for (; (puVar11 < DAT_1000c590 && ((puVar11[1] & local_c) == 0 && (*puVar11 & local_10) == 0));
        puVar11 = puVar11 + 5) {
    }
    param_1 = puVar11;
    if (puVar11 == DAT_1000c590) {
      for (; (puVar11 < puVar8 && (puVar11[2] == 0)); puVar11 = puVar11 + 5) {
      }
      puVar12 = DAT_1000c59c;
      param_1 = puVar11;
      if (puVar11 == puVar8) {
        for (; (puVar12 < DAT_1000c590 && (puVar12[2] == 0)); puVar12 = puVar12 + 5) {
        }
        param_1 = puVar12;
        if ((puVar12 == DAT_1000c590) && (param_1 = FUN_10005e01(), param_1 == (uint *)0x0)) {
          return (int *)0x0;
        }
      }
      iVar7 = FUN_10005eb2((int)param_1);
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
  DAT_1000c590 = param_1;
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
    if (iVar9 == 0) goto LAB_10005dbe;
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
LAB_10005dbe:
  piVar10 = (int *)((int)piVar10 + iVar9);
  *piVar10 = uVar6 + 1;
  *(uint *)((int)piVar10 + (uVar6 - 4)) = uVar6 + 1;
  iVar7 = *piVar2;
  *piVar2 = iVar7 + 1;
  if (((iVar7 == 0) && (param_1 == DAT_1000c594)) && (local_8 == DAT_1000c58c)) {
    DAT_1000c594 = (uint *)0x0;
  }
  *piVar4 = local_8;
  return piVar10 + 1;
}


// ==== FUN_10005e01 @ 10005e01 ====

undefined4 * FUN_10005e01(void)

{
  undefined4 *puVar1;
  LPVOID pvVar2;
  
  if (DAT_1000c598 == DAT_1000c588) {
    pvVar2 = HeapReAlloc(DAT_1000c5a0,0,DAT_1000c59c,(DAT_1000c588 * 5 + 0x50) * 4);
    if (pvVar2 == (LPVOID)0x0) {
      return (undefined4 *)0x0;
    }
    DAT_1000c588 = DAT_1000c588 + 0x10;
    DAT_1000c59c = pvVar2;
  }
  puVar1 = (undefined4 *)((int)DAT_1000c59c + DAT_1000c598 * 0x14);
  pvVar2 = HeapAlloc(DAT_1000c5a0,8,0x41c4);
  puVar1[4] = pvVar2;
  if (pvVar2 != (LPVOID)0x0) {
    pvVar2 = VirtualAlloc((LPVOID)0x0,0x100000,0x2000,4);
    puVar1[3] = pvVar2;
    if (pvVar2 != (LPVOID)0x0) {
      puVar1[2] = 0xffffffff;
      *puVar1 = 0;
      puVar1[1] = 0;
      DAT_1000c598 = DAT_1000c598 + 1;
      *(undefined4 *)puVar1[4] = 0xffffffff;
      return puVar1;
    }
    HeapFree(DAT_1000c5a0,0,(LPVOID)puVar1[4]);
  }
  return (undefined4 *)0x0;
}


// ==== FUN_10005eb2 @ 10005eb2 ====

int __cdecl FUN_10005eb2(int param_1)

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


// ==== FUN_10005fad @ 10005fad ====

undefined4 __cdecl FUN_10005fad(undefined4 param_1)

{
  int iVar1;
  
  if (DAT_1000c1b4 != (code *)0x0) {
    iVar1 = (*DAT_1000c1b4)(param_1);
    if (iVar1 != 0) {
      return 1;
    }
  }
  return 0;
}


// ==== FUN_10005fc8 @ 10005fc8 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_10005fc8(int param_1)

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
  
  FUN_10004c77(0x19);
  CodePage = FUN_10006175(param_1);
  if (CodePage != DAT_1000c358) {
    if (CodePage != 0) {
      iVar12 = 0;
      pUVar5 = &DAT_1000b790;
LAB_10006005:
      if (*pUVar5 != CodePage) goto code_r0x10006009;
      local_8 = 0;
      puVar15 = &DAT_1000c480;
      for (iVar10 = 0x40; iVar10 != 0; iVar10 = iVar10 + -1) {
        *puVar15 = 0;
        puVar15 = puVar15 + 1;
      }
      iVar12 = iVar12 * 0x30;
      *(undefined1 *)puVar15 = 0;
      pbVar13 = (byte *)(iVar12 + 0x1000b7a0);
      do {
        bVar3 = *pbVar13;
        pbVar11 = pbVar13;
        while ((bVar3 != 0 && (bVar3 = pbVar11[1], bVar3 != 0))) {
          uVar8 = (uint)*pbVar11;
          if (uVar8 <= bVar3) {
            bVar4 = (&DAT_1000b788)[local_8];
            do {
              pbVar2 = (byte *)((int)&DAT_1000c480 + uVar8 + 1);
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
      _DAT_1000c36c = 1;
      DAT_1000c358 = CodePage;
      DAT_1000c584 = FUN_100061bf(CodePage);
      DAT_1000c360 = *(undefined4 *)(iVar12 + 0x1000b794);
      DAT_1000c364 = *(undefined4 *)(iVar12 + 0x1000b798);
      DAT_1000c368 = *(undefined4 *)(iVar12 + 0x1000b79c);
      goto LAB_10006159;
    }
    goto LAB_10006154;
  }
  goto LAB_10005fef;
code_r0x10006009:
  pUVar5 = pUVar5 + 0xc;
  iVar12 = iVar12 + 1;
  if (0x1000b87f < (int)pUVar5) goto code_r0x10006014;
  goto LAB_10006005;
code_r0x10006014:
  BVar6 = GetCPInfo(CodePage,&local_1c);
  uVar8 = 1;
  if (BVar6 == 1) {
    DAT_1000c584 = 0;
    puVar15 = &DAT_1000c480;
    for (iVar12 = 0x40; iVar12 != 0; iVar12 = iVar12 + -1) {
      *puVar15 = 0;
      puVar15 = puVar15 + 1;
    }
    *(undefined1 *)puVar15 = 0;
    if (local_1c.MaxCharSize < 2) {
      _DAT_1000c36c = 0;
      DAT_1000c358 = CodePage;
    }
    else {
      DAT_1000c358 = CodePage;
      if (local_1c.LeadByte[0] != '\0') {
        pBVar9 = local_1c.LeadByte + 1;
        do {
          bVar3 = *pBVar9;
          if (bVar3 == 0) break;
          for (uVar7 = (uint)pBVar9[-1]; uVar7 <= bVar3; uVar7 = uVar7 + 1) {
            pbVar13 = (byte *)((int)&DAT_1000c480 + uVar7 + 1);
            *pbVar13 = *pbVar13 | 4;
          }
          pBVar1 = pBVar9 + 1;
          pBVar9 = pBVar9 + 2;
        } while (*pBVar1 != 0);
      }
      do {
        pbVar13 = (byte *)((int)&DAT_1000c480 + uVar8 + 1);
        *pbVar13 = *pbVar13 | 8;
        uVar8 = uVar8 + 1;
      } while (uVar8 < 0xff);
      DAT_1000c584 = FUN_100061bf(CodePage);
      _DAT_1000c36c = 1;
    }
    DAT_1000c360 = 0;
    DAT_1000c364 = 0;
    DAT_1000c368 = 0;
  }
  else {
    if (DAT_1000c1b8 == 0) {
      uVar14 = 0xffffffff;
      goto LAB_10006166;
    }
LAB_10006154:
    FUN_100061f2();
  }
LAB_10006159:
  FUN_1000621b();
LAB_10005fef:
  uVar14 = 0;
LAB_10006166:
  FUN_10004cd8(0x19);
  return uVar14;
}


// ==== FUN_10006175 @ 10006175 ====

int __cdecl FUN_10006175(int param_1)

{
  int iVar1;
  bool bVar2;
  
  if (param_1 == -2) {
    DAT_1000c1b8 = 1;
                    /* WARNING: Could not recover jumptable at 0x1000618f. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetOEMCP();
    return iVar1;
  }
  if (param_1 == -3) {
    DAT_1000c1b8 = 1;
                    /* WARNING: Could not recover jumptable at 0x100061a4. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetACP();
    return iVar1;
  }
  bVar2 = param_1 == -4;
  if (bVar2) {
    param_1 = DAT_1000c204;
  }
  DAT_1000c1b8 = (uint)bVar2;
  return param_1;
}


// ==== FUN_100061bf @ 100061bf ====

undefined4 __cdecl FUN_100061bf(int param_1)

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


// ==== FUN_100061f2 @ 100061f2 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_100061f2(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  puVar2 = &DAT_1000c480;
  for (iVar1 = 0x40; iVar1 != 0; iVar1 = iVar1 + -1) {
    *puVar2 = 0;
    puVar2 = puVar2 + 1;
  }
  *(undefined1 *)puVar2 = 0;
  DAT_1000c358 = 0;
  _DAT_1000c36c = 0;
  DAT_1000c584 = 0;
  DAT_1000c360 = 0;
  DAT_1000c364 = 0;
  DAT_1000c368 = 0;
  return;
}


// ==== FUN_1000621b @ 1000621b ====

void FUN_1000621b(void)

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
  
  BVar2 = GetCPInfo(DAT_1000c358,&local_18);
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
    FUN_10006a3d(1,local_118,0x100,local_518,DAT_1000c358,DAT_1000c584,0);
    FUN_10006b86(DAT_1000c584,0x100,local_118,0x100,local_218,0x100,DAT_1000c358,0);
    FUN_10006b86(DAT_1000c584,0x200,local_118,0x100,local_318,0x100,DAT_1000c358,0);
    uVar3 = 0;
    puVar7 = local_518;
    do {
      if ((*puVar7 & 1) == 0) {
        if ((*puVar7 & 2) != 0) {
          pbVar1 = (byte *)((int)&DAT_1000c480 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          uVar8 = *(undefined1 *)((int)local_318 + uVar3);
          goto LAB_10006327;
        }
        (&DAT_1000c380)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_1000c480 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        uVar8 = *(undefined1 *)((int)local_218 + uVar3);
LAB_10006327:
        (&DAT_1000c380)[uVar3] = uVar8;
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
          pbVar1 = (byte *)((int)&DAT_1000c480 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          cVar4 = (char)uVar3 + -0x20;
          goto LAB_10006371;
        }
        (&DAT_1000c380)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_1000c480 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        cVar4 = (char)uVar3 + ' ';
LAB_10006371:
        (&DAT_1000c380)[uVar3] = cVar4;
      }
      uVar3 = uVar3 + 1;
    } while (uVar3 < 0x100);
  }
  return;
}


// ==== FUN_100063a0 @ 100063a0 ====

void FUN_100063a0(void)

{
  if (DAT_1000c6c8 == 0) {
    FUN_10005fc8(-3);
    DAT_1000c6c8 = 1;
  }
  return;
}


// ==== FUN_100063c0 @ 100063c0 ====

undefined4 * __cdecl FUN_100063c0(undefined4 *param_1,undefined4 *param_2,uint param_3)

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
          goto switchD_10006577_caseD_2;
        case 3:
          goto switchD_10006577_caseD_3;
        }
        goto switchD_10006577_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_10006577_caseD_0;
      case 1:
        goto switchD_10006577_caseD_1;
      case 2:
        goto switchD_10006577_caseD_2;
      case 3:
        goto switchD_10006577_caseD_3;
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
              goto switchD_10006577_caseD_2;
            case 3:
              goto switchD_10006577_caseD_3;
            }
            goto switchD_10006577_caseD_1;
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
              goto switchD_10006577_caseD_2;
            case 3:
              goto switchD_10006577_caseD_3;
            }
            goto switchD_10006577_caseD_1;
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
              goto switchD_10006577_caseD_2;
            case 3:
              goto switchD_10006577_caseD_3;
            }
            goto switchD_10006577_caseD_1;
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
switchD_10006577_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_10006577_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_10006577_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_10006577_caseD_0:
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
        goto switchD_100063f5_caseD_2;
      case 3:
        goto switchD_100063f5_caseD_3;
      }
      goto switchD_100063f5_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_100063f5_caseD_0;
    case 1:
      goto switchD_100063f5_caseD_1;
    case 2:
      goto switchD_100063f5_caseD_2;
    case 3:
      goto switchD_100063f5_caseD_3;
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
            goto switchD_100063f5_caseD_2;
          case 3:
            goto switchD_100063f5_caseD_3;
          }
          goto switchD_100063f5_caseD_1;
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
            goto switchD_100063f5_caseD_2;
          case 3:
            goto switchD_100063f5_caseD_3;
          }
          goto switchD_100063f5_caseD_1;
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
            goto switchD_100063f5_caseD_2;
          case 3:
            goto switchD_100063f5_caseD_3;
          }
          goto switchD_100063f5_caseD_1;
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
switchD_100063f5_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_100063f5_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_100063f5_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_100063f5_caseD_0:
  return param_1;
}


// ==== FUN_100066f5 @ 100066f5 ====

int __cdecl FUN_100066f5(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  HMODULE hModule;
  int iVar1;
  
  iVar1 = 0;
  if (DAT_1000c1bc == (FARPROC)0x0) {
    hModule = LoadLibraryA("user32.dll");
    if (hModule != (HMODULE)0x0) {
      DAT_1000c1bc = GetProcAddress(hModule,"MessageBoxA");
      if (DAT_1000c1bc != (FARPROC)0x0) {
        DAT_1000c1c0 = GetProcAddress(hModule,"GetActiveWindow");
        DAT_1000c1c4 = GetProcAddress(hModule,"GetLastActivePopup");
        goto LAB_10006744;
      }
    }
    iVar1 = 0;
  }
  else {
LAB_10006744:
    if (DAT_1000c1c0 != (FARPROC)0x0) {
      iVar1 = (*DAT_1000c1c0)();
      if ((iVar1 != 0) && (DAT_1000c1c4 != (FARPROC)0x0)) {
        iVar1 = (*DAT_1000c1c4)(iVar1);
      }
    }
    iVar1 = (*DAT_1000c1bc)(iVar1,param_1,param_2,param_3);
  }
  return iVar1;
}


// ==== _strncpy @ 10006780 ====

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
        goto joined_r0x100067be;
      }
    }
    do {
      if (((uint)puVar5 & 3) == 0) {
        uVar4 = _Count >> 2;
        cVar3 = '\0';
        if (uVar4 == 0) goto LAB_100067fb;
        goto LAB_10006869;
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
joined_r0x10006865:
          while( true ) {
            uVar4 = uVar4 - 1;
            puVar5 = puVar5 + 1;
            if (uVar4 == 0) break;
LAB_10006869:
            *puVar5 = 0;
          }
          cVar3 = '\0';
          _Count = _Count & 3;
          if (_Count != 0) goto LAB_100067fb;
          return _Dest;
        }
        if ((char)(uVar2 >> 8) == '\0') {
          *puVar5 = uVar2 & 0xff;
          goto joined_r0x10006865;
        }
        if ((uVar2 & 0xff0000) == 0) {
          *puVar5 = uVar2 & 0xffff;
          goto joined_r0x10006865;
        }
        if ((uVar2 & 0xff000000) == 0) {
          *puVar5 = uVar2;
          goto joined_r0x10006865;
        }
      }
      *puVar5 = uVar2;
      puVar5 = puVar5 + 1;
      uVar4 = uVar4 - 1;
joined_r0x100067be:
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
LAB_100067fb:
        *(char *)puVar5 = cVar3;
        puVar5 = (uint *)((int)puVar5 + 1);
      }
      return _Dest;
    }
    _Count = _Count - 1;
  } while (_Count != 0);
  return _Dest;
}


// ==== FUN_1000687e @ 1000687e ====

undefined4 __cdecl FUN_1000687e(DWORD *param_1)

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
    puVar7 = &DAT_1000c1c8;
    pcVar6 = DAT_1000c1c8;
LAB_10006904:
    bVar1 = true;
    FUN_10004c77(1);
    pDVar2 = param_1;
  }
  else {
    if (((param_1 != (DWORD *)0x4) && (param_1 != (DWORD *)0x8)) && (param_1 != (DWORD *)0xb)) {
      if (param_1 == (DWORD *)0xf) {
        puVar7 = &DAT_1000c1d4;
        pcVar6 = DAT_1000c1d4;
      }
      else if (param_1 == (DWORD *)0x15) {
        puVar7 = &DAT_1000c1cc;
        pcVar6 = DAT_1000c1cc;
      }
      else {
        if (param_1 != (DWORD *)0x16) {
          return 0xffffffff;
        }
        puVar7 = &DAT_1000c1d0;
        pcVar6 = DAT_1000c1d0;
      }
      goto LAB_10006904;
    }
    pDVar2 = FUN_10003511();
    uVar3 = FUN_10006a00((int)param_1,pDVar2[0x14]);
    puVar7 = (undefined4 *)(uVar3 + 8);
    pcVar6 = (code *)*puVar7;
  }
  if (pcVar6 == (code *)0x1) {
    if (!bVar1) {
      return 0;
    }
    FUN_10004cd8(1);
    return 0;
  }
  if (pcVar6 == (code *)0x0) {
    if (bVar1) {
      FUN_10004cd8(1);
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
      goto LAB_10006978;
    }
  }
  else {
LAB_10006978:
    if (param_1 == (DWORD *)0x8) {
      if (DAT_1000b528 < DAT_1000b52c + DAT_1000b528) {
        iVar4 = DAT_1000b528 * 0xc;
        iVar5 = DAT_1000b528;
        do {
          iVar4 = iVar4 + 0xc;
          *(undefined4 *)((pDVar2[0x14] - 4) + iVar4) = 0;
          iVar5 = iVar5 + 1;
        } while (iVar5 < DAT_1000b52c + DAT_1000b528);
      }
      goto LAB_100069b6;
    }
  }
  *puVar7 = 0;
LAB_100069b6:
  if (bVar1) {
    FUN_10004cd8(1);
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


// ==== FUN_10006a00 @ 10006a00 ====

uint __cdecl FUN_10006a00(int param_1,uint param_2)

{
  int *piVar1;
  uint uVar2;
  uint uVar3;
  
  uVar2 = param_2;
  if (*(int *)(param_2 + 4) != param_1) {
    uVar3 = param_2;
    do {
      uVar2 = uVar3 + 0xc;
      if (param_2 + DAT_1000b534 * 0xc <= uVar2) break;
      piVar1 = (int *)(uVar3 + 0x10);
      uVar3 = uVar2;
    } while (*piVar1 != param_1);
  }
  if ((param_2 + DAT_1000b534 * 0xc <= uVar2) || (*(int *)(uVar2 + 4) != param_1)) {
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_10006a3d @ 10006a3d ====

BOOL __cdecl
FUN_10006a3d(DWORD param_1,LPCSTR param_2,int param_3,LPWORD param_4,UINT param_5,LCID param_6,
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
  puStack_c = &DAT_100095d0;
  pcStack_10 = FUN_10003bc0;
  local_14 = ExceptionList;
  local_1c = &stack0xffffffc8;
  iVar3 = DAT_1000c1dc;
  ExceptionList = &local_14;
  puVar1 = &stack0xffffffc8;
  if (DAT_1000c1dc == 0) {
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
  DAT_1000c1dc = iVar3;
  if (DAT_1000c1dc != 2) {
    if (DAT_1000c1dc == 1) {
      if (param_5 == 0) {
        param_5 = DAT_1000c204;
      }
      iVar3 = MultiByteToWideChar(param_5,(-(uint)(param_7 != 0) & 8) + 1,param_2,param_3,
                                  (LPWSTR)0x0,0);
      if (iVar3 != 0) {
        local_8 = 0;
        FUN_100076e0();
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
    param_6 = DAT_1000c1f4;
  }
  BVar2 = GetStringTypeA(param_6,param_1,param_2,param_3,param_4);
  ExceptionList = local_14;
  return BVar2;
}


// ==== FUN_10006b36 @ 10006b36 ====

undefined4 FUN_10006b36(void)

{
  return 1;
}


// ==== FUN_10006b3a @ 10006b3a ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */
/* WARNING: Removing unreachable block (ram,0x10006b49) */
/* WARNING: Removing unreachable block (ram,0x10006b62) */

undefined4 FUN_10006b3a(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_10006b86 @ 10006b86 ====

int __cdecl
FUN_10006b86(LCID param_1,uint param_2,char *param_3,int param_4,LPWSTR param_5,int param_6,
            UINT param_7,int param_8)

{
  int iVar1;
  int iVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_100095e0;
  pcStack_10 = FUN_10003bc0;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  if (DAT_1000c20c == 0) {
    ExceptionList = &local_14;
    iVar1 = LCMapStringW(0,0x100,L"",1,(LPWSTR)0x0,0);
    if (iVar1 == 0) {
      iVar1 = LCMapStringA(0,0x100,"",1,(LPSTR)0x0,0);
      if (iVar1 == 0) {
        ExceptionList = local_14;
        return 0;
      }
      DAT_1000c20c = 2;
    }
    else {
      DAT_1000c20c = 1;
    }
  }
  if (0 < param_4) {
    param_4 = FUN_10006daa(param_3,param_4);
  }
  if (DAT_1000c20c == 2) {
    iVar1 = LCMapStringA(param_1,param_2,param_3,param_4,(LPSTR)param_5,param_6);
    ExceptionList = local_14;
    return iVar1;
  }
  if (DAT_1000c20c == 1) {
    if (param_7 == 0) {
      param_7 = DAT_1000c204;
    }
    iVar1 = MultiByteToWideChar(param_7,(-(uint)(param_8 != 0) & 8) + 1,param_3,param_4,(LPWSTR)0x0,
                                0);
    if (iVar1 != 0) {
      local_8 = 0;
      FUN_100076e0();
      local_8 = 0xffffffff;
      if ((&stack0x00000000 != (undefined1 *)0x3c) &&
         (iVar2 = MultiByteToWideChar(param_7,1,param_3,param_4,(LPWSTR)&stack0xffffffc4,iVar1),
         iVar2 != 0)) {
        iVar2 = LCMapStringW(param_1,param_2,(LPCWSTR)&stack0xffffffc4,iVar1,(LPWSTR)0x0,0);
        if (iVar2 != 0) {
          if ((param_2 & 0x400) == 0) {
            local_8 = 1;
            FUN_100076e0();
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


// ==== FUN_10006c96 @ 10006c96 ====

undefined4 FUN_10006c96(void)

{
  return 1;
}


// ==== FUN_10006c9a @ 10006c9a ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

int FUN_10006c9a(void)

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
    *(undefined4 *)(iVar2 + -0x1c) = 0x10006cc3;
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
      *(undefined4 *)(puVar4 + -0x1c) = 0x10006cd9;
      iVar2 = LCMapStringW(*(LCID *)(puVar4 + -0x18),*(DWORD *)(puVar4 + -0x14),
                           *(LPCWSTR *)(puVar4 + -0x10),*(int *)(puVar4 + -0xc),
                           *(LPWSTR *)(puVar4 + -8),*(int *)(puVar4 + -4));
      *(int *)(unaff_EBP + -0x28) = iVar2;
      if (iVar2 != 0) {
        if ((*(byte *)(unaff_EBP + 0xd) & 4) == 0) {
          *(undefined4 *)(unaff_EBP + -4) = 1;
          *(undefined4 *)(puVar5 + -4) = 0x10006d3c;
          FUN_100076e0();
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
            *(undefined4 *)(puVar5 + -0x1c) = 0x10006d74;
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
              *(undefined4 *)(puVar6 + -0x24) = 0x10006d99;
              iVar2 = WideCharToMultiByte(*(UINT *)(puVar6 + -0x20),*(DWORD *)(puVar6 + -0x1c),
                                          *(LPCWSTR *)(puVar6 + -0x18),*(int *)(puVar6 + -0x14),
                                          *(LPSTR *)(puVar6 + -0x10),*(int *)(puVar6 + -0xc),
                                          *(LPCSTR *)(puVar6 + -8),*(LPBOOL *)(puVar6 + -4));
              iVar3 = iVar2;
              goto joined_r0x10006d9d;
            }
          }
        }
        else {
          if (*(int *)(unaff_EBP + 0x1c) == 0) goto LAB_10006d16;
          if (iVar2 <= *(int *)(unaff_EBP + 0x1c)) {
            *(undefined4 *)(puVar5 + -4) = *(undefined4 *)(unaff_EBP + 0x1c);
            *(undefined4 *)(puVar5 + -8) = *(undefined4 *)(unaff_EBP + 0x18);
            *(undefined4 *)(puVar5 + -0xc) = uVar1;
            *(undefined4 *)(puVar5 + -0x10) = *(undefined4 *)(unaff_EBP + -0x24);
            *(undefined4 *)(puVar5 + -0x14) = *(undefined4 *)(unaff_EBP + 0xc);
            *(undefined4 *)(puVar5 + -0x18) = *(undefined4 *)(unaff_EBP + 8);
            *(undefined4 *)(puVar5 + -0x1c) = 0x10006d0c;
            iVar3 = LCMapStringW(*(LCID *)(puVar5 + -0x18),*(DWORD *)(puVar5 + -0x14),
                                 *(LPCWSTR *)(puVar5 + -0x10),*(int *)(puVar5 + -0xc),
                                 *(LPWSTR *)(puVar5 + -8),*(int *)(puVar5 + -4));
joined_r0x10006d9d:
            if (iVar3 != 0) goto LAB_10006d16;
          }
        }
      }
    }
  }
  iVar2 = 0;
LAB_10006d16:
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return iVar2;
}


// ==== FUN_10006d4a @ 10006d4a ====

undefined4 FUN_10006d4a(void)

{
  return 1;
}


// ==== FUN_10006d4e @ 10006d4e ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */
/* WARNING: Removing unreachable block (ram,0x10006d60) */
/* WARNING: Removing unreachable block (ram,0x10006d78) */
/* WARNING: Removing unreachable block (ram,0x10006d83) */
/* WARNING: Removing unreachable block (ram,0x10006d7f) */
/* WARNING: Removing unreachable block (ram,0x10006d89) */
/* WARNING: Removing unreachable block (ram,0x10006da3) */

undefined4 FUN_10006d4e(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_10006daa @ 10006daa ====

int __cdecl FUN_10006daa(char *param_1,int param_2)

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


// ==== FUN_10006dd5 @ 10006dd5 ====

undefined4 __cdecl FUN_10006dd5(uint param_1,uint param_2,uint *param_3)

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


// ==== ___add_12 @ 10006df6 ====

/* Library Function - Single Match
    ___add_12
   
   Library: Visual Studio 2003 Release */

void __cdecl ___add_12(uint *param_1,uint *param_2)

{
  int iVar1;
  
  iVar1 = FUN_10006dd5(*param_1,*param_2,param_1);
  if (iVar1 != 0) {
    iVar1 = FUN_10006dd5(param_1[1],1,param_1 + 1);
    if (iVar1 != 0) {
      param_1[2] = param_1[2] + 1;
    }
  }
  iVar1 = FUN_10006dd5(param_1[1],param_2[1],param_1 + 1);
  if (iVar1 != 0) {
    param_1[2] = param_1[2] + 1;
  }
  FUN_10006dd5(param_1[2],param_2[2],param_1 + 2);
  return;
}


// ==== FUN_10006e54 @ 10006e54 ====

void __cdecl FUN_10006e54(uint *param_1)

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


// ==== FUN_10006e82 @ 10006e82 ====

void __cdecl FUN_10006e82(uint *param_1)

{
  uint uVar1;
  
  uVar1 = param_1[1];
  param_1[1] = uVar1 >> 1 | param_1[2] << 0x1f;
  param_1[2] = param_1[2] >> 1;
  *param_1 = *param_1 >> 1 | uVar1 << 0x1f;
  return;
}


// ==== FUN_10006eaf @ 10006eaf ====

void __cdecl FUN_10006eaf(char *param_1,int param_2,uint *param_3)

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
      FUN_10006e54(puVar1);
      FUN_10006e54(puVar1);
      ___add_12(puVar1,&local_14);
      FUN_10006e54(puVar1);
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
    FUN_10006e54(puVar1);
    local_8 = local_8 + 0xffff;
  }
  *(undefined2 *)((int)puVar1 + 10) = (undefined2)local_8;
  return;
}


// ==== FUN_10006f76 @ 10006f76 ====

undefined4 __thiscall
FUN_10006f76(void *this,ushort *param_1,int *param_2,byte *param_3,int param_4,int param_5,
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
LAB_10006fcd:
  local_14 = iVar5;
  pbVar7 = pbVar8;
  iVar5 = 1;
  bVar6 = *pbVar7;
  pbVar8 = pbVar7 + 1;
  iVar2 = local_14;
  switch(iVar9) {
  case 0:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) {
LAB_10006fea:
      local_14 = iVar2;
      iVar9 = 3;
      goto LAB_1000720f;
    }
    if (bVar6 == DAT_1000b53c) goto LAB_10006ff9;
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
      if (bVar6 != 0x30) goto LAB_100072e9;
    }
    goto LAB_10006fcd;
  case 1:
    local_14 = 1;
    if (('0' < (char)bVar6) && (iVar2 = iVar5, (char)bVar6 < ':')) goto LAB_10006fea;
    iVar9 = iVar1;
    if (bVar6 != DAT_1000b53c) {
      iVar9 = iVar5;
      if ((bVar6 == 0x2b) || (iVar9 = local_14, bVar6 == 0x2d)) goto LAB_1000707e;
      iVar9 = iVar5;
      local_14 = iVar5;
      if (bVar6 != 0x30) goto LAB_10007057;
    }
    goto LAB_10006fcd;
  case 2:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) goto LAB_10006fea;
    if (bVar6 == DAT_1000b53c) {
LAB_10006ff9:
      iVar9 = 5;
      iVar5 = local_14;
    }
    else {
      iVar9 = iVar5;
      pbVar7 = param_3;
      iVar5 = local_14;
      if (bVar6 != 0x30) goto LAB_100072ee;
    }
    goto LAB_10006fcd;
  case 3:
    local_14 = iVar5;
    while( true ) {
      if (DAT_1000b538 < 2) {
        uVar3 = (byte)PTR_DAT_1000b544[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_1000b544;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_10004e6a(this,(uint)bVar6,4);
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
    if (bVar6 != DAT_1000b53c) goto LAB_1000716b;
    goto LAB_10006fcd;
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
      if (DAT_1000b538 < 2) {
        uVar3 = (byte)PTR_DAT_1000b544[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_1000b544;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_10004e6a(this,(uint)bVar6,4);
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
LAB_1000716b:
    iVar9 = local_14;
    if ((bVar6 == 0x2b) || (bVar6 == 0x2d)) {
LAB_1000707e:
      local_14 = iVar9;
      iVar9 = 0xb;
      pbVar8 = pbVar8 + -1;
      iVar5 = local_14;
    }
    else {
LAB_10007057:
      if (((char)bVar6 < 'D') ||
         (('E' < (char)bVar6 && (((char)bVar6 < 'd' || ('e' < (char)bVar6)))))) goto LAB_100072e9;
      iVar9 = 6;
      iVar5 = local_14;
    }
    goto LAB_10006fcd;
  case 5:
    local_28 = iVar5;
    if (DAT_1000b538 < 2) {
      uVar3 = (byte)PTR_DAT_1000b544[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_1000b544;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_10004e6a(this,(uint)bVar6,4);
      this = pbVar7;
    }
    iVar9 = iVar1;
    pbVar7 = param_3;
    if (uVar3 != 0) goto LAB_1000720f;
    goto LAB_100072ee;
  case 6:
    pbVar7 = pbVar7 + -1;
    this = pbVar7;
    param_3 = pbVar7;
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      if (bVar6 == 0x2b) goto LAB_10007244;
      if (bVar6 == 0x2d) goto LAB_10007238;
      if (bVar6 != 0x30) goto LAB_100072ee;
LAB_100071dd:
      iVar9 = 8;
      iVar5 = local_14;
      goto LAB_10006fcd;
    }
    break;
  case 7:
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      pbVar7 = param_3;
      if (bVar6 == 0x30) goto LAB_100071dd;
      goto LAB_100072ee;
    }
    break;
  case 8:
    local_24 = 1;
    while (bVar6 == 0x30) {
      bVar6 = *pbVar8;
      pbVar8 = pbVar8 + 1;
    }
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) goto LAB_100072e9;
    break;
  case 9:
    local_24 = 1;
    pbVar7 = (byte *)0x0;
    goto LAB_1000726f;
  default:
    goto switchD_10006fd9_caseD_a;
  case 0xb:
    if (param_7 != 0) {
      if (bVar6 == 0x2b) {
LAB_10007244:
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      else {
        param_3 = pbVar7;
        if (bVar6 != 0x2d) goto LAB_100072ee;
LAB_10007238:
        local_1c = -1;
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      goto LAB_10006fcd;
    }
    iVar9 = 10;
    pbVar8 = pbVar7;
switchD_10006fd9_caseD_a:
    pbVar7 = pbVar8;
    iVar5 = local_14;
    if (iVar9 != 10) goto LAB_10006fcd;
    goto LAB_100072ee;
  }
  iVar9 = 9;
LAB_1000720f:
  pbVar8 = pbVar8 + -1;
  iVar5 = local_14;
  goto LAB_10006fcd;
LAB_1000726f:
  if (DAT_1000b538 < 2) {
    uVar3 = (byte)PTR_DAT_1000b544[(uint)bVar6 * 2] & 4;
    this = PTR_DAT_1000b544;
  }
  else {
    pbVar10 = (byte *)0x4;
    uVar3 = FUN_10004e6a(this,(uint)bVar6,4);
    this = pbVar10;
  }
  if (uVar3 == 0) goto LAB_100072b9;
  this = (void *)(int)(char)bVar6;
  pbVar7 = (byte *)((int)this + (int)pbVar7 * 10 + -0x30);
  if (0x1450 < (int)pbVar7) goto LAB_100072b1;
  bVar6 = *pbVar8;
  pbVar8 = pbVar8 + 1;
  goto LAB_1000726f;
LAB_100072b1:
  pbVar7 = (byte *)0x1451;
LAB_100072b9:
  while( true ) {
    local_20 = pbVar7;
    if (DAT_1000b538 < 2) {
      uVar3 = (byte)PTR_DAT_1000b544[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_1000b544;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_10004e6a(this,(uint)bVar6,4);
      this = pbVar7;
    }
    if (uVar3 == 0) break;
    bVar6 = *pbVar8;
    pbVar8 = pbVar8 + 1;
    pbVar7 = local_20;
  }
LAB_100072e9:
  pbVar7 = pbVar8 + -1;
LAB_100072ee:
  *param_2 = (int)pbVar7;
  if (local_14 == 0) {
    local_44 = 0;
    local_3a = 0;
    local_3e = (byte *)0x0;
    param_3 = (byte *)0x0;
    local_18 = 4;
    goto LAB_100073fc;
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
    FUN_10006eaf(local_60,local_8,(uint *)&local_44);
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
        FUN_100079ea((int *)&local_44,(uint)pbVar8,param_4);
        param_3 = (byte *)CONCAT22(uStack_40,uStack_42);
        goto LAB_10007381;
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
LAB_10007381:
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
LAB_100073fc:
  *(byte **)(param_1 + 3) = local_3e;
  *(byte **)(param_1 + 1) = param_3;
  param_1[5] = local_3a | (ushort)local_2c;
  *param_1 = local_44;
  return local_18;
}


// ==== FUN_10007447 @ 10007447 ====

undefined4 __cdecl
FUN_10007447(uint param_1,uint param_2,uint param_3,int param_4,byte param_5,short *param_6)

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
          if ((param_2 != 0x80000000) || (param_1 != 0)) goto LAB_1000753c;
          pcVar11 = "1#INF";
        }
        else {
          if (param_1 != 0) {
LAB_1000753c:
            pcVar11 = "1#QNAN";
            goto LAB_10007541;
          }
          pcVar11 = "1#IND";
        }
        FUN_10005590((uint *)(param_6 + 2),(uint *)pcVar11);
        *(undefined1 *)((int)psVar3 + 3) = 5;
      }
      else {
        pcVar11 = "1#SNAN";
LAB_10007541:
        FUN_10005590((uint *)(param_6 + 2),(uint *)pcVar11);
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
    FUN_100079ea((int *)&local_14,-(int)sVar8,1);
    if (0x3ffe < CONCAT11(cStack_9,local_a)) {
      sVar8 = sVar8 + 1;
      FUN_100077ca((int *)&local_14,(int *)&local_20);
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
        FUN_10006e54((uint *)&local_14);
        param_6 = (short *)((int)param_6 + -1);
      } while (param_6 != (short *)0x0);
      if (iVar9 < 0) {
        param_6 = (short *)0x0;
        for (uVar5 = -iVar9 & 0xff; uVar5 != 0; uVar5 = uVar5 - 1) {
          FUN_10006e82((uint *)&local_14);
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
          FUN_10006e54((uint *)&local_14);
          FUN_10006e54((uint *)&local_14);
          ___add_12((uint *)&local_14,&param_1);
          FUN_10006e54((uint *)&local_14);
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
            if (psVar1 <= psVar7) goto LAB_10007699;
            break;
          }
          *(char *)psVar7 = '0';
        }
        psVar7 = (short *)((int)psVar7 + 1);
        *psVar3 = *psVar3 + 1;
LAB_10007699:
        *(char *)psVar7 = (char)*psVar7 + '\x01';
LAB_1000769b:
        cVar4 = ((char)psVar7 - (char)psVar3) + -3;
        *(char *)((int)psVar3 + 3) = cVar4;
        *(undefined1 *)(cVar4 + 4 + (int)psVar3) = 0;
        return local_8;
      }
      for (; psVar1 <= psVar7; psVar7 = (short *)((int)psVar7 + -1)) {
        if ((char)*psVar7 != '0') {
          if (psVar1 <= psVar7) goto LAB_1000769b;
          break;
        }
      }
      *psVar3 = 0;
      *(undefined1 *)(psVar3 + 1) = 0x20;
      *(undefined1 *)((int)psVar3 + 3) = 1;
      *(char *)psVar1 = '0';
      goto LAB_100076d1;
    }
  }
  *psVar3 = 0;
  *(undefined1 *)(psVar3 + 1) = 0x20;
  *(undefined1 *)((int)psVar3 + 3) = 1;
  *(undefined1 *)(psVar3 + 2) = 0x30;
LAB_100076d1:
  *(undefined1 *)((int)psVar3 + 5) = 0;
  return 1;
}


// ==== FUN_100076e0 @ 100076e0 ====

/* WARNING: Unable to track spacebase fully for stack */

void FUN_100076e0(void)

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


// ==== FUN_10007710 @ 10007710 ====

int __cdecl FUN_10007710(byte *param_1,byte *param_2)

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


// ==== _strncmp @ 10007750 ====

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


// ==== FUN_10007790 @ 10007790 ====

byte * __cdecl FUN_10007790(byte *param_1,byte *param_2)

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


// ==== FUN_100077ca @ 100077ca ====

void __cdecl FUN_100077ca(int *param_1,int *param_2)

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
LAB_1000786d:
      piVar4[2] = 0;
      piVar4[1] = 0;
      *piVar4 = 0;
      return;
    }
    if (((uVar6 != 0) || (piVar1 = (int *)((int)piVar1 + 1), (param_1[2] & 0x7fffffffU) != 0)) ||
       ((uVar6 = 0, param_1[1] != 0 || (*param_1 != 0)))) {
      param_1 = piVar1;
      if (((uVar9 == 0) && (param_1 = (int *)((int)param_1 + 1), (param_2[2] & 0x7fffffffU) == 0))
         && ((param_2[1] == 0 && (*param_2 == 0)))) goto LAB_1000786d;
      local_14 = 0;
      local_8 = &local_24;
      param_2 = (int *)0x5;
      do {
        if (0 < (int)param_2) {
          local_c = (ushort *)(local_14 * 2 + (int)piVar4);
          local_10 = (ushort *)(piVar5 + 2);
          local_1c = param_2;
          do {
            iVar8 = FUN_10006dd5(*(uint *)(local_8 + -2),(uint)*local_c * (uint)*local_10,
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
LAB_10007921:
        param_1._0_2_ = (ushort)param_1 - 1;
        if ((short)(ushort)param_1 < 0) {
          iVar8 = -(int)(short)(ushort)param_1;
          param_1._0_2_ = (ushort)param_1 + (short)iVar8;
          do {
            if ((local_28 & 1) != 0) {
              local_18 = local_18 + 1;
            }
            FUN_10006e82((uint *)&local_28);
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
          FUN_10006e54((uint *)&local_28);
          param_1 = (int *)((int)param_1 + 0xffff);
        } while (0 < (short)(ushort)param_1);
        if ((short)(ushort)param_1 < 1) goto LAB_10007921;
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
      if (0x7ffe < (ushort)param_1) goto LAB_100079ca;
      uVar6 = (ushort)param_1 | uVar11;
      *(undefined2 *)piVar4 = uStack_26;
      *(uint *)((int)piVar4 + 2) = CONCAT22(uStack_22,local_24);
      *(uint *)((int)piVar4 + 6) = CONCAT13(bStack_1d,CONCAT12(uStack_1e,local_20));
    }
    *(ushort *)((int)piVar4 + 10) = uVar6;
  }
  else {
LAB_100079ca:
    piVar4[1] = 0;
    *piVar4 = 0;
    piVar4[2] = (-(uint)(uVar11 != 0) & 0x80000000) + 0x7fff8000;
  }
  return;
}


// ==== FUN_100079ea @ 100079ea ====

void __cdecl FUN_100079ea(int *param_1,uint param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  undefined **ppuVar3;
  undefined **ppuVar4;
  undefined2 local_10;
  undefined4 local_e;
  undefined2 uStack_a;
  undefined *puStack_8;
  
  ppuVar3 = &PTR_DAT_1000bba0;
  if (param_2 != 0) {
    if ((int)param_2 < 0) {
      param_2 = -param_2;
      ppuVar3 = (undefined **)0x1000bd00;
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
        FUN_100077ca(param_1,(int *)ppuVar4);
      }
    }
  }
  return;
}


// ==== FUN_10007a70 @ 10007a70 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

uint __thiscall FUN_10007a70(void *this,byte *param_1,byte *param_2)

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
  
  iVar2 = _DAT_1000c354;
  if (DAT_1000c1f4 == 0) {
    bVar5 = 0xff;
    do {
      do {
        cVar6 = '\0';
        if (bVar5 == 0) goto LAB_10007abe;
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
LAB_10007abe:
    uVar7 = (uint)cVar6;
  }
  else {
    LOCK();
    _DAT_1000c354 = _DAT_1000c354 + 1;
    UNLOCK();
    bVar1 = 0 < DAT_1000c350;
    if (bVar1) {
      LOCK();
      UNLOCK();
      _DAT_1000c354 = iVar2;
      FUN_10004c77(0x13);
      this = extraout_ECX;
    }
    uVar9 = (uint)bVar1;
    uVar7 = 0xff;
    uVar8 = 0;
    do {
      do {
        if ((char)uVar7 == '\0') goto LAB_10007b1f;
        bVar5 = *param_2;
        uVar7 = CONCAT31((int3)(uVar7 >> 8),bVar5);
        param_2 = param_2 + 1;
        bVar4 = *param_1;
        uVar8 = CONCAT31((int3)(uVar8 >> 8),bVar4);
        param_1 = param_1 + 1;
      } while (bVar5 == bVar4);
      uVar8 = FUN_10004f4e(this,uVar8);
      uVar7 = FUN_10004f4e(this_00,uVar7);
      this = extraout_ECX_00;
    } while ((byte)uVar8 == (byte)uVar7);
    uVar8 = (uint)((byte)uVar8 < (byte)uVar7);
    uVar7 = (1 - uVar8) - (uint)(uVar8 != 0);
LAB_10007b1f:
    if (uVar9 == 0) {
      LOCK();
      _DAT_1000c354 = _DAT_1000c354 + -1;
      UNLOCK();
    }
    else {
      FUN_10004cd8(0x13);
    }
  }
  return uVar7;
}


// ==== FUN_10007b40 @ 10007b40 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_10007b40(byte *param_1,char *param_2,void *param_3)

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
  
  iVar2 = _DAT_1000c354;
  uVar6 = 0;
  if (param_3 != (void *)0x0) {
    if (DAT_1000c1f4 == 0) {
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
        if (bVar3 != (byte)uVar4) goto LAB_10007b9f;
        param_3 = (void *)((int)param_3 + -1);
      } while (param_3 != (void *)0x0);
      uVar6 = 0;
      bVar3 = (byte)(uVar4 >> 8);
      bVar8 = bVar3 < (byte)uVar4;
      if (bVar3 != (byte)uVar4) {
LAB_10007b9f:
        uVar6 = 0xffffffff;
        if (!bVar8) {
          uVar6 = 1;
        }
      }
    }
    else {
      LOCK();
      _DAT_1000c354 = _DAT_1000c354 + 1;
      UNLOCK();
      bVar8 = 0 < DAT_1000c350;
      if (bVar8) {
        LOCK();
        UNLOCK();
        _DAT_1000c354 = iVar2;
        FUN_10004c77(0x13);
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
        uVar7 = FUN_10004f4e(param_3,uVar7);
        uVar5 = FUN_10004f4e(this,uVar5);
        bVar8 = uVar5 < uVar7;
        if (uVar5 != uVar7) goto LAB_10007c15;
        param_3 = (void *)((int)param_3 + -1);
      } while (param_3 != (void *)0x0);
      uVar6 = 0;
      bVar8 = uVar5 < uVar7;
      if (uVar5 != uVar7) {
LAB_10007c15:
        uVar6 = 0xffffffff;
        if (!bVar8) {
          uVar6 = 1;
        }
      }
      if (uVar9 == 0) {
        LOCK();
        _DAT_1000c354 = _DAT_1000c354 + -1;
        UNLOCK();
      }
      else {
        FUN_10004cd8(0x13);
      }
    }
  }
  return uVar6;
}


// ==== FUN_10007c72 @ 10007c72 ====

int FUN_10007c72(undefined4 param_1,undefined4 param_2,uint param_3,uint param_4,uint param_5,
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


// ==== FUN_10007ce1 @ 10007ce1 ====

undefined8 FUN_10007ce1(undefined4 param_1,uint param_2,uint param_3,uint param_4,int param_5)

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


// ==== FUN_10007d59 @ 10007d59 ====

undefined8 __thiscall
FUN_10007d59(uint param_1,uint param_2,undefined4 param_3,undefined4 param_4,int param_5)

{
  int in_EAX;
  
  return CONCAT44((int)((ulonglong)param_2 * (ulonglong)param_1 >> 0x20) +
                  in_EAX * param_1 + param_2 * param_5,
                  (int)((ulonglong)param_2 * (ulonglong)param_1));
}


// ==== FUN_10007d80 @ 10007d80 ====

int __fastcall FUN_10007d80(undefined4 param_1,int param_2)

{
  return param_2 + -1;
}


// ==== FUN_10007da8 @ 10007da8 ====

uint * __fastcall FUN_10007da8(undefined4 param_1,uint *param_2)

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


// ==== Unwind@10007e60 @ 10007e60 ====

void Unwind_10007e60(void)

{
  int unaff_EBP;
  
  FUN_10002320(*(undefined4 **)(unaff_EBP + -0x18));
  return;
}


// ==== Unwind@10007e68 @ 10007e68 ====

void Unwind_10007e68(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007e6b. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@10007e71 @ 10007e71 ====

void Unwind_10007e71(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007e74. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10007e7a @ 10007e7a ====

void Unwind_10007e7a(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007e7d. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10007e83 @ 10007e83 ====

void Unwind_10007e83(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007e86. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10007e8c @ 10007e8c ====

void Unwind_10007e8c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007e8f. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10007e95 @ 10007e95 ====

void Unwind_10007e95(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007e98. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10007e9e @ 10007e9e ====

void Unwind_10007e9e(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007ea1. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== FUN_10007ea7 @ 10007ea7 ====

void FUN_10007ea7(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002541(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10007ec0 @ 10007ec0 ====

void Unwind_10007ec0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007ec3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10007ec9 @ 10007ec9 ====

void FUN_10007ec9(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002541(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10007ee0 @ 10007ee0 ====

void Unwind_10007ee0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007ee6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 4));
  return;
}


// ==== Unwind@10007eec @ 10007eec ====

void Unwind_10007eec(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007ef2. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 8));
  return;
}


// ==== Unwind@10007ef8 @ 10007ef8 ====

void Unwind_10007ef8(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007efe. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 0xc));
  return;
}


// ==== Unwind@10007f04 @ 10007f04 ====

void Unwind_10007f04(void)

{
  int unaff_EBP;
  
  FUN_1000290b(*(int *)(unaff_EBP + -0x18) + 0x30,0x14,100,FUN_10001fd0);
  return;
}


// ==== Unwind@10007f1a @ 10007f1a ====

void Unwind_10007f1a(void)

{
  int unaff_EBP;
  
  FUN_10001ef0(*(int *)(unaff_EBP + -0x18));
  return;
}


// ==== Unwind@10007f22 @ 10007f22 ====

void Unwind_10007f22(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007f25. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@10007f2b @ 10007f2b ====

void Unwind_10007f2b(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007f2e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10007f34 @ 10007f34 ====

void Unwind_10007f34(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007f37. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== FUN_10007f3d @ 10007f3d ====

void FUN_10007f3d(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002541(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10007f50 @ 10007f50 ====

void Unwind_10007f50(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007f56. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@10007f5c @ 10007f5c ====

void Unwind_10007f5c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007f62. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@10007f68 @ 10007f68 ====

void Unwind_10007f68(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007f6e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 0xc));
  return;
}


// ==== Unwind@10007f74 @ 10007f74 ====

void Unwind_10007f74(void)

{
  int unaff_EBP;
  
  FUN_1000290b(*(int *)(unaff_EBP + -0x10) + 0x30,0x14,100,FUN_10001fd0);
  return;
}


// ==== FUN_10007f8a @ 10007f8a ====

void FUN_10007f8a(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002541(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10007fa0 @ 10007fa0 ====

void Unwind_10007fa0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007fa6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_10007fac @ 10007fac ====

void FUN_10007fac(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002541(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10007fc0 @ 10007fc0 ====

void Unwind_10007fc0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007fc6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_10007fcc @ 10007fcc ====

void FUN_10007fcc(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002541(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10007fe0 @ 10007fe0 ====

void Unwind_10007fe0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10007fe6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_10007fec @ 10007fec ====

void FUN_10007fec(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002541(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008000 @ 10008000 ====

void Unwind_10008000(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008006. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_1000800c @ 1000800c ====

void FUN_1000800c(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002541(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008020 @ 10008020 ====

void Unwind_10008020(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008023. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 8));
  return;
}


// ==== Unwind@10008029 @ 10008029 ====

void Unwind_10008029(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000802c. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10008032 @ 10008032 ====

void FUN_10008032(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002541(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008040 @ 10008040 ====

void Unwind_10008040(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008043. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 8));
  return;
}


// ==== Unwind@10008049 @ 10008049 ====

void Unwind_10008049(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000804c. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10008052 @ 10008052 ====

void FUN_10008052(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002541(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008060 @ 10008060 ====

void Unwind_10008060(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008063. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10008069 @ 10008069 ====

void FUN_10008069(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002541(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008080 @ 10008080 ====

void Unwind_10008080(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008086. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@1000808c @ 1000808c ====

void Unwind_1000808c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008092. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@10008098 @ 10008098 ====

void Unwind_10008098(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1000809e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 0xc));
  return;
}


// ==== Unwind@100080a4 @ 100080a4 ====

void Unwind_100080a4(void)

{
  int unaff_EBP;
  
  FUN_1000290b(*(int *)(unaff_EBP + -0x10) + 0x30,0x14,100,FUN_10001fd0);
  return;
}


// ==== FUN_100080ba @ 100080ba ====

void FUN_100080ba(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002541(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@100080d0 @ 100080d0 ====

void Unwind_100080d0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100080d3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_100080d9 @ 100080d9 ====

void FUN_100080d9(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10002541(param_1,param_2,param_3,param_4);
  return;
}


