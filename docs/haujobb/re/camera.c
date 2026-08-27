// ==== FUN_00401d40 @ 00401d40 ====

void __cdecl FUN_00401d40(int param_1,int param_2)

{
  int unaff_retaddr;
  undefined4 uVar1;
  
  if (param_2 == 0) {
    param_2 = 1;
  }
  glMatrixMode(0x1701);
  glLoadIdentity();
  uVar1 = 0x3fb99999;
  gluPerspective(0,0x40468000,(double)unaff_retaddr / (double)param_1,0xa0000000,0x3fb99999,0,
                 0x40c38800);
  glViewport(0,0,uVar1,param_2);
  glMatrixMode(0x1700);
  glLoadIdentity();
  DAT_00488660 = param_2;
  DAT_00488664 = uVar1;
  return;
}


// ==== FUN_00412c30 @ 00412c30 ====

void FUN_00412c30(int param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4)

{
  int iVar1;
  
  iVar1 = 0;
  if (0 < *(int *)(param_1 + 0x1c)) {
    do {
      (**(code **)(**(int **)(*(int *)(param_1 + 0x18) + iVar1 * 4) + 0xc))(param_2,param_3,param_4)
      ;
      FUN_00412c30(*(int *)(*(int *)(param_1 + 0x18) + iVar1 * 4),param_2,param_3,param_4);
      iVar1 = iVar1 + 1;
    } while (iVar1 < *(int *)(param_1 + 0x1c));
  }
  return;
}


// ==== FUN_00412c90 @ 00412c90 ====

void __thiscall FUN_00412c90(void *this,int param_1)

{
  int iVar1;
  undefined4 uVar2;
  int unaff_EBP;
  int iVar3;
  int unaff_retaddr;
  undefined4 uStack_24;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  iVar3 = 0;
  if (0 < *(int *)(param_1 + 0x1c)) {
    do {
      glPushMatrix();
      glMultMatrixf(*(int *)(*(int *)(param_1 + 0x18) + iVar3 * 4) + 0x54);
      iVar1 = *(int *)(*(int *)(param_1 + 0x18) + iVar3 * 4);
      if (*(int *)(iVar1 + 0xc) == 5) {
        uStack_24 = *(undefined4 *)(iVar1 + 0x48);
        uStack_20 = *(undefined4 *)(iVar1 + 0x4c);
        uStack_1c = *(undefined4 *)(iVar1 + 0x50);
        uStack_18 = 0x3f800000;
        uStack_14 = *(undefined4 *)(iVar1 + 200);
        uStack_10 = *(undefined4 *)(iVar1 + 0xcc);
        uStack_c = *(undefined4 *)(iVar1 + 0xd0);
        iVar3 = *(int *)((int)this + 0x114);
        uStack_8 = 0x3f800000;
        *(int *)((int)this + 0x114) = iVar3 + 1;
        uVar2 = FUN_00411740(iVar3);
        glLightfv(uVar2,0x1203,&uStack_24);
        glLightfv(uVar2,0x1201,&uStack_20);
        glLightf(uVar2,0x1207,*(undefined4 *)(iVar1 + 0xbc));
        glLightf(uVar2,0x1208,*(undefined4 *)(iVar1 + 0xc0));
        glLightf(uVar2,0x1209,*(undefined4 *)(iVar1 + 0xc4));
        glEnable(uVar2);
        iVar3 = unaff_EBP;
        param_1 = unaff_retaddr;
      }
      iVar1 = *(int *)(*(int *)(param_1 + 0x18) + iVar3 * 4);
      if (0 < *(int *)(iVar1 + 0x1c)) {
        FUN_00412c90(this,iVar1);
      }
      glPopMatrix();
      iVar3 = iVar3 + 1;
    } while (iVar3 < *(int *)(param_1 + 0x1c));
  }
  return;
}


// ==== FUN_00410e90 @ 00410e90 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __thiscall FUN_00410e90(void *this,float param_1)

