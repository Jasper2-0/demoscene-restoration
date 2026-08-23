// ==== FUN_10001000 @ 10001000 ====

undefined4 * __thiscall
FUN_10001000(void *this,undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  *(undefined4 *)((int)this + 0x1c) = param_2;
  *(undefined4 *)((int)this + 4) = param_1;
  *(undefined4 *)((int)this + 0x20) = param_3;
  FUN_100014f0(this,0);
  FUN_10001500(this,0x41000000,0x41000000,0x41000000);
  *(undefined4 *)this = 0;
  FUN_10001600(this,0x3f333333);
  FUN_10001610((int)this);
  *(undefined4 *)((int)this + 0xc) = 0;
  return this;
}


// ==== FUN_10001060 @ 10001060 ====

void __fastcall FUN_10001060(int param_1)

{
  **(undefined2 **)(param_1 + 0x18) = 0;
  **(undefined2 **)(param_1 + 0x14) = 0;
  return;
}


// ==== FUN_10001080 @ 10001080 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_10001080(int *param_1)

{
  ushort uVar1;
  int iVar2;
  float *pfVar3;
  char cVar4;
  undefined4 *puVar5;
  int iVar6;
  float *pfVar7;
  float *pfVar8;
  int iVar9;
  float *pfVar10;
  uint uVar11;
  char *pcVar12;
  float *local_54;
  float *local_50;
  int local_3c;
  int local_38;
  int local_34;
  float local_30 [4];
  float local_20;
  float local_1c;
  float local_18;
  float local_14;
  float local_10;
  float local_c;
  float local_8;
  float local_4;
  
  param_1[3] = param_1[2];
  iVar2 = param_1[0x15];
  iVar6 = param_1[0x17] * param_1[0x16] * iVar2;
  iVar9 = param_1[0x16] * iVar2;
  if (0 < iVar6) {
    puVar5 = (undefined4 *)(*param_1 + 0x20);
    do {
      puVar5[1] = 0xffffffff;
      *puVar5 = 0xffffffff;
      puVar5[-1] = 0xffffffff;
      puVar5[-2] = 0xffffffff;
      puVar5[-3] = 0xffffffff;
      puVar5[-4] = 0xffffffff;
      puVar5 = puVar5 + 10;
      iVar6 = iVar6 + -1;
    } while (iVar6 != 0);
  }
  pfVar10 = (float *)*param_1;
  local_34 = 0;
  if (param_1[0x17] != 1 && -1 < param_1[0x17] + -1) {
    do {
      local_38 = 0;
      if (param_1[0x16] != 1 && -1 < param_1[0x16] + -1) {
        do {
          local_3c = 0;
          if (param_1[0x15] != 1 && -1 < param_1[0x15] + -1) {
            iVar6 = iVar9 + iVar2;
            pfVar8 = pfVar10 + iVar6 * 10;
            local_50 = pfVar10 + iVar9 * 10;
            pfVar7 = pfVar10 + iVar2 * 10;
            pfVar3 = pfVar10;
            do {
              local_54 = pfVar3 + 10;
              uVar11 = (uint)(pfVar7[3] < _DAT_10009140);
              if (pfVar7[0xd] < _DAT_10009140) {
                uVar11 = uVar11 | 2;
              }
              if (pfVar8[0xd] < _DAT_10009140) {
                uVar11 = uVar11 | 4;
              }
              if (pfVar8[3] < _DAT_10009140) {
                uVar11 = uVar11 | 8;
              }
              if (pfVar3[3] < _DAT_10009140) {
                uVar11 = uVar11 | 0x10;
              }
              if (pfVar3[0xd] < _DAT_10009140) {
                uVar11 = uVar11 | 0x20;
              }
              if (local_50[0xd] < _DAT_10009140) {
                uVar11 = uVar11 | 0x40;
              }
              if (local_50[3] < _DAT_10009140) {
                uVar11 = uVar11 | 0x80;
              }
              uVar1 = *(ushort *)(uVar11 * 2 + 0x1000b030);
              if (uVar1 != 0) {
                if ((uVar1 & 1) != 0) {
                  local_30[0] = FUN_100016c0((int)param_1,1,pfVar7,pfVar10 + (iVar2 * 5 + 5) * 2);
                }
                if ((*(byte *)(uVar11 * 2 + 0x1000b030) & 2) != 0) {
                  local_30[1] = FUN_100016c0((int)param_1,0x12,pfVar10 + (iVar2 * 5 + 5) * 2,
                                             pfVar10 + (iVar6 * 5 + 5) * 2);
                }
                if ((*(byte *)(uVar11 * 2 + 0x1000b030) & 4) != 0) {
                  local_30[2] = FUN_100016c0((int)param_1,0x23,pfVar10 + (iVar6 * 5 + 5) * 2,pfVar8)
                  ;
                }
                if ((*(byte *)(uVar11 * 2 + 0x1000b030) & 8) != 0) {
                  local_30[3] = FUN_100016c0((int)param_1,0x30,pfVar8,pfVar7);
                }
                if ((*(byte *)(uVar11 * 2 + 0x1000b030) & 0x10) != 0) {
                  local_20 = FUN_100016c0((int)param_1,0x45,pfVar10,local_54);
                }
                if ((*(byte *)(uVar11 * 2 + 0x1000b030) & 0x20) != 0) {
                  local_1c = FUN_100016c0((int)param_1,0x56,local_54,pfVar10 + (iVar9 * 5 + 5) * 2);
                }
                if ((*(byte *)(uVar11 * 2 + 0x1000b030) & 0x40) != 0) {
                  local_18 = FUN_100016c0((int)param_1,0x67,pfVar10 + (iVar9 * 5 + 5) * 2,local_50);
                }
                if ((*(byte *)(uVar11 * 2 + 0x1000b030) & 0x80) != 0) {
                  local_14 = FUN_100016c0((int)param_1,0x74,local_50,pfVar10);
                }
                if ((*(ushort *)(uVar11 * 2 + 0x1000b030) & 0x100) != 0) {
                  local_10 = FUN_100016c0((int)param_1,4,pfVar7,pfVar10);
                }
                if ((*(ushort *)(uVar11 * 2 + 0x1000b030) & 0x200) != 0) {
                  local_c = FUN_100016c0((int)param_1,0x15,pfVar10 + (iVar2 * 5 + 5) * 2,local_54);
                }
                if ((*(ushort *)(uVar11 * 2 + 0x1000b030) & 0x400) != 0) {
                  local_8 = FUN_100016c0((int)param_1,0x26,pfVar10 + (iVar6 * 5 + 5) * 2,
                                         pfVar10 + (iVar9 * 5 + 5) * 2);
                }
                if ((*(ushort *)(uVar11 * 2 + 0x1000b030) & 0x800) != 0) {
                  local_4 = FUN_100016c0((int)param_1,0x37,pfVar8,local_50);
                }
                cVar4 = *(char *)(uVar11 * 0x10 + 0x1000b230);
                if (cVar4 != -1) {
                  pcVar12 = (char *)(uVar11 * 0x10 + 0x1000b231);
                  do {
                    FUN_10001950(param_1,SUB42(local_30[cVar4],0),SUB42(local_30[*pcVar12],0),
                                 SUB42(local_30[pcVar12[1]],0));
                    cVar4 = pcVar12[2];
                    pcVar12 = pcVar12 + 3;
                  } while (cVar4 != -1);
                }
              }
              local_50 = local_50 + 10;
              pfVar10 = pfVar10 + 10;
              pfVar7 = pfVar7 + 10;
              pfVar8 = pfVar8 + 10;
              local_3c = local_3c + 1;
              pfVar3 = local_54;
            } while (local_3c < param_1[0x15] + -1);
          }
          pfVar10 = pfVar10 + 10;
          local_38 = local_38 + 1;
        } while (local_38 < param_1[0x16] + -1);
      }
      pfVar10 = pfVar10 + param_1[0x15] * 10;
      local_34 = local_34 + 1;
    } while (local_34 < param_1[0x17] + -1);
  }
  return;
}


// ==== FUN_10001490 @ 10001490 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __thiscall FUN_10001490(void *this,char param_1)

{
  float *pfVar1;
  int iVar2;
  
  if (param_1 != '\0') {
    c3dObject::CalcNormals(*(c3dObject **)((int)this + 4));
    iVar2 = 0;
    if (**(short **)((int)this + 0x18) != 0) {
      pfVar1 = (float *)(*(int *)((int)this + 0x10) + 0x1c);
      do {
        iVar2 = iVar2 + 1;
        *pfVar1 = pfVar1[-4] * (float)_DAT_10009150 + (float)_DAT_10009148;
        pfVar1[1] = pfVar1[-3] * (float)_DAT_10009150 + (float)_DAT_10009148;
        pfVar1 = pfVar1 + 0xb;
      } while (iVar2 < (int)(uint)**(ushort **)((int)this + 0x18));
    }
  }
  return;
}


// ==== FUN_100014f0 @ 100014f0 ====

void __thiscall FUN_100014f0(void *this,undefined4 param_1)

{
  *(undefined4 *)((int)this + 0x24) = param_1;
  return;
}


// ==== FUN_10001500 @ 10001500 ====

void __thiscall FUN_10001500(void *this,undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  *(undefined4 *)((int)this + 0x48) = param_1;
  *(undefined4 *)((int)this + 0x4c) = param_2;
  *(undefined4 *)((int)this + 0x50) = param_3;
  return;
}


// ==== FUN_10001520 @ 10001520 ====

void __thiscall
FUN_10001520(void *this,undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
            undefined4 param_5,undefined4 param_6)

{
  void *pvVar1;
  longlong lVar2;
  
  *(undefined4 *)((int)this + 0x30) = param_1;
  *(undefined4 *)((int)this + 0x34) = param_2;
  *(undefined4 *)((int)this + 0x38) = param_3;
  *(undefined4 *)((int)this + 0x3c) = param_4;
  *(undefined4 *)((int)this + 0x40) = param_5;
  *(undefined4 *)((int)this + 0x44) = param_6;
  lVar2 = __ftol();
  *(int *)((int)this + 0x54) = (int)lVar2;
  lVar2 = __ftol();
  *(int *)((int)this + 0x58) = (int)lVar2;
  lVar2 = __ftol();
  *(int *)((int)this + 0x5c) = (int)lVar2;
  FUN_100015e0(this);
  pvVar1 = operator_new(*(int *)((int)this + 0x5c) * *(int *)((int)this + 0x58) *
                        *(int *)((int)this + 0x54) * 0x28);
  if (pvVar1 != (void *)0x0) {
    *(void **)this = pvVar1;
    return;
  }
  *(undefined4 *)this = 0;
  return;
}


// ==== FUN_100015e0 @ 100015e0 ====

void __fastcall FUN_100015e0(undefined4 *param_1)

{
  if ((LPVOID)*param_1 != (LPVOID)0x0) {
    FUN_100032c7((LPVOID)*param_1);
    *param_1 = 0;
  }
  return;
}


// ==== FUN_10001600 @ 10001600 ====

void __thiscall FUN_10001600(void *this,undefined4 param_1)

{
  *(undefined4 *)((int)this + 0x28) = param_1;
  return;
}


// ==== FUN_10001610 @ 10001610 ====

undefined4 __fastcall FUN_10001610(int param_1)

{
  int iVar1;
  int iVar2;
  
  c3dObject::FreeVertices(*(c3dObject **)(param_1 + 4));
  c3dObject::FreePolygons(*(c3dObject **)(param_1 + 4));
  c3dObject::AllocatePolygons(*(c3dObject **)(param_1 + 4),0,*(short *)(param_1 + 0x20) * 3);
  c3dObject::AllocateVertices(*(c3dObject **)(param_1 + 4),0,*(ushort *)(param_1 + 0x1c));
  iVar1 = *(int *)(param_1 + 4);
  *(int *)(param_1 + 0x18) = *(int *)(iVar1 + 0xc4) + 4;
  *(undefined4 *)(param_1 + 0x10) = **(undefined4 **)(iVar1 + 0xc4);
  *(undefined4 *)(param_1 + 8) = *(undefined4 *)(*(int *)(iVar1 + 0xc4) + 8);
  *(int *)(param_1 + 0x14) = *(int *)(iVar1 + 0xc4) + 0xc;
  iVar1 = 0;
  if (**(short **)(param_1 + 0x18) != 0) {
    iVar2 = 0;
    do {
      iVar1 = iVar1 + 1;
      *(undefined4 *)(iVar2 + 0x18 + *(int *)(param_1 + 0x10)) = 0xffffffff;
      iVar2 = iVar2 + 0x2c;
    } while (iVar1 < (int)(uint)**(ushort **)(param_1 + 0x18));
  }
  **(undefined2 **)(param_1 + 0x14) = 0;
  **(undefined2 **)(param_1 + 0x18) = 0;
  return 1;
}


// ==== FUN_100016c0 @ 100016c0 ====

float __thiscall FUN_100016c0(int param_1,int param_2,float *param_3,float *param_4)

{
  ushort uVar1;
  int iVar2;
  float fVar3;
  
  uVar1 = **(ushort **)(param_1 + 0x18);
  fVar3 = (float)(uint)uVar1;
  if (param_2 == 1) {
    if (param_3[5] != -NAN) {
      return param_3[5];
    }
  }
  else if (param_2 == 0x12) {
    if (param_3[8] != -NAN) {
      return param_3[8];
    }
  }
  else if (param_2 == 0x23) {
    if (param_3[4] != -NAN) {
      return param_3[4];
    }
  }
  else if (param_2 == 0x30) {
    if (param_3[9] != -NAN) {
      return param_3[9];
    }
  }
  else if (param_2 == 0x45) {
    if (param_3[5] != -NAN) {
      return param_3[5];
    }
  }
  else if (param_2 == 0x56) {
    if (param_3[8] != -NAN) {
      return param_3[8];
    }
  }
  else if (param_2 == 0x67) {
    if (param_3[4] != -NAN) {
      return param_3[4];
    }
  }
  else if (param_2 == 0x74) {
    if (param_3[9] != -NAN) {
      return param_3[9];
    }
  }
  else if (param_2 == 4) {
    if (param_3[7] != -NAN) {
      return param_3[7];
    }
  }
  else if (param_2 == 0x15) {
    if (param_3[7] != -NAN) {
      return param_3[7];
    }
  }
  else if (param_2 == 0x26) {
    if (param_3[7] != -NAN) {
      return param_3[7];
    }
  }
  else if ((param_2 == 0x37) && (param_3[7] != -NAN)) {
    return param_3[7];
  }
  **(ushort **)(param_1 + 0x18) = uVar1 + 1;
  if (param_3[3] == param_4[3]) {
    iVar2 = (int)fVar3 * 0x2c;
    *(float *)(*(int *)(param_1 + 0x10) + iVar2) = *param_3;
    *(float *)(*(int *)(param_1 + 0x10) + 4 + iVar2) = param_3[1];
    *(float *)(*(int *)(param_1 + 0x10) + 8 + iVar2) = param_3[2];
  }
  else {
    iVar2 = (int)fVar3 * 0x2c;
    *(float *)(iVar2 + *(int *)(param_1 + 0x10)) =
         ((*param_4 - *param_3) / (param_3[3] - param_4[3])) * param_3[3] + *param_3;
    *(float *)(iVar2 + 4 + *(int *)(param_1 + 0x10)) =
         ((param_4[1] - param_3[1]) / (param_3[3] - param_4[3])) * param_3[3] + param_3[1];
    *(float *)(*(int *)(param_1 + 0x10) + 8 + iVar2) =
         ((param_4[2] - param_3[2]) / (param_3[3] - param_4[3])) * param_3[3] + param_3[2];
  }
  if (param_2 == 1) {
    param_3[5] = fVar3;
    param_4[4] = fVar3;
    return fVar3;
  }
  if (param_2 == 0x12) {
    param_3[8] = fVar3;
    param_4[9] = fVar3;
    return fVar3;
  }
  if (param_2 == 0x23) {
    param_3[4] = fVar3;
    param_4[5] = fVar3;
    return fVar3;
  }
  if (param_2 == 0x30) {
    param_3[9] = fVar3;
    param_4[8] = fVar3;
    return fVar3;
  }
  if (param_2 != 0x45) {
    if (param_2 == 0x56) {
      param_3[8] = fVar3;
      param_4[9] = fVar3;
      return fVar3;
    }
    if (param_2 != 0x67) {
      if (param_2 != 0x74) {
        if ((((param_2 == 4) || (param_2 == 0x15)) || (param_2 == 0x26)) || (param_2 == 0x37)) {
          param_3[7] = fVar3;
          param_4[6] = fVar3;
        }
        return fVar3;
      }
      param_3[9] = fVar3;
      param_4[8] = fVar3;
      return fVar3;
    }
    param_3[4] = fVar3;
    param_4[5] = fVar3;
    return fVar3;
  }
  param_3[5] = fVar3;
  param_4[4] = fVar3;
  return fVar3;
}


// ==== FUN_10001950 @ 10001950 ====

void __thiscall FUN_10001950(void *this,undefined2 param_1,undefined2 param_2,undefined2 param_3)

{
  if (*(int *)((int)this + 0x20) + -2 <= (int)(uint)**(ushort **)((int)this + 0x14)) {
    AxError(true,s_____MARCHING_RENDER__TO_MUCH_POL_1000c230);
  }
  **(undefined2 **)((int)this + 0xc) = param_1;
  *(undefined2 *)(*(int *)((int)this + 0xc) + 2) = param_2;
  *(undefined2 *)(*(int *)((int)this + 0xc) + 4) = param_3;
  *(int *)((int)this + 0xc) = *(int *)((int)this + 0xc) + 6;
  **(short **)((int)this + 0x14) = **(short **)((int)this + 0x14) + 1;
  return;
}


// ==== FUN_100019b0 @ 100019b0 ====

undefined4 * __fastcall FUN_100019b0(undefined4 *param_1)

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
  undefined4 extraout_ECX_13;
  undefined4 extraout_ECX_14;
  undefined4 extraout_ECX_15;
  undefined4 extraout_ECX_16;
  undefined4 uVar1;
  undefined4 uVar2;
  undefined4 uVar3;
  cAxStr *this;
  undefined4 *puVar4;
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_10008c6a;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  FUN_10002b70(param_1);
  this = (cAxStr *)(param_1 + 0x32d);
  local_4 = 0;
  cAxStr::cAxStr(this);
  param_1[0x346] = 0;
  param_1[0x345] = 0;
  param_1[0x344] = 0;
  param_1[0x343] = 0;
  param_1[0x341] = 0;
  param_1[0x340] = 0;
  param_1[0x33f] = 0;
  param_1[0x33e] = 0;
  param_1[0x33c] = 0;
  param_1[0x33b] = 0;
  param_1[0x33a] = 0;
  param_1[0x339] = 0;
  param_1[0x347] = 0x3f800000;
  param_1[0x342] = 0x3f800000;
  param_1[0x33d] = 0x3f800000;
  param_1[0x338] = 0x3f800000;
  local_4._0_1_ = 1;
  *param_1 = &PTR_FUN_1000915c;
  cAxStr::operator=((cAxStr *)(param_1 + 3),s_Here_you_type_your_description_o_1000c380);
  cAxStr::operator=((cAxStr *)(param_1 + 1),s_slierten_1000c374);
  uVar3 = 2;
  param_1[5] = 0x41f00000;
  param_1[0x332] = 0x3f800000;
  param_1[0x333] = 0x41a00000;
  param_1[0x334] = 0x41a00000;
  param_1[0x335] = 0x41a00000;
  param_1[0x32f] = 0x44fa0000;
  param_1[0x330] = 0x44fa0000;
  param_1[0x331] = 0x44fa0000;
  param_1[0x336] = 0x42b00000;
  param_1[0x34a] = 0;
  uVar2 = extraout_ECX;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Filename_of_zeus_file_to_use_1000c354);
  local_4._0_1_ = 2;
  uVar1 = extraout_ECX_00;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_filename_1000c348);
  local_4._0_1_ = 1;
  FUN_10002ee0(param_1,uVar1,uVar2,uVar3,this);
  puVar4 = param_1 + 0x32f;
  uVar3 = 0;
  uVar2 = extraout_ECX_01;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Periode_van_de_sinus_1000c330);
  local_4._0_1_ = 3;
  uVar1 = extraout_ECX_02;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_periodx_1000c328);
  local_4._0_1_ = 1;
  FUN_10002ee0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x330;
  uVar3 = 0;
  uVar2 = extraout_ECX_03;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Periode_van_de_sinus_1000c330);
  local_4._0_1_ = 4;
  uVar1 = extraout_ECX_04;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_periody_1000c320);
  local_4._0_1_ = 1;
  FUN_10002ee0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x331;
  uVar3 = 0;
  uVar2 = extraout_ECX_05;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Periode_van_de_sinus_1000c330);
  local_4._0_1_ = 5;
  uVar1 = extraout_ECX_06;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_periodz_1000c318);
  local_4._0_1_ = 1;
  FUN_10002ee0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x332;
  uVar3 = 0;
  uVar2 = extraout_ECX_07;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_multiplier_1000c30c);
  local_4._0_1_ = 6;
  uVar1 = extraout_ECX_08;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_multi_1000c304);
  local_4._0_1_ = 1;
  FUN_10002ee0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x333;
  uVar3 = 0;
  uVar2 = extraout_ECX_09;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Uitslag_x_1000c2f8);
  local_4._0_1_ = 7;
  uVar1 = extraout_ECX_10;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_uitslagx_1000c2ec);
  local_4._0_1_ = 1;
  FUN_10002ee0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x334;
  uVar3 = 0;
  uVar2 = extraout_ECX_11;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Uitslag_y_1000c2e0);
  local_4._0_1_ = 8;
  uVar1 = extraout_ECX_12;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_uitslagy_1000c2d4);
  local_4._0_1_ = 1;
  FUN_10002ee0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x335;
  uVar3 = 0;
  uVar2 = extraout_ECX_13;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Uitslag_z_1000c2c8);
  local_4._0_1_ = 9;
  uVar1 = extraout_ECX_14;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_uitslagz_1000c2bc);
  local_4._0_1_ = 1;
  FUN_10002ee0(param_1,uVar1,uVar2,uVar3,puVar4);
  puVar4 = param_1 + 0x336;
  uVar3 = 0;
  uVar2 = extraout_ECX_15;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Lengte_waarbinnen_niets_gebeurd_1000c29c);
  local_4._0_1_ = 10;
  uVar1 = extraout_ECX_16;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_maxLength_1000c290);
  local_4._0_1_ = 1;
  FUN_10002ee0(param_1,uVar1,uVar2,uVar3,puVar4);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd4,s_Resets_the_effect_1000c27c);
  local_4._0_1_ = 0xb;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd0,s_reset_1000c274);
  local_4._0_1_ = 1;
  FUN_10002f90((int)param_1);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd4,s_Load_the_zeusfile_1000c260);
  local_4._0_1_ = 0xc;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd0,&DAT_1000c258);
  local_4 = CONCAT31(local_4._1_3_,1);
  FUN_10002f90((int)param_1);
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10001d20 @ 10001d20 ====

undefined4 * __thiscall FUN_10001d20(void *this,byte param_1)

{
  FUN_10001d40(this);
  if ((param_1 & 1) != 0) {
    FUN_100032c7(this);
  }
  return this;
}


// ==== FUN_10001d40 @ 10001d40 ====

void __fastcall FUN_10001d40(undefined4 *param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_10008c88;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *param_1 = &PTR_FUN_1000915c;
  local_4 = 0;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 0x32d));
  local_4 = 0xffffffff;
  FUN_10003140(param_1);
  ExceptionList = local_c;
  return;
}


// ==== FUN_10001da0 @ 10001da0 ====

undefined4 __fastcall FUN_10001da0(int param_1)

{
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_10008ca9;
  pvStack_c = ExceptionList;
  uStack_4 = 0;
  ExceptionList = &pvStack_c;
  cAxStr::operator=((cAxStr *)(param_1 + 8),(cAxStr *)&stack0x00000004);
  uStack_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  ExceptionList = pvStack_c;
  return 1;
}


// ==== FUN_10001df0 @ 10001df0 ====

undefined1 FUN_10001df0(void)

{
  return 1;
}


// ==== FUN_10001e00 @ 10001e00 ====

void __fastcall FUN_10001e00(int param_1)

{
  uint uVar1;
  
  *(undefined1 *)(param_1 + 0x10) = 1;
  uVar1 = AxGetTimer();
  *(uint *)(param_1 + 0x28) = uVar1;
  *(undefined4 *)(param_1 + 0x2c) = 0;
  return;
}


