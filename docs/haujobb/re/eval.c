// ==== FUN_004153c0 @ 004153c0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 __thiscall FUN_004153c0(int param_1,float param_2)

{
  int iVar1;
  float fVar2;
  int iVar3;
  float10 fVar4;
  float10 fVar5;
  float10 fVar6;
  
  if (*(int *)(param_1 + 4) < *(int *)(param_1 + 0x14) + -1) {
    do {
      iVar1 = *(int *)(param_1 + 4) + 1;
      if (param_2 < (float)*(int *)(*(int *)(*(int *)(param_1 + 0x10) + iVar1 * 4) + 4)) break;
      *(int *)(param_1 + 4) = iVar1;
    } while (iVar1 < *(int *)(param_1 + 0x14) + -1);
  }
  iVar1 = *(int *)(param_1 + 4);
  while ((0 < iVar1 &&
         (param_2 < (float)*(int *)(*(int *)(*(int *)(param_1 + 0x10) + *(int *)(param_1 + 4) * 4) +
                                   4)))) {
    iVar1 = *(int *)(param_1 + 4) + -1;
    *(int *)(param_1 + 4) = iVar1;
  }
  if ((*(int *)(param_1 + 0x14) != 1) &&
     (iVar1 = *(int *)(param_1 + 4), iVar1 != *(int *)(param_1 + 0x14) + -1)) {
    iVar3 = *(int *)(*(int *)(param_1 + 0x10) + iVar1 * 4);
    iVar1 = *(int *)(*(int *)(param_1 + 0x10) + 4 + iVar1 * 4);
    fVar6 = ((float10)param_2 - (float10)*(int *)(iVar3 + 4)) /
            (float10)(*(int *)(iVar1 + 4) - *(int *)(iVar3 + 4));
    fVar4 = fVar6 * fVar6;
    fVar2 = (float)(fVar4 * fVar6);
    fVar5 = (float10)fVar2 + (float10)fVar2;
    return ((float10)fVar2 - fVar4) * (float10)*(float *)(iVar1 + 0x1c) +
           (fVar4 * (float10)_DAT_0043c668 - fVar5) * (float10)*(float *)(iVar1 + 0x20) +
           ((fVar5 - fVar4 * (float10)_DAT_0043c668) + (float10)_DAT_0043c71c) *
           (float10)*(float *)(iVar3 + 0x20) +
           (((float10)fVar2 - (fVar4 + fVar4)) + fVar6) * (float10)*(float *)(iVar3 + 0x24);
  }
  return (float10)*(float *)(*(int *)(*(int *)(param_1 + 0x10) + *(int *)(param_1 + 4) * 4) + 0x20);
}


// ==== FUN_00415ad0 @ 00415ad0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_00415ad0(float *param_1,float param_2,float param_3,float param_4,float param_5,
                 float param_6,float param_7,float param_8,float param_9,float param_10,
                 float param_11,float param_12,float param_13,float param_14)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float local_3c;
  float local_38;
  float local_34;
  float local_30;
  float local_2c;
  float local_28;
  float local_24;
  float local_20;
  float local_1c;
  float local_18;
  float local_14;
  float local_10;
  float local_c;
  float local_8;
  float local_4;
  
  fVar2 = param_14 * param_14;
  fVar3 = fVar2 * param_14;
  fVar4 = fVar3 - fVar2;
  fVar1 = fVar2 * _DAT_0043c668 - (fVar3 + fVar3);
  param_14 = (fVar3 - (fVar2 + fVar2)) + param_14;
  fVar2 = ((fVar3 + fVar3) - fVar2 * _DAT_0043c668) + _DAT_0043c71c;
  FUN_0040d020(&local_3c);
  local_3c = param_11 * fVar4;
  local_38 = param_12 * fVar4;
  local_34 = param_13 * fVar4;
  local_c = local_3c;
  local_8 = local_38;
  local_4 = local_34;
  FUN_0040d020(&param_11);
  param_11 = param_8 * fVar1;
  param_12 = param_9 * fVar1;
  param_13 = param_10 * fVar1;
  local_18 = param_11;
  local_14 = param_12;
  local_10 = param_13;
  FUN_0040d020(&param_8);
  param_8 = param_5 * param_14;
  param_9 = param_6 * param_14;
  param_10 = param_7 * param_14;
  local_24 = param_8;
  local_20 = param_9;
  local_1c = param_10;
  FUN_0040d020(&param_5);
  param_5 = param_2 * fVar2;
  param_6 = param_3 * fVar2;
  param_7 = param_4 * fVar2;
  local_30 = param_5;
  local_2c = param_6;
  local_28 = param_7;
  FUN_0040d020(&param_2);
  param_2 = local_24 + local_30;
  param_3 = local_20 + local_2c;
  param_4 = local_1c + local_28;
  local_24 = param_2;
  local_20 = param_3;
  local_1c = param_4;
  FUN_0040d020(&local_30);
  local_30 = local_18 + local_24;
  local_2c = local_14 + local_20;
  local_28 = local_10 + local_1c;
  local_18 = local_30;
  local_14 = local_2c;
  local_10 = local_28;
  FUN_0040d020(&local_24);
  *param_1 = local_c + local_18;
  param_1[1] = local_8 + local_14;
  param_1[2] = local_4 + local_10;
  return;
}


// ==== FUN_004154d0 @ 004154d0 ====

void __fastcall FUN_004154d0(undefined4 *param_1)

{
  int iVar1;
  int *piVar2;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
  local_c = ExceptionList;
  puStack_8 = &LAB_0043b4b8;
  ExceptionList = &local_c;
  *param_1 = &PTR_LAB_0043cde4;
  piVar2 = (int *)param_1[1];
  local_4 = 0;
  if (piVar2 != (int *)0x0) {
    for (iVar1 = param_1[2]; iVar1 != 0; iVar1 = iVar1 + -1) {
      FUN_00433623(piVar2);
      piVar2 = piVar2 + 3;
    }
    FUN_0043293f((undefined *)param_1[1]);
  }
  ExceptionList = local_c;
  return;
}


// ==== FUN_00415360 @ 00415360 ====

void __thiscall FUN_00415360(void *this,int *param_1)

{
  int *piVar1;
  undefined4 *puVar2;
  
  piVar1 = FUN_00416360(param_1);
  *(int **)((int)this + 8) = piVar1;
  piVar1 = FUN_00416360(param_1);
  if (0 < (int)piVar1) {
    do {
      puVar2 = FUN_00432916(0x28);
      if (puVar2 == (undefined4 *)0x0) {
        puVar2 = (undefined4 *)0x0;
      }
      else {
        *puVar2 = &PTR_FUN_0043ce18;
      }
      (**(code **)*puVar2)(param_1);
      FUN_00431fe7((void *)((int)this + 0xc),*(int *)((int)this + 0x14),puVar2);
      piVar1 = (int *)((int)piVar1 + -1);
    } while (piVar1 != (int *)0x0);
  }
  return;
}


// ==== FUN_00415720 @ 00415720 ====

undefined4 * __thiscall FUN_00415720(void *this,byte param_1)

{
  FUN_00414050(this);
  if ((param_1 & 1) != 0) {
    FUN_0043293f(this);
  }
  return this;
}


// ==== FUN_00415d50 @ 00415d50 ====

void __thiscall FUN_00415d50(void *this,int *param_1)

{
  int *piVar1;
  float10 fVar2;
  
  piVar1 = FUN_00416360(param_1);
  *(int **)((int)this + 4) = piVar1;
  fVar2 = FUN_004163a0(param_1);
  *(float *)((int)this + 8) = (float)fVar2;
  fVar2 = FUN_004163a0(param_1);
  *(float *)((int)this + 0xc) = (float)fVar2;
  fVar2 = FUN_004163a0(param_1);
  *(float *)((int)this + 0x10) = (float)fVar2;
  fVar2 = FUN_004163a0(param_1);
  *(float *)((int)this + 0x14) = (float)fVar2;
  fVar2 = FUN_004163a0(param_1);
  *(float *)((int)this + 0x18) = (float)fVar2;
  FUN_004163e0(param_1,(int)this + 0x28,0xc);
  return;
}