{
  int iVar1;
  float *pfVar2;
  int iVar3;
  float fVar4;
  float fVar5;
  float10 fVar6;
  undefined4 uVar7;
  undefined4 uVar8;
  float fVar9;
  float fVar10;
  float fVar11;
  float local_8c;
  float fStack_88;
  float fStack_84;
  float fStack_80;
  float fStack_7c;
  float fStack_78;
  float fStack_74;
  float fStack_70;
  float fStack_6c;
  float fStack_68;
  float local_64;
  float local_60;
  float local_5c;
  float local_58;
  float fStack_54;
  float fStack_50;
  float fStack_48;
  float fStack_44;
  float fStack_40;
  float fStack_38;
  float fStack_34;
  float fStack_30;
  float fStack_28;
  float fStack_24;
  float fStack_20;
  
  if (*(int *)((int)this + 0x2c) < *(int *)((int)this + 0x3c) + -1) {
    do {
      iVar1 = *(int *)((int)this + 0x2c) + 1;
      if (param_1 < (float)*(int *)(*(int *)(*(int *)((int)this + 0x38) + iVar1 * 4) + 4)) break;
      *(int *)((int)this + 0x2c) = iVar1;
    } while (iVar1 < *(int *)((int)this + 0x3c) + -1);
  }
  iVar1 = *(int *)((int)this + 0x2c);
  while ((0 < iVar1 &&
         (param_1 < (float)*(int *)(*(int *)(*(int *)((int)this + 0x38) +
                                            *(int *)((int)this + 0x2c) * 4) + 4)))) {
    iVar1 = *(int *)((int)this + 0x2c) + -1;
    *(int *)((int)this + 0x2c) = iVar1;
  }
  if ((*(int *)((int)this + 0x3c) == 1) ||
     (iVar1 = *(int *)((int)this + 0x2c), iVar1 == *(int *)((int)this + 0x3c) + -1)) {
    iVar1 = *(int *)(*(int *)((int)this + 0x38) + *(int *)((int)this + 0x2c) * 4);
    local_64 = *(float *)(iVar1 + 0x28);
    local_60 = *(float *)(iVar1 + 0x2c);
    local_5c = *(float *)(iVar1 + 0x30);
  }
  else {
    iVar3 = *(int *)(*(int *)((int)this + 0x38) + iVar1 * 4);
    local_58 = *(float *)(*(int *)((int)this + 0x38) + 4 + iVar1 * 4);
    local_8c = (float)(*(int *)((int)local_58 + 4) - *(int *)(iVar3 + 4));
    FUN_00415ad0(&local_64,*(float *)(iVar3 + 0x28),*(float *)(iVar3 + 0x2c),
                 *(float *)(iVar3 + 0x30),*(float *)(iVar3 + 0x34),*(float *)(iVar3 + 0x38),
                 *(float *)(iVar3 + 0x3c),*(float *)((int)local_58 + 0x28),
                 *(float *)((int)local_58 + 0x2c),*(float *)((int)local_58 + 0x30),
                 *(float *)((int)local_58 + 0x1c),*(float *)((int)local_58 + 0x20),
                 *(float *)((int)local_58 + 0x24),
                 (param_1 - (float)*(int *)(iVar3 + 4)) / (float)(int)local_8c);
  }
  pfVar2 = (float *)((int)this + 0x48);
  *pfVar2 = local_64;
  *(float *)((int)this + 0x4c) = local_60;
  *(float *)((int)this + 0x50) = local_5c;
  (**(code **)(**(int **)((int)this + 0xf8) + 0xc))(param_1,0,0);
  iVar1 = *(int *)((int)this + 0xf8);
  fStack_70 = *(float *)(iVar1 + 0x48);
  fStack_6c = *(float *)(iVar1 + 0x4c);
  fStack_68 = *(float *)(iVar1 + 0x50);
  glMatrixMode(0x1701);
  glLoadIdentity();
  FUN_0040d020(&local_8c);
  FUN_0040d020(&local_64);
  FUN_0040d020((undefined4 *)&stack0xffffff68);
  fStack_74 = fStack_74 - *pfVar2;
  fStack_88 = fStack_70 - *(float *)((int)this + 0x4c);
  local_5c = 0.0;
  fVar4 = fStack_6c - *(float *)((int)this + 0x50);
  fStack_84 = (float)_DAT_0043c548 /
              SQRT(fStack_74 * fStack_74 + fStack_88 * fStack_88 + fVar4 * fVar4);
  local_8c = fStack_84 * fStack_74;
  fStack_88 = fStack_84 * fStack_88;
  fStack_84 = fStack_84 * fVar4;
  fVar4 = -local_8c;
  local_60 = (float)_DAT_0043c548 / SQRT(fStack_88 * fStack_88 + fVar4 * fVar4);
  local_64 = local_60 * fStack_88;
  local_60 = local_60 * fVar4;
  FUN_0040d020(&fStack_80);
  fStack_80 = local_60 * fStack_84 - local_5c * fStack_88;
  fStack_7c = local_5c * local_8c - local_64 * fStack_84;
  fStack_78 = local_64 * fStack_88 - local_60 * local_8c;
  fVar5 = (float)_DAT_0043c548 /
          SQRT(fStack_80 * fStack_80 + fStack_7c * fStack_7c + fStack_78 * fStack_78);
  fVar9 = fStack_80 * fVar5;
  fVar10 = fVar5 * fStack_7c;
  fVar5 = fVar5 * fStack_78;
  FUN_0040d050(&local_58);
  fVar6 = FUN_004153c0((int)this + 0xd8,param_1);
  fStack_68 = (float)fVar6;
  FUN_0040d090(&local_58,&fStack_68);
  FUN_0040d020(&fStack_80);
  fStack_80 = local_58 * fVar9 + fStack_38 * fVar5 + fStack_48 * fVar10 + fStack_28;
  fVar4 = fStack_34 * fVar5 + fStack_44 * fVar10 + fStack_54 * fVar9 + fStack_24;
  fVar5 = fStack_30 * fVar5 + fStack_40 * fVar10 + fStack_50 * fVar9 + fStack_20;
  fVar11 = 0.0;
  fVar10 = 1.4499999;
  fVar9 = -1.0842022e-19;
  uVar8 = 0x3ff46e46;
  uVar7 = 0xe46e46e4;
  fStack_7c = fVar4;
  fStack_78 = fVar5;
  fVar6 = FUN_004153c0((int)this + 0xb8,param_1);
  gluPerspective((double)(fVar6 * (float10)_DAT_0043cd78 * (float10)_DAT_0043cd70),uVar7,uVar8);
  gluLookAt((double)*pfVar2,(double)*(float *)((int)this + 0x4c),
            (double)*(float *)((int)this + 0x50),(double)fVar4,(double)fVar5,(double)local_8c,
            (double)fVar9,(double)fVar10,(double)fVar11);
  glMatrixMode(0x1700);
  glLoadIdentity();
  return;
}