// ==== FUN_10001e20 @ 10001e20 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_10001e20(int *param_1)

{
  float fVar1;
  uint uVar2;
  
  if ((char)param_1[6] != '\0') {
    if ((char)param_1[4] == '\0') {
      (**(code **)(*param_1 + 0x10))();
    }
    uVar2 = AxGetTimer();
    param_1[0xb] = (int)((float)(uVar2 - param_1[10]) * _DAT_10009194 * (float)param_1[5] +
                        (float)param_1[0xb]);
    uVar2 = AxGetTimer();
    fVar1 = (float)param_1[0xb] * _DAT_10009190;
    param_1[10] = uVar2;
    param_1[0x332] = (int)fVar1;
    FUN_10002090((int)param_1);
    FUN_10002770(param_1);
    cScene::Render((cScene *)param_1[0x32e],(float)param_1[0xb]);
  }
  return;
}


// ==== FUN_10001ea0 @ 10001ea0 ====

void __thiscall FUN_10001ea0(int *param_1,int param_2)

{
  int *piStack_8;
  
  piStack_8 = param_1;
  cAxStr::cAxStr((cAxStr *)&piStack_8,(cAxStr *)(param_1 + param_2 * 3 + 0x201));
  (**(code **)(*param_1 + 0x24))();
  return;
}


// ==== FUN_10001ed0 @ 10001ed0 ====

void __fastcall FUN_10001ed0(int param_1)

{
  int iVar1;
  cScene *pcVar2;
  cCamera *pcVar3;
  cSceneObject *pcVar4;
  void *pvVar5;
  int iVar6;
  int iVar7;
  int iVar8;
  undefined4 *puVar9;
  undefined4 *puVar10;
  undefined4 uStack_30;
  void *pvStack_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_10008cc9;
  pvStack_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &pvStack_c;
  iVar1 = cAxStr::operator==((cAxStr *)&stack0x00000004,&DAT_1000c258);
  if (iVar1 != 0) {
    cAxStr::cAxStr((cAxStr *)&stack0xffffffdc,(cAxStr *)(param_1 + 0xcb4));
    pcVar2 = LoadZeu();
    *(cScene **)(param_1 + 0xcb8) = pcVar2;
    cAxStr::cAxStr((cAxStr *)&stack0xffffffdc,s_camera02_1000c3e8);
    pcVar3 = cScene::GetCamera(*(cScene **)(param_1 + 0xcb8));
    cCamera::SetAsCurrent(pcVar3);
    uStack_30 = 0x10001f62;
    cAxStr::cAxStr((cAxStr *)&stack0xffffffd8,s_camera02_1000c3e8);
    pcVar3 = cScene::GetCamera(*(cScene **)(param_1 + 0xcb8));
    uStack_30 = 0x10001f73;
    (**(code **)(*(int *)pcVar3 + 4))();
    cAxStr::cAxStr((cAxStr *)&uStack_30,s_camera02_1000c3e8);
    pcVar3 = cScene::GetCamera(*(cScene **)(param_1 + 0xcb8));
    cCamera::CalcMatrix(pcVar3);
    cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_camera02_1000c3e8);
    pcVar3 = cScene::GetCamera(*(cScene **)(param_1 + 0xcb8));
    pcVar3 = pcVar3 + 0x14;
    puVar9 = (undefined4 *)(param_1 + 0xce0);
    for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
      *puVar9 = *(undefined4 *)pcVar3;
      pcVar3 = pcVar3 + 4;
      puVar9 = puVar9 + 1;
    }
    cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_Slierten_1000c3dc);
    pcVar4 = cScene::GetObjectA(*(cScene **)(param_1 + 0xcb8));
    if (pcVar4 == (cSceneObject *)0x0) {
      AxError(true,s_Please_name_the_slierten_object_S_1000c3b0);
    }
    pvVar5 = operator_new((uint)*(ushort *)(pcVar4 + 0xca) * 0x2c);
    *(void **)(param_1 + 0xcdc) = pvVar5;
    iVar8 = 0;
    iVar1 = **(int **)(pcVar4 + 0xc4);
    if (*(short *)(pcVar4 + 0xca) != 0) {
      iVar6 = 0;
      do {
        puVar9 = (undefined4 *)(iVar6 + iVar1);
        puVar10 = (undefined4 *)(iVar6 + *(int *)(param_1 + 0xcdc));
        for (iVar7 = 0xb; iVar7 != 0; iVar7 = iVar7 + -1) {
          *puVar10 = *puVar9;
          puVar9 = puVar9 + 1;
          puVar10 = puVar10 + 1;
        }
        iVar8 = iVar8 + 1;
        iVar6 = iVar6 + 0x2c;
      } while (iVar8 < (int)(uint)*(ushort *)(pcVar4 + 0xca));
    }
    FUN_10002540(param_1);
  }
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  ExceptionList = pvStack_c;
  return;
}


// ==== FUN_10002080 @ 10002080 ====

void FUN_10002080(void)

{
  return;
}


// ==== FUN_10002090 @ 10002090 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_10002090(int param_1)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float10 fVar4;
  float10 fVar5;
  float fVar6;
  cSceneObject *this;
  int iVar7;
  cCamera *pcVar8;
  float *pfVar9;
  float *pfVar10;
  float *pfVar11;
  float *pfVar12;
  uint uVar13;
  int unaff_EBX;
  int iVar14;
  cSceneObject *pcVar15;
  int iVar16;
  int iVar17;
  float10 fVar18;
  float10 fVar19;
  float10 fVar20;
  longlong lVar21;
  undefined4 uStack_f0;
  int iStack_e8;
  int iStack_d4;
  float *local_d0;
  float *pfStack_cc;
  float fStack_c8;
  float afStack_c4 [6];
  float fStack_ac;
  float fStack_a8;
  float afStack_8c [16];
  float afStack_4c [19];
  
  uStack_f0 = 0x100020ae;
  iStack_e8 = param_1;
  cAxStr::cAxStr((cAxStr *)&iStack_e8,s_Slierten_1000c3dc);
  this = cScene::GetObjectA(*(cScene **)(param_1 + 0xcb8));
  iStack_d4 = 0;
  if (*(short *)(this + 0xca) != 0) {
    local_d0 = (float *)(**(int **)(this + 0xc4) + 8);
    fStack_c8 = 0.0;
    do {
      pfStack_cc = (float *)((int)fStack_c8 + *(int *)(param_1 + 0xcdc));
      lVar21 = __ftol();
      uVar13 = (int)(uint)lVar21 >> 0x1f;
      iVar14 = ((uint)lVar21 ^ uVar13) - uVar13;
      lVar21 = __ftol();
      uVar13 = (int)(uint)lVar21 >> 0x1f;
      iVar17 = ((uint)lVar21 ^ uVar13) - uVar13;
      if ((iVar14 < iVar17) &&
         (lVar21 = __ftol(), uVar13 = (int)(uint)lVar21 >> 0x1f,
         (int)(((uint)lVar21 ^ uVar13) - uVar13) < iVar17)) {
        unaff_EBX = 0;
      }
      if ((iVar17 < iVar14) &&
         (lVar21 = __ftol(), uVar13 = (int)(uint)lVar21 >> 0x1f,
         (int)(((uint)lVar21 ^ uVar13) - uVar13) < iVar14)) {
        unaff_EBX = 1;
      }
      lVar21 = __ftol();
      uVar13 = (int)(uint)lVar21 >> 0x1f;
      iVar7 = ((uint)lVar21 ^ uVar13) - uVar13;
      if ((iVar17 < iVar7) && (iVar14 < iVar7)) {
        unaff_EBX = 2;
      }
      pfVar9 = pfStack_cc;
      pfVar12 = afStack_c4;
      for (iVar14 = 0xb; iVar14 != 0; iVar14 = iVar14 + -1) {
        *pfVar12 = *pfVar9;
        pfVar9 = pfVar9 + 1;
        pfVar12 = pfVar12 + 1;
      }
      fVar18 = SQRT((float10)afStack_c4[0] * (float10)afStack_c4[0] +
                    (float10)afStack_c4[1] * (float10)afStack_c4[1] +
                    (float10)afStack_c4[2] * (float10)afStack_c4[2]);
      if (fVar18 < (float10)*(float *)(param_1 + 0xcd8)) {
        unaff_EBX = 100;
      }
      fVar18 = fVar18 - (float10)*(float *)(param_1 + 0xcd8);
      if (unaff_EBX == 0) {
        fVar19 = (float10)fsin((float10)*(float *)(param_1 + 0xcc8));
        fVar4 = (float10)_DAT_100091b0;
        fVar20 = (float10)_DAT_100091a8;
        fVar5 = (float10)_DAT_100091a0;
        fVar1 = *(float *)(param_1 + 0xcbc);
        local_d0[-2] = *pfStack_cc;
        fVar18 = (float10)fsin((((fVar18 + fVar18) * fVar5) / (float10)fVar1) *
                               (fVar19 * fVar4 + fVar20));
        local_d0[-1] = (float)(fVar18 * (float10)*(float *)(param_1 + 0xccc) +
                              (float10)*(float *)((int)fStack_c8 + 4 + *(int *)(param_1 + 0xcdc)));
        *local_d0 = (float)(-fVar18 * (float10)*(float *)(param_1 + 0xccc) +
                           (float10)*(float *)((int)fStack_c8 + 8 + *(int *)(param_1 + 0xcdc)));
      }
      else if (unaff_EBX == 1) {
        fVar20 = (float10)fsin((float10)*(float *)(param_1 + 0xcc8));
        fVar18 = (float10)fsin((((fVar18 + fVar18) * (float10)_DAT_100091a0) /
                               (float10)*(float *)(param_1 + 0xcc0)) *
                               (fVar20 * (float10)_DAT_100091b0 + (float10)_DAT_100091a8));
        local_d0[-2] = (float)(fVar18 * (float10)*(float *)(param_1 + 0xcd0) + (float10)*pfStack_cc)
        ;
        local_d0[-1] = *(float *)((int)fStack_c8 + 4 + *(int *)(param_1 + 0xcdc));
        *local_d0 = (float)(fVar18 * (float10)*(float *)(param_1 + 0xcd0) +
                           (float10)*(float *)((int)fStack_c8 + 8 + *(int *)(param_1 + 0xcdc)));
      }
      else if (unaff_EBX == 2) {
        fVar20 = (float10)fsin((float10)*(float *)(param_1 + 0xcc8));
        fVar18 = (float10)fsin((((fVar18 + fVar18) * (float10)_DAT_100091a0) /
                               (float10)*(float *)(param_1 + 0xcc4)) *
                               (fVar20 * (float10)_DAT_100091b0 + (float10)_DAT_100091a8));
        local_d0[-2] = (float)(fVar18 * (float10)*(float *)(param_1 + 0xcd4) + (float10)*pfStack_cc)
        ;
        local_d0[-1] = (float)((float10)*(float *)((int)fStack_c8 + 4 + *(int *)(param_1 + 0xcdc)) -
                              fVar18 * (float10)*(float *)(param_1 + 0xcd4));
        *local_d0 = *(float *)((int)fStack_c8 + 8 + *(int *)(param_1 + 0xcdc));
      }
      local_d0 = local_d0 + 0xb;
      iStack_d4 = iStack_d4 + 1;
      fStack_c8 = (float)((int)fStack_c8 + 0x2c);
    } while (iStack_d4 < (int)(uint)*(ushort *)(this + 0xca));
  }
  uStack_f0 = 0x1000234c;
  c3dObject::CalcNormals((c3dObject *)this,*(sBucket **)(this + 0xc4));
  *(uint *)(this + 0xc0) = *(uint *)(this + 0xc0) ^ 1;
  uStack_f0 = 0x1000236b;
  (**(code **)(*(int *)this + 4))();
  *(uint *)(this + 0xc0) = *(uint *)(this + 0xc0) | 1;
  cAxStr::cAxStr((cAxStr *)&uStack_f0,s_camera02_1000c3e8);
  pcVar8 = cScene::GetCamera(*(cScene **)(param_1 + 0xcb8));
  cCamera::SetAsCurrent(pcVar8);
  iVar14 = **(int **)(this + 0xc4);
  pfVar9 = (float *)(*(int *)(*(int *)(param_1 + 0xcb8) + 4) + 0x14);
  pfVar12 = pfVar9;
  pfVar11 = (float *)(param_1 + 0xce0);
  for (iVar17 = 0x10; iVar17 != 0; iVar17 = iVar17 + -1) {
    *pfVar11 = *pfVar12;
    pfVar12 = pfVar12 + 1;
    pfVar11 = pfVar11 + 1;
  }
  iVar7 = 0;
  pfVar12 = afStack_8c;
  for (iVar17 = 0x10; iVar17 != 0; iVar17 = iVar17 + -1) {
    *pfVar12 = *pfVar9;
    pfVar9 = pfVar9 + 1;
    pfVar12 = pfVar12 + 1;
  }
  pcVar15 = this + 0x14;
  pfVar9 = afStack_4c;
  for (iVar17 = 0x10; iVar17 != 0; iVar17 = iVar17 + -1) {
    *pfVar9 = *(float *)pcVar15;
    pcVar15 = pcVar15 + 4;
    pfVar9 = pfVar9 + 1;
  }
  do {
    pfVar12 = afStack_8c;
    pfVar9 = (float *)((int)&pfStack_cc + iVar7);
    iVar17 = 4;
    do {
      *pfVar9 = 0.0;
      fVar1 = *pfVar9;
      pfVar11 = (float *)((int)afStack_4c + iVar7);
      iVar16 = 4;
      pfVar10 = pfVar12;
      do {
        fVar2 = *pfVar11;
        fVar3 = *pfVar10;
        pfVar10 = pfVar10 + 4;
        pfVar11 = pfVar11 + 1;
        iVar16 = iVar16 + -1;
        fVar1 = fVar2 * fVar3 + fVar1;
      } while (iVar16 != 0);
      *pfVar9 = fVar1;
      pfVar9 = pfVar9 + 1;
      pfVar12 = pfVar12 + 1;
      iVar17 = iVar17 + -1;
    } while (iVar17 != 0);
    iVar7 = iVar7 + 0x10;
  } while (iVar7 < 0x40);
  pfVar9 = *(float **)(*(int *)(this + 0xc4) + 0x10);
  iVar17 = 0;
  *(undefined4 *)
   (*(int *)(*(int *)(*(int *)demo_exref + 0x10) + 4 + *(int *)(*(int *)(this + 0xc4) + 0x18) * 4) +
   0x14) = 0;
  if (*(short *)(*(int *)(this + 0xc4) + 4) != 0) {
    pfVar12 = (float *)(iVar14 + 0x28);
    do {
      fVar6 = (float)_DAT_10009198 / pfVar9[3];
      iVar17 = iVar17 + 1;
      fVar1 = *pfVar9;
      fVar2 = pfVar9[1];
      fVar3 = pfVar9[2];
      pfVar12[-1] = ((float)pfStack_cc * fVar6 * fVar1 +
                    afStack_c4[2] * fVar6 * fVar2 + fStack_ac * fVar6 * fVar3) *
                    (float)_DAT_10009148 + (float)_DAT_10009148;
      *pfVar12 = (fStack_c8 * fVar6 * fVar1 +
                 afStack_c4[3] * fVar6 * fVar2 + fStack_a8 * fVar6 * fVar3) * (float)_DAT_10009148 +
                 (float)_DAT_10009148;
      pfVar9 = pfVar9 + 4;
      pfVar12 = pfVar12 + 0xb;
    } while (iVar17 < (int)(uint)*(ushort *)(*(int *)(this + 0xc4) + 4));
  }
  cAxStr::cAxStr((cAxStr *)&stack0xffffff0c,s_camera01_1000c3f4);
  pcVar8 = cScene::GetCamera(*(cScene **)(param_1 + 0xcb8));
  cCamera::SetAsCurrent(pcVar8);
  return;
}


// ==== FUN_10002540 @ 10002540 ====

void __fastcall FUN_10002540(int param_1)

{
  void *pvVar1;
  int iVar2;
  cSceneObject *pcVar3;
  undefined4 *this;
  int iVar4;
  void *pvStack_10;
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  uStack_4 = 0xffffffff;
  pcStack_8 = FUN_10008ceb;
  pvStack_c = ExceptionList;
  ExceptionList = &pvStack_c;
  *(undefined4 *)(param_1 + 0xd24) = 2;
  pvVar1 = operator_new(0x28);
  *(void **)(param_1 + 0xd20) = pvVar1;
  iVar4 = 0;
  if (0 < *(int *)(param_1 + 0xd24)) {
    iVar2 = 0;
    do {
      iVar4 = iVar4 + 1;
      *(undefined4 *)(iVar2 + *(int *)(param_1 + 0xd20)) = 0;
      *(undefined4 *)(iVar2 + 4 + *(int *)(param_1 + 0xd20)) = 0;
      *(undefined4 *)(iVar2 + 8 + *(int *)(param_1 + 0xd20)) = 0;
      *(undefined4 *)(iVar2 + 0xc + *(int *)(param_1 + 0xd20)) = 0x42a00000;
      *(undefined4 *)(iVar2 + 0x10 + *(int *)(param_1 + 0xd20)) = 0x3f800000;
      iVar2 = iVar2 + 0x14;
    } while (iVar4 < *(int *)(param_1 + 0xd24));
  }
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc4,s_Blobs_1000c428);
  pcVar3 = cScene::GetObjectA(*(cScene **)(param_1 + 0xcb8));
  if (pcVar3 == (cSceneObject *)0x0) {
    AxError(true,s_Please_name_the_cylinder_object_B_1000c400);
  }
  pvVar1 = operator_new(0x60);
  pcStack_8 = (code *)0x0;
  if (pvVar1 == (void *)0x0) {
    this = (undefined4 *)0x0;
  }
  else {
    this = FUN_10001000(pvVar1,pcVar3,2000,4000);
  }
  pcStack_8 = (code *)0xffffffff;
  *(undefined4 **)(param_1 + 0xd28) = this;
  FUN_10001500(this,0x41c80000,0x41000000,0x41000000);
  FUN_10001520(*(void **)(param_1 + 0xd28),0xc30c0000,0xc30c0000,0xc30c0000,0x430c0000,0x430c0000,
               0x430c0000);
  ExceptionList = pvStack_10;
  return;
}


// ==== FUN_100026e0 @ 100026e0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 __thiscall FUN_100026e0(int param_1,float param_2,float param_3,float param_4)

{
  float *pfVar1;
  int iVar2;
  float10 fVar3;
  float10 fVar4;
  float10 fVar5;
  
  iVar2 = *(int *)(param_1 + 0xd24);
  fVar3 = (float10)_DAT_10009140;
  if (0 < iVar2) {
    pfVar1 = *(float **)(param_1 + 0xd20);
    do {
      fVar4 = ((float10)param_2 - (float10)*pfVar1) * ((float10)param_2 - (float10)*pfVar1) +
              ((float10)param_3 - (float10)pfVar1[1]) * ((float10)param_3 - (float10)pfVar1[1]) +
              ((float10)param_4 - (float10)pfVar1[2]) * ((float10)param_4 - (float10)pfVar1[2]);
      fVar5 = (float10)pfVar1[3] * (float10)pfVar1[3];
      if (fVar4 <= fVar5) {
        fVar4 = (float10)_DAT_10009158 - fVar4 / fVar5;
        fVar3 = fVar4 * (float10)pfVar1[4] * fVar4 + fVar3;
      }
      pfVar1 = pfVar1 + 5;
      iVar2 = iVar2 + -1;
    } while (iVar2 != 0);
  }
  return fVar3 - (float10)*(float *)(*(int *)(param_1 + 0xd28) + 0x28);
}


// ==== FUN_10002770 @ 10002770 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall FUN_10002770(void *param_1)

{
  float10 fVar1;
  
  if (*(int *)((int)param_1 + 0xd28) != 0) {
    fVar1 = (float10)fsin((float10)*(float *)((int)param_1 + 0x2c) * (float10)_DAT_100091d8);
    **(float **)((int)param_1 + 0xd20) = (float)(fVar1 * (float10)_DAT_100091d0);
    fVar1 = (float10)fcos((float10)*(float *)((int)param_1 + 0x2c) * (float10)_DAT_100091d8);
    *(float *)(*(int *)((int)param_1 + 0xd20) + 4) = (float)(fVar1 * (float10)_DAT_100091c8);
    fVar1 = (float10)fsin((float10)*(float *)((int)param_1 + 0x2c) * (float10)_DAT_100091d8);
    *(float *)(*(int *)((int)param_1 + 0xd20) + 8) = (float)(fVar1 * (float10)_DAT_100091d0);
    fVar1 = (float10)fcos((float10)*(float *)((int)param_1 + 0x2c) * (float10)_DAT_100091d8);
    *(float *)(*(int *)((int)param_1 + 0xd20) + 0x14) = (float)(fVar1 * (float10)_DAT_100091d0);
    fVar1 = (float10)fsin((float10)*(float *)((int)param_1 + 0x2c) * (float10)_DAT_100091d8);
    *(float *)(*(int *)((int)param_1 + 0xd20) + 0x18) = (float)(fVar1 * (float10)_DAT_100091c0);
    fVar1 = (float10)fsin((float10)*(float *)((int)param_1 + 0x2c) * (float10)_DAT_100091d8);
    *(float *)(*(int *)((int)param_1 + 0xd20) + 0x1c) = (float)(fVar1 * (float10)_DAT_100091b8);
    FUN_10002850((int)param_1);
    FUN_10001060(*(int *)((int)param_1 + 0xd28));
    FUN_10001080(*(int **)((int)param_1 + 0xd28));
    FUN_10002aa0(param_1);
    FUN_10001490(*(void **)((int)param_1 + 0xd28),'\0');
  }
  return;
}


// ==== FUN_10002850 @ 10002850 ====

void __fastcall FUN_10002850(int param_1)

{
  int *piVar1;
  int iVar2;
  float *pfVar3;
  float10 fVar4;
  float local_14;
  float local_10;
  float local_c;
  int local_8;
  int local_4;
  
  local_4 = 0;
  piVar1 = *(int **)(param_1 + 0xd28);
  local_14 = (float)piVar1[0xc];
  local_10 = (float)piVar1[0xd];
  pfVar3 = (float *)*piVar1;
  local_c = (float)piVar1[0xe];
  if (0 < piVar1[0x17]) {
    do {
      local_8 = 0;
      if (0 < piVar1[0x16]) {
        do {
          iVar2 = 0;
          if (0 < piVar1[0x15]) {
            do {
              *pfVar3 = local_14;
              pfVar3[1] = local_10;
              pfVar3[2] = local_c;
              fVar4 = FUN_100026e0(param_1,local_14,local_10,local_c);
              pfVar3[3] = (float)fVar4;
              pfVar3 = pfVar3 + 10;
              local_14 = local_14 + *(float *)(*(int *)(param_1 + 0xd28) + 0x48);
              iVar2 = iVar2 + 1;
            } while (iVar2 < *(int *)(*(int *)(param_1 + 0xd28) + 0x54));
          }
          piVar1 = *(int **)(param_1 + 0xd28);
          local_14 = (float)piVar1[0xc];
          local_10 = local_10 + (float)piVar1[0x13];
          local_8 = local_8 + 1;
        } while (local_8 < piVar1[0x16]);
      }
      piVar1 = *(int **)(param_1 + 0xd28);
      local_10 = (float)piVar1[0xd];
      local_14 = (float)piVar1[0xc];
      local_c = local_c + (float)piVar1[0x14];
      local_4 = local_4 + 1;
    } while (local_4 < piVar1[0x17]);
  }
  return;
}