// ==== FUN_00415df0 @ 00415df0 ====

void __thiscall FUN_00415df0(void *this,int param_1,int param_2)

{
  undefined4 *puVar1;
  int iVar2;
  undefined4 *puVar3;
  uint uVar4;
  int iVar5;
  undefined4 *puVar6;
  
  if (param_2 != -1) {
    *(int *)((int)this + 0x10) = param_2;
  }
  if (param_1 == 0) {
    if (*(undefined **)((int)this + 4) != (undefined *)0x0) {
      FUN_0043293f(*(undefined **)((int)this + 4));
      *(undefined4 *)((int)this + 4) = 0;
    }
    *(undefined4 *)((int)this + 0xc) = 0;
    *(undefined4 *)((int)this + 8) = 0;
    return;
  }
  if (*(int *)((int)this + 4) == 0) {
    puVar1 = FUN_00432916(param_1 * 0x2c);
    *(undefined4 **)((int)this + 4) = puVar1;
    for (uVar4 = param_1 * 0xb & 0x3fffffff; uVar4 != 0; uVar4 = uVar4 - 1) {
      *puVar1 = 0;
      puVar1 = puVar1 + 1;
    }
    for (iVar5 = 0; iVar5 != 0; iVar5 = iVar5 + -1) {
      *(undefined1 *)puVar1 = 0;
      puVar1 = (undefined4 *)((int)puVar1 + 1);
    }
    *(int *)((int)this + 0xc) = param_1;
    *(int *)((int)this + 8) = param_1;
    return;
  }
  if (*(int *)((int)this + 0xc) < param_1) {
    iVar5 = *(int *)((int)this + 0x10);
    if (iVar5 == 0) {
      iVar5 = (int)(*(int *)((int)this + 8) + (*(int *)((int)this + 8) >> 0x1f & 7U)) >> 3;
      if (iVar5 < 4) {
        iVar5 = 4;
      }
      else if (0x400 < iVar5) {
        iVar5 = 0x400;
      }
    }
    iVar5 = iVar5 + *(int *)((int)this + 0xc);
    iVar2 = param_1;
    if (param_1 < iVar5) {
      iVar2 = iVar5;
    }
    puVar3 = FUN_00432916(iVar2 * 0x2c);
    puVar1 = *(undefined4 **)((int)this + 4);
    puVar6 = puVar3;
    for (uVar4 = *(int *)((int)this + 8) * 0xb & 0x3fffffff; uVar4 != 0; uVar4 = uVar4 - 1) {
      *puVar6 = *puVar1;
      puVar1 = puVar1 + 1;
      puVar6 = puVar6 + 1;
    }
    for (iVar5 = 0; iVar5 != 0; iVar5 = iVar5 + -1) {
      *(undefined1 *)puVar6 = *(undefined1 *)puVar1;
      puVar1 = (undefined4 *)((int)puVar1 + 1);
      puVar6 = (undefined4 *)((int)puVar6 + 1);
    }
    puVar1 = puVar3 + *(int *)((int)this + 8) * 0xb;
    for (uVar4 = (param_1 - *(int *)((int)this + 8)) * 0xb & 0x3fffffff; uVar4 != 0;
        uVar4 = uVar4 - 1) {
      *puVar1 = 0;
      puVar1 = puVar1 + 1;
    }
    for (iVar5 = 0; iVar5 != 0; iVar5 = iVar5 + -1) {
      *(undefined1 *)puVar1 = 0;
      puVar1 = (undefined4 *)((int)puVar1 + 1);
    }
    FUN_0043293f(*(undefined **)((int)this + 4));
    *(int *)((int)this + 8) = param_1;
    *(undefined4 **)((int)this + 4) = puVar3;
    *(int *)((int)this + 0xc) = iVar2;
    return;
  }
  iVar5 = *(int *)((int)this + 8);
  if (iVar5 < param_1) {
    puVar1 = (undefined4 *)(*(int *)((int)this + 4) + iVar5 * 0x2c);
    for (uVar4 = (param_1 - iVar5) * 0xb & 0x3fffffff; uVar4 != 0; uVar4 = uVar4 - 1) {
      *puVar1 = 0;
      puVar1 = puVar1 + 1;
    }
    for (iVar5 = 0; iVar5 != 0; iVar5 = iVar5 + -1) {
      *(undefined1 *)puVar1 = 0;
      puVar1 = (undefined4 *)((int)puVar1 + 1);
    }
  }
  *(int *)((int)this + 8) = param_1;
  return;
}


// ==== FUN_00415f70 @ 00415f70 ====

void __thiscall FUN_00415f70(void *this,int *param_1)

{
  int *piVar1;
  float10 fVar2;
  
  piVar1 = FUN_00416360(param_1);
  *(int **)((int)this + 4) = piVar1;
  fVar2 = FUN_004163a0(param_1);
  *(float *)((int)this + 8) = (float)fVar2;
  fVar2 = FUN_004163a0(param_1);
  *(float *)((int)this + 0xc) = (float)fVar2;
  fVar2 = FUN_004163a0(param_1);
  *(float *)((int)this + 0x10) = (float)fVar2;
  fVar2 = FUN_004163a0(param_1);
  *(float *)((int)this + 0x14) = (float)fVar2;
  fVar2 = FUN_004163a0(param_1);
  *(float *)((int)this + 0x18) = (float)fVar2;
  FUN_004163e0(param_1,(int)this + 0x20,4);
  return;
}


// ==== FUN_00415fd0 @ 00415fd0 ====

void __thiscall FUN_00415fd0(void *this,int *param_1)

{
  FUN_004165c0(param_1);
  FUN_004165c0(param_1);
  FUN_004165c0(param_1);
  FUN_004165e0(param_1,(int)this + 0x20,4);
  return;
}


// ==== FUN_00412e20 @ 00412e20 ====

void FUN_00412e20(int param_1)

{
  int *piVar1;
  int iVar2;
  char cVar3;
  int iVar4;
  
  iVar4 = 0;
  if (0 < *(int *)(param_1 + 0x1c)) {
    do {
      glPushMatrix();
      glMultMatrixf(*(int *)(*(int *)(param_1 + 0x18) + iVar4 * 4) + 0x54);
      cVar3 = (**(code **)(**(int **)(*(int *)(param_1 + 0x18) + iVar4 * 4) + 0x10))();
      if ((cVar3 != '\0') &&
         (piVar1 = *(int **)(*(int *)(param_1 + 0x18) + iVar4 * 4), (char)piVar1[0x2e] == '\0')) {
        (**(code **)(*piVar1 + 0x14))(0);
      }
      iVar2 = *(int *)(*(int *)(param_1 + 0x18) + iVar4 * 4);
      if (0 < *(int *)(iVar2 + 0x1c)) {
        FUN_00412e20(iVar2);
      }
      glPopMatrix();
      iVar4 = iVar4 + 1;
    } while (iVar4 < *(int *)(param_1 + 0x1c));
  }
  return;
}


// ==== FUN_00414ab0 @ 00414ab0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __thiscall FUN_00414ab0(void *this,float *param_1,float param_2)

