// ==== FUN_00404650 @ 00404650 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00404650(float param_1)

{
  float fVar1;
  int iVar2;
  int iVar3;
  char unaff_BP;
  float unaff_ESI;
  float10 fVar4;
  float10 fVar5;
  longlong lVar6;
  float fVar7;
  float fVar8;
  undefined4 uVar9;
  undefined4 uVar10;
  undefined4 uVar11;
  float fVar12;
  undefined4 uVar13;
  undefined4 uVar14;
  undefined4 uVar15;
  float fVar16;
  undefined4 uVar17;
  undefined4 uVar18;
  undefined4 uVar19;
  undefined4 uVar20;
  double dVar21;
  undefined4 uVar23;
  double dVar22;
  int iVar24;
  int iVar25;
  int iVar26;
  undefined4 uStack_4c;
  undefined4 uStack_24;
  
  glPushMatrix();
  glDrawBuffer(0x405);
  glMatrixMode(0x1701);
  glLoadIdentity();
  glMatrixMode(0x1700);
  glLoadIdentity();
  gluPerspective((double)param_1,(double)DAT_00488664 / (double)DAT_00488660,0xa0000000,0x3fb99999,0
                );
  FUN_0040c990();
  glDisable(0xb50);
  glShadeModel(0x1d01);
  glEnable(0xde1);
  uVar18 = 0xde1;
  glBindTexture();
  glEnable(0xbe2,uVar18,uStack_24);
  glBlendFunc(0x302,0x302);
  glDisable();
  glDepthMask(0);
  glDisable(0xb44);
  if (unaff_BP == '\0') {
    lVar6 = __ftol();
    iVar3 = (int)lVar6;
    uVar20 = 0;
    uVar19 = 0;
    uVar18 = 0x3f800000;
    fVar4 = FUN_004045e0(iVar3,2033.0);
    glRotatef((float)fVar4,uVar18,uVar19,uVar20);
    uVar20 = 0;
    uVar19 = 0x3f800000;
    uVar18 = 0;
    fVar4 = FUN_004045e0(iVar3,3193.0);
    glRotatef((float)fVar4,uVar18,uVar19,uVar20);
    uVar20 = 0x3f800000;
    uVar19 = 0;
    uVar18 = 0;
    fVar4 = FUN_004045e0(iVar3,4693.0);
    glRotatef((float)fVar4,uVar18,uVar19,uVar20);
    uVar18 = 0;
    fVar4 = FUN_004045e0(iVar3,1545.0);
    fVar12 = (float)(fVar4 * (float10)_DAT_0043c970);
    fVar4 = FUN_004045e0(iVar3,1845.5);
    glTranslatef((float)(fVar4 * (float10)_DAT_0043c970),fVar12,uVar18);
  }
  uVar19 = 0;
  uVar18 = 0;
  glTranslatef(0,0,uStack_4c * (float)_DAT_0043c688 * (float)_DAT_0043c968 + (float)_DAT_0043c960);
  lVar6 = __ftol();
  iVar3 = (int)lVar6;
  if ((float)iVar3 < unaff_ESI + _DAT_0043c958) {
    iVar2 = iVar3 * -600;
    do {
      glPushMatrix();
      fVar12 = (float)iVar2;
      uVar17 = 0;
      uVar20 = 0;
      glTranslatef(0,0,fVar12);
      iVar26 = 0;
      iVar24 = 0;
      dVar22 = _DAT_0043c948 * 1089701888.0;
      do {
        iVar25 = iVar24;
        glPushMatrix();
        dVar21 = (double)iVar26;
        fVar7 = (((float)_DAT_0043c918 - (float)iVar26 * (float)_DAT_0043c920) -
                (float)_DAT_0043c910) * (float)_DAT_0043c550;
        fVar1 = (float)dVar22 + (float)iVar26;
        fVar16 = (float)iVar25;
        fVar4 = (float10)fsin((float10)fVar1 * (float10)_DAT_0043c908);
        fVar5 = (float10)fsin((float10)fVar1 * (float10)_DAT_0043c900);
        fVar8 = (float)((fVar5 + fVar4 * (float10)_DAT_0043c550) * (float10)fVar7);
        fVar4 = (float10)fcos((float10)fVar1 * (float10)_DAT_0043c908);
        fVar5 = (float10)fcos((float10)fVar1 * (float10)_DAT_0043c900);
        glTranslatef((float)((fVar5 + fVar4 * (float10)_DAT_0043c550) * (float10)fVar7),fVar8,fVar16
                    );
        uVar23 = (undefined4)((ulonglong)dVar22 >> 0x20);
        uVar15 = 0;
        uVar14 = 0;
        fVar7 = (float)((float10)(double)CONCAT44(SUB84(dVar21,0),uVar19) * (float10)_DAT_0043c8f8);
        glRotatef(fVar7,0,0,0x3f800000);
        uVar13 = 0;
        uVar11 = 0x3f800000;
        uVar10 = 0;
        uVar9 = 0x42b40000;
        glRotatef();
        dVar21 = (double)CONCAT44(uVar17,uVar20) + (double)CONCAT44(uVar15,uVar14);
        uVar15 = 0;
        uVar14 = 0;
        glRotatef((float)((float10)dVar21 * (float10)_DAT_0043c8f0 +
                         (float10)(double)CONCAT44(uVar18,fVar12)),0,0,0x3f800000,uVar9,uVar10,
                  uVar11);
        uVar10 = 0x40e00000;
        uVar9 = 0x40a00000;
        glRotatef((float)((float10)(double)CONCAT44(fVar7,uVar13) * (float10)_DAT_0043c8e8 +
                         (float10)(double)CONCAT44(uVar17,uVar20)),0x40800000,0x40a00000,0x40e00000)
        ;
        fsin((float10)(double)CONCAT44(uVar15,uVar14) * (float10)_DAT_0043c8e0 +
             (float10)(double)CONCAT44(fVar16,fVar8));
        lVar6 = __ftol();
        fVar7 = (float)(int)lVar6 * (float)_DAT_0043c8c8;
        dVar22 = (double)CONCAT44(uVar23,fVar7);
        glScalef(fVar7,fVar7,fVar7);
        fsin((float10)(double)CONCAT44(uVar10,uVar9) * (float10)_DAT_0043c8c0 +
             (float10)(double)CONCAT44(fVar8,(int)((ulonglong)dVar21 >> 0x20)));
        lVar6 = __ftol();
        fVar8 = (float)(int)lVar6 * (float)_DAT_0043c8c8;
        fsin((float10)(double)CONCAT44(uVar10,uVar9) * (float10)_DAT_0043c8a8 +
             (float10)(double)CONCAT44(uVar20,fVar16));
        lVar6 = __ftol();
        fVar7 = (float)(int)lVar6 * (float)_DAT_0043c8c8;
        lVar6 = __ftol();
        glColor3f((float)(int)lVar6 * (float)_DAT_0043c8c8,fVar7,fVar8);
        glCallList(DAT_0044a958);
        glPopMatrix();
        iVar24 = iVar24 + 100;
        iVar26 = iVar26 + 1;
      } while (iVar24 < 400);
      glPopMatrix();
      iVar3 = iVar3 + 1;
      iVar2 = iVar2 + -600;
    } while ((float)iVar3 < SUB84((double)fVar1,0));
  }
  glPopMatrix();
  return;
}