// ==== FUN_10002950 @ 10002950 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __thiscall FUN_10002950(void *this,float *param_1)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  float *pfVar6;
  int iVar7;
  float local_8;
  float local_4;
  
  iVar7 = *(int *)((int)this + 0xd24);
  local_8 = _DAT_10009140;
  local_4 = _DAT_10009140;
  fVar3 = _DAT_10009140;
  if (0 < iVar7) {
    pfVar6 = *(float **)((int)this + 0xd20);
    do {
      fVar1 = *pfVar6 - *param_1;
      fVar2 = pfVar6[1] - param_1[1];
      fVar4 = pfVar6[2] - param_1[2];
      fVar5 = SQRT(ABS(fVar1 * fVar1 + fVar2 * fVar2 + fVar4 * fVar4));
      fVar5 = fVar5 * fVar5 * fVar5;
      if (fVar5 < (float)_DAT_100091e8) {
        fVar5 = _DAT_100091e0;
      }
      fVar5 = _DAT_10009158 / fVar5;
      pfVar6 = pfVar6 + 5;
      iVar7 = iVar7 + -1;
      fVar3 = fVar5 * fVar1 + fVar3;
      local_8 = fVar5 * fVar2 + local_8;
      local_4 = fVar5 * fVar4 + local_4;
    } while (iVar7 != 0);
  }
  fVar1 = SQRT(fVar3 * fVar3 + local_8 * local_8 + local_4 * local_4);
  if (fVar1 < (float)_DAT_100091e8) {
    fVar1 = _DAT_100091e0;
  }
  fVar1 = _DAT_100091dc / fVar1;
  param_1[3] = fVar3 * fVar1;
  param_1[4] = fVar1 * local_8;
  param_1[5] = fVar1 * local_4;
  fVar3 = fVar3 * fVar1 * (float)_DAT_10009150 + (float)_DAT_10009148;
  param_1[7] = fVar3;
  fVar1 = fVar1 * local_8 * (float)_DAT_10009150 + (float)_DAT_10009148;
  param_1[8] = fVar1;
  param_1[9] = fVar3;
  param_1[10] = fVar1;
  return;
}


// ==== FUN_10002aa0 @ 10002aa0 ====

void __fastcall FUN_10002aa0(void *param_1)

{
  int iVar1;
  int iVar2;
  int iVar3;
  
  iVar3 = 0;
  iVar1 = *(int *)((int)param_1 + 0xd28);
  if (**(short **)(iVar1 + 0x18) != 0) {
    iVar2 = 0;
    do {
      FUN_10002950(param_1,(float *)(*(int *)(iVar1 + 0x10) + iVar2));
      iVar1 = *(int *)((int)param_1 + 0xd28);
      iVar3 = iVar3 + 1;
      iVar2 = iVar2 + 0x2c;
    } while (iVar3 < (int)(uint)**(ushort **)(iVar1 + 0x18));
  }
  return;
}


// ==== GetEffectInterface @ 10002ae0 ====

undefined4 __cdecl GetEffectInterface(int *param_1)

{
  uint in_EAX;
  undefined4 *puVar1;
  
                    /* 0x2ae0  2  GetEffectInterface */
  if (*param_1 != 0) {
    return in_EAX & 0xffffff00;
  }
  puVar1 = operator_new(0xd2c);
  if (puVar1 != (undefined4 *)0x0) {
    puVar1 = FUN_100019b0(puVar1);
    *param_1 = (int)puVar1;
    return CONCAT31((int3)((uint)puVar1 >> 8),1);
  }
  *param_1 = 0;
  return 1;
}


// ==== FreeEffectInterface @ 10002b20 ====

uint __cdecl FreeEffectInterface(int *param_1)

{
  uint in_EAX;
  undefined4 uVar1;
  
                    /* 0x2b20  1  FreeEffectInterface */
  if ((int *)*param_1 == (int *)0x0) {
    return in_EAX & 0xffffff00;
  }
  uVar1 = (**(code **)(*(int *)*param_1 + 0x30))(1);
  *param_1 = 0;
  return CONCAT31((int3)((uint)uVar1 >> 8),1);
}


// ==== GetName @ 10002b40 ====

void __cdecl GetName(undefined4 *param_1)

{
  char cVar1;
  uint uVar2;
  uint uVar3;
  char *pcVar4;
  
                    /* 0x2b40  3  GetName */
  uVar2 = 0xffffffff;
  pcVar4 = s_slierten_1000c374;
  do {
    if (uVar2 == 0) break;
    uVar2 = uVar2 - 1;
    cVar1 = *pcVar4;
    pcVar4 = pcVar4 + 1;
  } while (cVar1 != '\0');
  pcVar4 = s_slierten_1000c374;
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


// ==== FUN_10002b70 @ 10002b70 ====

undefined4 * __fastcall FUN_10002b70(undefined4 *param_1)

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
  pcStack_8 = FUN_10008d5d;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 1));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 2));
  local_4._0_1_ = 1;
  cAxStr::cAxStr((cAxStr *)(param_1 + 3));
  local_4._0_1_ = 2;
  FUN_10003784(param_1 + 0xc,0x14,100,FUN_10002da0);
  local_4 = CONCAT31(local_4._1_3_,3);
  FUN_10003784(param_1 + 0x200,0xc,100,FUN_10002e40);
  local_4 = 4;
  *param_1 = &PTR_FUN_100091f0;
  cAxStr::operator=((cAxStr *)(param_1 + 1),s_NONE_DEFINED_1000c528);
  cAxStr::operator=((cAxStr *)(param_1 + 2),s_NONE_DEFINED_1000c528);
  cAxStr::operator=((cAxStr *)(param_1 + 3),s_No_help_available_1000c514);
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
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Speed_of_the_effect__normal_spee_1000c4c0);
  local_4._0_1_ = 5;
  uVar1 = extraout_ECX;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_SPEED_1000c4b8);
  local_4._0_1_ = 4;
  FUN_10002ee0(param_1,uVar1,uVar2,uVar3,puVar4);
  uVar3 = 3;
  uVar2 = extraout_ECX_00;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Show_the_effect_on_the_screen__t_1000c488);
  local_4._0_1_ = 6;
  uVar1 = extraout_ECX_01;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,&DAT_1000c484);
  local_4._0_1_ = 4;
  FUN_10002ee0(param_1,uVar1,uVar2,uVar3,puVar5);
  uVar3 = 1;
  uVar2 = extraout_ECX_02;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffcc,s_Which_layer_does_the_effect_run__1000c438);
  local_4._0_1_ = 7;
  uVar1 = extraout_ECX_03;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffc8,s_LAYER_1000c430);
  local_4 = CONCAT31(local_4._1_3_,4);
  FUN_10002ee0(param_1,uVar1,uVar2,uVar3,puVar6);
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10002cf0 @ 10002cf0 ====

undefined4 * __thiscall FUN_10002cf0(void *this,byte param_1)

{
  FUN_10003140(this);
  if ((param_1 & 1) != 0) {
    FUN_100032c7(this);
  }
  return this;
}


// ==== FUN_10002d10 @ 10002d10 ====

void __fastcall FUN_10002d10(int param_1)

{
  void *local_c;
  code *pcStack_8;
  int local_4;
  
  pcStack_8 = FUN_10008daa;
  local_c = ExceptionList;
  local_4 = 3;
  ExceptionList = &local_c;
  FUN_100036a6(param_1 + 0x800,0xc,100,FUN_10002e90);
  local_4._0_1_ = 2;
  FUN_100036a6(param_1 + 0x30,0x14,100,FUN_10002df0);
  local_4._0_1_ = 1;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 0xc));
  local_4 = (uint)local_4._1_3_ << 8;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002da0 @ 10002da0 ====

int __fastcall FUN_10002da0(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_10008dcc;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 4));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 8));
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10002df0 @ 10002df0 ====

void __fastcall FUN_10002df0(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_10008dec;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002e40 @ 10002e40 ====

int __fastcall FUN_10002e40(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  pcStack_8 = FUN_10008e0c;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(param_1 + 4));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(param_1 + 8));
  ExceptionList = local_c;
  return param_1;
}


// ==== FUN_10002e90 @ 10002e90 ====

void __fastcall FUN_10002e90(int param_1)

{
  void *local_c;
  code *pcStack_8;
  undefined4 local_4;
  
  pcStack_8 = FUN_10008e2c;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 8));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  ExceptionList = local_c;
  return;
}


// ==== FUN_10002ee0 @ 10002ee0 ====

void __thiscall
FUN_10002ee0(void *this,undefined4 param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4)

{
  void *local_c;
  code *pcStack_8;
  uint local_4;
  
  pcStack_8 = FUN_10008e52;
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


// ==== FUN_10002f90 @ 10002f90 ====

void __fastcall FUN_10002f90(int param_1)

{
  void *local_c;
  code *pcStack_8;
  uint local_4;
  
  pcStack_8 = FUN_10008e72;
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


// ==== FUN_10003030 @ 10003030 ====

void __thiscall FUN_10003030(int *param_1,undefined4 param_2,undefined4 param_3)

{
  int iVar1;
  cAxStr *this;
  int iVar2;
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_10008e89;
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


// ==== FUN_100030b0 @ 100030b0 ====

void __thiscall FUN_100030b0(int param_1,int param_2,cAxStr *param_3)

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


// ==== FUN_10003140 @ 10003140 ====

void __fastcall FUN_10003140(undefined4 *param_1)

{
  void *local_c;
  code *pcStack_8;
  int local_4;
  
  pcStack_8 = FUN_10008eda;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *param_1 = &PTR_FUN_100091f0;
  local_4 = 3;
  FUN_100036a6(param_1 + 0x200,0xc,100,FUN_10002e90);
  local_4._0_1_ = 2;
  FUN_100036a6(param_1 + 0xc,0x14,100,FUN_10002df0);
  local_4._0_1_ = 1;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 3));
  local_4 = (uint)local_4._1_3_ << 8;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 2));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(param_1 + 1));
  ExceptionList = local_c;
  return;
}


// ==== FUN_100031d0 @ 100031d0 ====

undefined1 FUN_100031d0(void)

{
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  return 1;
}


// ==== FUN_100031e0 @ 100031e0 ====

void FUN_100031e0(void)

{
  return;
}


// ==== FUN_100031f0 @ 100031f0 ====

void FUN_100031f0(void)

{
  void *pvStack_c;
  code *pcStack_8;
  undefined4 uStack_4;
  
  pcStack_8 = FUN_10008ef9;
  pvStack_c = ExceptionList;
  uStack_4 = 0xffffffff;
  ExceptionList = &pvStack_c;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  ExceptionList = pvStack_c;
  return;
}


// ==== FUN_10003230 @ 10003230 ====

void FUN_10003230(void)

{
  return;
}


// ==== FUN_10003240 @ 10003240 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10003240(void)

{
  void *extraout_ECX;
  
  FUN_10003258();
  _DAT_1000d244 = FUN_100039ff();
  FUN_100039af(extraout_ECX);
  return;
}


// ==== FUN_10003257 @ 10003257 ====

void FUN_10003257(void)

{
  return;
}


// ==== FUN_10003258 @ 10003258 ====

void FUN_10003258(void)

{
  PTR_FUN_1000c564 = FUN_10003a82;
  PTR_FUN_1000c560 = __cfltcvt;
  PTR_FUN_1000c568 = __fassign;
  PTR_FUN_1000c56c = FUN_10003a28;
  PTR_FUN_1000c570 = FUN_10003ad0;
  PTR_FUN_1000c574 = __cfltcvt;
  return;
}


// ==== operator_new @ 10003290 ====

/* Library Function - Single Match
    void * __cdecl operator new(unsigned int)
   
   Library: Visual Studio 2003 Release */

void * __cdecl operator_new(uint param_1)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(param_1,1);
  return pvVar1;
}


// ==== __ftol @ 100032a0 ====

/* Library Function - Single Match
    __ftol
   
   Library: Visual Studio */

longlong __ftol(void)

{
  float10 in_ST0;
  
  return (longlong)ROUND(in_ST0);
}


// ==== FUN_100032c7 @ 100032c7 ====

void __cdecl FUN_100032c7(LPVOID param_1)

{
  FUN_10003eda(param_1);
  return;
}


// ==== FUN_100032d2 @ 100032d2 ====

void FUN_100032d2(undefined *UNRECOVERED_JUMPTABLE)

{
  ExceptionList = *(void **)ExceptionList;
                    /* WARNING: Could not recover jumptable at 0x100032fd. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10003306 @ 10003306 ====

void FUN_10003306(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x1000330b. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_1000330d @ 1000330d ====

void FUN_1000330d(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x10003312. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10003314 @ 10003314 ====

void FUN_10003314(PVOID param_1,PEXCEPTION_RECORD param_2)

{
  void *pvVar1;
  
  pvVar1 = ExceptionList;
  RtlUnwind(param_1,(PVOID)0x1000333c,param_2,(PVOID)0x0);
  param_2->ExceptionFlags = param_2->ExceptionFlags & 0xfffffffd;
  *(void **)pvVar1 = ExceptionList;
  ExceptionList = pvVar1;
  return;
}


// ==== FUN_10003363 @ 10003363 ====

undefined4 __cdecl
FUN_10003363(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  int *in_EAX;
  undefined4 uVar1;
  
  uVar1 = FUN_10003f22(param_1,param_2,param_3,param_4,in_EAX,0,(PVOID)0x0,'\0');
  return uVar1;
}


// ==== FUN_10003399 @ 10003399 ====

undefined4 __cdecl
FUN_10003399(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4,int param_5)

{
  undefined4 uVar1;
  void *local_18;
  code *local_14;
  undefined4 local_10;
  undefined4 local_c;
  int local_8;
  
  local_10 = param_2;
  local_14 = FUN_100033ed;
  local_8 = param_4 + 1;
  local_c = param_1;
  local_18 = ExceptionList;
  ExceptionList = &local_18;
  uVar1 = __CallSettingFrame_12(param_3,param_1,param_5);
  ExceptionList = local_18;
  return uVar1;
}


// ==== FUN_100033ed @ 100033ed ====

void __cdecl FUN_100033ed(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3)

{
  FUN_10003f22(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),param_2,'\0');
  return;
}


// ==== FUN_10003412 @ 10003412 ====

undefined4 __cdecl
FUN_10003412(undefined4 *param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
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
  local_28 = FUN_100034c8;
  local_24 = param_5;
  local_20 = param_2;
  local_1c = param_6;
  local_18 = param_7;
  local_8 = 0;
  local_14 = 0x1000349a;
  local_2c = ExceptionList;
  ExceptionList = &local_2c;
  local_34 = param_1;
  local_30 = param_3;
  ppuVar3 = &local_34;
  uVar2 = *param_1;
  pDVar1 = FUN_10004811();
  (*(code *)pDVar1[0x1a])(uVar2,ppuVar3);
  if (local_8 != 0) {
    *local_2c = *(undefined4 *)ExceptionList;
  }
  ExceptionList = local_2c;
  return 0;
}


// ==== FUN_100034c8 @ 100034c8 ====

undefined4 __cdecl FUN_100034c8(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3)

{
  undefined4 uVar1;
  
  if ((param_1->ExceptionFlags & 0x66) != 0) {
    *(undefined4 *)((int)param_2 + 0x24) = 1;
    return 1;
  }
  FUN_10003f22(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),*(PVOID *)((int)param_2 + 0x14),'\x01');
  if (*(int *)((int)param_2 + 0x24) == 0) {
    FUN_10003314(param_2,param_1);
  }
                    /* WARNING: Could not recover jumptable at 0x10003532. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  uVar1 = (**(code **)((int)param_2 + 0x18))();
  return uVar1;
}


// ==== FUN_1000353d @ 1000353d ====

int __cdecl FUN_1000353d(int param_1,int param_2,int param_3,uint *param_4,uint *param_5)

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
      FUN_10004979();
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
    FUN_10004979();
  }
  return iVar1 + uVar5 * 0x14;
}


// ==== __global_unwind2 @ 100035b8 ====

/* Library Function - Single Match
    __global_unwind2
   
   Library: Visual Studio */

void __cdecl __global_unwind2(PVOID param_1)

{
  RtlUnwind(param_1,(PVOID)0x100035d0,(PEXCEPTION_RECORD)0x0,(PVOID)0x0);
  return;
}


// ==== FUN_100035d8 @ 100035d8 ====

undefined4 FUN_100035d8(int param_1,undefined4 param_2,undefined4 param_3,undefined4 *param_4)

{
  undefined4 uVar1;
  
  uVar1 = 1;
  if ((*(uint *)(param_1 + 4) & 6) != 0) {
    *param_4 = param_2;
    uVar1 = 3;
  }
  return uVar1;
}


// ==== __local_unwind2 @ 100035fa ====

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
  pcStack_18 = FUN_100035d8;
  pvStack_1c = ExceptionList;
  ExceptionList = &pvStack_1c;
  while( true ) {
    iVar1 = *(int *)(param_1 + 8);
    iVar2 = *(int *)(param_1 + 0xc);
    if ((iVar2 == -1) || (iVar2 == param_2)) break;
    local_14 = *(undefined4 *)(iVar1 + iVar2 * 0xc);
    *(undefined4 *)(param_1 + 0xc) = local_14;
    if (*(int *)(iVar1 + 4 + iVar2 * 0xc) == 0) {
      FUN_1000368e();
      (**(code **)(iVar1 + 8 + iVar2 * 0xc))();
    }
  }
  ExceptionList = pvStack_1c;
  return;
}


// ==== __abnormal_termination @ 10003662 ====

/* Library Function - Single Match
    __abnormal_termination
   
   Library: Visual Studio */

int __cdecl __abnormal_termination(void)

{
  int iVar1;
  
  iVar1 = 0;
  if ((*(code **)((int)ExceptionList + 4) == FUN_100035d8) &&
     (*(int *)((int)ExceptionList + 8) == *(int *)(*(int *)((int)ExceptionList + 0xc) + 0xc))) {
    iVar1 = 1;
  }
  return iVar1;
}


// ==== __NLG_Notify1 @ 10003685 ====

/* Library Function - Single Match
    __NLG_Notify1
   
   Libraries: Visual Studio 2017 Debug, Visual Studio 2017 Release, Visual Studio 2019 Debug, Visual
   Studio 2019 Release */

void __fastcall __NLG_Notify1(undefined4 param_1)

{
  undefined4 in_EAX;
  undefined4 unaff_EBP;
  
  DAT_1000c554 = param_1;
  DAT_1000c550 = in_EAX;
  DAT_1000c558 = unaff_EBP;
  return;
}


// ==== FUN_1000368e @ 1000368e ====

void FUN_1000368e(void)

{
  undefined4 in_EAX;
  int unaff_EBP;
  
  DAT_1000c554 = *(undefined4 *)(unaff_EBP + 8);
  DAT_1000c550 = in_EAX;
  DAT_1000c558 = unaff_EBP;
  return;
}


// ==== FUN_100036a6 @ 100036a6 ====

void FUN_100036a6(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009228;
  pcStack_10 = FUN_100049d8;
  local_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &local_14;
  while( true ) {
    param_3 = param_3 + -1;
    if (param_3 < 0) break;
    (*(code *)param_4)();
  }
  local_8 = 0xffffffff;
  FUN_1000370e();
  ExceptionList = local_14;
  return;
}


// ==== FUN_1000370e @ 1000370e ====

void FUN_1000370e(void)

{
  int unaff_EBP;
  
  if (*(int *)(unaff_EBP + -0x1c) == 0) {
    FUN_10003726(*(undefined4 *)(unaff_EBP + 8),*(undefined4 *)(unaff_EBP + 0xc),
                 *(int *)(unaff_EBP + 0x10),*(undefined **)(unaff_EBP + 0x14));
  }
  return;
}


// ==== FUN_10003726 @ 10003726 ====