{
  int iVar1;
  int iVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  float local_80;
  float local_7c;
  float local_78;
  float local_74;
  float local_70;
  float local_6c;
  float local_68;
  float local_64;
  float local_60;
  float local_5c;
  float local_58;
  float local_54;
  float local_50;
  float local_4c;
  float local_48;
  float local_44;
  float local_40;
  float local_3c;
  float local_38;
  float local_34;
  float local_30;
  float local_2c;
  float local_28;
  float local_24;
  float local_20;
  float local_1c;
  float local_18;
  float local_14;
  float local_10;
  float local_c;
  float local_8;
  float local_4;
  
  if (*(int *)((int)this + 4) < *(int *)((int)this + 0x14) + -1) {
    do {
      iVar1 = *(int *)((int)this + 4) + 1;
      if (param_2 < (float)*(int *)(*(int *)(*(int *)((int)this + 0x10) + iVar1 * 4) + 4)) break;
      *(int *)((int)this + 4) = iVar1;
    } while (iVar1 < *(int *)((int)this + 0x14) + -1);
  }
  iVar1 = *(int *)((int)this + 4);
  while ((0 < iVar1 &&
         (param_2 < (float)*(int *)(*(int *)(*(int *)((int)this + 0x10) +
                                            *(int *)((int)this + 4) * 4) + 4)))) {
    iVar1 = *(int *)((int)this + 4) + -1;
    *(int *)((int)this + 4) = iVar1;
  }
  if ((*(int *)((int)this + 0x14) != 1) &&
     (iVar1 = *(int *)((int)this + 4), iVar1 != *(int *)((int)this + 0x14) + -1)) {
    iVar2 = *(int *)(*(int *)((int)this + 0x10) + iVar1 * 4);
    iVar1 = *(int *)(*(int *)((int)this + 0x10) + 4 + iVar1 * 4);
    local_80 = *(float *)(iVar1 + 0x1c);
    local_7c = *(float *)(iVar1 + 0x20);
    fVar3 = (param_2 - (float)*(int *)(iVar2 + 4)) /
            (float)(*(int *)(iVar1 + 4) - *(int *)(iVar2 + 4));
    local_78 = *(float *)(iVar1 + 0x24);
    local_5c = *(float *)(iVar1 + 0x28);
    local_58 = *(float *)(iVar1 + 0x2c);
    local_54 = *(float *)(iVar1 + 0x30);
    local_68 = *(float *)(iVar2 + 0x34);
    local_64 = *(float *)(iVar2 + 0x38);
    local_74 = *(float *)(iVar2 + 0x28);
    local_60 = *(float *)(iVar2 + 0x3c);
    local_70 = *(float *)(iVar2 + 0x2c);
    local_6c = *(float *)(iVar2 + 0x30);
    fVar4 = fVar3 * fVar3;
    fVar5 = fVar4 * fVar3;
    local_50 = fVar5 - fVar4;
    local_40 = fVar4 * _DAT_0043c668 - (fVar5 + fVar5);
    fVar3 = (fVar5 - (fVar4 + fVar4)) + fVar3;
    fVar4 = ((fVar5 + fVar5) - fVar4 * _DAT_0043c668) + _DAT_0043c71c;
    FUN_0040d020(&local_24);
    local_24 = local_80 * local_50;
    local_20 = local_7c * local_50;
    local_1c = local_78 * local_50;
    local_c = local_24;
    local_8 = local_20;
    local_4 = local_1c;
    FUN_0040d020(&local_30);
    local_4c = local_5c * local_40;
    local_48 = local_58 * local_40;
    local_44 = local_54 * local_40;
    local_30 = local_4c;
    local_2c = local_48;
    local_28 = local_44;
    FUN_0040d020(&local_3c);
    local_80 = local_68 * fVar3;
    local_7c = local_64 * fVar3;
    local_78 = local_60 * fVar3;
    local_3c = local_80;
    local_38 = local_7c;
    local_34 = local_78;
    FUN_0040d020(&local_18);
    local_74 = local_74 * fVar4;
    local_70 = local_70 * fVar4;
    local_6c = local_6c * fVar4;
    local_18 = local_74;
    local_14 = local_70;
    local_10 = local_6c;
    FUN_0040d020(&local_68);
    local_74 = local_80 + local_74;
    local_70 = local_7c + local_70;
    local_6c = local_78 + local_6c;
    local_68 = local_74;
    local_64 = local_70;
    local_60 = local_6c;
    FUN_0040d020(&local_5c);
    local_5c = local_4c + local_74;
    local_58 = local_48 + local_70;
    local_54 = local_44 + local_6c;
    local_4c = local_5c;
    local_48 = local_58;
    local_44 = local_54;
    FUN_0040d020(&local_80);
    *param_1 = local_c + local_4c;
    param_1[1] = local_8 + local_48;
    param_1[2] = local_4 + local_44;
    return;
  }
  iVar1 = *(int *)(*(int *)((int)this + 0x10) + *(int *)((int)this + 4) * 4);
  *param_1 = *(float *)(iVar1 + 0x28);
  param_1[1] = *(float *)(iVar1 + 0x2c);
  param_1[2] = *(float *)(iVar1 + 0x30);
  return;
}


// ==== FUN_00408740 @ 00408740 ====

float * __thiscall FUN_00408740(void *this,float *param_1,float param_2)

{
  int iVar1;
  int iVar2;
  float fVar3;
  float *pfVar4;
  float local_40;
  float local_3c;
  float local_38;
  float local_34;
  float local_30;
  float local_2c;
  float local_28;
  float local_24;
  float local_20;
  float local_1c;
  float local_18;
  float local_14;
  float local_10 [4];
  
  if (*(int *)((int)this + 4) < *(int *)((int)this + 0x14) + -1) {
    do {
      iVar1 = *(int *)((int)this + 4) + 1;
      if (param_2 < (float)*(int *)(*(int *)(*(int *)((int)this + 0x10) + 4 +
                                            *(int *)((int)this + 4) * 4) + 4)) break;
      *(int *)((int)this + 4) = iVar1;
    } while (iVar1 < *(int *)((int)this + 0x14) + -1);
  }
  iVar1 = *(int *)((int)this + 4);
  while ((0 < iVar1 &&
         (param_2 < (float)*(int *)(*(int *)(*(int *)((int)this + 0x10) +
                                            *(int *)((int)this + 4) * 4) + 4)))) {
    iVar1 = *(int *)((int)this + 4) + -1;
    *(int *)((int)this + 4) = iVar1;
  }
  if ((*(int *)((int)this + 0x14) != 1) &&
     (iVar1 = *(int *)((int)this + 4), iVar1 != *(int *)((int)this + 0x14) + -1)) {
    iVar2 = *(int *)(*(int *)((int)this + 0x10) + iVar1 * 4);
    fVar3 = (param_2 - (float)*(int *)(iVar2 + 4)) /
            (float)(*(int *)(*(int *)(*(int *)((int)this + 0x10) + 4 + iVar1 * 4) + 4) -
                   *(int *)(iVar2 + 4));
    FUN_00409140(&local_30,*(float *)(iVar2 + 0x2c),*(float *)(iVar2 + 0x30),
                 *(float *)(iVar2 + 0x34),*(float *)(iVar2 + 0x38),*(float *)(iVar2 + 0x3c),
                 *(float *)(iVar2 + 0x40),*(float *)(iVar2 + 0x44),*(float *)(iVar2 + 0x48),fVar3);
    iVar1 = *(int *)(*(int *)((int)this + 0x10) + 4 + *(int *)((int)this + 4) * 4);
    iVar2 = *(int *)(*(int *)((int)this + 0x10) + *(int *)((int)this + 4) * 4);
    FUN_00409140(&local_40,*(float *)(iVar2 + 0x3c),*(float *)(iVar2 + 0x40),
                 *(float *)(iVar2 + 0x44),*(float *)(iVar2 + 0x48),*(float *)(iVar1 + 0x1c),
                 *(float *)(iVar1 + 0x20),*(float *)(iVar1 + 0x24),*(float *)(iVar1 + 0x28),fVar3);
    iVar1 = *(int *)(*(int *)((int)this + 0x10) + 4 + *(int *)((int)this + 4) * 4);
    FUN_00409140(&local_20,*(float *)(iVar1 + 0x1c),*(float *)(iVar1 + 0x20),
                 *(float *)(iVar1 + 0x24),*(float *)(iVar1 + 0x28),*(float *)(iVar1 + 0x2c),
                 *(float *)(iVar1 + 0x30),*(float *)(iVar1 + 0x34),*(float *)(iVar1 + 0x38),fVar3);
    pfVar4 = (float *)FUN_00409140(local_10,local_30,local_2c,local_28,local_24,local_40,local_3c,
                                   local_38,local_34,fVar3);
    local_30 = *pfVar4;
    local_2c = pfVar4[1];
    local_28 = pfVar4[2];
    local_24 = pfVar4[3];
    pfVar4 = (float *)FUN_00409140(local_10,local_40,local_3c,local_38,local_34,local_20,local_1c,
                                   local_18,local_14,fVar3);
    local_40 = *pfVar4;
    local_3c = pfVar4[1];
    local_38 = pfVar4[2];
    local_34 = pfVar4[3];
    FUN_00409140(param_1,local_30,local_2c,local_28,local_24,*pfVar4,pfVar4[1],pfVar4[2],pfVar4[3],
                 fVar3);
    return param_1;
  }
  iVar1 = *(int *)(*(int *)((int)this + 0x10) + *(int *)((int)this + 4) * 4);
  *param_1 = *(float *)(iVar1 + 0x2c);
  param_1[1] = *(float *)(iVar1 + 0x30);
  param_1[2] = *(float *)(iVar1 + 0x34);
  param_1[3] = *(float *)(iVar1 + 0x38);
  return param_1;
}