// ==== FUN_00404df0 @ 00404df0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_00404df0(void)

{
  float fVar1;
  
  glMatrixMode(0x1700);
  glLoadIdentity();
  glMatrixMode(0x1701);
  glLoadIdentity();
  gluPerspective(0,0x40568000,(double)DAT_00488664 / (double)DAT_00488660,0xa0000000,0x3fb99999,0,
                 0x40f38800);
  FUN_0040c990();
  glDisable(0xb50);
  glShadeModel(0x1d01);
  glEnable(0xbe2);
  glBlendFunc(0x302,0x302);
  fVar1 = 4.1044e-42;
  glDisable(0xb71);
  glDepthMask(0);
  glDisable(0xb44);
  glMatrixMode(0x1700);
  glLoadIdentity();
  glMatrixMode();
  glPushMatrix();
  glRotatef(fVar1 * (float)_DAT_0043c950,0,0,0x3f800000);
  FUN_00404bb0(1.0,8.25085e-42);
  glPopMatrix();
  return;
}


// ==== FUN_004035e0 @ 004035e0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_004035e0(float param_1,int param_2)

{
  float10 fVar1;
  float10 fVar2;
  float10 fVar3;
  float10 fVar4;
  undefined4 *puVar5;
  undefined4 *puVar6;
  float fVar7;
  float10 fVar8;
  float10 fVar9;
  float10 fVar10;
  float10 fVar11;
  int local_4;
  
  fVar8 = (float10)param_1;
  fVar1 = (float10)_DAT_0043c698;
  fVar9 = (float10)param_1;
  fVar2 = (float10)_DAT_0043c690;
  local_4 = 0;
  puVar5 = (undefined4 *)(param_2 + 0xc);
  do {
    param_1 = 0.0;
    fVar10 = (float10)fcos((float10)local_4 + fVar8 * fVar1);
    fVar3 = (float10)_DAT_0043c688;
    fVar4 = (float10)_DAT_0043c660;
    puVar6 = puVar5;
    do {
      fVar7 = (float)((int)param_1 + 1);
      puVar5 = puVar6 + 4;
      puVar6[-3] = (float)((float10)(int)param_1 * (float10)_DAT_0043c660 + fVar10 * fVar3);
      fVar11 = (float10)fsin((float10)(int)param_1 + fVar9 * fVar2);
      puVar6[-2] = (float)(fVar11 * (float10)_DAT_0043c688 + (float10)local_4 * fVar4);
      *puVar6 = 0x3f800000;
      puVar6[-1] = 0;
      puVar6 = puVar5;
      param_1 = fVar7;
    } while ((int)fVar7 < 0x40);
    local_4 = local_4 + 1;
  } while (local_4 < 0x40);
  return;
}