void FUN_10003726(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009238;
  pcStack_10 = FUN_100049d8;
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


// ==== FUN_10003762 @ 10003762 ====

void FUN_10003762(void)

{
  int unaff_EBP;
  
  FUN_10004315(*(undefined4 **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_1000376c @ 1000376c ====

void FUN_1000376c(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return;
}


// ==== FUN_10003784 @ 10003784 ====

void FUN_10003784(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  int local_20;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009248;
  pcStack_10 = FUN_100049d8;
  local_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &local_14;
  for (local_20 = 0; local_20 < param_3; local_20 = local_20 + 1) {
    (*(code *)param_4)();
  }
  local_8 = 0xffffffff;
  FUN_100037ee();
  ExceptionList = local_14;
  return;
}


// ==== FUN_100037ee @ 100037ee ====

void FUN_100037ee(void)

{
  int unaff_EBP;
  
  if (*(int *)(unaff_EBP + -0x20) == 0) {
    FUN_10003726(*(undefined4 *)(unaff_EBP + 8),*(undefined4 *)(unaff_EBP + 0xc),
                 *(int *)(unaff_EBP + -0x1c),*(undefined **)(unaff_EBP + 0x18));
  }
  return;
}


// ==== FUN_10003806 @ 10003806 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_10003806(undefined4 param_1,int param_2)

{
  int iVar1;
  undefined4 uVar2;
  
  if (param_2 == 1) {
    DAT_1000d260 = GetVersion();
    iVar1 = FUN_10005216(1);
    if (iVar1 != 0) {
      _DAT_1000d26c = DAT_1000d260 >> 8 & 0xff;
      _DAT_1000d268 = DAT_1000d260 & 0xff;
      DAT_1000d260 = DAT_1000d260 >> 0x10;
      _DAT_1000d264 = _DAT_1000d268 * 0x100 + _DAT_1000d26c;
      iVar1 = FUN_1000478c();
      if (iVar1 != 0) {
        DAT_1000d934 = GetCommandLineA();
        DAT_1000d24c = FUN_100050e4();
        FUN_10004bce();
        FUN_10004e97();
        FUN_10004dde();
        FUN_10004ab0();
        DAT_1000d248 = DAT_1000d248 + 1;
        goto LAB_100038d9;
      }
      FUN_10005252();
    }
LAB_10003866:
    uVar2 = 0;
  }
  else {
    if (param_2 == 0) {
      if (DAT_1000d248 < 1) goto LAB_10003866;
      DAT_1000d248 = DAT_1000d248 + -1;
      if (DAT_1000d298 == 0) {
        FUN_10004aee();
      }
      FUN_10004d8a();
      FUN_100047e0();
      FUN_10005252();
    }
    else if (param_2 == 3) {
      FUN_10004878((LPVOID)0x0);
    }
LAB_100038d9:
    uVar2 = 1;
  }
  return uVar2;
}


// ==== entry @ 100038df ====

int entry(undefined4 param_1,int param_2,undefined4 param_3)

{
  int iVar1;
  int iVar2;
  int iVar3;
  
  iVar1 = param_2;
  iVar2 = DAT_1000d248;
  if (param_2 != 0) {
    if ((param_2 != 1) && (param_2 != 2)) goto LAB_10003927;
    if ((DAT_1000d938 != (code *)0x0) &&
       (iVar2 = (*DAT_1000d938)(param_1,param_2,param_3), iVar2 == 0)) {
      return 0;
    }
    iVar2 = FUN_10003806(param_1,param_2);
  }
  if (iVar2 == 0) {
    return 0;
  }
LAB_10003927:
  iVar2 = FUN_100052c7();
  if (param_2 == 1) {
    if (iVar2 != 0) {
      return iVar2;
    }
    FUN_10003806(param_1,0);
  }
  if ((param_2 != 0) && (param_2 != 3)) {
    return iVar2;
  }
  iVar3 = FUN_10003806(param_1,param_2);
  param_2 = iVar2;
  if (iVar3 == 0) {
    param_2 = 0;
  }
  if (param_2 != 0) {
    if (DAT_1000d938 != (code *)0x0) {
      iVar2 = (*DAT_1000d938)(param_1,iVar1,param_3);
      return iVar2;
    }
    return param_2;
  }
  return 0;
}


// ==== __amsg_exit @ 1000397c ====

/* Library Function - Single Match
    __amsg_exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __amsg_exit(int param_1)

{
  if ((DAT_1000d254 == 1) || ((DAT_1000d254 == 0 && (DAT_1000d258 == 1)))) {
    FUN_100052cd();
  }
  FUN_10005306(param_1);
  (*(code *)PTR___exit_1000c55c)(0xff);
  return;
}


// ==== FUN_100039af @ 100039af ====

void __fastcall FUN_100039af(void *param_1)

{
  FUN_1000548e(param_1,0x10000,0x30000);
  return;
}


// ==== FUN_100039c1 @ 100039c1 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_100039c1(void)

{
  if (_DAT_10009198 < _DAT_10009258 - (_DAT_10009258 / _DAT_10009260) * _DAT_10009260) {
    return 1;
  }
  return 0;
}


// ==== FUN_100039ff @ 100039ff ====

void FUN_100039ff(void)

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
  FUN_100039c1();
  return;
}


// ==== FUN_10003a28 @ 10003a28 ====

void __cdecl FUN_10003a28(char *param_1)

{
  char cVar1;
  char cVar2;
  undefined *this;
  uint uVar3;
  undefined *puVar4;
  
  this = (undefined *)(int)*param_1;
  uVar3 = FUN_10005634((uint)this);
  if (uVar3 != 0x65) {
    do {
      param_1 = param_1 + 1;
      if (DAT_1000c640 < 2) {
        uVar3 = (byte)PTR_DAT_1000c64c[*param_1 * 2] & 4;
        this = PTR_DAT_1000c64c;
      }
      else {
        puVar4 = (undefined *)0x4;
        uVar3 = FUN_100055bf(this,(int)*param_1,4);
        this = puVar4;
      }
    } while (uVar3 != 0);
  }
  cVar2 = *param_1;
  *param_1 = DAT_1000c644;
  do {
    param_1 = param_1 + 1;
    cVar1 = *param_1;
    *param_1 = cVar2;
    cVar2 = cVar1;
  } while (*param_1 != '\0');
  return;
}


// ==== FUN_10003a82 @ 10003a82 ====

void FUN_10003a82(char *param_1)

{
  char cVar1;
  char *pcVar2;
  char *pcVar3;
  
  cVar1 = *param_1;
  while ((cVar1 != '\0' && (cVar1 != DAT_1000c644))) {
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
    if (*pcVar2 == DAT_1000c644) {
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


// ==== FUN_10003ad0 @ 10003ad0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_10003ad0(double *param_1)

{
  if (_DAT_10009290 <= *param_1) {
    return 1;
  }
  return 0;
}


// ==== __fassign @ 10003ae8 ====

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
    FUN_10005b00(in_ECX,(uint *)&local_c,(byte *)number);
    *(void **)argument = local_c;
    *(void **)(argument + 4) = local_8;
    return;
  }
  FUN_10005b2d(in_ECX,(uint *)&number,(byte *)number);
  *(char **)argument = number;
  return;
}


// ==== FUN_10003b26 @ 10003b26 ====

undefined1 * __cdecl FUN_10003b26(undefined8 *param_1,undefined1 *param_2,int param_3,int param_4)

{
  uint local_2c [6];
  int local_14 [4];
  
  FUN_10005bd1((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),local_14,local_2c);
  FUN_10005b5a(param_2 + (uint)(0 < param_3) + (uint)(local_14[0] == 0x2d),param_3 + 1,(int)local_14
              );
  FUN_10003b87(param_2,param_3,param_4,local_14,'\0');
  return param_2;
}


// ==== FUN_10003b87 @ 10003b87 ====

undefined1 * __cdecl
FUN_10003b87(undefined1 *param_1,int param_2,int param_3,int *param_4,char param_5)

{
  undefined1 *puVar1;
  undefined1 *puVar2;
  uint *puVar3;
  int iVar4;
  
  if (param_5 != '\0') {
    FUN_10003e29(param_1 + (*param_4 == 0x2d),(uint)(0 < param_2));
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
    *puVar2 = DAT_1000c644;
  }
  puVar3 = FUN_10005cf0((uint *)(puVar2 + param_2 + (uint)(param_5 == '\0')),(uint *)"e+000");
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


// ==== FUN_10003c49 @ 10003c49 ====

char * __cdecl FUN_10003c49(undefined8 *param_1,char *param_2,size_t param_3)

{
  uint local_2c [6];
  int local_14;
  int local_10;
  
  FUN_10005bd1((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),&local_14,local_2c);
  FUN_10005b5a(param_2 + (local_14 == 0x2d),local_10 + param_3,(int)&local_14);
  FUN_10003c9e(param_2,param_3,&local_14,'\0');
  return param_2;
}


// ==== FUN_10003c9e @ 10003c9e ====

char * __cdecl FUN_10003c9e(char *param_1,size_t param_2,int *param_3,char param_4)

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
    FUN_10003e29(pcVar3,1);
    *pcVar3 = '0';
    pcVar3 = pcVar3 + 1;
  }
  else {
    pcVar3 = pcVar3 + param_3[1];
  }
  if (0 < (int)param_2) {
    FUN_10003e29(pcVar3,1);
    *pcVar3 = DAT_1000c644;
    iVar1 = param_3[1];
    if (iVar1 < 0) {
      if ((param_4 != '\0') || (-iVar1 <= (int)param_2)) {
        param_2 = -iVar1;
      }
      FUN_10003e29(pcVar3 + 1,param_2);
      _memset(pcVar3 + 1,0x30,param_2);
    }
  }
  return param_1;
}


// ==== FUN_10003d45 @ 10003d45 ====

void __cdecl FUN_10003d45(undefined8 *param_1,char *param_2,size_t param_3,int param_4)

{
  int iVar1;
  char *pcVar2;
  char *pcVar3;
  uint local_2c [6];
  int local_14;
  int local_10;
  
  FUN_10005bd1((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),&local_14,local_2c);
  iVar1 = local_10 + -1;
  FUN_10005b5a(param_2 + (local_14 == 0x2d),param_3,(int)&local_14);
  local_10 = local_10 + -1;
  if ((local_10 < -4) || ((int)param_3 <= local_10)) {
    FUN_10003b87(param_2,param_3,param_4,&local_14,'\x01');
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
    FUN_10003c9e(param_2,param_3,&local_14,'\x01');
  }
  return;
}


// ==== __cfltcvt @ 10003dd8 ====

/* Library Function - Single Match
    __cfltcvt
   
   Library: Visual Studio 2003 Release */

errno_t __cdecl
__cfltcvt(double *arg,char *buffer,size_t sizeInBytes,int format,int precision,int caps)

{
  char *pcVar1;
  undefined1 *puVar2;
  
  if ((sizeInBytes == 0x65) || (sizeInBytes == 0x45)) {
    puVar2 = FUN_10003b26(arg,buffer,format,precision);
  }
  else {
    if (sizeInBytes == 0x66) {
      pcVar1 = FUN_10003c49(arg,buffer,format);
      return (errno_t)pcVar1;
    }
    puVar2 = (undefined1 *)FUN_10003d45(arg,buffer,format,precision);
  }
  return (errno_t)puVar2;
}


// ==== FUN_10003e29 @ 10003e29 ====

void __cdecl FUN_10003e29(char *param_1,int param_2)

{
  size_t sVar1;
  
  if (param_2 != 0) {
    sVar1 = _strlen(param_1);
    FUN_10005e40((undefined4 *)(param_1 + param_2),(undefined4 *)param_1,sVar1 + 1);
  }
  return;
}


// ==== _malloc @ 10003e4e ====

/* Library Function - Single Match
    _malloc
   
   Library: Visual Studio 2003 Release */

void * __cdecl _malloc(size_t _Size)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(_Size,DAT_1000d3ac);
  return pvVar1;
}


// ==== __nh_malloc @ 10003e60 ====

/* Library Function - Single Match
    __nh_malloc
   
   Library: Visual Studio 2003 Release */

void * __cdecl __nh_malloc(size_t _Size,int _NhFlag)

{
  int *piVar1;
  int iVar2;
  
  if (_Size < 0xffffffe1) {
    do {
      piVar1 = FUN_10003e8c((uint *)_Size);
      if (piVar1 != (int *)0x0) {
        return piVar1;
      }
      if (_NhFlag == 0) {
        return (void *)0x0;
      }
      iVar2 = FUN_10006204(_Size);
    } while (iVar2 != 0);
  }
  return (void *)0x0;
}


// ==== FUN_10003e8c @ 10003e8c ====

int * __cdecl FUN_10003e8c(uint *param_1)

{
  int *piVar1;
  
  if (param_1 <= DAT_1000c950) {
    FUN_100062b4(9);
    piVar1 = FUN_100066be(param_1);
    FUN_10006315(9);
    if (piVar1 != (int *)0x0) {
      return piVar1;
    }
  }
  if (param_1 == (uint *)0x0) {
    param_1 = (uint *)0x1;
  }
  piVar1 = HeapAlloc(DAT_1000d800,0,(int)param_1 + 0xfU & 0xfffffff0);
  return piVar1;
}


// ==== FUN_10003eda @ 10003eda ====

void __cdecl FUN_10003eda(LPVOID param_1)

{
  uint *puVar1;
  
  if (param_1 != (LPVOID)0x0) {
    FUN_100062b4(9);
    puVar1 = (uint *)FUN_10006368((int)param_1);
    if (puVar1 != (uint *)0x0) {
      FUN_10006393(puVar1,(uint)param_1);
      FUN_10006315(9);
      return;
    }
    FUN_10006315(9);
    HeapFree(DAT_1000d800,0,param_1);
  }
  return;
}


// ==== FUN_10003f22 @ 10003f22 ====

undefined4 __cdecl
FUN_10003f22(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int *param_5,
            int param_6,PVOID param_7,char param_8)

{
  code *pcVar1;
  undefined4 uVar2;
  
  if (*param_5 != 0x19930520) {
    FUN_10004979();
  }
  if ((param_1->ExceptionFlags & 0x66) == 0) {
    if (param_5[3] != 0) {
      if (((param_1->ExceptionCode == 0xe06d7363) && (0x19930520 < param_1->ExceptionInformation[0])
          ) && (pcVar1 = *(code **)(param_1->ExceptionInformation[2] + 8), pcVar1 != (code *)0x0)) {
        uVar2 = (*pcVar1)(param_1,param_2,param_3,param_4,param_5,param_6,param_7,param_8);
        return uVar2;
      }
      FUN_10003fbd(param_1,param_2,param_3,param_4,(int)param_5,param_8,param_6,param_7);
    }
  }
  else if ((param_5[1] != 0) && (param_6 == 0)) {
    FUN_10004277((int)param_2,param_4,(int)param_5,-1);
  }
  return 1;
}


// ==== FUN_10003fbd @ 10003fbd ====

void __cdecl
FUN_10003fbd(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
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
    FUN_10004979();
  }
  if (param_1->ExceptionCode == 0xe06d7363) {
    if (((param_1->NumberParameters == 3) && (param_1->ExceptionInformation[0] == 0x19930520)) &&
       (param_1->ExceptionInformation[2] == 0)) {
      pDVar3 = FUN_10004811();
      if (pDVar3[0x1b] == 0) {
        return;
      }
      pDVar3 = FUN_10004811();
      param_1 = (PEXCEPTION_RECORD)pDVar3[0x1b];
      pDVar3 = FUN_10004811();
      param_3 = pDVar3[0x1c];
      local_18 = CONCAT31(local_18._1_3_,1);
      bVar2 = FUN_10006bd7(param_1,1);
      if (CONCAT31(extraout_var,bVar2) == 0) {
        FUN_10004979();
      }
      if (param_1->ExceptionCode != 0xe06d7363) goto LAB_10004145;
      if (((param_1->NumberParameters == 3) && (param_1->ExceptionInformation[0] == 0x19930520)) &&
         (param_1->ExceptionInformation[2] == 0)) {
        FUN_10004979();
      }
    }
    iVar5 = local_14;
    if (((param_1->ExceptionCode == 0xe06d7363) && (param_1->NumberParameters == 3)) &&
       (param_1->ExceptionInformation[0] == 0x19930520)) {
      piVar4 = (int *)FUN_1000353d(param_5,param_7,local_14,&local_8,&local_1c);
      do {
        if (local_1c <= local_8) {
          if (param_6 == '\0') {
            return;
          }
          FUN_100046af((int)param_1);
          return;
        }
        if ((*piVar4 <= iVar5) && (iVar5 <= piVar4[1])) {
          pbVar1 = (byte *)piVar4[4];
          for (local_10 = piVar4[3]; iVar5 = local_14, 0 < local_10; local_10 = local_10 + -1) {
            piVar6 = *(int **)(param_1->ExceptionInformation[2] + 0xc);
            for (local_c = *piVar6; 0 < local_c; local_c = local_c + -1) {
              piVar6 = piVar6 + 1;
              iVar5 = FUN_1000421a(pbVar1,(byte *)*piVar6,(uint *)param_1->ExceptionInformation[2]);
              if (iVar5 != 0) {
                FUN_1000432b(param_1,param_2,param_3,param_4,param_5,pbVar1,(byte *)*piVar6,piVar4,
                             param_7,param_8);
                iVar5 = local_14;
                goto LAB_10004125;
              }
            }
            pbVar1 = pbVar1 + 0x10;
          }
        }
LAB_10004125:
        local_8 = local_8 + 1;
        piVar4 = piVar4 + 5;
      } while( true );
    }
  }
LAB_10004145:
  if (param_6 == '\0') {
    FUN_10004170(param_1,param_2,param_3,param_4,param_5,local_14,param_7,param_8);
    return;
  }
  FUN_10004918();
  return;
}


// ==== FUN_10004170 @ 10004170 ====

void __cdecl
FUN_10004170(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
            int param_6,int param_7,PVOID param_8)

{
  DWORD *pDVar1;
  int iVar2;
  int *piVar3;
  int iVar4;
  uint local_c;
  uint local_8;
  
  pDVar1 = FUN_10004811();
  if ((pDVar1[0x1a] != 0) &&
     (iVar2 = FUN_10003412(&param_1->ExceptionCode,param_2,param_3,param_4,param_5,param_7,param_8),
     iVar2 != 0)) {
    return;
  }
  piVar3 = (int *)FUN_1000353d(param_5,param_7,param_6,&local_8,&local_c);
  for (; local_8 < local_c; local_8 = local_8 + 1) {
    if ((*piVar3 <= param_6) && (param_6 <= piVar3[1])) {
      iVar4 = piVar3[3] * 0x10 + piVar3[4];
      iVar2 = *(int *)(iVar4 + -0xc);
      if ((iVar2 == 0) || (*(char *)(iVar2 + 8) == '\0')) {
        FUN_1000432b(param_1,param_2,param_3,param_4,param_5,(byte *)(iVar4 + -0x10),(byte *)0x0,
                     piVar3,param_7,param_8);
      }
    }
    piVar3 = piVar3 + 5;
  }
  return;
}


// ==== FUN_1000421a @ 1000421a ====

undefined4 __cdecl FUN_1000421a(byte *param_1,byte *param_2,uint *param_3)

{
  int iVar1;
  undefined4 uVar2;
  
  iVar1 = *(int *)(param_1 + 4);
  if ((iVar1 == 0) || (*(char *)(iVar1 + 8) == '\0')) {
LAB_10004271:
    uVar2 = 1;
  }
  else {
    if (iVar1 == *(int *)(param_2 + 4)) {
LAB_1000424b:
      if (((((*param_2 & 2) == 0) || ((*param_1 & 8) != 0)) &&
          (((*param_3 & 1) == 0 || ((*param_1 & 1) != 0)))) &&
         (((*param_3 & 2) == 0 || ((*param_1 & 2) != 0)))) goto LAB_10004271;
    }
    else {
      iVar1 = _strcmp((char *)(iVar1 + 8),(char *)(*(int *)(param_2 + 4) + 8));
      if (iVar1 == 0) goto LAB_1000424b;
    }
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_10004277 @ 10004277 ====

void __cdecl FUN_10004277(int param_1,undefined4 param_2,int param_3,int param_4)

{
  int iVar1;
  int iVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100092a0;
  pcStack_10 = FUN_100049d8;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  for (iVar2 = *(int *)(param_1 + 8); local_8 = 0xffffffff, iVar2 != param_4;
      iVar2 = *(int *)(*(int *)(param_3 + 8) + iVar2 * 8)) {
    if ((iVar2 < 0) || (*(int *)(param_3 + 4) <= iVar2)) {
      FUN_10004979();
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


// ==== FUN_100042de @ 100042de ====

void FUN_100042de(void)

{
  int unaff_EBP;
  
  FUN_10004315(*(undefined4 **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_100042e8 @ 100042e8 ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_100042e8(void)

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
      *(undefined4 *)(iVar2 + -4) = 0x100042bd;
      FUN_10004979();
    }
    *(undefined4 *)(unaff_EBP + -4) = 0;
    iVar1 = *(int *)(*(int *)(iVar3 + 8) + 4 + iVar5 * 8);
    if (iVar1 != 0) {
      *(undefined4 *)(iVar2 + -4) = 0x103;
      *(int *)(iVar2 + -8) = iVar4;
      *(int *)(iVar2 + -0xc) = iVar1;
      *(undefined4 *)(iVar2 + -0x10) = 0x100042d8;
      __CallSettingFrame_12
                (*(undefined4 *)(iVar2 + -0xc),*(undefined4 *)(iVar2 + -8),*(int *)(iVar2 + -4));
    }
    *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  }
  *(int *)(iVar4 + 8) = iVar5;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return;
}


// ==== FUN_10004315 @ 10004315 ====

undefined4 __cdecl FUN_10004315(undefined4 *param_1)

{
  undefined4 uVar1;
  
  if (*(int *)*param_1 != -0x1f928c9d) {
    return 0;
  }
  uVar1 = FUN_10004918();
  return uVar1;
}


// ==== FUN_1000432b @ 1000432b ====

void __cdecl
FUN_1000432b(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
            byte *param_6,byte *param_7,int *param_8,int param_9,PVOID param_10)

{
  undefined *UNRECOVERED_JUMPTABLE;
  
  if (param_7 != (byte *)0x0) {
    FUN_100044eb((int)param_1,(int)param_2,param_6,param_7);
  }
  if (param_10 == (PVOID)0x0) {
    param_10 = param_2;
  }
  FUN_10003314(param_10,param_1);
  FUN_10004277((int)param_2,param_4,param_5,*param_8);
  *(int *)((int)param_2 + 8) = param_8[1] + 1;
  UNRECOVERED_JUMPTABLE =
       (undefined *)
       FUN_100043a6((DWORD)param_1,param_2,param_3,param_5,*(undefined4 *)(param_6 + 0xc),param_9,
                    0x100);
  if (UNRECOVERED_JUMPTABLE != (undefined *)0x0) {
    FUN_100032d2(UNRECOVERED_JUMPTABLE);
  }
  return;
}


// ==== FUN_100043a6 @ 100043a6 ====

undefined4 __cdecl
FUN_100043a6(DWORD param_1,undefined4 param_2,DWORD param_3,undefined4 param_4,undefined4 param_5,
            int param_6,int param_7)

{
  DWORD *pDVar1;
  undefined4 uVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_100092b0;
  pcStack_10 = FUN_100049d8;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  FUN_10004811();
  FUN_10004811();
  pDVar1 = FUN_10004811();
  pDVar1[0x1b] = param_1;
  pDVar1 = FUN_10004811();
  pDVar1[0x1c] = param_3;
  local_8 = 1;
  uVar2 = FUN_10003399(param_2,param_4,param_5,param_6,param_7);
  local_8 = 0xffffffff;
  FUN_10004473();
  ExceptionList = local_14;
  return uVar2;
}


// ==== FUN_1000444b @ 1000444b ====

void FUN_1000444b(void)

{
  int unaff_EBP;
  
  FUN_100044c1(*(int **)(unaff_EBP + -0x14));
  return;
}


// ==== FUN_10004455 @ 10004455 ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

undefined4 FUN_10004455(void)

{
  int iVar1;
  int unaff_EBP;
  
  iVar1 = *(int *)(unaff_EBP + -0x18);
  *(undefined4 *)(unaff_EBP + -0x2c) = 0;
  *(undefined4 *)(iVar1 + -4) = 0xffffffff;
  *(int *)(iVar1 + -8) = unaff_EBP + -0x10;
  *(undefined4 *)(iVar1 + -0xc) = 0x10004467;
  __local_unwind2(*(int *)(iVar1 + -8),*(int *)(iVar1 + -4));
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_10004473 @ 10004473 ====

void FUN_10004473(void)

{
  DWORD *pDVar1;
  int unaff_EBP;
  int unaff_ESI;
  int *unaff_EDI;
  
  *(undefined4 *)(unaff_ESI + -4) = *(undefined4 *)(unaff_EBP + -0x28);
  pDVar1 = FUN_10004811();
  pDVar1[0x1b] = *(DWORD *)(unaff_EBP + -0x1c);
  pDVar1 = FUN_10004811();
  pDVar1[0x1c] = *(DWORD *)(unaff_EBP + -0x20);
  if ((((*unaff_EDI == -0x1f928c9d) && (unaff_EDI[4] == 3)) && (unaff_EDI[5] == 0x19930520)) &&
     ((*(int *)(unaff_EBP + -0x24) == 0 && (*(int *)(unaff_EBP + -0x2c) != 0)))) {
    __abnormal_termination();
    FUN_100046af((int)unaff_EDI);
  }
  return;
}


// ==== FUN_100044c1 @ 100044c1 ====

undefined4 __cdecl FUN_100044c1(int *param_1)

{
  int *piVar1;
  
  piVar1 = (int *)*param_1;
  if ((((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) &&
     (piVar1[7] == 0)) {
    return 1;
  }
  return 0;
}


// ==== FUN_100044eb @ 100044eb ====

void __cdecl FUN_100044eb(int param_1,int param_2,byte *param_3,byte *param_4)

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
  
  puStack_c = &DAT_100092c8;
  pcStack_10 = FUN_100049d8;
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
        bVar2 = FUN_10006bd7(*(void **)(param_1 + 0x18),1);
        if ((CONCAT31(extraout_var_03,bVar2) != 0) &&
           (bVar2 = FUN_10006bf3(piVar1,1), CONCAT31(extraout_var_04,bVar2) != 0)) {
          uVar5 = *(uint *)(param_4 + 0x14);
          puVar4 = (undefined4 *)FUN_10004716(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_10005e40(piVar1,puVar4,uVar5);
          ExceptionList = local_14;
          return;
        }
      }
      else {
        ExceptionList = &local_14;
        bVar2 = FUN_10006bd7(*(void **)(param_1 + 0x18),1);
        if (((CONCAT31(extraout_var_05,bVar2) != 0) &&
            (bVar2 = FUN_10006bf3(piVar1,1), CONCAT31(extraout_var_06,bVar2) != 0)) &&
           (bVar2 = FUN_10006c0f(*(FARPROC *)(param_4 + 0x18)), CONCAT31(extraout_var_07,bVar2) != 0
           )) {
          if ((*param_4 & 4) != 0) {
            FUN_10004716(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
            FUN_1000330d(piVar1,*(undefined **)(param_4 + 0x18));
            ExceptionList = local_14;
            return;
          }
          FUN_10004716(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_10003306(piVar1,*(undefined **)(param_4 + 0x18));
          ExceptionList = local_14;
          return;
        }
      }
    }
    else {
      ExceptionList = &local_14;
      bVar2 = FUN_10006bd7(*(void **)(param_1 + 0x18),1);
      if ((CONCAT31(extraout_var_01,bVar2) != 0) &&
         (bVar2 = FUN_10006bf3(piVar1,1), CONCAT31(extraout_var_02,bVar2) != 0)) {
        FUN_10005e40(piVar1,*(undefined4 **)(param_1 + 0x18),*(uint *)(param_4 + 0x14));
        if (*(int *)(param_4 + 0x14) != 4) {
          ExceptionList = local_14;
          return;
        }
        iVar3 = *piVar1;
        if (iVar3 == 0) {
          ExceptionList = local_14;
          return;
        }
        goto LAB_10004579;
      }
    }
  }
  else {
    ExceptionList = &local_14;
    bVar2 = FUN_10006bd7(*(void **)(param_1 + 0x18),1);
    if ((CONCAT31(extraout_var,bVar2) != 0) &&
       (bVar2 = FUN_10006bf3(piVar1,1), CONCAT31(extraout_var_00,bVar2) != 0)) {
      iVar3 = *(int *)(param_1 + 0x18);
      *piVar1 = iVar3;
LAB_10004579:
      iVar3 = FUN_10004716(iVar3,(int *)(param_4 + 8));
      *piVar1 = iVar3;
      ExceptionList = local_14;
      return;
    }
  }
  FUN_10004979();
  ExceptionList = local_14;
  return;
}


// ==== FUN_100046a3 @ 100046a3 ====

undefined4 FUN_100046a3(void)

{
  return 1;
}


// ==== FUN_100046a7 @ 100046a7 ====

void FUN_100046a7(void)

{
  FUN_10004918();
  return;
}


// ==== FUN_100046af @ 100046af ====

void __cdecl FUN_100046af(int param_1)

{
  undefined *UNRECOVERED_JUMPTABLE;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100092d8;
  pcStack_10 = FUN_100049d8;
  local_14 = ExceptionList;
  if ((param_1 != 0) &&
     (UNRECOVERED_JUMPTABLE = *(undefined **)(*(int *)(param_1 + 0x1c) + 4),
     UNRECOVERED_JUMPTABLE != (undefined *)0x0)) {
    local_8 = 0;
    ExceptionList = &local_14;
    FUN_10003306(*(undefined4 *)(param_1 + 0x18),UNRECOVERED_JUMPTABLE);
  }
  ExceptionList = local_14;
  return;
}


// ==== FUN_10004705 @ 10004705 ====

bool FUN_10004705(void)

{
  int unaff_EBP;
  
  return *(char *)(unaff_EBP + 0xc) != '\0';
}


// ==== FUN_1000470e @ 1000470e ====

void FUN_1000470e(void)

{
  FUN_10004918();
  return;
}


// ==== FUN_10004716 @ 10004716 ====

int __cdecl FUN_10004716(int param_1,int *param_2)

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


// ==== __CallSettingFrame@12 @ 10004740 ====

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


// ==== FUN_1000478c @ 1000478c ====

undefined4 FUN_1000478c(void)

{
  DWORD *lpTlsValue;
  BOOL BVar1;
  DWORD DVar2;
  
  FUN_1000621f();
  DAT_1000c580 = TlsAlloc();
  if (DAT_1000c580 != 0xffffffff) {
    lpTlsValue = (DWORD *)FUN_10006cb4(1,0x74);
    if (lpTlsValue != (DWORD *)0x0) {
      BVar1 = TlsSetValue(DAT_1000c580,lpTlsValue);
      if (BVar1 != 0) {
        FUN_100047fe((int)lpTlsValue);
        DVar2 = GetCurrentThreadId();
        lpTlsValue[1] = 0xffffffff;
        *lpTlsValue = DVar2;
        return 1;
      }
    }
  }
  return 0;
}


// ==== FUN_100047e0 @ 100047e0 ====

void FUN_100047e0(void)

{
  FUN_10006248();
  if (DAT_1000c580 != 0xffffffff) {
    TlsFree(DAT_1000c580);
    DAT_1000c580 = 0xffffffff;
  }
  return;
}


// ==== FUN_100047fe @ 100047fe ====

void __cdecl FUN_100047fe(int param_1)

{
  *(undefined **)(param_1 + 0x50) = &DAT_1000c960;
  *(undefined4 *)(param_1 + 0x14) = 1;
  return;
}


// ==== FUN_10004811 @ 10004811 ====

DWORD * FUN_10004811(void)

{
  DWORD dwErrCode;
  DWORD *lpTlsValue;
  BOOL BVar1;
  DWORD DVar2;
  
  dwErrCode = GetLastError();
  lpTlsValue = TlsGetValue(DAT_1000c580);
  if (lpTlsValue == (DWORD *)0x0) {
    lpTlsValue = (DWORD *)FUN_10006cb4(1,0x74);
    if (lpTlsValue != (DWORD *)0x0) {
      BVar1 = TlsSetValue(DAT_1000c580,lpTlsValue);
      if (BVar1 != 0) {
        FUN_100047fe((int)lpTlsValue);
        DVar2 = GetCurrentThreadId();
        lpTlsValue[1] = 0xffffffff;
        *lpTlsValue = DVar2;
        goto LAB_1000486c;
      }
    }
    __amsg_exit(0x10);
  }
LAB_1000486c:
  SetLastError(dwErrCode);
  return lpTlsValue;
}


// ==== FUN_10004878 @ 10004878 ====

void __cdecl FUN_10004878(LPVOID param_1)

{
  if (DAT_1000c580 != 0xffffffff) {
    if ((param_1 != (LPVOID)0x0) || (param_1 = TlsGetValue(DAT_1000c580), param_1 != (LPVOID)0x0)) {
      if (*(LPVOID *)((int)param_1 + 0x24) != (LPVOID)0x0) {
        FUN_10003eda(*(LPVOID *)((int)param_1 + 0x24));
      }
      if (*(LPVOID *)((int)param_1 + 0x28) != (LPVOID)0x0) {
        FUN_10003eda(*(LPVOID *)((int)param_1 + 0x28));
      }
      if (*(LPVOID *)((int)param_1 + 0x30) != (LPVOID)0x0) {
        FUN_10003eda(*(LPVOID *)((int)param_1 + 0x30));
      }
      if (*(LPVOID *)((int)param_1 + 0x38) != (LPVOID)0x0) {
        FUN_10003eda(*(LPVOID *)((int)param_1 + 0x38));
      }
      if (*(LPVOID *)((int)param_1 + 0x40) != (LPVOID)0x0) {
        FUN_10003eda(*(LPVOID *)((int)param_1 + 0x40));
      }
      if (*(LPVOID *)((int)param_1 + 0x44) != (LPVOID)0x0) {
        FUN_10003eda(*(LPVOID *)((int)param_1 + 0x44));
      }
      if (*(undefined **)((int)param_1 + 0x50) != &DAT_1000c960) {
        FUN_10003eda(*(undefined **)((int)param_1 + 0x50));
      }
      FUN_10003eda(param_1);
    }
    TlsSetValue(DAT_1000c580,(LPVOID)0x0);
    return;
  }
  return;
}


// ==== FUN_10004918 @ 10004918 ====

void FUN_10004918(void)

{
  DWORD *pDVar1;
  void *pvStack_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100092e8;
  pcStack_10 = FUN_100049d8;
  pvStack_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &pvStack_14;
  pDVar1 = FUN_10004811();
  if (pDVar1[0x18] != 0) {
    local_8 = 1;
    pDVar1 = FUN_10004811();
    (*(code *)pDVar1[0x18])();
  }
  local_8 = 0xffffffff;
  FUN_10006d41();
  return;
}


// ==== FUN_10004960 @ 10004960 ====

undefined4 FUN_10004960(void)

{
  return 1;
}


// ==== FUN_10004964 @ 10004964 ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_10004964(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  *(undefined4 *)(*(int *)(unaff_EBP + -0x18) + -4) = 0x10004974;
  FUN_10006d41();
  return;
}


// ==== FUN_10004979 @ 10004979 ====

void FUN_10004979(void)

{
  void *pvStack_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10009300;
  pcStack_10 = FUN_100049d8;
  pvStack_14 = ExceptionList;
  ExceptionList = &pvStack_14;
  if (PTR_FUN_1000c584 != (undefined *)0x0) {
    local_8 = 1;
    ExceptionList = &pvStack_14;
    (*(code *)PTR_FUN_1000c584)();
  }
  local_8 = 0xffffffff;
  FUN_10004918();
  return;
}


// ==== FUN_100049b6 @ 100049b6 ====

undefined4 FUN_100049b6(void)

{
  return 1;
}


// ==== FUN_100049ba @ 100049ba ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

void FUN_100049ba(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0;
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  *(undefined4 *)(*(int *)(unaff_EBP + -0x18) + -4) = 0x100049ca;
  FUN_10004918();
  return;
}


// ==== FUN_100049d8 @ 100049d8 ====

undefined4 FUN_100049d8(int param_1,PVOID param_2,undefined4 param_3)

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
          FUN_1000368e();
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


// ==== FUN_10004a95 @ 10004a95 ====

void FUN_10004a95(int param_1)

{
  __local_unwind2(*(int *)(param_1 + 0x18),*(int *)(param_1 + 0x1c));
  return;
}


// ==== FUN_10004ab0 @ 10004ab0 ====

void FUN_10004ab0(void)

{
  if (PTR_FUN_1000c540 != (undefined *)0x0) {
    (*(code *)PTR_FUN_1000c540)();
  }
  FUN_10004bb4((undefined4 *)&DAT_1000b008,(undefined4 *)&DAT_1000b014);
  FUN_10004bb4((undefined4 *)&DAT_1000b000,(undefined4 *)&DAT_1000b004);
  return;
}


// ==== __exit @ 10004add ====

/* Library Function - Single Match
    __exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __exit(int _Code)

{
  FUN_10004afd(_Code,1,0);
  return;
}


// ==== FUN_10004aee @ 10004aee ====

void FUN_10004aee(void)

{
  FUN_10004afd(0,0,1);
  return;
}


// ==== FUN_10004afd @ 10004afd ====

void __cdecl FUN_10004afd(UINT param_1,int param_2,int param_3)

{
  HANDLE hProcess;
  undefined4 *puVar1;
  UINT uExitCode;
  
  FUN_10004ba2();
  if (DAT_1000d29c == 1) {
    uExitCode = param_1;
    hProcess = GetCurrentProcess();
    TerminateProcess(hProcess,uExitCode);
  }
  DAT_1000d298 = 1;
  DAT_1000d294 = (undefined1)param_3;
  if (param_2 == 0) {
    if ((DAT_1000d930 != (undefined4 *)0x0) &&
       (puVar1 = (undefined4 *)(DAT_1000d92c - 4), DAT_1000d930 <= puVar1)) {
      do {
        if ((code *)*puVar1 != (code *)0x0) {
          (*(code *)*puVar1)();
        }
        puVar1 = puVar1 + -1;
      } while (DAT_1000d930 <= puVar1);
    }
    FUN_10004bb4((undefined4 *)&DAT_1000b018,(undefined4 *)&DAT_1000b01c);
  }
  FUN_10004bb4((undefined4 *)&DAT_1000b020,(undefined4 *)&DAT_1000b028);
  if (param_3 == 0) {
    DAT_1000d29c = 1;
                    /* WARNING: Subroutine does not return */
    ExitProcess(param_1);
  }
  FUN_10004bab();
  return;
}


// ==== FUN_10004ba2 @ 10004ba2 ====

void FUN_10004ba2(void)

{
  FUN_100062b4(0xd);
  return;
}


// ==== FUN_10004bab @ 10004bab ====

void FUN_10004bab(void)

{
  FUN_10006315(0xd);
  return;
}


// ==== FUN_10004bb4 @ 10004bb4 ====

void __cdecl FUN_10004bb4(undefined4 *param_1,undefined4 *param_2)

{
  for (; param_1 < param_2; param_1 = param_1 + 1) {
    if ((code *)*param_1 != (code *)0x0) {
      (*(code *)*param_1)();
    }
  }
  return;
}


// ==== FUN_10004bce @ 10004bce ====

void FUN_10004bce(void)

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
  DAT_1000d920 = 0x20;
  DAT_1000d820 = puVar2;
  for (; puVar2 < DAT_1000d820 + 0x120; puVar2 = puVar2 + 9) {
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
    if ((int)DAT_1000d920 < (int)UVar8) {
      puVar2 = &DAT_1000d824;
      do {
        puVar3 = _malloc(0x480);
        UVar9 = DAT_1000d920;
        if (puVar3 == (undefined4 *)0x0) break;
        DAT_1000d920 = DAT_1000d920 + 0x20;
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
      } while ((int)DAT_1000d920 < (int)UVar8);
    }
    uVar7 = 0;
    if (0 < (int)UVar9) {
      do {
        if (((*(HANDLE *)local_8 != (HANDLE)0xffffffff) && ((*pUVar5 & 1) != 0)) &&
           (((*pUVar5 & 8) != 0 || (DVar4 = GetFileType(*(HANDLE *)local_8), DVar4 != 0)))) {
          puVar2 = (undefined4 *)((int)(&DAT_1000d820)[(int)uVar7 >> 5] + (uVar7 & 0x1f) * 0x24);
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
    puVar2 = DAT_1000d820 + iVar6 * 9;
    if (DAT_1000d820[iVar6 * 9] == -1) {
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
          goto LAB_10004d73;
        }
      }
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x40;
    }
    else {
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x80;
    }
LAB_10004d73:
    iVar6 = iVar6 + 1;
    if (2 < iVar6) {
      SetHandleCount(DAT_1000d920);
      return;
    }
  } while( true );
}


// ==== FUN_10004d8a @ 10004d8a ====

void FUN_10004d8a(void)

{
  LPCRITICAL_SECTION lpCriticalSection;
  uint *puVar1;
  uint uVar2;
  
  puVar1 = &DAT_1000d820;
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
      FUN_10003eda((LPVOID)*puVar1);
      *puVar1 = 0;
    }
    puVar1 = puVar1 + 1;
  } while ((int)puVar1 < 0x1000d920);
  return;
}


// ==== FUN_10004dde @ 10004dde ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10004dde(void)

{
  char cVar1;
  size_t sVar2;
  undefined4 *puVar3;
  void *pvVar4;
  int iVar5;
  uint *puVar6;
  
  if (DAT_1000d928 == 0) {
    FUN_10007130();
  }
  iVar5 = 0;
  for (puVar6 = DAT_1000d24c; (char)*puVar6 != '\0'; puVar6 = (uint *)((int)puVar6 + sVar2 + 1)) {
    if ((char)*puVar6 != '=') {
      iVar5 = iVar5 + 1;
    }
    sVar2 = _strlen((char *)puVar6);
  }
  puVar3 = _malloc(iVar5 * 4 + 4);
  _DAT_1000d27c = puVar3;
  if (puVar3 == (undefined4 *)0x0) {
    __amsg_exit(9);
  }
  cVar1 = (char)*DAT_1000d24c;
  puVar6 = DAT_1000d24c;
  while (cVar1 != '\0') {
    sVar2 = _strlen((char *)puVar6);
    if ((char)*puVar6 != '=') {
      pvVar4 = _malloc(sVar2 + 1);
      *puVar3 = pvVar4;
      if (pvVar4 == (void *)0x0) {
        __amsg_exit(9);
      }
      FUN_10005cf0((uint *)*puVar3,puVar6);
      puVar3 = puVar3 + 1;
    }
    puVar6 = (uint *)((int)puVar6 + sVar2 + 1);
    cVar1 = (char)*puVar6;
  }
  FUN_10003eda(DAT_1000d24c);
  DAT_1000d24c = (uint *)0x0;
  *puVar3 = 0;
  _DAT_1000d924 = 1;
  return;
}


// ==== FUN_10004e97 @ 10004e97 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10004e97(void)

{
  undefined4 *puVar1;
  byte *pbVar2;
  int local_c;
  int local_8;
  
  if (DAT_1000d928 == 0) {
    FUN_10007130();
  }
  GetModuleFileNameA((HMODULE)0x0,&DAT_1000d2a0,0x104);
  _DAT_1000d28c = &DAT_1000d2a0;
  pbVar2 = &DAT_1000d2a0;
  if (*DAT_1000d934 != 0) {
    pbVar2 = DAT_1000d934;
  }
  FUN_10004f30(pbVar2,(undefined4 *)0x0,(byte *)0x0,&local_8,&local_c);
  puVar1 = _malloc(local_c + local_8 * 4);
  if (puVar1 == (undefined4 *)0x0) {
    __amsg_exit(8);
  }
  FUN_10004f30(pbVar2,puVar1,(byte *)(puVar1 + local_8),&local_8,&local_c);
  _DAT_1000d274 = puVar1;
  _DAT_1000d270 = local_8 + -1;
  return;
}


// ==== FUN_10004f30 @ 10004f30 ====

void __cdecl FUN_10004f30(byte *param_1,undefined4 *param_2,byte *param_3,int *param_4,int *param_5)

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
      if (((*(byte *)((int)&DAT_1000d6e0 + bVar1 + 1) & 4) != 0) &&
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
      if ((*(byte *)((int)&DAT_1000d6e0 + bVar1 + 1) & 4) != 0) {
        *param_5 = *param_5 + 1;
        if (param_3 != (byte *)0x0) {
          *param_3 = *pbVar4;
          param_3 = param_3 + 1;
        }
        pbVar4 = param_1 + 2;
      }
      if (bVar1 == 0x20) break;
      if (bVar1 == 0) goto LAB_10004fdb;
      param_1 = pbVar4;
    } while (bVar1 != 9);
    if (bVar1 == 0) {
LAB_10004fdb:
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
          if ((*(byte *)((int)&DAT_1000d6e0 + bVar1 + 1) & 4) != 0) {
            pbVar4 = pbVar4 + 1;
            *param_5 = *param_5 + 1;
          }
        }
        else {
          if ((*(byte *)((int)&DAT_1000d6e0 + bVar1 + 1) & 4) != 0) {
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


// ==== FUN_100050e4 @ 100050e4 ====

LPSTR FUN_100050e4(void)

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
  if (DAT_1000d3a4 == 0) {
    lpWideCharStr = GetEnvironmentStringsW();
    if (lpWideCharStr != (LPWCH)0x0) {
      DAT_1000d3a4 = 1;
LAB_1000513b:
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
        FUN_10003eda(pCVar6);
        local_8 = (LPSTR)0x0;
      }
      FreeEnvironmentStringsW(lpWideCharStr);
      return local_8;
    }
    pCVar9 = GetEnvironmentStrings();
    if (pCVar9 == (LPCH)0x0) {
      return (LPSTR)0x0;
    }
    DAT_1000d3a4 = 2;
  }
  else {
    if (DAT_1000d3a4 == 1) goto LAB_1000513b;
    if (DAT_1000d3a4 != 2) {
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
    FUN_10007150((undefined4 *)pCVar6,(undefined4 *)pCVar9,(uint)(pcVar7 + (1 - (int)pCVar9)));
  }
  FreeEnvironmentStringsA(pCVar9);
  return pCVar6;
}


// ==== FUN_10005216 @ 10005216 ====

undefined4 __cdecl FUN_10005216(int param_1)

{
  int iVar1;
  
  DAT_1000d800 = HeapCreate((uint)(param_1 == 0),0x1000,0);
  if (DAT_1000d800 != (HANDLE)0x0) {
    iVar1 = FUN_1000632a();
    if (iVar1 != 0) {
      return 1;
    }
    HeapDestroy(DAT_1000d800);
  }
  return 0;
}


// ==== FUN_10005252 @ 10005252 ====

void FUN_10005252(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  iVar1 = 0;
  if (0 < DAT_1000d7f8) {
    puVar2 = (undefined4 *)((int)DAT_1000d7fc + 0xc);
    do {
      VirtualFree((LPVOID)*puVar2,0x100000,0x4000);
      VirtualFree((LPVOID)*puVar2,0,0x8000);
      HeapFree(DAT_1000d800,0,(LPVOID)puVar2[1]);
      puVar2 = puVar2 + 5;
      iVar1 = iVar1 + 1;
    } while (iVar1 < DAT_1000d7f8);
  }
  HeapFree(DAT_1000d800,0,DAT_1000d7fc);
  HeapDestroy(DAT_1000d800);
  return;
}


// ==== FUN_100052c7 @ 100052c7 ====

undefined4 FUN_100052c7(void)

{
  return 1;
}


// ==== FUN_100052cd @ 100052cd ====

void FUN_100052cd(void)

{
  if ((DAT_1000d254 == 1) || ((DAT_1000d254 == 0 && (DAT_1000d258 == 1)))) {
    FUN_10005306(0xfc);
    if (DAT_1000d3a8 != (code *)0x0) {
      (*DAT_1000d3a8)();
    }
    FUN_10005306(0xff);
  }
  return;
}


// ==== FUN_10005306 @ 10005306 ====

void __cdecl FUN_10005306(DWORD param_1)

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
  pDVar2 = &DAT_1000c5b0;
  do {
    if (param_1 == *pDVar2) break;
    pDVar2 = pDVar2 + 2;
    iVar5 = iVar5 + 1;
  } while ((int)pDVar2 < 0x1000c640);
  if (param_1 == (&DAT_1000c5b0)[iVar5 * 2]) {
    if ((DAT_1000d254 == 1) || ((DAT_1000d254 == 0 && (DAT_1000d258 == 1)))) {
      pDVar2 = &param_1;
      puVar1 = (undefined4 *)(iVar5 * 8 + 0x1000c5b4);
      lpOverlapped = (LPOVERLAPPED)0x0;
      sVar4 = _strlen((char *)*puVar1);
      lpBuffer = (LPCVOID)*puVar1;
      hFile = GetStdHandle(0xfffffff4);
      WriteFile(hFile,lpBuffer,sVar4,pDVar2,lpOverlapped);
    }
    else if (param_1 != 0xfc) {
      DVar3 = GetModuleFileNameA((HMODULE)0x0,(LPSTR)local_1a8,0x104);
      if (DVar3 == 0) {
        FUN_10005cf0(local_1a8,(uint *)"<program name unknown>");
      }
      _Dest = local_1a8;
      sVar4 = _strlen((char *)local_1a8);
      if (0x3c < sVar4 + 1) {
        sVar4 = _strlen((char *)local_1a8);
        _Dest = (uint *)(auStackY_1e3 + sVar4);
        _strncpy((char *)_Dest,"...",3);
      }
      FUN_10005cf0(local_a4,(uint *)"Runtime Error!\n\nProgram: ");
      FUN_10005d00(local_a4,_Dest);
      FUN_10005d00(local_a4,(uint *)&DAT_100095cc);
      FUN_10005d00(local_a4,*(uint **)(iVar5 * 8 + 0x1000c5b4));
      auStackY_1e3._3_4_ = 0x1000542a;
      FUN_10007485(local_a4,"Microsoft Visual C++ Runtime Library",0x12010);
    }
  }
  return;
}


// ==== FUN_10005459 @ 10005459 ====

uint __thiscall FUN_10005459(void *this,uint param_1,uint param_2)

{
  uint uVar1;
  undefined2 in_FPUControlWord;
  undefined4 local_8;
  
  local_8 = CONCAT22((short)((uint)this >> 0x10),in_FPUControlWord);
  uVar1 = FUN_100054a4(local_8);
  uVar1 = uVar1 & ~param_2 | param_1 & param_2;
  FUN_10005536(uVar1);
  return uVar1;
}


// ==== FUN_1000548e @ 1000548e ====

void __thiscall FUN_1000548e(void *this,uint param_1,uint param_2)

{
  FUN_10005459(this,param_1,param_2 & 0xfff7ffff);
  return;
}


// ==== FUN_100054a4 @ 100054a4 ====

uint __cdecl FUN_100054a4(uint param_1)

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


// ==== FUN_10005536 @ 10005536 ====

uint __cdecl FUN_10005536(uint param_1)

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


// ==== FUN_100055bf @ 100055bf ====

uint __thiscall FUN_100055bf(void *this,int param_1,uint param_2)

{
  BOOL BVar1;
  int iVar2;
  undefined4 local_8;
  
  if (param_1 + 1U < 0x101) {
    param_1._2_2_ = *(ushort *)(PTR_DAT_1000c64c + param_1 * 2);
  }
  else {
    if ((PTR_DAT_1000c64c[(param_1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      local_8 = CONCAT31((int3)((uint)this >> 8),(char)param_1) & 0xffff00ff;
      iVar2 = 1;
    }
    else {
      local_8._0_2_ = CONCAT11((char)param_1,(char)((uint)param_1 >> 8));
      local_8 = CONCAT22((short)((uint)this >> 0x10),(undefined2)local_8) & 0xff00ffff;
      iVar2 = 2;
    }
    BVar1 = FUN_100077cd(1,(LPCSTR)&local_8,iVar2,(LPWORD)((int)&param_1 + 2),0,0,1);
    if (BVar1 == 0) {
      return 0;
    }
  }
  return param_1._2_2_ & param_2;
}


// ==== FUN_10005634 @ 10005634 ====

uint __cdecl FUN_10005634(uint param_1)

{
  void *extraout_ECX;
  bool bVar1;
  void *this;
  
  if (DAT_1000d458 == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      return param_1 + 0x20;
    }
  }
  else {
    InterlockedIncrement((LONG *)&DAT_1000d5b4);
    bVar1 = DAT_1000d5b0 != 0;
    this = extraout_ECX;
    if (bVar1) {
      InterlockedDecrement((LONG *)&DAT_1000d5b4);
      this = (void *)0x13;
      FUN_100062b4(0x13);
    }
    param_1 = FUN_100056a3(this,param_1);
    if (bVar1) {
      FUN_10006315(0x13);
    }
    else {
      InterlockedDecrement((LONG *)&DAT_1000d5b4);
    }
  }
  return param_1;
}


// ==== FUN_100056a3 @ 100056a3 ====

uint __thiscall FUN_100056a3(void *this,uint param_1)

{
  uint uVar1;
  uint uVar2;
  int iVar3;
  void *local_8;
  
  uVar1 = param_1;
  if (DAT_1000d458 == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      uVar1 = param_1 + 0x20;
    }
  }
  else {
    iVar3 = 1;
    local_8 = this;
    if ((int)param_1 < 0x100) {
      if (DAT_1000c640 < 2) {
        uVar2 = (byte)PTR_DAT_1000c64c[param_1 * 2] & 1;
      }
      else {
        uVar2 = FUN_100055bf(this,param_1,1);
      }
      if (uVar2 == 0) {
        return uVar1;
      }
    }
    if ((PTR_DAT_1000c64c[((int)uVar1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      param_1 = CONCAT31((int3)(param_1 >> 8),(char)uVar1) & 0xffff00ff;
    }
    else {
      uVar2 = param_1 >> 0x10;
      param_1._0_2_ = CONCAT11((char)uVar1,(char)(uVar1 >> 8));
      param_1 = CONCAT22((short)uVar2,(undefined2)param_1) & 0xff00ffff;
      iVar3 = 2;
    }
    iVar3 = FUN_10007916(DAT_1000d458,0x100,(char *)&param_1,iVar3,(LPWSTR)&local_8,3,0,1);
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


// ==== FUN_1000576e @ 1000576e ====

undefined4 __cdecl FUN_1000576e(int param_1,int param_2)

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


// ==== FUN_100057b7 @ 100057b7 ====

void __cdecl FUN_100057b7(int param_1,int param_2)

{
  int iVar1;
  int iVar2;
  uint *puVar3;
  
  puVar3 = (uint *)(param_1 + (param_2 / 0x20) * 4);
  iVar1 = FUN_10007b65(*puVar3,1 << (0x1fU - (char)(param_2 % 0x20) & 0x1f),puVar3);
  iVar2 = param_2 / 0x20 + -1;
  if (-1 < iVar2) {
    puVar3 = (uint *)(param_1 + iVar2 * 4);
    do {
      if (iVar1 == 0) {
        return;
      }
      iVar1 = FUN_10007b65(*puVar3,1,puVar3);
      iVar2 = iVar2 + -1;
      puVar3 = puVar3 + -1;
    } while (-1 < iVar2);
  }
  return;
}


// ==== FUN_1000580d @ 1000580d ====

undefined4 __cdecl FUN_1000580d(int param_1,int param_2)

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
     (iVar2 = FUN_1000576e(param_1,param_2 + 1), iVar2 == 0)) {
    local_8 = FUN_100057b7(param_1,param_2 + -1);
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


// ==== FUN_10005899 @ 10005899 ====

void __cdecl FUN_10005899(int param_1,undefined4 *param_2)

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


// ==== FUN_100058b4 @ 100058b4 ====

void __cdecl FUN_100058b4(undefined4 *param_1)

{
  *param_1 = 0;
  param_1[1] = 0;
  param_1[2] = 0;
  return;
}


// ==== FUN_100058c0 @ 100058c0 ====

undefined4 __cdecl FUN_100058c0(int *param_1)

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


// ==== FUN_100058db @ 100058db ====

void __cdecl FUN_100058db(uint *param_1,uint param_2)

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


// ==== FUN_10005968 @ 10005968 ====

undefined4 __cdecl FUN_10005968(ushort *param_1,uint *param_2,int *param_3)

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
    iVar2 = FUN_100058c0((int *)&local_10);
    if (iVar2 != 0) {
LAB_10005a94:
      uVar5 = 0;
      goto LAB_10005a96;
    }
    FUN_100058b4(&local_10);
  }
  else {
    FUN_10005899((int)local_1c,&local_10);
    iVar2 = FUN_1000580d((int)&local_10,param_3[2]);
    if (iVar2 != 0) {
      iVar4 = uVar3 - 0x3ffe;
    }
    iVar2 = param_3[1];
    if (iVar4 < iVar2 - param_3[2]) {
      FUN_100058b4(&local_10);
    }
    else {
      if (iVar2 < iVar4) {
        if (*param_3 <= iVar4) {
          FUN_100058b4(&local_10);
          local_10 = local_10 | 0x80000000;
          FUN_100058db(&local_10,param_3[3]);
          iVar4 = param_3[5] + *param_3;
          uVar5 = 1;
          goto LAB_10005a96;
        }
        local_10 = local_10 & 0x7fffffff;
        iVar4 = param_3[5] + iVar4;
        FUN_100058db(&local_10,param_3[3]);
        goto LAB_10005a94;
      }
      FUN_10005899((int)&local_10,local_1c);
      FUN_100058db(&local_10,iVar2 - iVar4);
      FUN_1000580d((int)&local_10,param_3[2]);
      FUN_100058db(&local_10,param_3[3] + 1);
    }
  }
  iVar4 = 0;
  uVar5 = 2;
LAB_10005a96:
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


// ==== FUN_10005ad4 @ 10005ad4 ====

void __cdecl FUN_10005ad4(ushort *param_1,uint *param_2)

{
  FUN_10005968(param_1,param_2,(int *)&DAT_1000c858);
  return;
}


// ==== FUN_10005aea @ 10005aea ====

void __cdecl FUN_10005aea(ushort *param_1,uint *param_2)

{
  FUN_10005968(param_1,param_2,(int *)&DAT_1000c870);
  return;
}


// ==== FUN_10005b00 @ 10005b00 ====

void __thiscall FUN_10005b00(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_10007d06(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_10005ad4(local_10,param_1);
  return;
}


// ==== FUN_10005b2d @ 10005b2d ====

void __thiscall FUN_10005b2d(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_10007d06(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_10005aea(local_10,param_1);
  return;
}


// ==== FUN_10005b5a @ 10005b5a ====

void __cdecl FUN_10005b5a(char *param_1,int param_2,int param_3)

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
    FUN_10005e40((undefined4 *)pcVar1,(undefined4 *)_Str,sVar3 + 1);
  }
  return;
}


// ==== FUN_10005bd1 @ 10005bd1 ====

int * __cdecl FUN_10005bd1(undefined4 param_1,undefined4 param_2,int *param_3,uint *param_4)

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
  FUN_10005c2d(&local_10,&param_1);
  iVar3 = FUN_100081d7(local_10,uStack_c,CONCAT22(uVar4,uStack_8),0x11,0,&local_2c);
  puVar2 = param_4;
  piVar1 = param_3;
  param_3[2] = iVar3;
  *param_3 = (int)local_2a;
  param_3[1] = (int)local_2c;
  FUN_10005cf0(param_4,local_28);
  piVar1[3] = (int)puVar2;
  return piVar1;
}


// ==== FUN_10005c2d @ 10005c2d ====

void __cdecl FUN_10005c2d(uint *param_1,uint *param_2)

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


// ==== FUN_10005cf0 @ 10005cf0 ====

uint * __cdecl FUN_10005cf0(uint *param_1,uint *param_2)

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
    if (bVar1 == 0) goto LAB_10005dd8;
    *(byte *)puVar4 = bVar1;
    puVar4 = (uint *)((int)puVar4 + 1);
  }
  do {
    uVar2 = *param_2;
    uVar3 = *param_2;
    param_2 = param_2 + 1;
    if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
      if ((char)uVar3 == '\0') {
LAB_10005dd8:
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


// ==== FUN_10005d00 @ 10005d00 ====

uint * __cdecl FUN_10005d00(uint *param_1,uint *param_2)

{
  byte bVar1;
  uint uVar2;
  uint *puVar3;
  uint uVar4;
  uint *puVar5;
  
  puVar3 = param_1;
  do {
    if (((uint)puVar3 & 3) == 0) goto LAB_10005d1c;
    uVar4 = *puVar3;
    puVar3 = (uint *)((int)puVar3 + 1);
  } while ((byte)uVar4 != 0);
  goto LAB_10005d4f;
  while( true ) {
    if ((uVar4 & 0xff0000) == 0) {
      puVar5 = (uint *)((int)puVar5 + 2);
      goto joined_r0x10005d6b;
    }
    if ((uVar4 & 0xff000000) == 0) break;
LAB_10005d1c:
    do {
      puVar5 = puVar3;
      puVar3 = puVar5 + 1;
    } while (((*puVar5 ^ 0xffffffff ^ *puVar5 + 0x7efefeff) & 0x81010100) == 0);
    uVar4 = *puVar5;
    if ((char)uVar4 == '\0') goto joined_r0x10005d6b;
    if ((char)(uVar4 >> 8) == '\0') {
      puVar5 = (uint *)((int)puVar5 + 1);
      goto joined_r0x10005d6b;
    }
  }
LAB_10005d4f:
  puVar5 = (uint *)((int)puVar3 + -1);
joined_r0x10005d6b:
  do {
    if (((uint)param_2 & 3) == 0) {
      do {
        uVar2 = *param_2;
        uVar4 = *param_2;
        param_2 = param_2 + 1;
        if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
          if ((char)uVar4 == '\0') {
LAB_10005dd8:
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
    if (bVar1 == 0) goto LAB_10005dd8;
    *(byte *)puVar5 = bVar1;
    puVar5 = (uint *)((int)puVar5 + 1);
  } while( true );
}


// ==== _memset @ 10005de0 ====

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


// ==== FUN_10005e40 @ 10005e40 ====

undefined4 * __cdecl FUN_10005e40(undefined4 *param_1,undefined4 *param_2,uint param_3)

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
          goto switchD_10005ff7_caseD_2;
        case 3:
          goto switchD_10005ff7_caseD_3;
        }
        goto switchD_10005ff7_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_10005ff7_caseD_0;
      case 1:
        goto switchD_10005ff7_caseD_1;
      case 2:
        goto switchD_10005ff7_caseD_2;
      case 3:
        goto switchD_10005ff7_caseD_3;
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
              goto switchD_10005ff7_caseD_2;
            case 3:
              goto switchD_10005ff7_caseD_3;
            }
            goto switchD_10005ff7_caseD_1;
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
              goto switchD_10005ff7_caseD_2;
            case 3:
              goto switchD_10005ff7_caseD_3;
            }
            goto switchD_10005ff7_caseD_1;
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
              goto switchD_10005ff7_caseD_2;
            case 3:
              goto switchD_10005ff7_caseD_3;
            }
            goto switchD_10005ff7_caseD_1;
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
switchD_10005ff7_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_10005ff7_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_10005ff7_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_10005ff7_caseD_0:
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
        goto switchD_10005e75_caseD_2;
      case 3:
        goto switchD_10005e75_caseD_3;
      }
      goto switchD_10005e75_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_10005e75_caseD_0;
    case 1:
      goto switchD_10005e75_caseD_1;
    case 2:
      goto switchD_10005e75_caseD_2;
    case 3:
      goto switchD_10005e75_caseD_3;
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
            goto switchD_10005e75_caseD_2;
          case 3:
            goto switchD_10005e75_caseD_3;
          }
          goto switchD_10005e75_caseD_1;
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
            goto switchD_10005e75_caseD_2;
          case 3:
            goto switchD_10005e75_caseD_3;
          }
          goto switchD_10005e75_caseD_1;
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
            goto switchD_10005e75_caseD_2;
          case 3:
            goto switchD_10005e75_caseD_3;
          }
          goto switchD_10005e75_caseD_1;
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
switchD_10005e75_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_10005e75_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_10005e75_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_10005e75_caseD_0:
  return param_1;
}


// ==== _strlen @ 10006180 ====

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
    if (((uint)puVar2 & 3) == 0) goto LAB_100061a0;
    uVar1 = *puVar2;
    puVar2 = (uint *)((int)puVar2 + 1);
  } while ((char)uVar1 != '\0');
LAB_100061d3:
  return (size_t)((int)puVar2 + (-1 - (int)_Str));
LAB_100061a0:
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
  goto LAB_100061d3;
}


// ==== FUN_100061fb @ 100061fb ====

void FUN_100061fb(void)

{
  __amsg_exit(2);
  return;
}


// ==== FUN_10006204 @ 10006204 ====

undefined4 __cdecl FUN_10006204(undefined4 param_1)

{
  int iVar1;
  
  if (DAT_1000d3b0 != (code *)0x0) {
    iVar1 = (*DAT_1000d3b0)(param_1);
    if (iVar1 != 0) {
      return 1;
    }
  }
  return 0;
}


// ==== FUN_1000621f @ 1000621f ====

void FUN_1000621f(void)

{
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c8d4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c8c4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c8b4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c894);
  return;
}