// ==== FUN_00409520 @ 00409520 ====

int __thiscall FUN_00409520(void *this,float param_1)

{
  int iVar1;
  int iVar2;
  
  if (*(int *)((int)this + 4) < *(int *)((int)this + 0x14) + -1) {
    do {
      if (param_1 < (float)*(int *)(*(int *)((int)this + 0x10) + 0x5c +
                                   *(int *)((int)this + 4) * 0x58)) break;
      iVar1 = *(int *)((int)this + 4) + 1;
      *(int *)((int)this + 4) = iVar1;
    } while (iVar1 < *(int *)((int)this + 0x14) + -1);
  }
  iVar1 = *(int *)((int)this + 4);
  while ((0 < iVar1 &&
         (param_1 < (float)*(int *)(*(int *)((int)this + 0x10) + 4 + *(int *)((int)this + 4) * 0x58)
         ))) {
    iVar1 = *(int *)((int)this + 4) + -1;
    *(int *)((int)this + 4) = iVar1;
  }
  if ((*(int *)((int)this + 0x14) != 1) &&
     (iVar1 = *(int *)((int)this + 4), iVar1 != *(int *)((int)this + 0x14) + -1)) {
    iVar2 = *(int *)(*(int *)((int)this + 0x10) + 4 + iVar1 * 0x58);
    iVar1 = *(int *)((int)this + 0x10) + iVar1 * 0x58;
    FUN_0040b130(this,iVar1 + 0x30,iVar1 + 0x44,iVar1 + 0x88,iVar1 + 0x74,
                 (param_1 - (float)iVar2) / (float)(*(int *)(iVar1 + 0x5c) - iVar2));
    return (int)this + 0x20;
  }
  return *(int *)((int)this + 0x10) + 0x30 + *(int *)((int)this + 4) * 0x58;
}


// ==== FUN_0040d020 @ 0040d020 ====

void __fastcall FUN_0040d020(undefined4 *param_1)

{
  *param_1 = 0;
  param_1[1] = 0;
  param_1[2] = 0;
  return;
}


// ==== FUN_0040d050 @ 0040d050 ====

undefined4 * __fastcall FUN_0040d050(undefined4 *param_1)

{
  FUN_0040d020(param_1);
  FUN_0040d020(param_1 + 3);
  FUN_0040d020(param_1 + 6);
  FUN_0040d020(param_1 + 9);
  param_1[0xf] = 0x3f800000;
  param_1[3] = 0;
  param_1[7] = 0;
  param_1[0xb] = 0;
  return param_1;
}


// ==== FUN_0040d090 @ 0040d090 ====

void __thiscall FUN_0040d090(void *this,float *param_1)

{
  float10 fVar1;
  float10 fVar2;
  
  fVar1 = (float10)fcos((float10)*param_1);
  fVar2 = (float10)fsin((float10)*param_1);
  *(undefined4 *)((int)this + 0x28) = 0x3f800000;
  *(undefined4 *)((int)this + 0x20) = 0;
  *(undefined4 *)((int)this + 0x30) = 0;
  *(undefined4 *)((int)this + 0x24) = 0;
  *(undefined4 *)((int)this + 0x34) = 0;
  *(undefined4 *)((int)this + 8) = 0;
  *(undefined4 *)((int)this + 0x18) = 0;
  *(undefined4 *)((int)this + 0x38) = 0;
  *(undefined4 *)((int)this + 0xc) = 0;
  *(undefined4 *)((int)this + 0x1c) = 0;
  *(undefined4 *)((int)this + 0x2c) = 0;
  *(undefined4 *)((int)this + 0x3c) = 0x3f800000;
  *(float *)this = (float)fVar1;
  *(float *)((int)this + 0x10) = (float)-fVar2;
  *(float *)((int)this + 4) = (float)fVar2;
  *(float *)((int)this + 0x14) = (float)fVar1;
  return;
}


// ==== FUN_00408740 @ 00408740 ====

float * __thiscall FUN_00408740(void *this,float *param_1,float param_2)

{
  int iVar1;
  int iVar2;
  float fVar3;
  float *pfVar4;
  float local_40;
  float local_3c;
  float local_38;
  float local_34;
  float local_30;
  float local_2c;
  float local_28;
  float local_24;
  float local_20;
  float local_1c;
  float local_18;
  float local_14;
  float local_10 [4];
  
  if (*(int *)((int)this + 4) < *(int *)((int)this + 0x14) + -1) {
    do {
      iVar1 = *(int *)((int)this + 4) + 1;
      if (param_2 < (float)*(int *)(*(int *)(*(int *)((int)this + 0x10) + 4 +
                                            *(int *)((int)this + 4) * 4) + 4)) break;
      *(int *)((int)this + 4) = iVar1;
    } while (iVar1 < *(int *)((int)this + 0x14) + -1);
  }
  iVar1 = *(int *)((int)this + 4);
  while ((0 < iVar1 &&
         (param_2 < (float)*(int *)(*(int *)(*(int *)((int)this + 0x10) +
                                            *(int *)((int)this + 4) * 4) + 4)))) {
    iVar1 = *(int *)((int)this + 4) + -1;
    *(int *)((int)this + 4) = iVar1;
  }
  if ((*(int *)((int)this + 0x14) != 1) &&
     (iVar1 = *(int *)((int)this + 4), iVar1 != *(int *)((int)this + 0x14) + -1)) {
    iVar2 = *(int *)(*(int *)((int)this + 0x10) + iVar1 * 4);
    fVar3 = (param_2 - (float)*(int *)(iVar2 + 4)) /
            (float)(*(int *)(*(int *)(*(int *)((int)this + 0x10) + 4 + iVar1 * 4) + 4) -
                   *(int *)(iVar2 + 4));
    FUN_00409140(&local_30,*(float *)(iVar2 + 0x2c),*(float *)(iVar2 + 0x30),
                 *(float *)(iVar2 + 0x34),*(float *)(iVar2 + 0x38),*(float *)(iVar2 + 0x3c),
                 *(float *)(iVar2 + 0x40),*(float *)(iVar2 + 0x44),*(float *)(iVar2 + 0x48),fVar3);
    iVar1 = *(int *)(*(int *)((int)this + 0x10) + 4 + *(int *)((int)this + 4) * 4);
    iVar2 = *(int *)(*(int *)((int)this + 0x10) + *(int *)((int)this + 4) * 4);
    FUN_00409140(&local_40,*(float *)(iVar2 + 0x3c),*(float *)(iVar2 + 0x40),
                 *(float *)(iVar2 + 0x44),*(float *)(iVar2 + 0x48),*(float *)(iVar1 + 0x1c),
                 *(float *)(iVar1 + 0x20),*(float *)(iVar1 + 0x24),*(float *)(iVar1 + 0x28),fVar3);
    iVar1 = *(int *)(*(int *)((int)this + 0x10) + 4 + *(int *)((int)this + 4) * 4);
    FUN_00409140(&local_20,*(float *)(iVar1 + 0x1c),*(float *)(iVar1 + 0x20),
                 *(float *)(iVar1 + 0x24),*(float *)(iVar1 + 0x28),*(float *)(iVar1 + 0x2c),
                 *(float *)(iVar1 + 0x30),*(float *)(iVar1 + 0x34),*(float *)(iVar1 + 0x38),fVar3);
    pfVar4 = (float *)FUN_00409140(local_10,local_30,local_2c,local_28,local_24,local_40,local_3c,
                                   local_38,local_34,fVar3);
    local_30 = *pfVar4;
    local_2c = pfVar4[1];
    local_28 = pfVar4[2];
    local_24 = pfVar4[3];
    pfVar4 = (float *)FUN_00409140(local_10,local_40,local_3c,local_38,local_34,local_20,local_1c,
                                   local_18,local_14,fVar3);
    local_40 = *pfVar4;
    local_3c = pfVar4[1];
    local_38 = pfVar4[2];
    local_34 = pfVar4[3];
    FUN_00409140(param_1,local_30,local_2c,local_28,local_24,*pfVar4,pfVar4[1],pfVar4[2],pfVar4[3],
                 fVar3);
    return param_1;
  }
  iVar1 = *(int *)(*(int *)((int)this + 0x10) + *(int *)((int)this + 4) * 4);
  *param_1 = *(float *)(iVar1 + 0x2c);
  param_1[1] = *(float *)(iVar1 + 0x30);
  param_1[2] = *(float *)(iVar1 + 0x34);
  param_1[3] = *(float *)(iVar1 + 0x38);
  return param_1;
}