// ==== FUN_00403680 @ 00403680 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00403680(float param_1,int param_2)

{
  float10 fVar1;
  float10 fVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  undefined4 *puVar6;
  undefined4 *puVar7;
  int iVar8;
  float10 fVar9;
  float10 fVar10;
  float10 fVar11;
  float10 fVar12;
  float10 fVar13;
  float10 fVar14;
  
  fVar9 = (float10)param_1;
  fVar1 = (float10)_DAT_0043c6e0;
  fVar3 = param_1 * (float)_DAT_0043c6d8;
  iVar8 = 0;
  puVar6 = (undefined4 *)(param_2 + 0xc);
  fVar4 = param_1 * (float)_DAT_0043c6d0;
  fVar5 = param_1 * (float)_DAT_0043c6c8;
  do {
    fVar10 = (float10)iVar8;
    param_1 = 0.0;
    fVar11 = (float10)fcos(fVar10 * (float10)_DAT_0043c6c0 + fVar9 * fVar1);
    fVar12 = (float10)fcos((float10)fVar5 - fVar10 * (float10)_DAT_0043c6b8);
    fVar2 = (float10)_DAT_0043c660;
    puVar7 = puVar6;
    do {
      fVar13 = (float10)(int)param_1;
      param_1 = (float)((int)param_1 + 1);
      puVar6 = puVar7 + 4;
      fVar14 = (float10)fsin((float10)fVar4 - fVar13 * (float10)_DAT_0043c6b0);
      puVar7[-3] = (float)(fVar13 * (float10)_DAT_0043c660 +
                          fVar14 * (float10)(double)fVar11 * (float10)_DAT_0043c6a8);
      fVar13 = (float10)fsin(fVar13 * (float10)_DAT_0043c6a0 + (float10)fVar3);
      puVar7[-2] = (float)(fVar13 * (float10)(double)fVar12 * (float10)_DAT_0043c6a8 +
                          fVar10 * fVar2);
      *puVar7 = 0x3f800000;
      puVar7[-1] = 0;
      puVar7 = puVar6;
    } while ((int)param_1 < 0x40);
    iVar8 = iVar8 + 1;
  } while (iVar8 < 0x40);
  return;
}