// ==== FUN_10006248 @ 10006248 ====

void FUN_10006248(void)

{
  undefined **ppuVar1;
  
  ppuVar1 = (undefined **)&DAT_1000c890;
  do {
    if (((((LPCRITICAL_SECTION)*ppuVar1 != (LPCRITICAL_SECTION)0x0) &&
         (ppuVar1 != &PTR_DAT_1000c8d4)) && (ppuVar1 != &PTR_DAT_1000c8c4)) &&
       ((ppuVar1 != &PTR_DAT_1000c8b4 && (ppuVar1 != &PTR_DAT_1000c894)))) {
      DeleteCriticalSection((LPCRITICAL_SECTION)*ppuVar1);
      FUN_10003eda(*ppuVar1);
    }
    ppuVar1 = ppuVar1 + 1;
  } while ((int)ppuVar1 < 0x1000c950);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c8b4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c8c4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c8d4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_1000c894);
  return;
}


// ==== FUN_100062b4 @ 100062b4 ====

void __cdecl FUN_100062b4(int param_1)

{
  int *piVar1;
  LPCRITICAL_SECTION lpCriticalSection;
  
  piVar1 = &DAT_1000c890 + param_1;
  if ((&DAT_1000c890)[param_1] == 0) {
    lpCriticalSection = _malloc(0x18);
    if (lpCriticalSection == (LPCRITICAL_SECTION)0x0) {
      __amsg_exit(0x11);
    }
    FUN_100062b4(0x11);
    if (*piVar1 == 0) {
      InitializeCriticalSection(lpCriticalSection);
      *piVar1 = (int)lpCriticalSection;
    }
    else {
      FUN_10003eda(lpCriticalSection);
    }
    FUN_10006315(0x11);
  }
  EnterCriticalSection((LPCRITICAL_SECTION)*piVar1);
  return;
}