// ==== FUN_00409140 @ 00409140 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_00409140(float *param_1,float param_2,float param_3,float param_4,float param_5,
                 float param_6,float param_7,float param_8,float param_9,float param_10)

{
  float fVar1;
  float10 fVar2;
  float10 fVar3;
  float10 fVar4;
  float local_5c;
  float local_58;
  float local_54;
  float local_50;
  float local_4c;
  float local_48;
  float local_44;
  float local_40;
  float local_3c;
  float local_38;
  float local_34;
  float local_30;
  float local_2c;
  float local_28;
  float local_24;
  float local_20;
  float local_1c;
  float local_18;
  float local_14;
  float local_10;
  undefined4 local_c [3];
  
  fVar2 = (float10)FUN_00423370();
  fVar3 = (float10)fsin(fVar2);
  fVar4 = (float10)fsin(fVar2 * ((float10)_DAT_0043c548 - (float10)param_10));
  fVar1 = (float)(fVar4 * (float10)(float)((float10)_DAT_0043c548 / fVar3));
  fVar2 = (float10)fsin(fVar2 * (float10)param_10);
  param_10 = (float)(fVar2 * (float10)(float)((float10)_DAT_0043c548 / fVar3));
  FUN_0040d020(&local_2c);
  local_30 = param_10 * param_6;
  FUN_0040d020(&local_5c);
  local_5c = param_7 * param_10;
  local_40 = local_30;
  local_58 = param_8 * param_10;
  local_54 = param_9 * param_10;
  local_3c = local_5c;
  local_38 = local_58;
  local_34 = local_54;
  local_2c = local_5c;
  local_28 = local_58;
  local_24 = local_54;
  FUN_0040d020(&local_1c);
  local_20 = fVar1 * param_2;
  FUN_0040d020(&param_6);
  param_6 = param_3 * fVar1;
  local_50 = local_20;
  param_7 = param_4 * fVar1;
  param_8 = param_5 * fVar1;
  local_4c = param_6;
  local_48 = param_7;
  local_44 = param_8;
  local_1c = param_6;
  local_18 = param_7;
  local_14 = param_8;
  FUN_0040d020(local_c);
  local_10 = local_40 + local_50;
  FUN_0040d020(&param_2);
  *param_1 = local_10;
  param_1[1] = local_4c + local_3c;
  param_1[2] = local_48 + local_38;
  param_1[3] = local_44 + local_34;
  return;
}


// ==== FUN_00423370 @ 00423370 ====

void FUN_00423370(void)

{
  float10 in_ST0;
  double dVar1;
  
  dVar1 = (double)in_ST0;
  FUN_004288f8(SUB84(dVar1,0),(uint)((ulonglong)dVar1 >> 0x20));
  FUN_0042338d(SUB84(dVar1,0),(uint)((ulonglong)dVar1 >> 0x20));
  return;
}


// ==== forced_00411a60 @ 00411a60 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __thiscall forced_00411a60(int param_1,float param_2)