// ==== FUN_00403fe0 @ 00403fe0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_00403fe0(void)

{
  double dVar1;
  int iVar2;
  float fVar3;
  undefined4 uVar4;
  float fVar5;
  undefined4 uVar6;
  undefined4 uVar7;
  float fVar8;
  undefined4 uVar9;
  undefined4 *puStack_68;
  float fVar10;
  int iVar11;
  undefined4 uStack_1c;
  
  glPushMatrix();
  glMatrixMode(0x1701);
  glLoadIdentity();
  glMatrixMode(0x1700);
  glLoadIdentity();
  iVar11 = 0x3ff00000;
  gluPerspective(0,0x40568000,0,0x3ff00000,0xa0000000,0x3fb99999,0,0x409f4000);
  FUN_0040c990();
  glBindTexture(0xde1,uStack_1c);
  glDisable(0xb71);
  glDisable(0xb50);
  glEnable();
  uVar9 = 0x302;
  glBlendFunc(0x302,1);
  glDepthMask(0);
  glDisable(0xb44);
  glBegin(7);
  puStack_68 = (undefined4 *)(iVar11 + 4);
  iVar11 = -0x20;
  do {
    fVar10 = ((float)iVar11 + (float)_DAT_0043c550) * (float)_DAT_0043c888;
    iVar11 = -0x20;
    do {
      uVar7 = puStack_68[2];
      glColor3f(uVar7,uVar7,uVar7);
      glTexCoord2f(puStack_68[-1],*puStack_68);
      dVar1 = (double)(int)fVar10;
      fVar3 = ((float)(int)fVar10 + (float)_DAT_0043c550) * (float)_DAT_0043c888;
      fVar8 = -(float)puStack_68[1] - _DAT_0043c71c;
      glVertex3f(uVar9,fVar3,fVar8);
      uVar7 = puStack_68[6];
      glColor3f(uVar7,uVar7,uVar7);
      uVar6 = puStack_68[4];
      glTexCoord2f(puStack_68[3],uVar6);
      fVar5 = -(float)puStack_68[5] - _DAT_0043c71c;
      glVertex3f(fVar8,fVar3,fVar5);
      uVar4 = puStack_68[0x106];
      glColor3f(uVar4,uVar4,uVar4);
      uVar4 = puStack_68[0x103];
      glTexCoord2f(uVar4,puStack_68[0x104]);
      fVar3 = (float)(((float10)(double)CONCAT44(uVar7,uVar6) + (float10)_DAT_0043c890) *
                     (float10)_DAT_0043c888);
      glVertex3f(fVar5,fVar3,-(float)puStack_68[0x105] - _DAT_0043c71c);
      uVar7 = puStack_68[0x102];
      glColor3f(uVar7,uVar7,uVar7);
      glTexCoord2f(puStack_68[0xff],puStack_68[0x100]);
      glVertex3f(uVar4,fVar3,-(float)puStack_68[0x101] - _DAT_0043c71c);
      puStack_68 = puStack_68 + 0x100;
      iVar2 = iVar11 + 0x21;
      iVar11 = iVar11 + 1;
    } while (iVar2 < 0x3f);
    iVar2 = SUB84(dVar1,0);
    puStack_68 = (undefined4 *)((ulonglong)dVar1 >> 0x20);
    iVar11 = iVar2 + 1;
    puStack_68 = (undefined4 *)((int)puStack_68 + 0x10);
  } while (iVar2 + 0x21 < 0x3f);
  glEnd();
  glPopMatrix();
  return;
}