// ==== FUN_10006315 @ 10006315 ====

void __cdecl FUN_10006315(int param_1)

{
  LeaveCriticalSection((LPCRITICAL_SECTION)(&DAT_1000c890)[param_1]);
  return;
}


// ==== FUN_1000632a @ 1000632a ====

undefined4 FUN_1000632a(void)

{
  DAT_1000d7fc = HeapAlloc(DAT_1000d800,0,0x140);
  if (DAT_1000d7fc == (LPVOID)0x0) {
    return 0;
  }
  DAT_1000d7f4 = 0;
  DAT_1000d7f8 = 0;
  DAT_1000d7f0 = DAT_1000d7fc;
  DAT_1000d7e8 = 0x10;
  return 1;
}


// ==== FUN_10006368 @ 10006368 ====

uint __cdecl FUN_10006368(int param_1)

{
  uint uVar1;
  
  uVar1 = DAT_1000d7fc;
  while( true ) {
    if (DAT_1000d7fc + DAT_1000d7f8 * 0x14 <= uVar1) {
      return 0;
    }
    if ((uint)(param_1 - *(int *)(uVar1 + 0xc)) < 0x100000) break;
    uVar1 = uVar1 + 0x14;
  }
  return uVar1;
}


// ==== FUN_10006393 @ 10006393 ====

void __cdecl FUN_10006393(uint *param_1,uint param_2)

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
  uVar5 = DAT_1000d7ec;
  puVar2 = DAT_1000d7f4;
  if ((*piVar3 == 0) && (uVar5 = uVar10, puVar2 = param_1, DAT_1000d7f4 != (uint *)0x0)) {
    VirtualFree((LPVOID)(DAT_1000d7ec * 0x8000 + DAT_1000d7f4[3]),0x8000,0x4000);
    DAT_1000d7f4[2] = DAT_1000d7f4[2] | 0x80000000U >> ((byte)DAT_1000d7ec & 0x1f);
    *(undefined4 *)(DAT_1000d7f4[4] + 0xc4 + DAT_1000d7ec * 4) = 0;
    *(char *)(DAT_1000d7f4[4] + 0x43) = *(char *)(DAT_1000d7f4[4] + 0x43) + -1;
    if (*(char *)(DAT_1000d7f4[4] + 0x43) == '\0') {
      DAT_1000d7f4[1] = DAT_1000d7f4[1] & 0xfffffffe;
    }
    puVar2 = param_1;
    if (DAT_1000d7f4[2] == 0xffffffff) {
      VirtualFree((LPVOID)DAT_1000d7f4[3],0,0x8000);
      HeapFree(DAT_1000d800,0,(LPVOID)DAT_1000d7f4[4]);
      FUN_10005e40(DAT_1000d7f4,DAT_1000d7f4 + 5,
                   (DAT_1000d7f8 * 0x14 - (int)DAT_1000d7f4) + -0x14 + DAT_1000d7fc);
      DAT_1000d7f8 = DAT_1000d7f8 + -1;
      if (DAT_1000d7f4 < param_1) {
        param_1 = param_1 + -5;
      }
      DAT_1000d7f0 = DAT_1000d7fc;
      puVar2 = param_1;
    }
  }
  DAT_1000d7f4 = puVar2;
  DAT_1000d7ec = uVar5;
  return;
}


// ==== FUN_100066be @ 100066be ====

int * __cdecl FUN_100066be(uint *param_1)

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
  
  puVar8 = DAT_1000d7fc + DAT_1000d7f8 * 5;
  uVar6 = (int)param_1 + 0x17U & 0xfffffff0;
  iVar7 = ((int)((int)param_1 + 0x17U) >> 4) + -1;
  bVar5 = (byte)iVar7;
  param_1 = DAT_1000d7f0;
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
  puVar11 = DAT_1000d7fc;
  if (param_1 == puVar8) {
    for (; (puVar11 < DAT_1000d7f0 && ((puVar11[1] & local_c) == 0 && (*puVar11 & local_10) == 0));
        puVar11 = puVar11 + 5) {
    }
    param_1 = puVar11;
    if (puVar11 == DAT_1000d7f0) {
      for (; (puVar11 < puVar8 && (puVar11[2] == 0)); puVar11 = puVar11 + 5) {
      }
      puVar12 = DAT_1000d7fc;
      param_1 = puVar11;
      if (puVar11 == puVar8) {
        for (; (puVar12 < DAT_1000d7f0 && (puVar12[2] == 0)); puVar12 = puVar12 + 5) {
        }
        param_1 = puVar12;
        if ((puVar12 == DAT_1000d7f0) && (param_1 = FUN_100069c7(), param_1 == (uint *)0x0)) {
          return (int *)0x0;
        }
      }
      iVar7 = FUN_10006a78((int)param_1);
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
  DAT_1000d7f0 = param_1;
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
    if (iVar9 == 0) goto LAB_10006984;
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
LAB_10006984:
  piVar10 = (int *)((int)piVar10 + iVar9);
  *piVar10 = uVar6 + 1;
  *(uint *)((int)piVar10 + (uVar6 - 4)) = uVar6 + 1;
  iVar7 = *piVar2;
  *piVar2 = iVar7 + 1;
  if (((iVar7 == 0) && (param_1 == DAT_1000d7f4)) && (local_8 == DAT_1000d7ec)) {
    DAT_1000d7f4 = (uint *)0x0;
  }
  *piVar4 = local_8;
  return piVar10 + 1;
}


// ==== FUN_100069c7 @ 100069c7 ====

undefined4 * FUN_100069c7(void)

{
  undefined4 *puVar1;
  LPVOID pvVar2;
  
  if (DAT_1000d7f8 == DAT_1000d7e8) {
    pvVar2 = HeapReAlloc(DAT_1000d800,0,DAT_1000d7fc,(DAT_1000d7e8 * 5 + 0x50) * 4);
    if (pvVar2 == (LPVOID)0x0) {
      return (undefined4 *)0x0;
    }
    DAT_1000d7e8 = DAT_1000d7e8 + 0x10;
    DAT_1000d7fc = pvVar2;
  }
  puVar1 = (undefined4 *)((int)DAT_1000d7fc + DAT_1000d7f8 * 0x14);
  pvVar2 = HeapAlloc(DAT_1000d800,8,0x41c4);
  puVar1[4] = pvVar2;
  if (pvVar2 != (LPVOID)0x0) {
    pvVar2 = VirtualAlloc((LPVOID)0x0,0x100000,0x2000,4);
    puVar1[3] = pvVar2;
    if (pvVar2 != (LPVOID)0x0) {
      puVar1[2] = 0xffffffff;
      *puVar1 = 0;
      puVar1[1] = 0;
      DAT_1000d7f8 = DAT_1000d7f8 + 1;
      *(undefined4 *)puVar1[4] = 0xffffffff;
      return puVar1;
    }
    HeapFree(DAT_1000d800,0,(LPVOID)puVar1[4]);
  }
  return (undefined4 *)0x0;
}


// ==== FUN_10006a78 @ 10006a78 ====

int __cdecl FUN_10006a78(int param_1)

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


// ==== FUN_10006b73 @ 10006b73 ====

int FUN_10006b73(int *param_1)

{
  int *piVar1;
  bool bVar2;
  int iVar3;
  undefined3 extraout_var;
  
  piVar1 = (int *)*param_1;
  if (((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) {
    iVar3 = FUN_10004918();
    return iVar3;
  }
  if ((DAT_1000d418 != (FARPROC)0x0) &&
     (bVar2 = FUN_10006c0f(DAT_1000d418), CONCAT31(extraout_var,bVar2) != 0)) {
    iVar3 = (*DAT_1000d418)(param_1);
    return iVar3;
  }
  return 0;
}


// ==== FUN_10006bb9 @ 10006bb9 ====

void FUN_10006bb9(void)

{
  DAT_1000d418 = SetUnhandledExceptionFilter(FUN_10006b73);
  return;
}


// ==== FUN_10006bd7 @ 10006bd7 ====

bool __cdecl FUN_10006bd7(void *param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadReadPtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_10006bf3 @ 10006bf3 ====

bool __cdecl FUN_10006bf3(LPVOID param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadWritePtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_10006c0f @ 10006c0f ====

bool __cdecl FUN_10006c0f(FARPROC param_1)

{
  BOOL BVar1;
  
  BVar1 = IsBadCodePtr(param_1);
  return BVar1 == 0;
}


// ==== _strcmp @ 10006c30 ====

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
      if (bVar4 != *_Str2) goto LAB_10006c74;
      _Str2 = _Str2 + 1;
      if (bVar4 == 0) {
        return 0;
      }
      if (((uint)_Str1 & 2) == 0) goto LAB_10006c40;
    }
    uVar1 = *(undefined2 *)_Str1;
    _Str1 = _Str1 + 2;
    bVar4 = (byte)uVar1;
    bVar5 = bVar4 < (byte)*_Str2;
    if (bVar4 != *_Str2) goto LAB_10006c74;
    if (bVar4 == 0) {
      return 0;
    }
    bVar4 = (byte)((ushort)uVar1 >> 8);
    bVar5 = bVar4 < (byte)_Str2[1];
    if (bVar4 != _Str2[1]) goto LAB_10006c74;
    if (bVar4 == 0) {
      return 0;
    }
    _Str2 = _Str2 + 2;
  }
LAB_10006c40:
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
LAB_10006c74:
  return (uint)bVar5 * -2 + 1;
}


// ==== FUN_10006cb4 @ 10006cb4 ====

int * __cdecl FUN_10006cb4(int param_1,int param_2)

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
      if (_Size < DAT_1000c950 || (int)_Size - (int)DAT_1000c950 == 0) {
        FUN_100062b4(9);
        piVar1 = FUN_100066be(_Size);
        FUN_10006315(9);
        if (piVar1 != (int *)0x0) {
          _memset(piVar1,0,(size_t)_Size);
          return piVar1;
        }
      }
      piVar1 = HeapAlloc(DAT_1000d800,8,(SIZE_T)puVar3);
      if (piVar1 != (int *)0x0) {
        return piVar1;
      }
    }
    if (DAT_1000d3ac == 0) {
      return (int *)0x0;
    }
    iVar2 = FUN_10006204(puVar3);
  } while (iVar2 != 0);
  return (int *)0x0;
}


// ==== FUN_10006d41 @ 10006d41 ====

void FUN_10006d41(void)

{
  FUN_10005306(10);
  FUN_1000760e((DWORD *)0x16);
                    /* WARNING: Subroutine does not return */
  __exit(3);
}