{
  int iVar1;
  int iVar2;
  float fVar3;
  float fVar4;
  float *pfVar5;
  float *pfVar6;
  void *pvVar7;
  float *pfVar8;
  float *pfVar9;
  float *pfVar10;
  float *pfVar11;
  float fStack_c4;
  float fStack_c0;
  float fStack_bc;
  float fStack_b8;
  float fStack_b4;
  float fStack_b0;
  float fStack_ac;
  float fStack_a8;
  float fStack_a4;
  float fStack_a0;
  float fStack_9c;
  float fStack_98;
  float fStack_94;
  float fStack_90;
  float fStack_8c;
  float fStack_88;
  undefined4 uStack_84;
  undefined4 uStack_80;
  float fStack_78;
  float fStack_74;
  float fStack_70;
  undefined4 uStack_6c;
  undefined4 uStack_68;
  undefined4 uStack_64;
  undefined4 uStack_60;
  undefined4 uStack_5c;
  undefined4 uStack_58;
  undefined4 uStack_54;
  undefined4 uStack_50;
  undefined4 uStack_4c;
  float fStack_48;
  float fStack_44;
  float fStack_40;
  float afStack_3c [3];
  float afStack_30 [3];
  float afStack_24 [3];
  float afStack_18 [3];
  float afStack_c [3];
  
  if (*(int *)(param_1 + 0x2c) < *(int *)(param_1 + 0x3c) + -1) {
    do {
      iVar1 = *(int *)(param_1 + 0x2c) + 1;
      if (param_2 < (float)*(int *)(*(int *)(*(int *)(param_1 + 0x38) + 4 +
                                            *(int *)(param_1 + 0x2c) * 4) + 4)) break;
      *(int *)(param_1 + 0x2c) = iVar1;
    } while (iVar1 < *(int *)(param_1 + 0x3c) + -1);
  }
  iVar1 = *(int *)(param_1 + 0x2c);
  while ((0 < iVar1 &&
         (param_2 < (float)*(int *)(*(int *)(*(int *)(param_1 + 0x38) + *(int *)(param_1 + 0x2c) * 4
                                            ) + 4)))) {
    iVar1 = *(int *)(param_1 + 0x2c) + -1;
    *(int *)(param_1 + 0x2c) = iVar1;
  }
  if ((*(int *)(param_1 + 0x3c) == 1) ||
     (iVar1 = *(int *)(param_1 + 0x2c), iVar1 == *(int *)(param_1 + 0x3c) + -1)) {
    iVar1 = *(int *)(*(int *)(param_1 + 0x38) + *(int *)(param_1 + 0x2c) * 4);
    fStack_88 = *(float *)(iVar1 + 0x28);
    uStack_84 = *(undefined4 *)(iVar1 + 0x2c);
    uStack_80 = *(undefined4 *)(iVar1 + 0x30);
  }
  else {
    iVar2 = *(int *)(*(int *)(param_1 + 0x38) + iVar1 * 4);
    iVar1 = *(int *)(*(int *)(param_1 + 0x38) + 4 + iVar1 * 4);
    fStack_78 = *(float *)(iVar1 + 0x1c);
    fStack_74 = *(float *)(iVar1 + 0x20);
    fStack_bc = (param_2 - (float)*(int *)(iVar2 + 4)) /
                (float)(*(int *)(iVar1 + 4) - *(int *)(iVar2 + 4));
    fStack_70 = *(float *)(iVar1 + 0x24);
    uStack_6c = *(undefined4 *)(iVar1 + 0x28);
    uStack_68 = *(undefined4 *)(iVar1 + 0x2c);
    uStack_64 = *(undefined4 *)(iVar1 + 0x30);
    uStack_54 = *(undefined4 *)(iVar2 + 0x34);
    uStack_50 = *(undefined4 *)(iVar2 + 0x38);
    uStack_60 = *(undefined4 *)(iVar2 + 0x28);
    uStack_4c = *(undefined4 *)(iVar2 + 0x3c);
    uStack_5c = *(undefined4 *)(iVar2 + 0x2c);
    uStack_58 = *(undefined4 *)(iVar2 + 0x30);
    fVar3 = fStack_bc * fStack_bc;
    fVar4 = fVar3 * fStack_bc;
    fStack_b8 = fVar4 - fVar3;
    fStack_b4 = fVar4 + fVar4;
    fStack_c0 = fVar3 * _DAT_0043c668 - fStack_b4;
    fStack_bc = (fVar4 - (fVar3 + fVar3)) + fStack_bc;
    fStack_c4 = (fStack_b4 - fVar3 * _DAT_0043c668) + _DAT_0043c71c;
    FUN_0040d020(&fStack_94);
    fStack_94 = fStack_78 * fStack_b8;
    fStack_90 = fStack_b8 * fStack_74;
    fStack_8c = fStack_b8 * fStack_70;
    pfVar11 = &fStack_48;
    pfVar10 = &fStack_88;
    fStack_48 = fStack_94;
    fStack_44 = fStack_90;
    fStack_40 = fStack_8c;
    pfVar5 = (float *)FUN_0040a3e0(&uStack_6c,afStack_3c,&fStack_c0);
    pfVar9 = afStack_c;
    pfVar6 = (float *)FUN_0040a3e0(&uStack_54,afStack_18,&fStack_bc);
    pfVar8 = afStack_30;
    pvVar7 = (void *)FUN_0040a3e0(&uStack_60,afStack_24,&fStack_c4);
    pvVar7 = (void *)FUN_0040ac30(pvVar7,pfVar8,pfVar6);
    pvVar7 = (void *)FUN_0040ac30(pvVar7,pfVar9,pfVar5);
    FUN_0040ac30(pvVar7,pfVar10,pfVar11);
  }
  *(float *)(param_1 + 0x48) = fStack_88;
  *(undefined4 *)(param_1 + 0x4c) = uStack_84;
  *(undefined4 *)(param_1 + 0x50) = uStack_80;
  FUN_00408740((void *)(param_1 + 0xd4),&fStack_b0,param_2);
  FUN_00414ab0((void *)(param_1 + 0xf4),&fStack_a0,param_2);
  fStack_ac = _DAT_0043cc90 * fStack_ac;
  fStack_a8 = _DAT_0043cc90 * fStack_a8;
  fStack_a4 = _DAT_0043cc90 * fStack_a4;
  fStack_b0 = _DAT_0043cc90 * fStack_b0;
  *(undefined4 *)(param_1 + 0x60) = 0;
  *(float *)(param_1 + 0x54) =
       ((_DAT_0043c71c - fStack_a8 * fStack_a8) - fStack_a4 * fStack_a4) * fStack_a0;
  *(float *)(param_1 + 0x58) = (fStack_a8 * fStack_ac - fStack_b0 * fStack_a4) * fStack_a0;
  *(float *)(param_1 + 0x5c) = (fStack_b0 * fStack_a8 + fStack_a4 * fStack_ac) * fStack_a0;
  *(float *)(param_1 + 100) = (fStack_b0 * fStack_a4 + fStack_a8 * fStack_ac) * fStack_9c;
  fVar3 = _DAT_0043c71c - fStack_ac * fStack_ac;
  *(float *)(param_1 + 0x68) = (fVar3 - fStack_a4 * fStack_a4) * fStack_9c;
  *(undefined4 *)(param_1 + 0x70) = 0;
  *(undefined4 *)(param_1 + 0x80) = 0;
  *(float *)(param_1 + 0x84) = *(float *)(param_1 + 0x48);
  *(undefined4 *)(param_1 + 0x88) = *(undefined4 *)(param_1 + 0x4c);
  *(undefined4 *)(param_1 + 0x8c) = *(undefined4 *)(param_1 + 0x50);
  *(undefined4 *)(param_1 + 0x90) = 0x3f800000;
  *(float *)(param_1 + 0x6c) = (fStack_a4 * fStack_a8 - fStack_ac * fStack_b0) * fStack_9c;
  *(float *)(param_1 + 0x74) = (fStack_a4 * fStack_ac - fStack_b0 * fStack_a8) * fStack_98;
  *(float *)(param_1 + 0x78) = (fStack_ac * fStack_b0 + fStack_a4 * fStack_a8) * fStack_98;
  *(float *)(param_1 + 0x7c) = (fVar3 - fStack_a8 * fStack_a8) * fStack_98;
  return CONCAT31((int3)((uint)*(undefined4 *)(param_1 + 0x4c) >> 8),1);
}


// ==== FUN_0040ac30 @ 0040ac30 ====

void __thiscall FUN_0040ac30(void *this,float *param_1,float *param_2)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  undefined4 local_c [3];
  
  FUN_0040d020(local_c);
  fVar1 = param_2[1];
  fVar2 = *(float *)((int)this + 4);
  fVar3 = param_2[2];
  fVar4 = *(float *)((int)this + 8);
  *param_1 = *param_2 + *(float *)this;
  param_1[1] = fVar1 + fVar2;
  param_1[2] = fVar3 + fVar4;
  return;
}


// ==== FUN_0040a3e0 @ 0040a3e0 ====

void __thiscall FUN_0040a3e0(void *this,float *param_1,float *param_2)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  undefined4 local_c [3];
  
  FUN_0040d020(local_c);
  fVar1 = *(float *)((int)this + 4);
  fVar2 = *param_2;
  fVar3 = *(float *)((int)this + 8);
  fVar4 = *param_2;
  *param_1 = *param_2 * *(float *)this;
  param_1[1] = fVar1 * fVar2;
  param_1[2] = fVar3 * fVar4;
  return;
}


// ==== forced_004082d0 @ 004082d0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall forced_004082d0(int param_1)