// ==== FUN_00403880 @ 00403880 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00403880(float param_1,float param_2)

{
  float10 fVar1;
  float10 fVar2;
  float10 fVar3;
  float10 fVar4;
  float fVar5;
  float fVar6;
  float fVar7;
  float fVar8;
  int iVar9;
  float *pfVar10;
  int iVar11;
  int iVar12;
  int iVar13;
  float10 fVar14;
  float10 fVar15;
  float10 fVar16;
  float10 fVar17;
  float10 extraout_ST0;
  float10 fVar18;
  float10 fVar19;
  float10 fVar20;
  float10 fVar21;
  longlong lVar22;
  int local_18;
  
  fVar14 = (float10)fsin((float10)param_1 * (float10)_DAT_0043c798);
  fVar15 = (float10)fcos((float10)param_1 * (float10)_DAT_0043c790);
  fVar16 = (float10)fsin((float10)param_1 * (float10)_DAT_0043c788);
  fVar1 = (float10)_DAT_0043c780;
  fVar17 = (float10)param_1;
  fVar2 = (float10)_DAT_0043c778;
  fsin((float10)param_1 * (float10)_DAT_0043c770);
  fcos(-(float10)param_1 * (float10)_DAT_0043c768);
  fsin(-(float10)param_1 * (float10)_DAT_0043c758);
  lVar22 = __ftol();
  iVar12 = (int)lVar22 + 0x8000;
  fsin(extraout_ST0 * (float10)_DAT_0043c748);
  fcos((float10)param_1 * (float10)_DAT_0043c740);
  fcos(extraout_ST0 * (float10)_DAT_0043c738);
  lVar22 = __ftol();
  iVar9 = -0x8000 - (int)lVar22;
  iVar13 = -iVar12;
  local_18 = iVar13 + 0x10000;
  iVar11 = -iVar9;
  param_1 = (float)(iVar11 + 0x10000);
  if (0x10000 < local_18) {
    local_18 = iVar13 + -0x10000;
  }
  if (0x10000 < (int)param_1) {
    param_1 = (float)(iVar11 + -0x10000);
  }
  iVar13 = 0;
  fVar3 = (float10)_DAT_0043c570;
  pfVar10 = (float *)((int)param_2 + 0xc);
  fVar4 = (float10)_DAT_0043c570;
  fVar8 = (float)_DAT_0043c570;
  fVar7 = (float)_DAT_0043c570;
  do {
    iVar11 = 0;
    fVar18 = (float10)(iVar13 + -0x20);
    fVar19 = (float10)_DAT_0043c734;
    do {
      fVar5 = (float)(iVar11 + -0x20);
      fVar6 = _DAT_0043c540;
      if (fVar5 < _DAT_0043c540) {
        fVar6 = _DAT_0043c730;
      }
      if (fVar5 == _DAT_0043c540) {
        fVar21 = (float10)fpatan((float10)_DAT_0043c728,(float10)1);
        fVar21 = fVar21 + (float10)_DAT_0043c720;
        if ((float10)_DAT_0043c540 < fVar18) {
          fVar21 = fVar21 + (float10)_DAT_0043c720;
        }
      }
      else {
        fVar21 = (float10)fpatan(fVar18 / (float10)(iVar11 + -0x20),(float10)1);
        fVar21 = fVar21 + (float10)fVar6;
      }
      param_2 = fVar5 * (float)iVar12 * fVar7 + (_DAT_0043c734 - fVar5) * (float)local_18 * fVar8 +
                (float)(fVar18 * (float10)iVar9 * fVar4 +
                       (fVar19 - fVar18) * (float10)(int)param_1 * fVar3) + (float)_DAT_0043c760;
      if (param_2 <= _DAT_0043c540) {
        param_2 = _DAT_0043c71c - param_2;
      }
      fVar5 = (SQRT(fVar5 * fVar5 + (float)(fVar18 * fVar18)) * _DAT_0043c718) / param_2;
      fVar21 = fVar21 + (float10)(float)(fVar17 * fVar2 + fVar16 * fVar1);
      fVar20 = (float10)fcos(fVar21);
      pfVar10[-3] = (float)(fVar20 * (float10)fVar5 + (float10)(float)fVar15);
      fVar21 = (float10)fsin(fVar21);
      pfVar10[-2] = (float)(fVar21 * (float10)fVar5 + (float10)(float)fVar14);
      fVar5 = param_2 * (float)_DAT_0043c710 - (float)_DAT_0043c708;
      fVar6 = _DAT_0043c540;
      if ((_DAT_0043c540 <= fVar5) && (fVar6 = fVar5, _DAT_0043c71c < fVar5)) {
        fVar6 = _DAT_0043c71c;
      }
      *pfVar10 = fVar6;
      pfVar10[-1] = 0.0;
      iVar11 = iVar11 + 1;
      pfVar10 = pfVar10 + 4;
    } while (iVar11 < 0x40);
    iVar13 = iVar13 + 1;
  } while (iVar13 < 0x40);
  return;
}