// ==== FUN_10006d58 @ 10006d58 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_10006d58(int param_1)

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
  
  FUN_100062b4(0x19);
  CodePage = FUN_10006f05(param_1);
  if (CodePage != DAT_1000d5b8) {
    if (CodePage != 0) {
      iVar12 = 0;
      pUVar5 = &DAT_1000c9f0;
LAB_10006d95:
      if (*pUVar5 != CodePage) goto code_r0x10006d99;
      local_8 = 0;
      puVar15 = &DAT_1000d6e0;
      for (iVar10 = 0x40; iVar10 != 0; iVar10 = iVar10 + -1) {
        *puVar15 = 0;
        puVar15 = puVar15 + 1;
      }
      iVar12 = iVar12 * 0x30;
      *(undefined1 *)puVar15 = 0;
      pbVar13 = (byte *)(iVar12 + 0x1000ca00);
      do {
        bVar3 = *pbVar13;
        pbVar11 = pbVar13;
        while ((bVar3 != 0 && (bVar3 = pbVar11[1], bVar3 != 0))) {
          uVar8 = (uint)*pbVar11;
          if (uVar8 <= bVar3) {
            bVar4 = (&DAT_1000c9e8)[local_8];
            do {
              pbVar2 = (byte *)((int)&DAT_1000d6e0 + uVar8 + 1);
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
      _DAT_1000d5cc = 1;
      DAT_1000d5b8 = CodePage;
      DAT_1000d7e4 = FUN_10006f4f(CodePage);
      DAT_1000d5c0 = *(undefined4 *)(iVar12 + 0x1000c9f4);
      DAT_1000d5c4 = *(undefined4 *)(iVar12 + 0x1000c9f8);
      DAT_1000d5c8 = *(undefined4 *)(iVar12 + 0x1000c9fc);
      goto LAB_10006ee9;
    }
    goto LAB_10006ee4;
  }
  goto LAB_10006d7f;
code_r0x10006d99:
  pUVar5 = pUVar5 + 0xc;
  iVar12 = iVar12 + 1;
  if (0x1000cadf < (int)pUVar5) goto code_r0x10006da4;
  goto LAB_10006d95;
code_r0x10006da4:
  BVar6 = GetCPInfo(CodePage,&local_1c);
  uVar8 = 1;
  if (BVar6 == 1) {
    DAT_1000d7e4 = 0;
    puVar15 = &DAT_1000d6e0;
    for (iVar12 = 0x40; iVar12 != 0; iVar12 = iVar12 + -1) {
      *puVar15 = 0;
      puVar15 = puVar15 + 1;
    }
    *(undefined1 *)puVar15 = 0;
    if (local_1c.MaxCharSize < 2) {
      _DAT_1000d5cc = 0;
      DAT_1000d5b8 = CodePage;
    }
    else {
      DAT_1000d5b8 = CodePage;
      if (local_1c.LeadByte[0] != '\0') {
        pBVar9 = local_1c.LeadByte + 1;
        do {
          bVar3 = *pBVar9;
          if (bVar3 == 0) break;
          for (uVar7 = (uint)pBVar9[-1]; uVar7 <= bVar3; uVar7 = uVar7 + 1) {
            pbVar13 = (byte *)((int)&DAT_1000d6e0 + uVar7 + 1);
            *pbVar13 = *pbVar13 | 4;
          }
          pBVar1 = pBVar9 + 1;
          pBVar9 = pBVar9 + 2;
        } while (*pBVar1 != 0);
      }
      do {
        pbVar13 = (byte *)((int)&DAT_1000d6e0 + uVar8 + 1);
        *pbVar13 = *pbVar13 | 8;
        uVar8 = uVar8 + 1;
      } while (uVar8 < 0xff);
      DAT_1000d7e4 = FUN_10006f4f(CodePage);
      _DAT_1000d5cc = 1;
    }
    DAT_1000d5c0 = 0;
    DAT_1000d5c4 = 0;
    DAT_1000d5c8 = 0;
  }
  else {
    if (DAT_1000d41c == 0) {
      uVar14 = 0xffffffff;
      goto LAB_10006ef6;
    }
LAB_10006ee4:
    FUN_10006f82();
  }
LAB_10006ee9:
  FUN_10006fab();
LAB_10006d7f:
  uVar14 = 0;
LAB_10006ef6:
  FUN_10006315(0x19);
  return uVar14;
}


// ==== FUN_10006f05 @ 10006f05 ====

int __cdecl FUN_10006f05(int param_1)

{
  int iVar1;
  bool bVar2;
  
  if (param_1 == -2) {
    DAT_1000d41c = 1;
                    /* WARNING: Could not recover jumptable at 0x10006f1f. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetOEMCP();
    return iVar1;
  }
  if (param_1 == -3) {
    DAT_1000d41c = 1;
                    /* WARNING: Could not recover jumptable at 0x10006f34. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetACP();
    return iVar1;
  }
  bVar2 = param_1 == -4;
  if (bVar2) {
    param_1 = DAT_1000d468;
  }
  DAT_1000d41c = (uint)bVar2;
  return param_1;
}


// ==== FUN_10006f4f @ 10006f4f ====

undefined4 __cdecl FUN_10006f4f(int param_1)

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


// ==== FUN_10006f82 @ 10006f82 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10006f82(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  puVar2 = &DAT_1000d6e0;
  for (iVar1 = 0x40; iVar1 != 0; iVar1 = iVar1 + -1) {
    *puVar2 = 0;
    puVar2 = puVar2 + 1;
  }
  *(undefined1 *)puVar2 = 0;
  DAT_1000d5b8 = 0;
  _DAT_1000d5cc = 0;
  DAT_1000d7e4 = 0;
  DAT_1000d5c0 = 0;
  DAT_1000d5c4 = 0;
  DAT_1000d5c8 = 0;
  return;
}


// ==== FUN_10006fab @ 10006fab ====

void FUN_10006fab(void)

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
  
  BVar2 = GetCPInfo(DAT_1000d5b8,&local_18);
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
    FUN_100077cd(1,local_118,0x100,local_518,DAT_1000d5b8,DAT_1000d7e4,0);
    FUN_10007916(DAT_1000d7e4,0x100,local_118,0x100,local_218,0x100,DAT_1000d5b8,0);
    FUN_10007916(DAT_1000d7e4,0x200,local_118,0x100,local_318,0x100,DAT_1000d5b8,0);
    uVar3 = 0;
    puVar7 = local_518;
    do {
      if ((*puVar7 & 1) == 0) {
        if ((*puVar7 & 2) != 0) {
          pbVar1 = (byte *)((int)&DAT_1000d6e0 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          uVar8 = *(undefined1 *)((int)local_318 + uVar3);
          goto LAB_100070b7;
        }
        (&DAT_1000d5e0)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_1000d6e0 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        uVar8 = *(undefined1 *)((int)local_218 + uVar3);
LAB_100070b7:
        (&DAT_1000d5e0)[uVar3] = uVar8;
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
          pbVar1 = (byte *)((int)&DAT_1000d6e0 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          cVar4 = (char)uVar3 + -0x20;
          goto LAB_10007101;
        }
        (&DAT_1000d5e0)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_1000d6e0 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        cVar4 = (char)uVar3 + ' ';
LAB_10007101:
        (&DAT_1000d5e0)[uVar3] = cVar4;
      }
      uVar3 = uVar3 + 1;
    } while (uVar3 < 0x100);
  }
  return;
}


// ==== FUN_10007130 @ 10007130 ====

void FUN_10007130(void)

{
  if (DAT_1000d928 == 0) {
    FUN_10006d58(-3);
    DAT_1000d928 = 1;
  }
  return;
}


// ==== FUN_10007150 @ 10007150 ====

undefined4 * __cdecl FUN_10007150(undefined4 *param_1,undefined4 *param_2,uint param_3)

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
          goto switchD_10007307_caseD_2;
        case 3:
          goto switchD_10007307_caseD_3;
        }
        goto switchD_10007307_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_10007307_caseD_0;
      case 1:
        goto switchD_10007307_caseD_1;
      case 2:
        goto switchD_10007307_caseD_2;
      case 3:
        goto switchD_10007307_caseD_3;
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
              goto switchD_10007307_caseD_2;
            case 3:
              goto switchD_10007307_caseD_3;
            }
            goto switchD_10007307_caseD_1;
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
              goto switchD_10007307_caseD_2;
            case 3:
              goto switchD_10007307_caseD_3;
            }
            goto switchD_10007307_caseD_1;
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
              goto switchD_10007307_caseD_2;
            case 3:
              goto switchD_10007307_caseD_3;
            }
            goto switchD_10007307_caseD_1;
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
switchD_10007307_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_10007307_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_10007307_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_10007307_caseD_0:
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
        goto switchD_10007185_caseD_2;
      case 3:
        goto switchD_10007185_caseD_3;
      }
      goto switchD_10007185_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_10007185_caseD_0;
    case 1:
      goto switchD_10007185_caseD_1;
    case 2:
      goto switchD_10007185_caseD_2;
    case 3:
      goto switchD_10007185_caseD_3;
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
            goto switchD_10007185_caseD_2;
          case 3:
            goto switchD_10007185_caseD_3;
          }
          goto switchD_10007185_caseD_1;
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
            goto switchD_10007185_caseD_2;
          case 3:
            goto switchD_10007185_caseD_3;
          }
          goto switchD_10007185_caseD_1;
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
            goto switchD_10007185_caseD_2;
          case 3:
            goto switchD_10007185_caseD_3;
          }
          goto switchD_10007185_caseD_1;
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
switchD_10007185_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_10007185_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_10007185_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_10007185_caseD_0:
  return param_1;
}


// ==== FUN_10007485 @ 10007485 ====

int __cdecl FUN_10007485(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  HMODULE hModule;
  int iVar1;
  
  iVar1 = 0;
  if (DAT_1000d420 == (FARPROC)0x0) {
    hModule = LoadLibraryA("user32.dll");
    if (hModule != (HMODULE)0x0) {
      DAT_1000d420 = GetProcAddress(hModule,"MessageBoxA");
      if (DAT_1000d420 != (FARPROC)0x0) {
        DAT_1000d424 = GetProcAddress(hModule,"GetActiveWindow");
        DAT_1000d428 = GetProcAddress(hModule,"GetLastActivePopup");
        goto LAB_100074d4;
      }
    }
    iVar1 = 0;
  }
  else {
LAB_100074d4:
    if (DAT_1000d424 != (FARPROC)0x0) {
      iVar1 = (*DAT_1000d424)();
      if ((iVar1 != 0) && (DAT_1000d428 != (FARPROC)0x0)) {
        iVar1 = (*DAT_1000d428)(iVar1);
      }
    }
    iVar1 = (*DAT_1000d420)(iVar1,param_1,param_2,param_3);
  }
  return iVar1;
}


// ==== _strncpy @ 10007510 ====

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
        goto joined_r0x1000754e;
      }
    }
    do {
      if (((uint)puVar5 & 3) == 0) {
        uVar4 = _Count >> 2;
        cVar3 = '\0';
        if (uVar4 == 0) goto LAB_1000758b;
        goto LAB_100075f9;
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
joined_r0x100075f5:
          while( true ) {
            uVar4 = uVar4 - 1;
            puVar5 = puVar5 + 1;
            if (uVar4 == 0) break;
LAB_100075f9:
            *puVar5 = 0;
          }
          cVar3 = '\0';
          _Count = _Count & 3;
          if (_Count != 0) goto LAB_1000758b;
          return _Dest;
        }
        if ((char)(uVar2 >> 8) == '\0') {
          *puVar5 = uVar2 & 0xff;
          goto joined_r0x100075f5;
        }
        if ((uVar2 & 0xff0000) == 0) {
          *puVar5 = uVar2 & 0xffff;
          goto joined_r0x100075f5;
        }
        if ((uVar2 & 0xff000000) == 0) {
          *puVar5 = uVar2;
          goto joined_r0x100075f5;
        }
      }
      *puVar5 = uVar2;
      puVar5 = puVar5 + 1;
      uVar4 = uVar4 - 1;
joined_r0x1000754e:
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
LAB_1000758b:
        *(char *)puVar5 = cVar3;
        puVar5 = (uint *)((int)puVar5 + 1);
      }
      return _Dest;
    }
    _Count = _Count - 1;
  } while (_Count != 0);
  return _Dest;
}


// ==== FUN_1000760e @ 1000760e ====

undefined4 __cdecl FUN_1000760e(DWORD *param_1)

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
    puVar7 = &DAT_1000d42c;
    pcVar6 = DAT_1000d42c;
LAB_10007694:
    bVar1 = true;
    FUN_100062b4(1);
    pDVar2 = param_1;
  }
  else {
    if (((param_1 != (DWORD *)0x4) && (param_1 != (DWORD *)0x8)) && (param_1 != (DWORD *)0xb)) {
      if (param_1 == (DWORD *)0xf) {
        puVar7 = &DAT_1000d438;
        pcVar6 = DAT_1000d438;
      }
      else if (param_1 == (DWORD *)0x15) {
        puVar7 = &DAT_1000d430;
        pcVar6 = DAT_1000d430;
      }
      else {
        if (param_1 != (DWORD *)0x16) {
          return 0xffffffff;
        }
        puVar7 = &DAT_1000d434;
        pcVar6 = DAT_1000d434;
      }
      goto LAB_10007694;
    }
    pDVar2 = FUN_10004811();
    uVar3 = FUN_10007790((int)param_1,pDVar2[0x14]);
    puVar7 = (undefined4 *)(uVar3 + 8);
    pcVar6 = (code *)*puVar7;
  }
  if (pcVar6 == (code *)0x1) {
    if (!bVar1) {
      return 0;
    }
    FUN_10006315(1);
    return 0;
  }
  if (pcVar6 == (code *)0x0) {
    if (bVar1) {
      FUN_10006315(1);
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
      goto LAB_10007708;
    }
  }
  else {
LAB_10007708:
    if (param_1 == (DWORD *)0x8) {
      if (DAT_1000c9d8 < DAT_1000c9dc + DAT_1000c9d8) {
        iVar4 = DAT_1000c9d8 * 0xc;
        iVar5 = DAT_1000c9d8;
        do {
          iVar4 = iVar4 + 0xc;
          *(undefined4 *)((pDVar2[0x14] - 4) + iVar4) = 0;
          iVar5 = iVar5 + 1;
        } while (iVar5 < DAT_1000c9dc + DAT_1000c9d8);
      }
      goto LAB_10007746;
    }
  }
  *puVar7 = 0;
LAB_10007746:
  if (bVar1) {
    FUN_10006315(1);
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


// ==== FUN_10007790 @ 10007790 ====

uint __cdecl FUN_10007790(int param_1,uint param_2)

{
  int *piVar1;
  uint uVar2;
  uint uVar3;
  
  uVar2 = param_2;
  if (*(int *)(param_2 + 4) != param_1) {
    uVar3 = param_2;
    do {
      uVar2 = uVar3 + 0xc;
      if (param_2 + DAT_1000c9e4 * 0xc <= uVar2) break;
      piVar1 = (int *)(uVar3 + 0x10);
      uVar3 = uVar2;
    } while (*piVar1 != param_1);
  }
  if ((param_2 + DAT_1000c9e4 * 0xc <= uVar2) || (*(int *)(uVar2 + 4) != param_1)) {
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_100077cd @ 100077cd ====

BOOL __cdecl
FUN_100077cd(DWORD param_1,LPCSTR param_2,int param_3,LPWORD param_4,UINT param_5,LCID param_6,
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
  puStack_c = &DAT_10009650;
  pcStack_10 = FUN_100049d8;
  local_14 = ExceptionList;
  local_1c = &stack0xffffffc8;
  iVar3 = DAT_1000d440;
  ExceptionList = &local_14;
  puVar1 = &stack0xffffffc8;
  if (DAT_1000d440 == 0) {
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
  DAT_1000d440 = iVar3;
  if (DAT_1000d440 != 2) {
    if (DAT_1000d440 == 1) {
      if (param_5 == 0) {
        param_5 = DAT_1000d468;
      }
      iVar3 = MultiByteToWideChar(param_5,(-(uint)(param_7 != 0) & 8) + 1,param_2,param_3,
                                  (LPWSTR)0x0,0);
      if (iVar3 != 0) {
        local_8 = 0;
        FUN_10008470();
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
    param_6 = DAT_1000d458;
  }
  BVar2 = GetStringTypeA(param_6,param_1,param_2,param_3,param_4);
  ExceptionList = local_14;
  return BVar2;
}


// ==== FUN_100078c6 @ 100078c6 ====

undefined4 FUN_100078c6(void)

{
  return 1;
}


// ==== FUN_100078ca @ 100078ca ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */
/* WARNING: Removing unreachable block (ram,0x100078d9) */
/* WARNING: Removing unreachable block (ram,0x100078f2) */

undefined4 FUN_100078ca(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_10007916 @ 10007916 ====

int __cdecl
FUN_10007916(LCID param_1,uint param_2,char *param_3,int param_4,LPWSTR param_5,int param_6,
            UINT param_7,int param_8)

{
  int iVar1;
  int iVar2;
  void *local_14;
  code *pcStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_10009660;
  pcStack_10 = FUN_100049d8;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  if (DAT_1000d470 == 0) {
    ExceptionList = &local_14;
    iVar1 = LCMapStringW(0,0x100,L"",1,(LPWSTR)0x0,0);
    if (iVar1 == 0) {
      iVar1 = LCMapStringA(0,0x100,"",1,(LPSTR)0x0,0);
      if (iVar1 == 0) {
        ExceptionList = local_14;
        return 0;
      }
      DAT_1000d470 = 2;
    }
    else {
      DAT_1000d470 = 1;
    }
  }
  if (0 < param_4) {
    param_4 = FUN_10007b3a(param_3,param_4);
  }
  if (DAT_1000d470 == 2) {
    iVar1 = LCMapStringA(param_1,param_2,param_3,param_4,(LPSTR)param_5,param_6);
    ExceptionList = local_14;
    return iVar1;
  }
  if (DAT_1000d470 == 1) {
    if (param_7 == 0) {
      param_7 = DAT_1000d468;
    }
    iVar1 = MultiByteToWideChar(param_7,(-(uint)(param_8 != 0) & 8) + 1,param_3,param_4,(LPWSTR)0x0,
                                0);
    if (iVar1 != 0) {
      local_8 = 0;
      FUN_10008470();
      local_8 = 0xffffffff;
      if ((&stack0x00000000 != (undefined1 *)0x3c) &&
         (iVar2 = MultiByteToWideChar(param_7,1,param_3,param_4,(LPWSTR)&stack0xffffffc4,iVar1),
         iVar2 != 0)) {
        iVar2 = LCMapStringW(param_1,param_2,(LPCWSTR)&stack0xffffffc4,iVar1,(LPWSTR)0x0,0);
        if (iVar2 != 0) {
          if ((param_2 & 0x400) == 0) {
            local_8 = 1;
            FUN_10008470();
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


// ==== FUN_10007a26 @ 10007a26 ====

undefined4 FUN_10007a26(void)

{
  return 1;
}


// ==== FUN_10007a2a @ 10007a2a ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */

int FUN_10007a2a(void)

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
    *(undefined4 *)(iVar2 + -0x1c) = 0x10007a53;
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
      *(undefined4 *)(puVar4 + -0x1c) = 0x10007a69;
      iVar2 = LCMapStringW(*(LCID *)(puVar4 + -0x18),*(DWORD *)(puVar4 + -0x14),
                           *(LPCWSTR *)(puVar4 + -0x10),*(int *)(puVar4 + -0xc),
                           *(LPWSTR *)(puVar4 + -8),*(int *)(puVar4 + -4));
      *(int *)(unaff_EBP + -0x28) = iVar2;
      if (iVar2 != 0) {
        if ((*(byte *)(unaff_EBP + 0xd) & 4) == 0) {
          *(undefined4 *)(unaff_EBP + -4) = 1;
          *(undefined4 *)(puVar5 + -4) = 0x10007acc;
          FUN_10008470();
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
            *(undefined4 *)(puVar5 + -0x1c) = 0x10007b04;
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
              *(undefined4 *)(puVar6 + -0x24) = 0x10007b29;
              iVar2 = WideCharToMultiByte(*(UINT *)(puVar6 + -0x20),*(DWORD *)(puVar6 + -0x1c),
                                          *(LPCWSTR *)(puVar6 + -0x18),*(int *)(puVar6 + -0x14),
                                          *(LPSTR *)(puVar6 + -0x10),*(int *)(puVar6 + -0xc),
                                          *(LPCSTR *)(puVar6 + -8),*(LPBOOL *)(puVar6 + -4));
              iVar3 = iVar2;
              goto joined_r0x10007b2d;
            }
          }
        }
        else {
          if (*(int *)(unaff_EBP + 0x1c) == 0) goto LAB_10007aa6;
          if (iVar2 <= *(int *)(unaff_EBP + 0x1c)) {
            *(undefined4 *)(puVar5 + -4) = *(undefined4 *)(unaff_EBP + 0x1c);
            *(undefined4 *)(puVar5 + -8) = *(undefined4 *)(unaff_EBP + 0x18);
            *(undefined4 *)(puVar5 + -0xc) = uVar1;
            *(undefined4 *)(puVar5 + -0x10) = *(undefined4 *)(unaff_EBP + -0x24);
            *(undefined4 *)(puVar5 + -0x14) = *(undefined4 *)(unaff_EBP + 0xc);
            *(undefined4 *)(puVar5 + -0x18) = *(undefined4 *)(unaff_EBP + 8);
            *(undefined4 *)(puVar5 + -0x1c) = 0x10007a9c;
            iVar3 = LCMapStringW(*(LCID *)(puVar5 + -0x18),*(DWORD *)(puVar5 + -0x14),
                                 *(LPCWSTR *)(puVar5 + -0x10),*(int *)(puVar5 + -0xc),
                                 *(LPWSTR *)(puVar5 + -8),*(int *)(puVar5 + -4));
joined_r0x10007b2d:
            if (iVar3 != 0) goto LAB_10007aa6;
          }
        }
      }
    }
  }
  iVar2 = 0;
LAB_10007aa6:
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return iVar2;
}


// ==== FUN_10007ada @ 10007ada ====

undefined4 FUN_10007ada(void)

{
  return 1;
}


// ==== FUN_10007ade @ 10007ade ====

/* WARNING: Stack frame is not setup normally: Input value of stackpointer is not used */
/* WARNING: Removing unreachable block (ram,0x10007af0) */
/* WARNING: Removing unreachable block (ram,0x10007b08) */
/* WARNING: Removing unreachable block (ram,0x10007b13) */
/* WARNING: Removing unreachable block (ram,0x10007b0f) */
/* WARNING: Removing unreachable block (ram,0x10007b19) */
/* WARNING: Removing unreachable block (ram,0x10007b33) */

undefined4 FUN_10007ade(void)

{
  int unaff_EBP;
  
  *(undefined4 *)(unaff_EBP + -4) = 0xffffffff;
  ExceptionList = *(void **)(unaff_EBP + -0x10);
  return 0;
}


// ==== FUN_10007b3a @ 10007b3a ====

int __cdecl FUN_10007b3a(char *param_1,int param_2)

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


// ==== FUN_10007b65 @ 10007b65 ====

undefined4 __cdecl FUN_10007b65(uint param_1,uint param_2,uint *param_3)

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


// ==== ___add_12 @ 10007b86 ====

/* Library Function - Single Match
    ___add_12
   
   Library: Visual Studio 2003 Release */

void __cdecl ___add_12(uint *param_1,uint *param_2)

{
  int iVar1;
  
  iVar1 = FUN_10007b65(*param_1,*param_2,param_1);
  if (iVar1 != 0) {
    iVar1 = FUN_10007b65(param_1[1],1,param_1 + 1);
    if (iVar1 != 0) {
      param_1[2] = param_1[2] + 1;
    }
  }
  iVar1 = FUN_10007b65(param_1[1],param_2[1],param_1 + 1);
  if (iVar1 != 0) {
    param_1[2] = param_1[2] + 1;
  }
  FUN_10007b65(param_1[2],param_2[2],param_1 + 2);
  return;
}


// ==== FUN_10007be4 @ 10007be4 ====

void __cdecl FUN_10007be4(uint *param_1)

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


// ==== FUN_10007c12 @ 10007c12 ====

void __cdecl FUN_10007c12(uint *param_1)

{
  uint uVar1;
  
  uVar1 = param_1[1];
  param_1[1] = uVar1 >> 1 | param_1[2] << 0x1f;
  param_1[2] = param_1[2] >> 1;
  *param_1 = *param_1 >> 1 | uVar1 << 0x1f;
  return;
}


// ==== FUN_10007c3f @ 10007c3f ====

void __cdecl FUN_10007c3f(char *param_1,int param_2,uint *param_3)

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
      FUN_10007be4(puVar1);
      FUN_10007be4(puVar1);
      ___add_12(puVar1,&local_14);
      FUN_10007be4(puVar1);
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
    FUN_10007be4(puVar1);
    local_8 = local_8 + 0xffff;
  }
  *(undefined2 *)((int)puVar1 + 10) = (undefined2)local_8;
  return;
}


// ==== FUN_10007d06 @ 10007d06 ====

undefined4 __thiscall
FUN_10007d06(void *this,ushort *param_1,int *param_2,byte *param_3,int param_4,int param_5,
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
LAB_10007d5d:
  local_14 = iVar5;
  pbVar7 = pbVar8;
  iVar5 = 1;
  bVar6 = *pbVar7;
  pbVar8 = pbVar7 + 1;
  iVar2 = local_14;
  switch(iVar9) {
  case 0:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) {
LAB_10007d7a:
      local_14 = iVar2;
      iVar9 = 3;
      goto LAB_10007f9f;
    }
    if (bVar6 == DAT_1000c644) goto LAB_10007d89;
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
      if (bVar6 != 0x30) goto LAB_10008079;
    }
    goto LAB_10007d5d;
  case 1:
    local_14 = 1;
    if (('0' < (char)bVar6) && (iVar2 = iVar5, (char)bVar6 < ':')) goto LAB_10007d7a;
    iVar9 = iVar1;
    if (bVar6 != DAT_1000c644) {
      iVar9 = iVar5;
      if ((bVar6 == 0x2b) || (iVar9 = local_14, bVar6 == 0x2d)) goto LAB_10007e0e;
      iVar9 = iVar5;
      local_14 = iVar5;
      if (bVar6 != 0x30) goto LAB_10007de7;
    }
    goto LAB_10007d5d;
  case 2:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) goto LAB_10007d7a;
    if (bVar6 == DAT_1000c644) {
LAB_10007d89:
      iVar9 = 5;
      iVar5 = local_14;
    }
    else {
      iVar9 = iVar5;
      pbVar7 = param_3;
      iVar5 = local_14;
      if (bVar6 != 0x30) goto LAB_1000807e;
    }
    goto LAB_10007d5d;
  case 3:
    local_14 = iVar5;
    while( true ) {
      if (DAT_1000c640 < 2) {
        uVar3 = (byte)PTR_DAT_1000c64c[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_1000c64c;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_100055bf(this,(uint)bVar6,4);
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
    if (bVar6 != DAT_1000c644) goto LAB_10007efb;
    goto LAB_10007d5d;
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
      if (DAT_1000c640 < 2) {
        uVar3 = (byte)PTR_DAT_1000c64c[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_1000c64c;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_100055bf(this,(uint)bVar6,4);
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
LAB_10007efb:
    iVar9 = local_14;
    if ((bVar6 == 0x2b) || (bVar6 == 0x2d)) {
LAB_10007e0e:
      local_14 = iVar9;
      iVar9 = 0xb;
      pbVar8 = pbVar8 + -1;
      iVar5 = local_14;
    }
    else {
LAB_10007de7:
      if (((char)bVar6 < 'D') ||
         (('E' < (char)bVar6 && (((char)bVar6 < 'd' || ('e' < (char)bVar6)))))) goto LAB_10008079;
      iVar9 = 6;
      iVar5 = local_14;
    }
    goto LAB_10007d5d;
  case 5:
    local_28 = iVar5;
    if (DAT_1000c640 < 2) {
      uVar3 = (byte)PTR_DAT_1000c64c[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_1000c64c;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_100055bf(this,(uint)bVar6,4);
      this = pbVar7;
    }
    iVar9 = iVar1;
    pbVar7 = param_3;
    if (uVar3 != 0) goto LAB_10007f9f;
    goto LAB_1000807e;
  case 6:
    pbVar7 = pbVar7 + -1;
    this = pbVar7;
    param_3 = pbVar7;
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      if (bVar6 == 0x2b) goto LAB_10007fd4;
      if (bVar6 == 0x2d) goto LAB_10007fc8;
      if (bVar6 != 0x30) goto LAB_1000807e;
LAB_10007f6d:
      iVar9 = 8;
      iVar5 = local_14;
      goto LAB_10007d5d;
    }
    break;
  case 7:
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      pbVar7 = param_3;
      if (bVar6 == 0x30) goto LAB_10007f6d;
      goto LAB_1000807e;
    }
    break;
  case 8:
    local_24 = 1;
    while (bVar6 == 0x30) {
      bVar6 = *pbVar8;
      pbVar8 = pbVar8 + 1;
    }
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) goto LAB_10008079;
    break;
  case 9:
    local_24 = 1;
    pbVar7 = (byte *)0x0;
    goto LAB_10007fff;
  default:
    goto switchD_10007d69_caseD_a;
  case 0xb:
    if (param_7 != 0) {
      if (bVar6 == 0x2b) {
LAB_10007fd4:
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      else {
        param_3 = pbVar7;
        if (bVar6 != 0x2d) goto LAB_1000807e;
LAB_10007fc8:
        local_1c = -1;
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      goto LAB_10007d5d;
    }
    iVar9 = 10;
    pbVar8 = pbVar7;
switchD_10007d69_caseD_a:
    pbVar7 = pbVar8;
    iVar5 = local_14;
    if (iVar9 != 10) goto LAB_10007d5d;
    goto LAB_1000807e;
  }
  iVar9 = 9;
LAB_10007f9f:
  pbVar8 = pbVar8 + -1;
  iVar5 = local_14;
  goto LAB_10007d5d;
LAB_10007fff:
  if (DAT_1000c640 < 2) {
    uVar3 = (byte)PTR_DAT_1000c64c[(uint)bVar6 * 2] & 4;
    this = PTR_DAT_1000c64c;
  }
  else {
    pbVar10 = (byte *)0x4;
    uVar3 = FUN_100055bf(this,(uint)bVar6,4);
    this = pbVar10;
  }
  if (uVar3 == 0) goto LAB_10008049;
  this = (void *)(int)(char)bVar6;
  pbVar7 = (byte *)((int)this + (int)pbVar7 * 10 + -0x30);
  if (0x1450 < (int)pbVar7) goto LAB_10008041;
  bVar6 = *pbVar8;
  pbVar8 = pbVar8 + 1;
  goto LAB_10007fff;
LAB_10008041:
  pbVar7 = (byte *)0x1451;
LAB_10008049:
  while( true ) {
    local_20 = pbVar7;
    if (DAT_1000c640 < 2) {
      uVar3 = (byte)PTR_DAT_1000c64c[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_1000c64c;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_100055bf(this,(uint)bVar6,4);
      this = pbVar7;
    }
    if (uVar3 == 0) break;
    bVar6 = *pbVar8;
    pbVar8 = pbVar8 + 1;
    pbVar7 = local_20;
  }
LAB_10008079:
  pbVar7 = pbVar8 + -1;
LAB_1000807e:
  *param_2 = (int)pbVar7;
  if (local_14 == 0) {
    local_44 = 0;
    local_3a = 0;
    local_3e = (byte *)0x0;
    param_3 = (byte *)0x0;
    local_18 = 4;
    goto LAB_1000818c;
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
    FUN_10007c3f(local_60,local_8,(uint *)&local_44);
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
        FUN_1000877a((int *)&local_44,(uint)pbVar8,param_4);
        param_3 = (byte *)CONCAT22(uStack_40,uStack_42);
        goto LAB_10008111;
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
LAB_10008111:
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
LAB_1000818c:
  *(byte **)(param_1 + 3) = local_3e;
  *(byte **)(param_1 + 1) = param_3;
  param_1[5] = local_3a | (ushort)local_2c;
  *param_1 = local_44;
  return local_18;
}


// ==== FUN_100081d7 @ 100081d7 ====

undefined4 __cdecl
FUN_100081d7(uint param_1,uint param_2,uint param_3,int param_4,byte param_5,short *param_6)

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
          if ((param_2 != 0x80000000) || (param_1 != 0)) goto LAB_100082cc;
          pcVar11 = "1#INF";
        }
        else {
          if (param_1 != 0) {
LAB_100082cc:
            pcVar11 = "1#QNAN";
            goto LAB_100082d1;
          }
          pcVar11 = "1#IND";
        }
        FUN_10005cf0((uint *)(param_6 + 2),(uint *)pcVar11);
        *(undefined1 *)((int)psVar3 + 3) = 5;
      }
      else {
        pcVar11 = "1#SNAN";
LAB_100082d1:
        FUN_10005cf0((uint *)(param_6 + 2),(uint *)pcVar11);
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
    FUN_1000877a((int *)&local_14,-(int)sVar8,1);
    if (0x3ffe < CONCAT11(cStack_9,local_a)) {
      sVar8 = sVar8 + 1;
      FUN_1000855a((int *)&local_14,(int *)&local_20);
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
        FUN_10007be4((uint *)&local_14);
        param_6 = (short *)((int)param_6 + -1);
      } while (param_6 != (short *)0x0);
      if (iVar9 < 0) {
        param_6 = (short *)0x0;
        for (uVar5 = -iVar9 & 0xff; uVar5 != 0; uVar5 = uVar5 - 1) {
          FUN_10007c12((uint *)&local_14);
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
          FUN_10007be4((uint *)&local_14);
          FUN_10007be4((uint *)&local_14);
          ___add_12((uint *)&local_14,&param_1);
          FUN_10007be4((uint *)&local_14);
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
            if (psVar1 <= psVar7) goto LAB_10008429;
            break;
          }
          *(char *)psVar7 = '0';
        }
        psVar7 = (short *)((int)psVar7 + 1);
        *psVar3 = *psVar3 + 1;
LAB_10008429:
        *(char *)psVar7 = (char)*psVar7 + '\x01';
LAB_1000842b:
        cVar4 = ((char)psVar7 - (char)psVar3) + -3;
        *(char *)((int)psVar3 + 3) = cVar4;
        *(undefined1 *)(cVar4 + 4 + (int)psVar3) = 0;
        return local_8;
      }
      for (; psVar1 <= psVar7; psVar7 = (short *)((int)psVar7 + -1)) {
        if ((char)*psVar7 != '0') {
          if (psVar1 <= psVar7) goto LAB_1000842b;
          break;
        }
      }
      *psVar3 = 0;
      *(undefined1 *)(psVar3 + 1) = 0x20;
      *(undefined1 *)((int)psVar3 + 3) = 1;
      *(char *)psVar1 = '0';
      goto LAB_10008461;
    }
  }
  *psVar3 = 0;
  *(undefined1 *)(psVar3 + 1) = 0x20;
  *(undefined1 *)((int)psVar3 + 3) = 1;
  *(undefined1 *)(psVar3 + 2) = 0x30;
LAB_10008461:
  *(undefined1 *)((int)psVar3 + 5) = 0;
  return 1;
}


// ==== FUN_10008470 @ 10008470 ====

/* WARNING: Unable to track spacebase fully for stack */

void FUN_10008470(void)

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


// ==== FUN_100084a0 @ 100084a0 ====

int __cdecl FUN_100084a0(byte *param_1,byte *param_2)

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


// ==== _strncmp @ 100084e0 ====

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


// ==== FUN_10008520 @ 10008520 ====

byte * __cdecl FUN_10008520(byte *param_1,byte *param_2)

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


// ==== FUN_1000855a @ 1000855a ====

void __cdecl FUN_1000855a(int *param_1,int *param_2)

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
LAB_100085fd:
      piVar4[2] = 0;
      piVar4[1] = 0;
      *piVar4 = 0;
      return;
    }
    if (((uVar6 != 0) || (piVar1 = (int *)((int)piVar1 + 1), (param_1[2] & 0x7fffffffU) != 0)) ||
       ((uVar6 = 0, param_1[1] != 0 || (*param_1 != 0)))) {
      param_1 = piVar1;
      if (((uVar9 == 0) && (param_1 = (int *)((int)param_1 + 1), (param_2[2] & 0x7fffffffU) == 0))
         && ((param_2[1] == 0 && (*param_2 == 0)))) goto LAB_100085fd;
      local_14 = 0;
      local_8 = &local_24;
      param_2 = (int *)0x5;
      do {
        if (0 < (int)param_2) {
          local_c = (ushort *)(local_14 * 2 + (int)piVar4);
          local_10 = (ushort *)(piVar5 + 2);
          local_1c = param_2;
          do {
            iVar8 = FUN_10007b65(*(uint *)(local_8 + -2),(uint)*local_c * (uint)*local_10,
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
LAB_100086b1:
        param_1._0_2_ = (ushort)param_1 - 1;
        if ((short)(ushort)param_1 < 0) {
          iVar8 = -(int)(short)(ushort)param_1;
          param_1._0_2_ = (ushort)param_1 + (short)iVar8;
          do {
            if ((local_28 & 1) != 0) {
              local_18 = local_18 + 1;
            }
            FUN_10007c12((uint *)&local_28);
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
          FUN_10007be4((uint *)&local_28);
          param_1 = (int *)((int)param_1 + 0xffff);
        } while (0 < (short)(ushort)param_1);
        if ((short)(ushort)param_1 < 1) goto LAB_100086b1;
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
      if (0x7ffe < (ushort)param_1) goto LAB_1000875a;
      uVar6 = (ushort)param_1 | uVar11;
      *(undefined2 *)piVar4 = uStack_26;
      *(uint *)((int)piVar4 + 2) = CONCAT22(uStack_22,local_24);
      *(uint *)((int)piVar4 + 6) = CONCAT13(bStack_1d,CONCAT12(uStack_1e,local_20));
    }
    *(ushort *)((int)piVar4 + 10) = uVar6;
  }
  else {
LAB_1000875a:
    piVar4[1] = 0;
    *piVar4 = 0;
    piVar4[2] = (-(uint)(uVar11 != 0) & 0x80000000) + 0x7fff8000;
  }
  return;
}


// ==== FUN_1000877a @ 1000877a ====

void __cdecl FUN_1000877a(int *param_1,uint param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  undefined **ppuVar3;
  undefined **ppuVar4;
  undefined2 local_10;
  undefined4 local_e;
  undefined2 uStack_a;
  undefined *puStack_8;
  
  ppuVar3 = &PTR_DAT_1000ce00;
  if (param_2 != 0) {
    if ((int)param_2 < 0) {
      param_2 = -param_2;
      ppuVar3 = (undefined **)0x1000cf60;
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
        FUN_1000855a(param_1,(int *)ppuVar4);
      }
    }
  }
  return;
}


// ==== FUN_10008800 @ 10008800 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

uint __thiscall FUN_10008800(void *this,byte *param_1,byte *param_2)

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
  
  iVar2 = _DAT_1000d5b4;
  if (DAT_1000d458 == 0) {
    bVar5 = 0xff;
    do {
      do {
        cVar6 = '\0';
        if (bVar5 == 0) goto LAB_1000884e;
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
LAB_1000884e:
    uVar7 = (uint)cVar6;
  }
  else {
    LOCK();
    _DAT_1000d5b4 = _DAT_1000d5b4 + 1;
    UNLOCK();
    bVar1 = 0 < DAT_1000d5b0;
    if (bVar1) {
      LOCK();
      UNLOCK();
      _DAT_1000d5b4 = iVar2;
      FUN_100062b4(0x13);
      this = extraout_ECX;
    }
    uVar9 = (uint)bVar1;
    uVar7 = 0xff;
    uVar8 = 0;
    do {
      do {
        if ((char)uVar7 == '\0') goto LAB_100088af;
        bVar5 = *param_2;
        uVar7 = CONCAT31((int3)(uVar7 >> 8),bVar5);
        param_2 = param_2 + 1;
        bVar4 = *param_1;
        uVar8 = CONCAT31((int3)(uVar8 >> 8),bVar4);
        param_1 = param_1 + 1;
      } while (bVar5 == bVar4);
      uVar8 = FUN_100056a3(this,uVar8);
      uVar7 = FUN_100056a3(this_00,uVar7);
      this = extraout_ECX_00;
    } while ((byte)uVar8 == (byte)uVar7);
    uVar8 = (uint)((byte)uVar8 < (byte)uVar7);
    uVar7 = (1 - uVar8) - (uint)(uVar8 != 0);
LAB_100088af:
    if (uVar9 == 0) {
      LOCK();
      _DAT_1000d5b4 = _DAT_1000d5b4 + -1;
      UNLOCK();
    }
    else {
      FUN_10006315(0x13);
    }
  }
  return uVar7;
}


// ==== FUN_100088d0 @ 100088d0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_100088d0(byte *param_1,char *param_2,void *param_3)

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
  
  iVar2 = _DAT_1000d5b4;
  uVar6 = 0;
  if (param_3 != (void *)0x0) {
    if (DAT_1000d458 == 0) {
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
        if (bVar3 != (byte)uVar4) goto LAB_1000892f;
        param_3 = (void *)((int)param_3 + -1);
      } while (param_3 != (void *)0x0);
      uVar6 = 0;
      bVar3 = (byte)(uVar4 >> 8);
      bVar8 = bVar3 < (byte)uVar4;
      if (bVar3 != (byte)uVar4) {
LAB_1000892f:
        uVar6 = 0xffffffff;
        if (!bVar8) {
          uVar6 = 1;
        }
      }
    }
    else {
      LOCK();
      _DAT_1000d5b4 = _DAT_1000d5b4 + 1;
      UNLOCK();
      bVar8 = 0 < DAT_1000d5b0;
      if (bVar8) {
        LOCK();
        UNLOCK();
        _DAT_1000d5b4 = iVar2;
        FUN_100062b4(0x13);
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
        uVar7 = FUN_100056a3(param_3,uVar7);
        uVar5 = FUN_100056a3(this,uVar5);
        bVar8 = uVar5 < uVar7;
        if (uVar5 != uVar7) goto LAB_100089a5;
        param_3 = (void *)((int)param_3 + -1);
      } while (param_3 != (void *)0x0);
      uVar6 = 0;
      bVar8 = uVar5 < uVar7;
      if (uVar5 != uVar7) {
LAB_100089a5:
        uVar6 = 0xffffffff;
        if (!bVar8) {
          uVar6 = 1;
        }
      }
      if (uVar9 == 0) {
        LOCK();
        _DAT_1000d5b4 = _DAT_1000d5b4 + -1;
        UNLOCK();
      }
      else {
        FUN_10006315(0x13);
      }
    }
  }
  return uVar6;
}


// ==== FUN_10008a02 @ 10008a02 ====

int FUN_10008a02(undefined4 param_1,undefined4 param_2,uint param_3,uint param_4,uint param_5,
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


// ==== FUN_10008a71 @ 10008a71 ====

undefined8 FUN_10008a71(undefined4 param_1,uint param_2,uint param_3,uint param_4,int param_5)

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


// ==== FUN_10008ae9 @ 10008ae9 ====

undefined8 __thiscall
FUN_10008ae9(uint param_1,uint param_2,undefined4 param_3,undefined4 param_4,int param_5)

{
  int in_EAX;
  
  return CONCAT44((int)((ulonglong)param_2 * (ulonglong)param_1 >> 0x20) +
                  in_EAX * param_1 + param_2 * param_5,
                  (int)((ulonglong)param_2 * (ulonglong)param_1));
}


// ==== FUN_10008b10 @ 10008b10 ====

int __fastcall FUN_10008b10(undefined4 param_1,int param_2)

{
  return param_2 + -1;
}


// ==== FUN_10008b38 @ 10008b38 ====

uint * __fastcall FUN_10008b38(undefined4 param_1,uint *param_2)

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


// ==== Unwind@10008bf0 @ 10008bf0 ====

void Unwind_10008bf0(void)

{
  int unaff_EBP;
  
  FUN_10003140(*(undefined4 **)(unaff_EBP + -0x18));
  return;
}


// ==== Unwind@10008bf8 @ 10008bf8 ====

void Unwind_10008bf8(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008c01. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 0xcb4));
  return;
}


// ==== Unwind@10008c07 @ 10008c07 ====

void Unwind_10008c07(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008c0a. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@10008c10 @ 10008c10 ====

void Unwind_10008c10(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008c13. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10008c19 @ 10008c19 ====

void Unwind_10008c19(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008c1c. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10008c22 @ 10008c22 ====

void Unwind_10008c22(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008c25. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10008c2b @ 10008c2b ====

void Unwind_10008c2b(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008c2e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10008c34 @ 10008c34 ====

void Unwind_10008c34(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008c37. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10008c3d @ 10008c3d ====

void Unwind_10008c3d(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008c40. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10008c46 @ 10008c46 ====

void Unwind_10008c46(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008c49. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10008c4f @ 10008c4f ====

void Unwind_10008c4f(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008c52. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10008c58 @ 10008c58 ====

void Unwind_10008c58(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008c5b. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10008c61 @ 10008c61 ====

void Unwind_10008c61(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008c64. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== FUN_10008c6a @ 10008c6a ====

void FUN_10008c6a(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008c80 @ 10008c80 ====

void Unwind_10008c80(void)

{
  int unaff_EBP;
  
  FUN_10003140(*(undefined4 **)(unaff_EBP + -0x10));
  return;
}


// ==== FUN_10008c88 @ 10008c88 ====

void FUN_10008c88(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008ca0 @ 10008ca0 ====

void Unwind_10008ca0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008ca3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10008ca9 @ 10008ca9 ====

void FUN_10008ca9(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008cc0 @ 10008cc0 ====

void Unwind_10008cc0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008cc3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10008cc9 @ 10008cc9 ====

void FUN_10008cc9(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008ce0 @ 10008ce0 ====

void Unwind_10008ce0(void)

{
  int unaff_EBP;
  
  FUN_100032c7(*(LPVOID *)(unaff_EBP + -0x28));
  return;
}


// ==== FUN_10008ceb @ 10008ceb ====

void FUN_10008ceb(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008d00 @ 10008d00 ====

void Unwind_10008d00(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008d06. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 4));
  return;
}


// ==== Unwind@10008d0c @ 10008d0c ====

void Unwind_10008d0c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008d12. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 8));
  return;
}


// ==== Unwind@10008d18 @ 10008d18 ====

void Unwind_10008d18(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008d1e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x18) + 0xc));
  return;
}


// ==== Unwind@10008d24 @ 10008d24 ====

void Unwind_10008d24(void)

{
  int unaff_EBP;
  
  FUN_100036a6(*(int *)(unaff_EBP + -0x18) + 0x30,0x14,100,FUN_10002df0);
  return;
}


// ==== Unwind@10008d3a @ 10008d3a ====

void Unwind_10008d3a(void)

{
  int unaff_EBP;
  
  FUN_10002d10(*(int *)(unaff_EBP + -0x18));
  return;
}


// ==== Unwind@10008d42 @ 10008d42 ====

void Unwind_10008d42(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008d45. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@10008d4b @ 10008d4b ====

void Unwind_10008d4b(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008d4e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10008d54 @ 10008d54 ====

void Unwind_10008d54(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008d57. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== FUN_10008d5d @ 10008d5d ====

void FUN_10008d5d(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008d70 @ 10008d70 ====

void Unwind_10008d70(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008d76. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@10008d7c @ 10008d7c ====

void Unwind_10008d7c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008d82. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@10008d88 @ 10008d88 ====

void Unwind_10008d88(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008d8e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 0xc));
  return;
}


// ==== Unwind@10008d94 @ 10008d94 ====

void Unwind_10008d94(void)

{
  int unaff_EBP;
  
  FUN_100036a6(*(int *)(unaff_EBP + -0x10) + 0x30,0x14,100,FUN_10002df0);
  return;
}


// ==== FUN_10008daa @ 10008daa ====

void FUN_10008daa(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008dc0 @ 10008dc0 ====

void Unwind_10008dc0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008dc6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_10008dcc @ 10008dcc ====

void FUN_10008dcc(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008de0 @ 10008de0 ====

void Unwind_10008de0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008de6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_10008dec @ 10008dec ====

void FUN_10008dec(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008e00 @ 10008e00 ====

void Unwind_10008e00(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008e06. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_10008e0c @ 10008e0c ====

void FUN_10008e0c(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008e20 @ 10008e20 ====

void Unwind_10008e20(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008e26. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== FUN_10008e2c @ 10008e2c ====

void FUN_10008e2c(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008e40 @ 10008e40 ====

void Unwind_10008e40(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008e43. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 8));
  return;
}


// ==== Unwind@10008e49 @ 10008e49 ====

void Unwind_10008e49(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008e4c. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10008e52 @ 10008e52 ====

void FUN_10008e52(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008e60 @ 10008e60 ====

void Unwind_10008e60(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008e63. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 8));
  return;
}


// ==== Unwind@10008e69 @ 10008e69 ====

void Unwind_10008e69(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008e6c. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10008e72 @ 10008e72 ====

void FUN_10008e72(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008e80 @ 10008e80 ====

void Unwind_10008e80(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008e83. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10008e89 @ 10008e89 ====

void FUN_10008e89(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008ea0 @ 10008ea0 ====

void Unwind_10008ea0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008ea6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 4));
  return;
}


// ==== Unwind@10008eac @ 10008eac ====

void Unwind_10008eac(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008eb2. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@10008eb8 @ 10008eb8 ====

void Unwind_10008eb8(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008ebe. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 0xc));
  return;
}


// ==== Unwind@10008ec4 @ 10008ec4 ====

void Unwind_10008ec4(void)

{
  int unaff_EBP;
  
  FUN_100036a6(*(int *)(unaff_EBP + -0x10) + 0x30,0x14,100,FUN_10002df0);
  return;
}


// ==== FUN_10008eda @ 10008eda ====

void FUN_10008eda(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


// ==== Unwind@10008ef0 @ 10008ef0 ====

void Unwind_10008ef0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10008ef3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== FUN_10008ef9 @ 10008ef9 ====

void FUN_10008ef9(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  FUN_10003363(param_1,param_2,param_3,param_4);
  return;
}