{
  int *piVar1;
  int iVar2;
  float fVar3;
  int iVar4;
  undefined4 *puVar5;
  float *pfVar6;
  int iVar7;
  float fStack_50;
  float fStack_4c;
  float fStack_48;
  float fStack_44;
  float fStack_40;
  float fStack_3c;
  float fStack_38;
  float fStack_34;
  float fStack_30;
  float fStack_2c;
  float fStack_28;
  float fStack_24;
  float afStack_20 [4];
  float afStack_10 [4];
  
  FUN_0040d020(&fStack_3c);
  fStack_40 = 0.0;
  FUN_0040d020(&fStack_4c);
  FUN_0040d020(&fStack_2c);
  fStack_30 = 0.0;
  if (*(int *)(param_1 + 0x14) != 1) {
    piVar1 = *(int **)(param_1 + 0x10);
    if (*(int *)(param_1 + 0x14) == 2) {
      iVar2 = *piVar1;
      fStack_40 = *(float *)(iVar2 + 0x2c);
      fStack_3c = *(float *)(iVar2 + 0x30);
      fStack_38 = *(float *)(iVar2 + 0x34);
      fStack_34 = *(float *)(iVar2 + 0x38);
      iVar2 = piVar1[1];
      fVar3 = *(float *)(iVar2 + 0x2c);
      fStack_4c = *(float *)(iVar2 + 0x30);
      fStack_48 = *(float *)(iVar2 + 0x34);
      fStack_44 = *(float *)(iVar2 + 0x38);
      puVar5 = (undefined4 *)
               FUN_00409140(afStack_20,fStack_40,fStack_3c,fStack_38,fStack_34,
                            *(float *)(iVar2 + 0x2c),*(float *)(iVar2 + 0x30),
                            *(float *)(iVar2 + 0x34),*(float *)(iVar2 + 0x38),
                            (_DAT_0043c71c - *(float *)(*piVar1 + 8)) * _DAT_0043cc20);
      iVar2 = *piVar1;
      *(undefined4 *)(iVar2 + 0x3c) = *puVar5;
      *(undefined4 *)(iVar2 + 0x40) = puVar5[1];
      *(undefined4 *)(iVar2 + 0x44) = puVar5[2];
      *(undefined4 *)(iVar2 + 0x48) = puVar5[3];
      iVar2 = *(int *)(param_1 + 0x10);
      puVar5 = (undefined4 *)
               FUN_00409140(afStack_20,fVar3,fStack_4c,fStack_48,fStack_44,fStack_40,fStack_3c,
                            fStack_38,fStack_34,
                            (_DAT_0043c71c - *(float *)(*(int *)(iVar2 + 4) + 8)) * _DAT_0043cc20);
      iVar2 = *(int *)(iVar2 + 4);
      *(undefined4 *)(iVar2 + 0x1c) = *puVar5;
      *(undefined4 *)(iVar2 + 0x20) = puVar5[1];
      *(undefined4 *)(iVar2 + 0x24) = puVar5[2];
      *(undefined4 *)(iVar2 + 0x28) = puVar5[3];
      return;
    }
    iVar2 = *piVar1;
    fStack_40 = *(float *)(iVar2 + 0x2c);
    fStack_3c = *(float *)(iVar2 + 0x30);
    fStack_38 = *(float *)(iVar2 + 0x34);
    fStack_34 = *(float *)(iVar2 + 0x38);
    iVar2 = piVar1[1];
    fStack_50 = *(float *)(iVar2 + 0x2c);
    fStack_4c = *(float *)(iVar2 + 0x30);
    fStack_48 = *(float *)(iVar2 + 0x34);
    fStack_44 = *(float *)(iVar2 + 0x38);
    pfVar6 = FUN_00408a40(afStack_20,fStack_40,fStack_3c,fStack_38,fStack_34,
                          *(float *)(iVar2 + 0x2c),*(float *)(iVar2 + 0x30),*(float *)(iVar2 + 0x34)
                          ,*(float *)(iVar2 + 0x38),*piVar1);
    iVar2 = *piVar1;
    iVar7 = 1;
    *(float *)(iVar2 + 0x3c) = *pfVar6;
    *(float *)(iVar2 + 0x40) = pfVar6[1];
    *(float *)(iVar2 + 0x44) = pfVar6[2];
    *(float *)(iVar2 + 0x48) = pfVar6[3];
    if (1 < *(int *)(param_1 + 0x14) + -1) {
      do {
        iVar2 = *(int *)(param_1 + 0x10);
        iVar4 = *(int *)(iVar2 + -4 + iVar7 * 4);
        fStack_40 = *(float *)(iVar4 + 0x2c);
        fStack_3c = *(float *)(iVar4 + 0x30);
        fStack_38 = *(float *)(iVar4 + 0x34);
        fStack_34 = *(float *)(iVar4 + 0x38);
        iVar4 = *(int *)(iVar2 + iVar7 * 4);
        fStack_50 = *(float *)(iVar4 + 0x2c);
        fStack_4c = *(float *)(iVar4 + 0x30);
        fStack_48 = *(float *)(iVar4 + 0x34);
        fStack_44 = *(float *)(iVar4 + 0x38);
        iVar4 = *(int *)(iVar2 + 4 + iVar7 * 4);
        fStack_30 = *(float *)(iVar4 + 0x2c);
        fStack_2c = *(float *)(iVar4 + 0x30);
        fStack_28 = *(float *)(iVar4 + 0x34);
        fStack_24 = *(float *)(iVar4 + 0x38);
        puVar5 = (undefined4 *)
                 FUN_00408b40(afStack_20,fStack_40,fStack_3c,fStack_38,fStack_34,fStack_50,fStack_4c
                              ,fStack_48,fStack_44,*(float *)(iVar4 + 0x2c),*(float *)(iVar4 + 0x30)
                              ,*(float *)(iVar4 + 0x34),*(float *)(iVar4 + 0x38),
                              *(float *)(iVar2 + -4 + iVar7 * 4),*(float *)(iVar2 + iVar7 * 4),
                              *(int *)(iVar2 + 4 + iVar7 * 4));
        iVar2 = *(int *)(iVar2 + iVar7 * 4);
        *(undefined4 *)(iVar2 + 0x1c) = *puVar5;
        *(undefined4 *)(iVar2 + 0x20) = puVar5[1];
        *(undefined4 *)(iVar2 + 0x24) = puVar5[2];
        *(undefined4 *)(iVar2 + 0x28) = puVar5[3];
        iVar2 = *(int *)(param_1 + 0x10);
        puVar5 = (undefined4 *)
                 FUN_00408e40(afStack_10,fStack_40,fStack_3c,fStack_38,fStack_34,fStack_50,fStack_4c
                              ,fStack_48,fStack_44,fStack_30,fStack_2c,fStack_28,fStack_24,
                              *(float *)(iVar2 + -4 + iVar7 * 4),*(float *)(iVar2 + iVar7 * 4),
                              *(int *)(iVar2 + 4 + iVar7 * 4));
        iVar2 = *(int *)(iVar2 + iVar7 * 4);
        iVar7 = iVar7 + 1;
        *(undefined4 *)(iVar2 + 0x3c) = *puVar5;
        *(undefined4 *)(iVar2 + 0x40) = puVar5[1];
        *(undefined4 *)(iVar2 + 0x44) = puVar5[2];
        *(undefined4 *)(iVar2 + 0x48) = puVar5[3];
      } while (iVar7 < *(int *)(param_1 + 0x14) + -1);
    }
    iVar2 = *(int *)(param_1 + 0x10);
    pfVar6 = FUN_00408ac0(afStack_10,fStack_50,fStack_4c,fStack_48,fStack_44,fStack_30,fStack_2c,
                          fStack_28,fStack_24,*(int *)(iVar2 + iVar7 * 4));
    iVar2 = *(int *)(iVar2 + iVar7 * 4);
    *(float *)(iVar2 + 0x1c) = *pfVar6;
    *(float *)(iVar2 + 0x20) = pfVar6[1];
    *(float *)(iVar2 + 0x24) = pfVar6[2];
    *(float *)(iVar2 + 0x28) = pfVar6[3];
  }
  return;
}


// ==== FUN_00408a40 @ 00408a40 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float * FUN_00408a40(float *param_1,float param_2,float param_3,float param_4,float param_5,
                    float param_6,float param_7,float param_8,float param_9,int param_10)

{
  FUN_00409140(param_1,param_2,param_3,param_4,param_5,param_6,param_7,param_8,param_9,
               (_DAT_0043c71c - *(float *)(param_10 + 8)) *
               (*(float *)(param_10 + 0x10) * *(float *)(param_10 + 0xc) + _DAT_0043c71c) *
               _DAT_0043cc20);
  return param_1;
}


// ==== FUN_00408ac0 @ 00408ac0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float * FUN_00408ac0(float *param_1,float param_2,float param_3,float param_4,float param_5,
                    float param_6,float param_7,float param_8,float param_9,int param_10)

{
  FUN_00409140(param_1,param_6,param_7,param_8,param_9,param_2,param_3,param_4,param_5,
               (_DAT_0043c71c - *(float *)(param_10 + 8)) *
               (_DAT_0043c71c - *(float *)(param_10 + 0x10) * *(float *)(param_10 + 0xc)) *
               _DAT_0043cc20);
  return param_1;
}


// ==== FUN_00408b40 @ 00408b40 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_00408b40(undefined4 *param_1,float param_2,float param_3,float param_4,float param_5,
                 float param_6,float param_7,float param_8,float param_9,float param_10,
                 float param_11,float param_12,float param_13,float param_14,float param_15,
                 int param_16)