// ==== FUN_00403540 @ 00403540 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __cdecl FUN_00403540(float param_1,int param_2)

{
  float10 fVar1;
  float10 fVar2;
  float10 fVar3;
  float10 fVar4;
  undefined4 *puVar5;
  undefined4 *puVar6;
  float fVar7;
  float10 fVar8;
  float10 fVar9;
  float10 fVar10;
  float10 fVar11;
  int local_4;
  
  fVar8 = (float10)param_1;
  fVar1 = (float10)_DAT_0043c680;
  fVar9 = (float10)param_1;
  fVar2 = (float10)_DAT_0043c678;
  local_4 = 0;
  puVar5 = (undefined4 *)(param_2 + 0xc);
  do {
    param_1 = 0.0;
    fVar10 = (float10)fcos((float10)local_4 + fVar8 * fVar1);
    fVar3 = (float10)_DAT_0043c670;
    fVar4 = (float10)_DAT_0043c660;
    puVar6 = puVar5;
    do {
      fVar7 = (float)((int)param_1 + 1);
      puVar5 = puVar6 + 4;
      puVar6[-3] = (float)((float10)(int)param_1 * (float10)_DAT_0043c660 + fVar10 * fVar3);
      fVar11 = (float10)fsin((float10)(int)param_1 + fVar9 * fVar2);
      puVar6[-2] = (float)(fVar11 * (float10)_DAT_0043c670 + (float10)local_4 * fVar4);
      *puVar6 = 0x3f800000;
      puVar6[-1] = 0;
      puVar6 = puVar5;
      param_1 = fVar7;
    } while ((int)fVar7 < 0x40);
    local_4 = local_4 + 1;
  } while (local_4 < 0x40);
  return;
}


// ==== FUN_004044a0 @ 004044a0 ====

undefined4 __cdecl FUN_004044a0(char *param_1)

{
  undefined4 uVar1;
  void **ppvVar2;
  int iVar3;
  int iVar4;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
  puStack_8 = &LAB_0043a8b8;
  local_c = ExceptionList;
  iVar4 = 0;
  local_4 = 0;
  ExceptionList = &local_c;
  ppvVar2 = &local_c;
  if (0 < DAT_0044a8d8) {
    do {
      iVar3 = FUN_00431d4b((void *)(DAT_0044a8d4 + iVar4 * 8),param_1);
      if (iVar3 != -1) {
        local_4 = 0xffffffff;
        uVar1 = *(undefined4 *)(DAT_0044a8d4 + 4 + iVar4 * 8);
        FUN_00433623((int *)&param_1);
        ExceptionList = local_c;
        return uVar1;
      }
      iVar4 = iVar4 + 1;
      ppvVar2 = ExceptionList;
    } while (iVar4 < DAT_0044a8d8);
  }
  ExceptionList = ppvVar2;
  local_4 = 0xffffffff;
  FUN_00433623((int *)&param_1);
  ExceptionList = local_c;
  return 0xffffffff;
}