{
  int *piVar1;
  float fVar2;
  int iVar3;
  undefined4 uVar4;
  undefined4 uVar5;
  undefined4 uVar6;
  float fVar7;
  float fVar8;
  float *pfVar9;
  undefined4 *puVar10;
  float fVar11;
  float local_3c;
  float local_38;
  float local_34;
  float local_30;
  float local_2c;
  float local_28;
  float local_24;
  float local_20;
  float local_1c;
  float local_18;
  float local_14;
  undefined4 local_10;
  undefined4 local_c [3];
  
  FUN_0040d020(&local_3c);
  FUN_0040d020(&local_2c);
  local_30 = 0.0;
  FUN_0040d020(&local_1c);
  local_20 = 0.0;
  FUN_0040d020(local_c);
  fVar8 = param_15;
  fVar11 = param_7;
  fVar7 = param_6;
  local_10 = 0;
  pfVar9 = (float *)FUN_00409140(&param_2,param_6,param_7,param_8,param_9,param_2,param_3,param_4,
                                 param_5,(*(float *)((int)param_15 + 0x10) + _DAT_0043c71c) *
                                         _DAT_0043cc24);
  fVar2 = *pfVar9;
  local_3c = pfVar9[1];
  local_38 = pfVar9[2];
  local_34 = pfVar9[3];
  pfVar9 = (float *)FUN_00409140(&param_10,fVar7,fVar11,param_8,param_9,param_10,param_11,param_12,
                                 param_13,(_DAT_0043c71c - *(float *)((int)fVar8 + 0x10)) *
                                          _DAT_0043cc20);
  local_30 = *pfVar9;
  local_2c = pfVar9[1];
  local_28 = pfVar9[2];
  local_24 = pfVar9[3];
  piVar1 = (int *)((int)param_14 + 4);
  param_2 = *(float *)((int)fVar8 + 4);
  param_14 = *(float *)((int)fVar8 + 0xc);
  param_15 = (float)((int)param_2 - *piVar1);
  iVar3 = *(int *)(param_16 + 4);
  pfVar9 = (float *)FUN_00409140(&param_10,fVar2,local_3c,local_38,local_34,*pfVar9,pfVar9[1],
                                 pfVar9[2],pfVar9[3],
                                 (*(float *)((int)fVar8 + 0xc) + _DAT_0043c71c) * _DAT_0043c658);
  local_20 = *pfVar9;
  local_1c = pfVar9[1];
  local_18 = pfVar9[2];
  fVar11 = (float)(iVar3 - (int)param_2);
  local_14 = pfVar9[3];
  fVar2 = (*(float *)((int)fVar8 + 8) - _DAT_0043c71c) *
          ((param_15 / ((float)(int)fVar11 + param_15) - _DAT_0043c658) *
           (_DAT_0043c71c - ABS(param_14)) + _DAT_0043c658);
  param_14 = fVar11;
  puVar10 = (undefined4 *)
            FUN_00409140(&param_6,fVar7,param_7,param_8,param_9,*pfVar9,pfVar9[1],pfVar9[2],
                         pfVar9[3],fVar2 + fVar2);
  uVar4 = puVar10[1];
  uVar5 = puVar10[2];
  uVar6 = puVar10[3];
  *param_1 = *puVar10;
  param_1[1] = uVar4;
  param_1[2] = uVar5;
  param_1[3] = uVar6;
  return;
}


// ==== FUN_00408e40 @ 00408e40 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_00408e40(undefined4 *param_1,float param_2,float param_3,float param_4,float param_5,
                 float param_6,float param_7,float param_8,float param_9,float param_10,
                 float param_11,float param_12,float param_13,float param_14,float param_15,
                 int param_16)

{
  float fVar1;
  int iVar2;
  undefined4 uVar3;
  undefined4 uVar4;
  undefined4 uVar5;
  float fVar6;
  float fVar7;
  float *pfVar8;
  undefined4 *puVar9;
  float fVar10;
  float local_3c;
  float local_38;
  float local_34;
  float local_30;
  float local_2c;
  float local_28;
  float local_24;
  float local_20;
  float local_1c;
  float local_18;
  float local_14;
  undefined4 local_10;
  undefined4 local_c [3];
  
  FUN_0040d020(&local_3c);
  FUN_0040d020(&local_2c);
  local_30 = 0.0;
  FUN_0040d020(&local_1c);
  local_20 = 0.0;
  FUN_0040d020(local_c);
  fVar7 = param_15;
  fVar10 = param_7;
  fVar6 = param_6;
  local_10 = 0;
  pfVar8 = (float *)FUN_00409140(&param_2,param_6,param_7,param_8,param_9,param_2,param_3,param_4,
                                 param_5,(*(float *)((int)param_15 + 0x10) + _DAT_0043c71c) *
                                         _DAT_0043cc24);
  fVar1 = *pfVar8;
  local_3c = pfVar8[1];
  local_38 = pfVar8[2];
  local_34 = pfVar8[3];
  pfVar8 = (float *)FUN_00409140(&param_10,fVar6,fVar10,param_8,param_9,param_10,param_11,param_12,
                                 param_13,(_DAT_0043c71c - *(float *)((int)fVar7 + 0x10)) *
                                          _DAT_0043cc20);
  iVar2 = *(int *)((int)fVar7 + 4);
  local_30 = *pfVar8;
  local_2c = pfVar8[1];
  local_28 = pfVar8[2];
  local_24 = pfVar8[3];
  param_2 = *(float *)((int)param_14 + 4);
  param_14 = *(float *)((int)fVar7 + 0xc);
  param_15 = (float)(*(int *)(param_16 + 4) - iVar2);
  pfVar8 = (float *)FUN_00409140(&param_10,fVar1,local_3c,local_38,local_34,*pfVar8,pfVar8[1],
                                 pfVar8[2],pfVar8[3],
                                 _DAT_0043c658 - *(float *)((int)fVar7 + 0xc) * _DAT_0043c658);
  local_20 = *pfVar8;
  local_1c = pfVar8[1];
  local_18 = pfVar8[2];
  fVar10 = (float)(iVar2 - (int)param_2);
  local_14 = pfVar8[3];
  fVar1 = ABS(param_14);
  param_14 = fVar10;
  puVar9 = (undefined4 *)
           FUN_00409140(&param_6,fVar6,param_7,param_8,param_9,*pfVar8,pfVar8[1],pfVar8[2],pfVar8[3]
                        ,(*(float *)((int)fVar7 + 8) - _DAT_0043c71c) *
                         ((param_15 / ((float)(int)fVar10 + param_15) - _DAT_0043c658) *
                          (_DAT_0043c71c - fVar1) + _DAT_0043c658) * _DAT_0043cc28);
  uVar3 = puVar9[1];
  uVar4 = puVar9[2];
  uVar5 = puVar9[3];
  *param_1 = *puVar9;
  param_1[1] = uVar3;
  param_1[2] = uVar4;
  param_1[3] = uVar5;
  return;
}


// ==== FUN_0040a3e0 @ 0040a3e0 ====

void __thiscall FUN_0040a3e0(void *this,float *param_1,float *param_2)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  undefined4 local_c [3];
  
  FUN_0040d020(local_c);
  fVar1 = *(float *)((int)this + 4);
  fVar2 = *param_2;
  fVar3 = *(float *)((int)this + 8);
  fVar4 = *param_2;
  *param_1 = *param_2 * *(float *)this;
  param_1[1] = fVar1 * fVar2;
  param_1[2] = fVar3 * fVar4;
  return;
}


// ==== FUN_0040ac30 @ 0040ac30 ====

void __thiscall FUN_0040ac30(void *this,float *param_1,float *param_2)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  undefined4 local_c [3];
  
  FUN_0040d020(local_c);
  fVar1 = param_2[1];
  fVar2 = *(float *)((int)this + 4);
  fVar3 = param_2[2];
  fVar4 = *(float *)((int)this + 8);
  *param_1 = *param_2 + *(float *)this;
  param_1[1] = fVar1 + fVar2;
  param_1[2] = fVar3 + fVar4;
  return;
}


