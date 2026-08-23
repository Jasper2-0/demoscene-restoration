// ==== operator= @ 10001000 ====

/* public: struct sVertex & __thiscall sVertex::operator=(struct sVertex const &) */

sVertex * __thiscall sVertex::operator=(sVertex *this,sVertex *param_1)

{
  int iVar1;
  sVertex *psVar2;
  
                    /* 0x1000  41  ??4sVertex@@QAEAAU0@ABU0@@Z */
  psVar2 = this;
  for (iVar1 = 0xb; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)psVar2 = *(undefined4 *)param_1;
    param_1 = param_1 + 4;
    psVar2 = psVar2 + 4;
  }
  return this;
}


// ==== operator= @ 10001020 ====

/* public: struct sTLVertex & __thiscall sTLVertex::operator=(struct sTLVertex const &) */

sTLVertex * __thiscall sTLVertex::operator=(sTLVertex *this,sTLVertex *param_1)

{
  int iVar1;
  sTLVertex *psVar2;
  
                    /* 0x1020  40  ??4sTLVertex@@QAEAAU0@ABU0@@Z */
  psVar2 = this;
  for (iVar1 = 9; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)psVar2 = *(undefined4 *)param_1;
    param_1 = param_1 + 4;
    psVar2 = psVar2 + 4;
  }
  return this;
}


// ==== cMatrix @ 10001040 ====

/* public: __thiscall cMatrix::cMatrix(void) */

void __thiscall cMatrix::cMatrix(cMatrix *this)

{
                    /* 0x1040  9  ??0cMatrix@@QAE@XZ */
  *(undefined4 *)(this + 0x38) = 0;
  *(undefined4 *)(this + 0x34) = 0;
  *(undefined4 *)(this + 0x30) = 0;
  *(undefined4 *)(this + 0x2c) = 0;
  *(undefined4 *)(this + 0x24) = 0;
  *(undefined4 *)(this + 0x20) = 0;
  *(undefined4 *)(this + 0x1c) = 0;
  *(undefined4 *)(this + 0x18) = 0;
  *(undefined4 *)(this + 0x10) = 0;
  *(undefined4 *)(this + 0xc) = 0;
  *(undefined4 *)(this + 8) = 0;
  *(undefined4 *)(this + 4) = 0;
  *(undefined4 *)(this + 0x3c) = 0x3f800000;
  *(undefined4 *)(this + 0x28) = 0x3f800000;
  *(undefined4 *)(this + 0x14) = 0x3f800000;
  *(undefined4 *)this = 0x3f800000;
  return;
}


// ==== Clear @ 10001080 ====

/* public: void __thiscall cMatrix::Clear(void) */

void __thiscall cMatrix::Clear(cMatrix *this)

{
                    /* 0x1080  57  ?Clear@cMatrix@@QAEXXZ */
  *(undefined4 *)(this + 0x38) = 0;
  *(undefined4 *)(this + 0x34) = 0;
  *(undefined4 *)(this + 0x30) = 0;
  *(undefined4 *)(this + 0x2c) = 0;
  *(undefined4 *)(this + 0x24) = 0;
  *(undefined4 *)(this + 0x20) = 0;
  *(undefined4 *)(this + 0x1c) = 0;
  *(undefined4 *)(this + 0x18) = 0;
  *(undefined4 *)(this + 0x10) = 0;
  *(undefined4 *)(this + 0xc) = 0;
  *(undefined4 *)(this + 8) = 0;
  *(undefined4 *)(this + 4) = 0;
  *(undefined4 *)(this + 0x3c) = 0;
  *(undefined4 *)(this + 0x28) = 0;
  *(undefined4 *)(this + 0x14) = 0;
  *(undefined4 *)this = 0;
  return;
}


// ==== Identity @ 100010c0 ====

/* public: void __thiscall cMatrix::Identity(void) */

void __thiscall cMatrix::Identity(cMatrix *this)

{
                    /* 0x10c0  87  ?Identity@cMatrix@@QAEXXZ */
  *(undefined4 *)(this + 0x38) = 0;
  *(undefined4 *)(this + 0x34) = 0;
  *(undefined4 *)(this + 0x30) = 0;
  *(undefined4 *)(this + 0x2c) = 0;
  *(undefined4 *)(this + 0x24) = 0;
  *(undefined4 *)(this + 0x20) = 0;
  *(undefined4 *)(this + 0x1c) = 0;
  *(undefined4 *)(this + 0x18) = 0;
  *(undefined4 *)(this + 0x10) = 0;
  *(undefined4 *)(this + 0xc) = 0;
  *(undefined4 *)(this + 8) = 0;
  *(undefined4 *)(this + 4) = 0;
  *(undefined4 *)(this + 0x3c) = 0x3f800000;
  *(undefined4 *)(this + 0x28) = 0x3f800000;
  *(undefined4 *)(this + 0x14) = 0x3f800000;
  *(undefined4 *)this = 0x3f800000;
  return;
}


// ==== RotateX @ 10001100 ====

/* public: void __thiscall cMatrix::RotateX(float) */

void __thiscall cMatrix::RotateX(cMatrix *this,float param_1)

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
  float10 fVar11;
  float10 fVar12;
  float local_c4 [6];
  float local_ac;
  undefined4 local_a8;
  undefined4 local_a4;
  float local_a0;
  float local_9c;
  undefined4 local_98;
  undefined4 local_94;
  undefined4 local_90;
  undefined4 local_8c;
  undefined4 local_88;
  cMatrix *local_84;
  float local_80 [4];
  undefined4 local_70;
  float local_6c;
  float local_68;
  undefined4 local_64;
  undefined4 local_60;
  float local_5c;
  float local_58;
  undefined4 local_54;
  undefined4 local_50;
  undefined4 local_4c;
  undefined4 local_48;
  undefined4 local_44;
  float local_40 [16];
  
                    /* 0x1100  104  ?RotateX@cMatrix@@QAEXM@Z */
  fVar11 = (float10)fcos((float10)param_1);
  iVar5 = 0x10;
  local_8c = 0;
  local_90 = 0;
  local_94 = 0;
  local_98 = 0;
  local_a4 = 0;
  local_a8 = 0;
  local_c4[4] = 0.0;
  local_c4[3] = 0.0;
  local_c4[2] = 0.0;
  local_c4[1] = 0.0;
  local_88 = 0x3f800000;
  local_c4[0] = 1.0;
  local_84 = this;
  iVar8 = 0;
  local_c4[5] = (float)fVar11;
  fVar12 = (float10)fsin((float10)param_1);
  local_ac = (float)fVar12;
  local_a0 = (float)-fVar12;
  local_9c = (float)fVar11;
  pfVar9 = local_c4;
  pfVar10 = local_80;
  for (; iVar5 != 0; iVar5 = iVar5 + -1) {
    *pfVar10 = *pfVar9;
    pfVar9 = pfVar9 + 1;
    pfVar10 = pfVar10 + 1;
  }
  pfVar9 = local_40;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *pfVar9 = *(float *)this;
    this = this + 4;
    pfVar9 = pfVar9 + 1;
  }
  do {
    pfVar10 = local_80;
    pfVar9 = (float *)((int)local_c4 + iVar8);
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
  local_80[0] = local_c4[0];
  local_70 = local_c4[4];
  local_60 = local_a4;
  local_50 = local_94;
  local_80[1] = local_c4[1];
  local_6c = local_c4[5];
  local_5c = local_a0;
  local_4c = local_90;
  local_80[2] = local_c4[2];
  local_68 = local_ac;
  local_58 = local_9c;
  local_48 = local_8c;
  local_80[3] = local_c4[3];
  local_64 = local_a8;
  local_54 = local_98;
  local_44 = local_88;
  pfVar9 = local_80;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *(float *)local_84 = *pfVar9;
    pfVar9 = pfVar9 + 1;
    local_84 = local_84 + 4;
  }
  return;
}


// ==== RotateY @ 100012b0 ====

/* public: void __thiscall cMatrix::RotateY(float) */

void __thiscall cMatrix::RotateY(cMatrix *this,float param_1)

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
  float10 fVar11;
  float10 fVar12;
  float local_c4 [9];
  undefined4 local_a0;
  float local_9c;
  undefined4 local_98;
  undefined4 local_94;
  undefined4 local_90;
  undefined4 local_8c;
  undefined4 local_88;
  cMatrix *local_84;
  float local_80 [4];
  undefined4 local_70;
  undefined4 local_6c;
  undefined4 local_68;
  undefined4 local_64;
  float local_60;
  undefined4 local_5c;
  float local_58;
  undefined4 local_54;
  undefined4 local_50;
  undefined4 local_4c;
  undefined4 local_48;
  undefined4 local_44;
  float local_40 [16];
  
                    /* 0x12b0  105  ?RotateY@cMatrix@@QAEXM@Z */
  fVar11 = (float10)fcos((float10)param_1);
  iVar5 = 0x10;
  local_8c = 0;
  local_90 = 0;
  local_94 = 0;
  local_98 = 0;
  local_a0 = 0;
  local_c4[7] = 0.0;
  local_c4[6] = 0.0;
  local_c4[4] = 0.0;
  local_c4[3] = 0.0;
  local_c4[1] = 0.0;
  local_88 = 0x3f800000;
  local_c4[5] = 1.0;
  local_84 = this;
  iVar8 = 0;
  local_c4[0] = (float)fVar11;
  fVar12 = (float10)fsin((float10)param_1);
  local_c4[2] = (float)-fVar12;
  local_c4[8] = (float)fVar12;
  local_9c = (float)fVar11;
  pfVar9 = local_c4;
  pfVar10 = local_80;
  for (; iVar5 != 0; iVar5 = iVar5 + -1) {
    *pfVar10 = *pfVar9;
    pfVar9 = pfVar9 + 1;
    pfVar10 = pfVar10 + 1;
  }
  pfVar9 = local_40;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *pfVar9 = *(float *)this;
    this = this + 4;
    pfVar9 = pfVar9 + 1;
  }
  do {
    pfVar10 = local_80;
    pfVar9 = (float *)((int)local_c4 + iVar8);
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
  local_80[0] = local_c4[0];
  local_70 = local_c4[4];
  local_60 = local_c4[8];
  local_50 = local_94;
  local_80[1] = local_c4[1];
  local_6c = local_c4[5];
  local_5c = local_a0;
  local_4c = local_90;
  local_80[2] = local_c4[2];
  local_68 = local_c4[6];
  local_58 = local_9c;
  local_48 = local_8c;
  local_80[3] = local_c4[3];
  local_64 = local_c4[7];
  local_54 = local_98;
  local_44 = local_88;
  pfVar9 = local_80;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *(float *)local_84 = *pfVar9;
    pfVar9 = pfVar9 + 1;
    local_84 = local_84 + 4;
  }
  return;
}


// ==== RotateZ @ 10001460 ====

/* public: void __thiscall cMatrix::RotateZ(float) */

void __thiscall cMatrix::RotateZ(cMatrix *this,float param_1)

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
  float10 fVar11;
  float10 fVar12;
  float local_c4 [5];
  float local_b0;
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
  cMatrix *local_84;
  float local_80 [4];
  float local_70;
  float local_6c;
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
  
                    /* 0x1460  106  ?RotateZ@cMatrix@@QAEXM@Z */
  fVar11 = (float10)fcos((float10)param_1);
  iVar5 = 0x10;
  local_8c = 0;
  local_90 = 0;
  local_94 = 0;
  local_98 = 0;
  local_a0 = 0;
  local_a4 = 0;
  local_a8 = 0;
  local_ac = 0;
  local_c4[3] = 0.0;
  local_c4[2] = 0.0;
  local_88 = 0x3f800000;
  local_9c = 0x3f800000;
  local_84 = this;
  iVar8 = 0;
  local_c4[0] = (float)fVar11;
  fVar12 = (float10)fsin((float10)param_1);
  local_c4[1] = (float)fVar12;
  local_c4[4] = (float)-fVar12;
  local_b0 = (float)fVar11;
  pfVar9 = local_c4;
  pfVar10 = local_80;
  for (; iVar5 != 0; iVar5 = iVar5 + -1) {
    *pfVar10 = *pfVar9;
    pfVar9 = pfVar9 + 1;
    pfVar10 = pfVar10 + 1;
  }
  pfVar9 = local_40;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *pfVar9 = *(float *)this;
    this = this + 4;
    pfVar9 = pfVar9 + 1;
  }
  do {
    pfVar10 = local_80;
    pfVar9 = (float *)((int)local_c4 + iVar8);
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
  local_80[0] = local_c4[0];
  local_70 = local_c4[4];
  local_60 = local_a4;
  local_50 = local_94;
  local_80[1] = local_c4[1];
  local_6c = local_b0;
  local_5c = local_a0;
  local_4c = local_90;
  local_80[2] = local_c4[2];
  local_68 = local_ac;
  local_58 = local_9c;
  local_48 = local_8c;
  local_80[3] = local_c4[3];
  local_64 = local_a8;
  local_54 = local_98;
  local_44 = local_88;
  pfVar9 = local_80;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *(float *)local_84 = *pfVar9;
    pfVar9 = pfVar9 + 1;
    local_84 = local_84 + 4;
  }
  return;
}


// ==== SetRotate @ 10001610 ====

/* public: void __thiscall cMatrix::SetRotate(struct _D3DVECTOR) */

void __thiscall cMatrix::SetRotate(cMatrix *this,float param_2,float param_3,float param_4)

{
  undefined4 *puVar1;
  int iVar2;
  cMatrix *pcVar3;
  float10 fVar4;
  float10 fVar5;
  float local_80;
  float local_7c;
  float local_78;
  undefined4 local_74;
  float local_70;
  float local_6c;
  float local_68;
  undefined4 local_64;
  float local_60;
  float local_5c;
  float local_58;
  undefined4 local_54;
  undefined4 local_50;
  undefined4 local_4c;
  undefined4 local_48;
  undefined4 local_44;
  float local_40 [16];
  
                    /* 0x1610  113  ?SetRotate@cMatrix@@QAEXU_D3DVECTOR@@@Z */
  fVar4 = (float10)fcos((float10)param_2);
  *(undefined4 *)(this + 0x38) = 0;
  *(undefined4 *)(this + 0x34) = 0;
  *(undefined4 *)(this + 0x30) = 0;
  *(undefined4 *)(this + 0x2c) = 0;
  *(undefined4 *)(this + 0x24) = 0;
  *(undefined4 *)(this + 0x20) = 0;
  *(undefined4 *)(this + 0x1c) = 0;
  *(undefined4 *)(this + 0x18) = 0;
  *(undefined4 *)(this + 0x10) = 0;
  *(undefined4 *)(this + 0xc) = 0;
  *(undefined4 *)(this + 8) = 0;
  *(undefined4 *)(this + 4) = 0;
  *(undefined4 *)(this + 0x3c) = 0x3f800000;
  *(undefined4 *)(this + 0x28) = 0x3f800000;
  *(undefined4 *)(this + 0x14) = 0x3f800000;
  *(undefined4 *)this = 0x3f800000;
  local_44 = 0x3f800000;
  local_80 = 1.0;
  local_48 = 0;
  local_4c = 0;
  local_50 = 0;
  local_54 = 0;
  local_60 = 0.0;
  local_64 = 0;
  local_70 = 0.0;
  local_74 = 0;
  local_78 = 0.0;
  local_7c = 0.0;
  local_6c = (float)fVar4;
  fVar5 = (float10)fsin((float10)param_2);
  local_68 = (float)fVar5;
  local_5c = (float)-fVar5;
  local_58 = (float)fVar4;
  puVar1 = (undefined4 *)FUN_10001c30(local_40,(float *)this,&local_80);
  fVar4 = (float10)fcos((float10)param_3);
  pcVar3 = this;
  for (iVar2 = 0x10; iVar2 != 0; iVar2 = iVar2 + -1) {
    *(undefined4 *)pcVar3 = *puVar1;
    puVar1 = puVar1 + 1;
    pcVar3 = pcVar3 + 4;
  }
  local_48 = 0;
  local_4c = 0;
  local_50 = 0;
  local_54 = 0;
  local_5c = 0.0;
  local_64 = 0;
  local_68 = 0.0;
  local_70 = 0.0;
  local_74 = 0;
  local_7c = 0.0;
  local_44 = 0x3f800000;
  local_6c = 1.0;
  local_80 = (float)fVar4;
  fVar5 = (float10)fsin((float10)param_3);
  local_78 = (float)-fVar5;
  local_60 = (float)fVar5;
  local_58 = (float)fVar4;
  puVar1 = (undefined4 *)FUN_10001c30(local_40,(float *)this,&local_80);
  fVar4 = (float10)fcos((float10)param_4);
  pcVar3 = this;
  for (iVar2 = 0x10; iVar2 != 0; iVar2 = iVar2 + -1) {
    *(undefined4 *)pcVar3 = *puVar1;
    puVar1 = puVar1 + 1;
    pcVar3 = pcVar3 + 4;
  }
  local_48 = 0;
  local_4c = 0;
  local_50 = 0;
  local_54 = 0;
  local_5c = 0.0;
  local_60 = 0.0;
  local_64 = 0;
  local_68 = 0.0;
  local_74 = 0;
  local_78 = 0.0;
  local_44 = 0x3f800000;
  local_58 = 1.0;
  local_80 = (float)fVar4;
  fVar5 = (float10)fsin((float10)param_4);
  local_7c = (float)fVar5;
  local_70 = (float)-fVar5;
  local_6c = (float)fVar4;
  puVar1 = (undefined4 *)FUN_10001c30(local_40,(float *)this,&local_80);
  for (iVar2 = 0x10; iVar2 != 0; iVar2 = iVar2 + -1) {
    *(undefined4 *)this = *puVar1;
    puVar1 = puVar1 + 1;
    this = this + 4;
  }
  return;
}


// ==== Scale @ 10001840 ====

/* public: void __thiscall cMatrix::Scale(struct _D3DVECTOR) */

void __thiscall cMatrix::Scale(cMatrix *this,float param_2,undefined4 param_3,undefined4 param_4)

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
  float local_c4 [6];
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
  cMatrix *local_84;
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
  
                    /* 0x1840  107  ?Scale@cMatrix@@QAEXU_D3DVECTOR@@@Z */
  local_c4[0] = param_2;
  local_9c = param_4;
  local_8c = 0;
  local_90 = 0;
  local_94 = 0;
  local_98 = 0;
  local_a0 = 0;
  local_a4 = 0;
  local_a8 = 0;
  local_ac = 0;
  local_c4[4] = 0.0;
  local_c4[3] = 0.0;
  local_c4[2] = 0.0;
  local_c4[1] = 0.0;
  local_88 = 0x3f800000;
  local_c4[5] = (float)param_3;
  local_84 = this;
  pfVar9 = local_c4;
  pfVar10 = local_80;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *pfVar10 = *pfVar9;
    pfVar9 = pfVar9 + 1;
    pfVar10 = pfVar10 + 1;
  }
  iVar8 = 0;
  pfVar9 = local_40;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *pfVar9 = *(float *)this;
    this = this + 4;
    pfVar9 = pfVar9 + 1;
  }
  do {
    pfVar10 = local_80;
    pfVar9 = (float *)((int)local_c4 + iVar8);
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
  local_80[0] = local_c4[0];
  local_60 = local_a4;
  local_70 = local_c4[4];
  local_50 = local_94;
  local_6c = local_c4[5];
  local_80[1] = local_c4[1];
  local_5c = local_a0;
  local_80[2] = local_c4[2];
  local_4c = local_90;
  local_68 = local_ac;
  local_48 = local_8c;
  local_58 = local_9c;
  local_80[3] = local_c4[3];
  local_54 = local_98;
  local_64 = local_a8;
  local_44 = local_88;
  pfVar9 = local_80;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *(float *)local_84 = *pfVar9;
    pfVar9 = pfVar9 + 1;
    local_84 = local_84 + 4;
  }
  return;
}


// ==== SetTranslation @ 100019f0 ====

/* public: void __thiscall cMatrix::SetTranslation(struct _D3DVECTOR) */

void __thiscall
cMatrix::SetTranslation(cMatrix *this,undefined4 param_2,undefined4 param_3,undefined4 param_4)

{
                    /* 0x19f0  115  ?SetTranslation@cMatrix@@QAEXU_D3DVECTOR@@@Z */
  *(undefined4 *)(this + 0x30) = param_2;
  *(undefined4 *)(this + 0x34) = param_3;
  *(undefined4 *)(this + 0x38) = param_4;
  return;
}


// ==== SetProjection @ 10001a10 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: void __thiscall cMatrix::SetProjection(float,float,float,float,float) */

void __thiscall
cMatrix::SetProjection
          (cMatrix *this,float param_1,float param_2,float param_3,float param_4,float param_5)

{
  float fVar1;
  float10 fVar2;
  float10 fVar3;
  
                    /* 0x1a10  111  ?SetProjection@cMatrix@@QAEXMMMMM@Z */
  *(undefined4 *)(this + 0x2c) = 0x3f800000;
  *(undefined4 *)(this + 0x34) = 0;
  *(undefined4 *)(this + 0x30) = 0;
  fVar1 = param_2 / (param_2 - param_1);
  *(undefined4 *)(this + 0x24) = 0;
  *(undefined4 *)(this + 0x20) = 0;
  *(undefined4 *)(this + 0x1c) = 0;
  *(undefined4 *)(this + 0x18) = 0;
  *(undefined4 *)(this + 0x10) = 0;
  *(undefined4 *)(this + 0xc) = 0;
  *(undefined4 *)(this + 8) = 0;
  *(undefined4 *)(this + 4) = 0;
  *(undefined4 *)(this + 0x3c) = 0;
  fVar2 = (float10)fcos((float10)param_3 * (float10)_DAT_10011130);
  fVar3 = (float10)fsin((float10)param_3 * (float10)_DAT_10011130);
  *(float *)this = (float)(fVar2 / fVar3);
  *(float *)(this + 0x14) = (float)((fVar2 / fVar3) / ((float10)param_4 / (float10)param_5));
  *(float *)(this + 0x28) = fVar1;
  *(float *)(this + 0x38) = -(fVar1 * param_1);
  return;
}


// ==== Roll @ 10001a80 ====

/* public: void __thiscall cMatrix::Roll(float) */

void __thiscall cMatrix::Roll(cMatrix *this,float param_1)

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
  float10 fVar11;
  float10 fVar12;
  float local_c4 [5];
  float local_b0;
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
  cMatrix *local_84;
  float local_80 [4];
  float local_70;
  float local_6c;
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
  
                    /* 0x1a80  103  ?Roll@cMatrix@@QAEXM@Z */
  fVar11 = (float10)fsin((float10)param_1);
  iVar5 = 0x10;
  local_8c = 0;
  local_90 = 0;
  local_94 = 0;
  local_98 = 0;
  local_a8 = 0;
  local_c4[3] = 0.0;
  local_88 = 0x3f800000;
  local_c4[2] = 0.0;
  local_ac = 0;
  local_a4 = 0;
  local_a0 = 0;
  local_9c = 0x3f800000;
  local_84 = this;
  iVar8 = 0;
  fVar12 = (float10)fcos((float10)param_1);
  local_c4[0] = (float)fVar12;
  local_c4[1] = (float)fVar11;
  local_c4[4] = (float)-fVar11;
  local_b0 = (float)fVar12;
  pfVar9 = local_c4;
  pfVar10 = local_80;
  for (; iVar5 != 0; iVar5 = iVar5 + -1) {
    *pfVar10 = *pfVar9;
    pfVar9 = pfVar9 + 1;
    pfVar10 = pfVar10 + 1;
  }
  pfVar9 = local_40;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *pfVar9 = *(float *)this;
    this = this + 4;
    pfVar9 = pfVar9 + 1;
  }
  do {
    pfVar10 = local_80;
    pfVar9 = (float *)((int)local_c4 + iVar8);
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
  local_80[0] = local_c4[0];
  local_70 = local_c4[4];
  local_60 = local_a4;
  local_50 = local_94;
  local_80[1] = local_c4[1];
  local_6c = local_b0;
  local_5c = local_a0;
  local_4c = local_90;
  local_80[2] = local_c4[2];
  local_68 = local_ac;
  local_58 = local_9c;
  local_48 = local_8c;
  local_80[3] = local_c4[3];
  local_64 = local_a8;
  local_54 = local_98;
  local_44 = local_88;
  pfVar9 = local_80;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *(float *)local_84 = *pfVar9;
    pfVar9 = pfVar9 + 1;
    local_84 = local_84 + 4;
  }
  return;
}


// ==== FUN_10001c30 @ 10001c30 ====

void __cdecl FUN_10001c30(float *param_1,float *param_2,float *param_3)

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


// ==== operator= @ 10001d60 ====

/* public: class cMatrix & __thiscall cMatrix::operator=(class cMatrix const &) */

cMatrix * __thiscall cMatrix::operator=(cMatrix *this,cMatrix *param_1)

{
  int iVar1;
  cMatrix *pcVar2;
  
                    /* 0x1d60  31  ??4cMatrix@@QAEAAV0@ABV0@@Z */
  pcVar2 = this;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar2 = *(undefined4 *)param_1;
    param_1 = param_1 + 4;
    pcVar2 = pcVar2 + 4;
  }
  return this;
}


// ==== cVector @ 10001d80 ====

/* public: __thiscall cVector::cVector(void) */

cVector * __thiscall cVector::cVector(cVector *this)

{
                    /* 0x1d80  18  ??0cVector@@QAE@XZ */
  return this;
}


// ==== cVector @ 10001d90 ====

/* public: __thiscall cVector::cVector(struct _D3DVECTOR) */

cVector * __thiscall
cVector::cVector(cVector *this,undefined4 param_2,undefined4 param_3,undefined4 param_4)

{
                    /* 0x1d90  17  ??0cVector@@QAE@U_D3DVECTOR@@@Z */
  *(undefined4 *)this = param_2;
  *(undefined4 *)(this + 4) = param_3;
  *(undefined4 *)(this + 8) = param_4;
  return this;
}


// ==== cVector @ 10001db0 ====

/* public: __thiscall cVector::cVector(float,float,float) */

void __thiscall cVector::cVector(cVector *this,float param_1,float param_2,float param_3)

{
                    /* 0x1db0  16  ??0cVector@@QAE@MMM@Z */
  *(float *)this = param_1;
  *(float *)(this + 4) = param_2;
  *(float *)(this + 8) = param_3;
  return;
}


// ==== Length @ 10001dd0 ====

/* public: float __thiscall cVector::Length(void) */

float __thiscall cVector::Length(cVector *this)

{
                    /* 0x1dd0  91  ?Length@cVector@@QAEMXZ */
  return SQRT(*(float *)(this + 8) * *(float *)(this + 8) +
              *(float *)(this + 4) * *(float *)(this + 4) + *(float *)this * *(float *)this);
}


// ==== Dot @ 10001e00 ====

/* public: float __thiscall cVector::Dot(class cVector const &) */

float __thiscall cVector::Dot(cVector *this,cVector *param_1)

{
                    /* 0x1e00  67  ?Dot@cVector@@QAEMABV1@@Z */
  return *(float *)param_1 * *(float *)this +
         *(float *)(param_1 + 4) * *(float *)(this + 4) +
         *(float *)(param_1 + 8) * *(float *)(this + 8);
}


// ==== Cross @ 10001e20 ====

/* public: class cVector __thiscall cVector::Cross(class cVector const &) */

void __thiscall cVector::Cross(cVector *this,cVector *param_1)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  float fVar6;
  float fVar7;
  float fVar8;
  float *in_stack_00000008;
  
                    /* 0x1e20  66  ?Cross@cVector@@QAE?AV1@ABV1@@Z */
  fVar1 = *in_stack_00000008;
  fVar2 = *(float *)(this + 8);
  fVar3 = *(float *)this;
  fVar4 = in_stack_00000008[2];
  fVar5 = in_stack_00000008[1];
  fVar6 = *(float *)this;
  fVar7 = *(float *)(this + 4);
  fVar8 = *in_stack_00000008;
  *(float *)param_1 =
       *(float *)(this + 4) * in_stack_00000008[2] - in_stack_00000008[1] * *(float *)(this + 8);
  *(float *)(param_1 + 4) = fVar1 * fVar2 - fVar3 * fVar4;
  *(float *)(param_1 + 8) = fVar5 * fVar6 - fVar7 * fVar8;
  return;
}


// ==== operator= @ 10001e80 ====

/* public: class cVector & __thiscall cVector::operator=(class cVector const &) */

cVector * __thiscall cVector::operator=(cVector *this,cVector *param_1)

{
                    /* 0x1e80  36  ??4cVector@@QAEAAV0@ABV0@@Z */
  *(undefined4 *)this = *(undefined4 *)param_1;
  *(undefined4 *)(this + 4) = *(undefined4 *)(param_1 + 4);
  *(undefined4 *)(this + 8) = *(undefined4 *)(param_1 + 8);
  return this;
}


// ==== cQuat @ 10001ea0 ====

/* public: __thiscall cQuat::cQuat(void) */

void __thiscall cQuat::cQuat(cQuat *this)

{
                    /* 0x1ea0  11  ??0cQuat@@QAE@XZ */
  *(undefined4 *)(this + 0xc) = 0;
  *(undefined4 *)(this + 8) = 0;
  *(undefined4 *)(this + 4) = 0;
  *(undefined4 *)this = 0x3f800000;
  return;
}


// ==== cQuat @ 10001ec0 ====

/* public: __thiscall cQuat::cQuat(float,float,float,float) */

void __thiscall cQuat::cQuat(cQuat *this,float param_1,float param_2,float param_3,float param_4)

{
                    /* 0x1ec0  10  ??0cQuat@@QAE@MMMM@Z */
  *(float *)this = param_1;
  *(float *)(this + 4) = param_2;
  *(float *)(this + 8) = param_3;
  *(float *)(this + 0xc) = param_4;
  return;
}


// ==== Clear @ 10001ee0 ====

/* public: void __thiscall cQuat::Clear(void) */

void __thiscall cQuat::Clear(cQuat *this)

{
                    /* 0x1ee0  58  ?Clear@cQuat@@QAEXXZ */
  *(undefined4 *)this = 0x3f800000;
  *(undefined4 *)(this + 0xc) = 0;
  *(undefined4 *)(this + 8) = 0;
  *(undefined4 *)(this + 4) = 0;
  return;
}


// ==== Matrix @ 10001f00 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: class cMatrix __thiscall cQuat::Matrix(void) */

void __thiscall cQuat::Matrix(cQuat *this)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  int iVar5;
  float *pfVar6;
  float *in_stack_00000004;
  float local_40 [5];
  float local_2c;
  float local_28;
  undefined4 local_24;
  float local_20;
  float local_1c;
  float local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  undefined4 local_4;
  
                    /* 0x1f00  95  ?Matrix@cQuat@@QAE?AVcMatrix@@XZ */
  fVar3 = *(float *)(this + 4) + *(float *)(this + 4);
  fVar1 = *(float *)(this + 8) + *(float *)(this + 8);
  local_8 = 0;
  fVar2 = *(float *)(this + 0xc) + *(float *)(this + 0xc);
  local_c = 0;
  local_10 = 0;
  local_14 = 0;
  local_24 = 0;
  local_40[3] = 0.0;
  local_4 = 0x3f800000;
  fVar4 = fVar3 * *(float *)this;
  fVar3 = fVar3 * *(float *)(this + 4);
  local_40[0] = (float)_DAT_10011138 -
                (fVar2 * *(float *)(this + 0xc) + fVar1 * *(float *)(this + 8));
  local_40[1] = fVar1 * *(float *)(this + 4) + fVar2 * *(float *)this;
  local_40[2] = fVar2 * *(float *)(this + 4) - fVar1 * *(float *)this;
  local_40[4] = fVar1 * *(float *)(this + 4) - fVar2 * *(float *)this;
  local_2c = (float)_DAT_10011138 - (fVar2 * *(float *)(this + 0xc) + fVar3);
  local_28 = fVar2 * *(float *)(this + 8) + fVar4;
  local_20 = fVar2 * *(float *)(this + 4) + fVar1 * *(float *)this;
  local_1c = fVar2 * *(float *)(this + 8) - fVar4;
  local_18 = (float)_DAT_10011138 - (fVar1 * *(float *)(this + 8) + fVar3);
  pfVar6 = local_40;
  for (iVar5 = 0x10; iVar5 != 0; iVar5 = iVar5 + -1) {
    *in_stack_00000004 = *pfVar6;
    pfVar6 = pfVar6 + 1;
    in_stack_00000004 = in_stack_00000004 + 1;
  }
  return;
}


// ==== Log @ 10002040 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: class cQuat __thiscall cQuat::Log(void) */

void __thiscall cQuat::Log(cQuat *this)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float10 fVar4;
  undefined4 *in_stack_00000004;
  
                    /* 0x2040  94  ?Log@cQuat@@QAE?AV1@XZ */
  if (*(float *)this == (float)_DAT_10011148) {
    fVar4 = (float10)_DAT_10011140;
  }
  else {
    fVar4 = (float10)fpatan(SQRT((float10)*(float *)(this + 0xc) * (float10)*(float *)(this + 0xc) +
                                 (float10)*(float *)(this + 8) * (float10)*(float *)(this + 8) +
                                 (float10)*(float *)(this + 4) * (float10)*(float *)(this + 4)) /
                            (float10)*(float *)this,(float10)1);
  }
  fVar1 = *(float *)(this + 4);
  fVar2 = *(float *)(this + 8);
  fVar3 = *(float *)(this + 0xc);
  *in_stack_00000004 = 0;
  in_stack_00000004[1] = (float)(fVar4 * (float10)fVar1);
  in_stack_00000004[2] = (float)(fVar4 * (float10)fVar2);
  in_stack_00000004[3] = (float)(fVar4 * (float10)fVar3);
  return;
}


// ==== Exp @ 100020d0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: class cQuat __thiscall cQuat::Exp(void) */

void __thiscall cQuat::Exp(cQuat *this)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float10 fVar4;
  float10 fVar5;
  float *in_stack_00000004;
  
                    /* 0x20d0  69  ?Exp@cQuat@@QAE?AV1@XZ */
  fVar4 = SQRT((float10)*(float *)(this + 0xc) * (float10)*(float *)(this + 0xc) +
               (float10)*(float *)(this + 8) * (float10)*(float *)(this + 8) +
               (float10)*(float *)(this + 4) * (float10)*(float *)(this + 4));
  if (fVar4 <= (float10)_DAT_10011154) {
    fVar5 = (float10)_DAT_10011150;
  }
  else {
    fVar5 = (float10)fsin(fVar4);
    fVar5 = fVar5 / fVar4;
  }
  fVar4 = (float10)fcos(fVar4);
  fVar1 = *(float *)(this + 4);
  fVar2 = *(float *)(this + 8);
  fVar3 = *(float *)(this + 0xc);
  *in_stack_00000004 = (float)fVar4;
  in_stack_00000004[1] = (float)(fVar5 * (float10)fVar1);
  in_stack_00000004[2] = (float)(fVar5 * (float10)fVar2);
  in_stack_00000004[3] = (float)(fVar5 * (float10)fVar3);
  return;
}


// ==== DotUnit @ 10002160 ====

/* public: float __thiscall cQuat::DotUnit(class cQuat) */

float __thiscall cQuat::DotUnit(cQuat *this,float param_2,float param_3,float param_4,float param_5)

{
                    /* 0x2160  68  ?DotUnit@cQuat@@QAEMV1@@Z */
  return param_2 * *(float *)this +
         param_3 * *(float *)(this + 4) +
         param_4 * *(float *)(this + 8) + param_5 * *(float *)(this + 0xc);
}


// ==== SlerpLong @ 10002190 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: class cQuat __thiscall cQuat::SlerpLong(class cQuat,float,float) */

void __thiscall
cQuat::SlerpLong(cQuat *this,float *param_2,float param_3,float param_4,float param_5,float param_6,
                float param_7,float param_8)

{
  float fVar1;
  float fVar2;
  float fVar3;
  double dVar4;
  float10 fVar5;
  float10 fVar6;
  float10 fVar7;
  
                    /* 0x2190  118  ?SlerpLong@cQuat@@QAE?AV1@V1@MM@Z */
  if ((float)_DAT_10011160 <=
      (float)_DAT_10011138 -
      ABS(param_5 * *(float *)(this + 8) +
          param_6 * *(float *)(this + 0xc) +
          param_3 * *(float *)this + param_4 * *(float *)(this + 4))) {
    fVar5 = (float10)FUN_10009b10();
    fVar7 = (float10)fsin(fVar5);
    dVar4 = (double)((float10)param_7 * ((float10)param_8 * (float10)_DAT_10011158 + fVar5));
    fVar5 = (float10)fsin(fVar5 - (float10)dVar4);
    fVar5 = fVar5 / (float10)(double)fVar7;
    fVar6 = (float10)fsin((float10)dVar4);
    fVar6 = fVar6 / (float10)(double)fVar7;
  }
  else {
    fVar5 = (float10)_DAT_10011138 - (float10)param_7;
    fVar6 = (float10)param_7;
  }
  fVar1 = *(float *)(this + 4);
  fVar2 = *(float *)(this + 8);
  fVar3 = *(float *)(this + 0xc);
  *param_2 = (float)((float10)param_3 * fVar6 + (float10)*(float *)this * fVar5);
  param_2[1] = (float)((float10)param_4 * fVar6 + (float10)fVar1 * fVar5);
  param_2[2] = (float)((float10)fVar2 * fVar5 + (float10)param_5 * fVar6);
  param_2[3] = (float)((float10)fVar3 * fVar5 + (float10)param_6 * fVar6);
  return;
}


// ==== Negate @ 10002290 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: void __thiscall cQuat::Negate(void) */

void __thiscall cQuat::Negate(cQuat *this)

{
  float fVar1;
  
                    /* 0x2290  97  ?Negate@cQuat@@QAEXXZ */
  fVar1 = SQRT(*(float *)(this + 0xc) * *(float *)(this + 0xc) +
               *(float *)(this + 8) * *(float *)(this + 8) +
               *(float *)(this + 4) * *(float *)(this + 4) + *(float *)this * *(float *)this);
  if (fVar1 == _DAT_10011154) {
    fVar1 = _DAT_10011150;
  }
  fVar1 = (float)_DAT_10011138 / fVar1;
  *(float *)this = fVar1 * *(float *)this;
  *(float *)(this + 4) = -(fVar1 * *(float *)(this + 4));
  *(float *)(this + 8) = -(fVar1 * *(float *)(this + 8));
  *(float *)(this + 0xc) = -(fVar1 * *(float *)(this + 0xc));
  return;
}


// ==== Lndif @ 10002300 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: class cQuat __thiscall cQuat::Lndif(class cQuat) */

void __thiscall
cQuat::Lndif(cQuat *this,undefined4 *param_2,float param_3,float param_4,float param_5,float param_6
            )

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  float10 fVar6;
  float10 fVar7;
  
                    /* 0x2300  92  ?Lndif@cQuat@@QAE?AV1@V1@@Z */
  fVar6 = (float10)*(float *)(this + 0xc) * (float10)*(float *)(this + 0xc) +
          (float10)*(float *)(this + 8) * (float10)*(float *)(this + 8) +
          (float10)*(float *)(this + 4) * (float10)*(float *)(this + 4) +
          (float10)*(float *)this * (float10)*(float *)this;
  if (fVar6 == (float10)_DAT_10011154) {
    fVar6 = (float10)_DAT_10011150;
  }
  else {
    fVar6 = (float10)_DAT_10011138 / fVar6;
  }
  fVar1 = (float)(fVar6 * (float10)*(float *)this);
  fVar2 = (float)-(fVar6 * (float10)*(float *)(this + 4));
  fVar3 = (float)-(fVar6 * (float10)*(float *)(this + 8));
  fVar6 = -(fVar6 * (float10)*(float *)(this + 0xc));
  fVar4 = (float)(((float10)fVar1 * (float10)param_4 +
                  (float10)fVar3 * (float10)param_6 + (float10)fVar2 * (float10)param_3) -
                 fVar6 * (float10)param_5);
  fVar5 = (float)(((float10)fVar1 * (float10)param_5 +
                  fVar6 * (float10)param_4 + (float10)fVar3 * (float10)param_3) -
                 (float10)fVar2 * (float10)param_6);
  fVar6 = ((float10)fVar2 * (float10)param_5 +
          (float10)fVar1 * (float10)param_6 + fVar6 * (float10)param_3) -
          (float10)fVar3 * (float10)param_4;
  fVar1 = (float)SQRT((float10)fVar4 * (float10)fVar4 +
                      (float10)fVar5 * (float10)fVar5 + fVar6 * fVar6);
  fVar7 = (float10)param_5 * (float10)*(float *)(this + 8) +
          (float10)param_6 * (float10)*(float *)(this + 0xc) +
          (float10)param_3 * (float10)*(float *)this +
          (float10)param_4 * (float10)*(float *)(this + 4);
  if (fVar7 == (float10)_DAT_10011154) {
    fVar7 = (float10)_DAT_10011140;
  }
  else {
    fVar7 = (float10)fpatan((float10)fVar1 / fVar7,(float10)1);
  }
  if (fVar1 != _DAT_10011154) {
    fVar7 = fVar7 / (float10)fVar1;
  }
  *param_2 = 0;
  param_2[1] = (float)((float10)fVar4 * fVar7);
  param_2[2] = (float)((float10)fVar5 * fVar7);
  param_2[3] = (float)(fVar6 * fVar7);
  return;
}


// ==== Inv @ 100024a0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: class cQuat __thiscall cQuat::Inv(void) */

void __thiscall cQuat::Inv(cQuat *this)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float *in_stack_00000004;
  
                    /* 0x24a0  90  ?Inv@cQuat@@QAE?AV1@XZ */
  fVar1 = *(float *)(this + 0xc) * *(float *)(this + 0xc) +
          *(float *)(this + 8) * *(float *)(this + 8) +
          *(float *)(this + 4) * *(float *)(this + 4) + *(float *)this * *(float *)this;
  fVar4 = _DAT_10011150;
  if (fVar1 != _DAT_10011154) {
    fVar4 = (float)_DAT_10011138 / fVar1;
  }
  fVar1 = *(float *)(this + 4);
  fVar2 = *(float *)(this + 8);
  fVar3 = *(float *)(this + 0xc);
  *in_stack_00000004 = fVar4 * *(float *)this;
  in_stack_00000004[1] = -(fVar4 * fVar1);
  in_stack_00000004[2] = -(fVar4 * fVar2);
  in_stack_00000004[3] = -(fVar4 * fVar3);
  return;
}


// ==== Mod @ 10002540 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: float __thiscall cQuat::Mod(void) */

float __thiscall cQuat::Mod(cQuat *this)

{
  float fVar1;
  
                    /* 0x2540  96  ?Mod@cQuat@@QAEMXZ */
  fVar1 = SQRT(*(float *)(this + 0xc) * *(float *)(this + 0xc) +
               *(float *)(this + 8) * *(float *)(this + 8) +
               *(float *)(this + 4) * *(float *)(this + 4) + *(float *)this * *(float *)this);
  if (fVar1 == _DAT_10011154) {
    fVar1 = _DAT_10011150;
  }
  return fVar1;
}


// ==== Normalize @ 10002590 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: void __thiscall cQuat::Normalize(void) */

void __thiscall cQuat::Normalize(cQuat *this)

{
  float fVar1;
  
                    /* 0x2590  98  ?Normalize@cQuat@@QAEXXZ */
  fVar1 = SQRT(*(float *)(this + 0xc) * *(float *)(this + 0xc) +
               *(float *)(this + 8) * *(float *)(this + 8) +
               *(float *)(this + 4) * *(float *)(this + 4) + *(float *)this * *(float *)this);
  if (fVar1 == (float)_DAT_10011148) {
    *(undefined4 *)this = 0x3f800000;
    *(undefined4 *)(this + 4) = 0;
    *(undefined4 *)(this + 8) = 0;
    *(undefined4 *)(this + 0xc) = 0;
    return;
  }
  *(float *)this = *(float *)this / fVar1;
  *(float *)(this + 4) = *(float *)(this + 4) / fVar1;
  *(float *)(this + 8) = *(float *)(this + 8) / fVar1;
  *(float *)(this + 0xc) = *(float *)(this + 0xc) / fVar1;
  return;
}


// ==== ToAng @ 10002600 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: class cQuat __thiscall cQuat::ToAng(void) */

void __thiscall cQuat::ToAng(cQuat *this)

{
  float fVar1;
  float10 fVar2;
  float *in_stack_00000004;
  float local_10;
  float local_c;
  float local_8;
  float local_4;
  
                    /* 0x2600  119  ?ToAng@cQuat@@QAE?AV1@XZ */
  local_10 = *(float *)this;
  local_c = *(float *)(this + 4);
  local_8 = *(float *)(this + 8);
  local_4 = *(float *)(this + 0xc);
  fVar1 = SQRT(local_10 * local_10 + local_c * local_c + local_8 * local_8 + local_4 * local_4);
  if (fVar1 == (float)_DAT_10011148) {
    local_10 = 1.0;
    local_c = 0.0;
    local_8 = 0.0;
    local_4 = 0.0;
  }
  else {
    local_10 = local_10 / fVar1;
    local_c = local_c / fVar1;
    local_8 = local_8 / fVar1;
    local_4 = local_4 / fVar1;
  }
  fVar2 = (float10)FUN_10009b10();
  *(float *)this = (float)(fVar2 + fVar2);
  fVar2 = (float10)fsin(fVar2);
  if (ABS(fVar2) <= (float10)_DAT_10011160) {
    *(undefined4 *)(this + 4) = 0;
    *(undefined4 *)(this + 8) = 0;
    *(undefined4 *)(this + 0xc) = 0;
  }
  else {
    fVar2 = (float10)_DAT_10011138 / fVar2;
    *(float *)(this + 4) = (float)((float10)local_c * fVar2);
    *(float *)(this + 8) = (float)((float10)local_8 * fVar2);
    *(float *)(this + 0xc) = (float)((float10)local_4 * fVar2);
  }
  *in_stack_00000004 = local_10;
  in_stack_00000004[1] = local_c;
  in_stack_00000004[2] = local_8;
  in_stack_00000004[3] = local_4;
  return;
}


// ==== operator= @ 10002730 ====

/* public: class cQuat & __thiscall cQuat::operator=(class cQuat const &) */

cQuat * __thiscall cQuat::operator=(cQuat *this,cQuat *param_1)

{
                    /* 0x2730  32  ??4cQuat@@QAEAAV0@ABV0@@Z
                       0x2730  39  ??4sNormal@@QAEAAU0@ABU0@@Z */
  *(undefined4 *)this = *(undefined4 *)param_1;
  *(undefined4 *)(this + 4) = *(undefined4 *)(param_1 + 4);
  *(undefined4 *)(this + 8) = *(undefined4 *)(param_1 + 8);
  *(undefined4 *)(this + 0xc) = *(undefined4 *)(param_1 + 0xc);
  return this;
}


// ==== sKey @ 10002760 ====

/* public: __thiscall sKey::sKey(void) */

void __thiscall sKey::sKey(sKey *this)

{
                    /* 0x2760  19  ??0sKey@@QAE@XZ */
  *(undefined4 *)(this + 0x24) = 0;
  *(undefined4 *)(this + 0x20) = 0;
  *(undefined4 *)(this + 0x1c) = 0;
  *(undefined4 *)(this + 0x18) = 0x3f800000;
  *(undefined4 *)(this + 0x54) = 0;
  *(undefined4 *)(this + 0x50) = 0;
  *(undefined4 *)(this + 0x4c) = 0;
  *(undefined4 *)(this + 0x48) = 0x3f800000;
  *(undefined4 *)(this + 100) = 0;
  *(undefined4 *)(this + 0x60) = 0;
  *(undefined4 *)(this + 0x5c) = 0;
  *(undefined4 *)(this + 0x58) = 0x3f800000;
  *(undefined4 *)(this + 0x74) = 0;
  *(undefined4 *)(this + 0x70) = 0;
  *(undefined4 *)(this + 0x6c) = 0;
  *(undefined4 *)(this + 0x68) = 0x3f800000;
  return;
}


// ==== operator= @ 100027a0 ====

/* public: struct sKey & __thiscall sKey::operator=(struct sKey const &) */

sKey * __thiscall sKey::operator=(sKey *this,sKey *param_1)

{
  int iVar1;
  sKey *psVar2;
  
                    /* 0x27a0  38  ??4sKey@@QAEAAU0@ABU0@@Z */
  psVar2 = this;
  for (iVar1 = 0x20; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)psVar2 = *(undefined4 *)param_1;
    param_1 = param_1 + 4;
    psVar2 = psVar2 + 4;
  }
  return this;
}


// ==== operator= @ 100027c0 ====

/* public: class cSpline & __thiscall cSpline::operator=(class cSpline const &) */

cSpline * __thiscall cSpline::operator=(cSpline *this,cSpline *param_1)

{
                    /* 0x27c0  35  ??4cSpline@@QAEAAV0@ABV0@@Z */
  *(undefined4 *)this = *(undefined4 *)param_1;
  *(undefined4 *)(this + 4) = *(undefined4 *)(param_1 + 4);
  return this;
}


// ==== cSceneObject @ 100027e0 ====

/* public: __thiscall cSceneObject::cSceneObject(class cSceneObject const &) */

cSceneObject * __thiscall cSceneObject::cSceneObject(cSceneObject *this,cSceneObject *param_1)

{
  int iVar1;
  cSceneObject *pcVar2;
  cSceneObject *pcVar3;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x27e0  13  ??0cSceneObject@@QAE@ABV0@@Z */
  local_4 = 0xffffffff;
  puStack_8 = &LAB_1001037c;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *(undefined4 *)(this + 4) = *(undefined4 *)(param_1 + 4);
  cAxStr::cAxStr((cAxStr *)(this + 8),(cAxStr *)(param_1 + 8));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(this + 0xc),(cAxStr *)(param_1 + 0xc));
  *(undefined4 *)(this + 0x10) = *(undefined4 *)(param_1 + 0x10);
  pcVar2 = param_1 + 0x14;
  pcVar3 = this + 0x14;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  pcVar2 = param_1 + 0x54;
  pcVar3 = this + 0x54;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  *(undefined4 *)(this + 0x94) = *(undefined4 *)(param_1 + 0x94);
  *(undefined4 *)(this + 0x98) = *(undefined4 *)(param_1 + 0x98);
  *(undefined4 *)(this + 0x9c) = *(undefined4 *)(param_1 + 0x9c);
  *(undefined4 *)(this + 0xa0) = *(undefined4 *)(param_1 + 0xa0);
  *(undefined4 *)(this + 0xa4) = *(undefined4 *)(param_1 + 0xa4);
  *(undefined4 *)(this + 0xa8) = *(undefined4 *)(param_1 + 0xa8);
  *(undefined4 *)(this + 0xac) = *(undefined4 *)(param_1 + 0xac);
  *(undefined4 *)(this + 0xb0) = *(undefined4 *)(param_1 + 0xb0);
  *(undefined4 *)(this + 0xb4) = *(undefined4 *)(param_1 + 0xb4);
  *(undefined4 *)(this + 0xb8) = *(undefined4 *)(param_1 + 0xb8);
  *(undefined4 *)(this + 0xbc) = *(undefined4 *)(param_1 + 0xbc);
  *(undefined ***)this = &_vftable_;
  ExceptionList = local_c;
  return this;
}


// ==== operator= @ 100028e0 ====

/* public: class cSceneObject & __thiscall cSceneObject::operator=(class cSceneObject const &) */

cSceneObject * __thiscall cSceneObject::operator=(cSceneObject *this,cSceneObject *param_1)

{
  int iVar1;
  cSceneObject *pcVar2;
  cSceneObject *pcVar3;
  
                    /* 0x28e0  34  ??4cSceneObject@@QAEAAV0@ABV0@@Z */
  *(undefined4 *)(this + 4) = *(undefined4 *)(param_1 + 4);
  cAxStr::operator=((cAxStr *)(this + 8),(cAxStr *)(param_1 + 8));
  cAxStr::operator=((cAxStr *)(this + 0xc),(cAxStr *)(param_1 + 0xc));
  *(undefined4 *)(this + 0x10) = *(undefined4 *)(param_1 + 0x10);
  pcVar2 = param_1 + 0x14;
  pcVar3 = this + 0x14;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  pcVar2 = param_1 + 0x54;
  pcVar3 = this + 0x54;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  *(undefined4 *)(this + 0x94) = *(undefined4 *)(param_1 + 0x94);
  *(undefined4 *)(this + 0x98) = *(undefined4 *)(param_1 + 0x98);
  *(undefined4 *)(this + 0x9c) = *(undefined4 *)(param_1 + 0x9c);
  *(undefined4 *)(this + 0xa0) = *(undefined4 *)(param_1 + 0xa0);
  *(undefined4 *)(this + 0xa4) = *(undefined4 *)(param_1 + 0xa4);
  *(undefined4 *)(this + 0xa8) = *(undefined4 *)(param_1 + 0xa8);
  *(undefined4 *)(this + 0xac) = *(undefined4 *)(param_1 + 0xac);
  *(undefined4 *)(this + 0xb0) = *(undefined4 *)(param_1 + 0xb0);
  *(undefined4 *)(this + 0xb4) = *(undefined4 *)(param_1 + 0xb4);
  *(undefined4 *)(this + 0xb8) = *(undefined4 *)(param_1 + 0xb8);
  *(undefined4 *)(this + 0xbc) = *(undefined4 *)(param_1 + 0xbc);
  return this;
}


// ==== cCamera @ 10002a00 ====

/* public: __thiscall cCamera::cCamera(class cCamera const &) */

cCamera * __thiscall cCamera::cCamera(cCamera *this,cCamera *param_1)

{
  int iVar1;
  cCamera *pcVar2;
  cCamera *pcVar3;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x2a00  3  ??0cCamera@@QAE@ABV0@@Z */
  local_4 = 0xffffffff;
  puStack_8 = &LAB_1001039c;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *(undefined4 *)(this + 4) = *(undefined4 *)(param_1 + 4);
  cAxStr::cAxStr((cAxStr *)(this + 8),(cAxStr *)(param_1 + 8));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(this + 0xc),(cAxStr *)(param_1 + 0xc));
  *(undefined4 *)(this + 0x10) = *(undefined4 *)(param_1 + 0x10);
  pcVar2 = param_1 + 0x14;
  pcVar3 = this + 0x14;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  pcVar2 = param_1 + 0x54;
  pcVar3 = this + 0x54;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  *(undefined4 *)(this + 0x94) = *(undefined4 *)(param_1 + 0x94);
  *(undefined4 *)(this + 0x98) = *(undefined4 *)(param_1 + 0x98);
  *(undefined4 *)(this + 0x9c) = *(undefined4 *)(param_1 + 0x9c);
  *(undefined4 *)(this + 0xa0) = *(undefined4 *)(param_1 + 0xa0);
  *(undefined4 *)(this + 0xa4) = *(undefined4 *)(param_1 + 0xa4);
  *(undefined4 *)(this + 0xa8) = *(undefined4 *)(param_1 + 0xa8);
  *(undefined4 *)(this + 0xac) = *(undefined4 *)(param_1 + 0xac);
  *(undefined4 *)(this + 0xb0) = *(undefined4 *)(param_1 + 0xb0);
  *(undefined4 *)(this + 0xb4) = *(undefined4 *)(param_1 + 0xb4);
  *(undefined4 *)(this + 0xb8) = *(undefined4 *)(param_1 + 0xb8);
  *(undefined4 *)(this + 0xbc) = *(undefined4 *)(param_1 + 0xbc);
  *(undefined ***)this = &cSceneObject::_vftable_;
  *(undefined4 *)(this + 0xc0) = *(undefined4 *)(param_1 + 0xc0);
  *(undefined4 *)(this + 0xc4) = *(undefined4 *)(param_1 + 0xc4);
  *(undefined4 *)(this + 200) = *(undefined4 *)(param_1 + 200);
  *(undefined4 *)(this + 0xcc) = *(undefined4 *)(param_1 + 0xcc);
  *(undefined4 *)(this + 0xd0) = *(undefined4 *)(param_1 + 0xd0);
  *(undefined4 *)(this + 0xd4) = *(undefined4 *)(param_1 + 0xd4);
  *(undefined4 *)(this + 0xd8) = *(undefined4 *)(param_1 + 0xd8);
  *(undefined4 *)(this + 0xdc) = *(undefined4 *)(param_1 + 0xdc);
  pcVar2 = param_1 + 0xe0;
  pcVar3 = this + 0xe0;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  *(undefined4 *)(this + 0x120) = *(undefined4 *)(param_1 + 0x120);
  *(undefined4 *)(this + 0x124) = *(undefined4 *)(param_1 + 0x124);
  *(undefined4 *)(this + 0x128) = *(undefined4 *)(param_1 + 0x128);
  *(undefined ***)this = &_vftable_;
  ExceptionList = local_c;
  return this;
}


// ==== operator= @ 10002ba0 ====

/* public: class cCamera & __thiscall cCamera::operator=(class cCamera const &) */

cCamera * __thiscall cCamera::operator=(cCamera *this,cCamera *param_1)

{
  int iVar1;
  cCamera *pcVar2;
  cCamera *pcVar3;
  
                    /* 0x2ba0  28  ??4cCamera@@QAEAAV0@ABV0@@Z */
  *(undefined4 *)(this + 4) = *(undefined4 *)(param_1 + 4);
  cAxStr::operator=((cAxStr *)(this + 8),(cAxStr *)(param_1 + 8));
  cAxStr::operator=((cAxStr *)(this + 0xc),(cAxStr *)(param_1 + 0xc));
  *(undefined4 *)(this + 0x10) = *(undefined4 *)(param_1 + 0x10);
  pcVar2 = param_1 + 0x14;
  pcVar3 = this + 0x14;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  pcVar2 = param_1 + 0x54;
  pcVar3 = this + 0x54;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  *(undefined4 *)(this + 0x94) = *(undefined4 *)(param_1 + 0x94);
  *(undefined4 *)(this + 0x98) = *(undefined4 *)(param_1 + 0x98);
  *(undefined4 *)(this + 0x9c) = *(undefined4 *)(param_1 + 0x9c);
  *(undefined4 *)(this + 0xa0) = *(undefined4 *)(param_1 + 0xa0);
  *(undefined4 *)(this + 0xa4) = *(undefined4 *)(param_1 + 0xa4);
  *(undefined4 *)(this + 0xa8) = *(undefined4 *)(param_1 + 0xa8);
  *(undefined4 *)(this + 0xac) = *(undefined4 *)(param_1 + 0xac);
  *(undefined4 *)(this + 0xb0) = *(undefined4 *)(param_1 + 0xb0);
  *(undefined4 *)(this + 0xb4) = *(undefined4 *)(param_1 + 0xb4);
  *(undefined4 *)(this + 0xb8) = *(undefined4 *)(param_1 + 0xb8);
  *(undefined4 *)(this + 0xbc) = *(undefined4 *)(param_1 + 0xbc);
  *(undefined4 *)(this + 0xc0) = *(undefined4 *)(param_1 + 0xc0);
  *(undefined4 *)(this + 0xc4) = *(undefined4 *)(param_1 + 0xc4);
  *(undefined4 *)(this + 200) = *(undefined4 *)(param_1 + 200);
  *(undefined4 *)(this + 0xcc) = *(undefined4 *)(param_1 + 0xcc);
  *(undefined4 *)(this + 0xd0) = *(undefined4 *)(param_1 + 0xd0);
  *(undefined4 *)(this + 0xd4) = *(undefined4 *)(param_1 + 0xd4);
  *(undefined4 *)(this + 0xd8) = *(undefined4 *)(param_1 + 0xd8);
  *(undefined4 *)(this + 0xdc) = *(undefined4 *)(param_1 + 0xdc);
  pcVar2 = param_1 + 0xe0;
  pcVar3 = this + 0xe0;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  *(undefined4 *)(this + 0x120) = *(undefined4 *)(param_1 + 0x120);
  *(undefined4 *)(this + 0x124) = *(undefined4 *)(param_1 + 0x124);
  *(undefined4 *)(this + 0x128) = *(undefined4 *)(param_1 + 0x128);
  return this;
}


// ==== operator= @ 10002d60 ====

/* public: struct sBucket & __thiscall sBucket::operator=(struct sBucket const &) */

sBucket * __thiscall sBucket::operator=(sBucket *this,sBucket *param_1)

{
  int iVar1;
  sBucket *psVar2;
  
                    /* 0x2d60  37  ??4sBucket@@QAEAAU0@ABU0@@Z */
  psVar2 = this;
  for (iVar1 = 7; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)psVar2 = *(undefined4 *)param_1;
    param_1 = param_1 + 4;
    psVar2 = psVar2 + 4;
  }
  return this;
}


// ==== c3dObject @ 10002d80 ====

/* public: __thiscall c3dObject::c3dObject(class c3dObject const &) */

c3dObject * __thiscall c3dObject::c3dObject(c3dObject *this,c3dObject *param_1)

{
  int iVar1;
  c3dObject *pcVar2;
  c3dObject *pcVar3;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x2d80  1  ??0c3dObject@@QAE@ABV0@@Z */
  local_4 = 0xffffffff;
  puStack_8 = &LAB_100103bc;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *(undefined4 *)(this + 4) = *(undefined4 *)(param_1 + 4);
  cAxStr::cAxStr((cAxStr *)(this + 8),(cAxStr *)(param_1 + 8));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(this + 0xc),(cAxStr *)(param_1 + 0xc));
  *(undefined4 *)(this + 0x10) = *(undefined4 *)(param_1 + 0x10);
  pcVar2 = param_1 + 0x14;
  pcVar3 = this + 0x14;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  pcVar2 = param_1 + 0x54;
  pcVar3 = this + 0x54;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  *(undefined4 *)(this + 0x94) = *(undefined4 *)(param_1 + 0x94);
  *(undefined4 *)(this + 0x98) = *(undefined4 *)(param_1 + 0x98);
  *(undefined4 *)(this + 0x9c) = *(undefined4 *)(param_1 + 0x9c);
  *(undefined4 *)(this + 0xa0) = *(undefined4 *)(param_1 + 0xa0);
  *(undefined4 *)(this + 0xa4) = *(undefined4 *)(param_1 + 0xa4);
  *(undefined4 *)(this + 0xa8) = *(undefined4 *)(param_1 + 0xa8);
  *(undefined4 *)(this + 0xac) = *(undefined4 *)(param_1 + 0xac);
  *(undefined4 *)(this + 0xb0) = *(undefined4 *)(param_1 + 0xb0);
  *(undefined4 *)(this + 0xb4) = *(undefined4 *)(param_1 + 0xb4);
  *(undefined4 *)(this + 0xb8) = *(undefined4 *)(param_1 + 0xb8);
  *(undefined4 *)(this + 0xbc) = *(undefined4 *)(param_1 + 0xbc);
  *(undefined ***)this = &cSceneObject::_vftable_;
  *(undefined4 *)(this + 0xc0) = *(undefined4 *)(param_1 + 0xc0);
  *(undefined4 *)(this + 0xc4) = *(undefined4 *)(param_1 + 0xc4);
  *(undefined2 *)(this + 200) = *(undefined2 *)(param_1 + 200);
  *(undefined2 *)(this + 0xca) = *(undefined2 *)(param_1 + 0xca);
  *(undefined2 *)(this + 0xcc) = *(undefined2 *)(param_1 + 0xcc);
  *(undefined4 *)(this + 0xd0) = *(undefined4 *)(param_1 + 0xd0);
  *(undefined4 *)(this + 0xd4) = *(undefined4 *)(param_1 + 0xd4);
  *(undefined4 *)(this + 0xd8) = *(undefined4 *)(param_1 + 0xd8);
  *(undefined4 *)(this + 0xdc) = *(undefined4 *)(param_1 + 0xdc);
  *(undefined4 *)(this + 0xe0) = *(undefined4 *)(param_1 + 0xe0);
  *(undefined4 *)(this + 0xe4) = *(undefined4 *)(param_1 + 0xe4);
  *(undefined ***)this = &_vftable_;
  ExceptionList = local_c;
  return this;
}


// ==== operator= @ 10002f10 ====

/* public: class c3dObject & __thiscall c3dObject::operator=(class c3dObject const &) */

c3dObject * __thiscall c3dObject::operator=(c3dObject *this,c3dObject *param_1)

{
  int iVar1;
  c3dObject *pcVar2;
  c3dObject *pcVar3;
  
                    /* 0x2f10  27  ??4c3dObject@@QAEAAV0@ABV0@@Z */
  *(undefined4 *)(this + 4) = *(undefined4 *)(param_1 + 4);
  cAxStr::operator=((cAxStr *)(this + 8),(cAxStr *)(param_1 + 8));
  cAxStr::operator=((cAxStr *)(this + 0xc),(cAxStr *)(param_1 + 0xc));
  *(undefined4 *)(this + 0x10) = *(undefined4 *)(param_1 + 0x10);
  pcVar2 = param_1 + 0x14;
  pcVar3 = this + 0x14;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  pcVar2 = param_1 + 0x54;
  pcVar3 = this + 0x54;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  *(undefined4 *)(this + 0x94) = *(undefined4 *)(param_1 + 0x94);
  *(undefined4 *)(this + 0x98) = *(undefined4 *)(param_1 + 0x98);
  *(undefined4 *)(this + 0x9c) = *(undefined4 *)(param_1 + 0x9c);
  *(undefined4 *)(this + 0xa0) = *(undefined4 *)(param_1 + 0xa0);
  *(undefined4 *)(this + 0xa4) = *(undefined4 *)(param_1 + 0xa4);
  *(undefined4 *)(this + 0xa8) = *(undefined4 *)(param_1 + 0xa8);
  *(undefined4 *)(this + 0xac) = *(undefined4 *)(param_1 + 0xac);
  *(undefined4 *)(this + 0xb0) = *(undefined4 *)(param_1 + 0xb0);
  *(undefined4 *)(this + 0xb4) = *(undefined4 *)(param_1 + 0xb4);
  *(undefined4 *)(this + 0xb8) = *(undefined4 *)(param_1 + 0xb8);
  *(undefined4 *)(this + 0xbc) = *(undefined4 *)(param_1 + 0xbc);
  *(undefined4 *)(this + 0xc0) = *(undefined4 *)(param_1 + 0xc0);
  *(undefined4 *)(this + 0xc4) = *(undefined4 *)(param_1 + 0xc4);
  *(undefined2 *)(this + 200) = *(undefined2 *)(param_1 + 200);
  *(undefined2 *)(this + 0xca) = *(undefined2 *)(param_1 + 0xca);
  *(undefined2 *)(this + 0xcc) = *(undefined2 *)(param_1 + 0xcc);
  *(undefined4 *)(this + 0xd0) = *(undefined4 *)(param_1 + 0xd0);
  *(undefined4 *)(this + 0xd4) = *(undefined4 *)(param_1 + 0xd4);
  *(undefined4 *)(this + 0xd8) = *(undefined4 *)(param_1 + 0xd8);
  *(undefined4 *)(this + 0xdc) = *(undefined4 *)(param_1 + 0xdc);
  *(undefined4 *)(this + 0xe0) = *(undefined4 *)(param_1 + 0xe0);
  *(undefined4 *)(this + 0xe4) = *(undefined4 *)(param_1 + 0xe4);
  return this;
}


// ==== cLight @ 100030c0 ====

/* public: __thiscall cLight::cLight(class cLight const &) */

cLight * __thiscall cLight::cLight(cLight *this,cLight *param_1)

{
  int iVar1;
  cLight *pcVar2;
  cLight *pcVar3;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x30c0  7  ??0cLight@@QAE@ABV0@@Z */
  local_4 = 0xffffffff;
  puStack_8 = &LAB_100103dc;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *(undefined4 *)(this + 4) = *(undefined4 *)(param_1 + 4);
  cAxStr::cAxStr((cAxStr *)(this + 8),(cAxStr *)(param_1 + 8));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(this + 0xc),(cAxStr *)(param_1 + 0xc));
  *(undefined4 *)(this + 0x10) = *(undefined4 *)(param_1 + 0x10);
  pcVar2 = param_1 + 0x14;
  pcVar3 = this + 0x14;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  pcVar2 = param_1 + 0x54;
  pcVar3 = this + 0x54;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  *(undefined4 *)(this + 0x94) = *(undefined4 *)(param_1 + 0x94);
  *(undefined4 *)(this + 0x98) = *(undefined4 *)(param_1 + 0x98);
  *(undefined4 *)(this + 0x9c) = *(undefined4 *)(param_1 + 0x9c);
  *(undefined4 *)(this + 0xa0) = *(undefined4 *)(param_1 + 0xa0);
  *(undefined4 *)(this + 0xa4) = *(undefined4 *)(param_1 + 0xa4);
  *(undefined4 *)(this + 0xa8) = *(undefined4 *)(param_1 + 0xa8);
  *(undefined4 *)(this + 0xac) = *(undefined4 *)(param_1 + 0xac);
  *(undefined4 *)(this + 0xb0) = *(undefined4 *)(param_1 + 0xb0);
  *(undefined4 *)(this + 0xb4) = *(undefined4 *)(param_1 + 0xb4);
  *(undefined4 *)(this + 0xb8) = *(undefined4 *)(param_1 + 0xb8);
  *(undefined4 *)(this + 0xbc) = *(undefined4 *)(param_1 + 0xbc);
  *(undefined ***)this = &cSceneObject::_vftable_;
  *(undefined4 *)(this + 0xc0) = *(undefined4 *)(param_1 + 0xc0);
  *(undefined4 *)(this + 0xc4) = *(undefined4 *)(param_1 + 0xc4);
  *(undefined4 *)(this + 200) = *(undefined4 *)(param_1 + 200);
  *(undefined4 *)(this + 0xcc) = *(undefined4 *)(param_1 + 0xcc);
  *(undefined ***)this = &_vftable_;
  ExceptionList = local_c;
  return this;
}


// ==== operator= @ 100031f0 ====

/* public: class cLight & __thiscall cLight::operator=(class cLight const &) */

cLight * __thiscall cLight::operator=(cLight *this,cLight *param_1)

{
  int iVar1;
  cLight *pcVar2;
  cLight *pcVar3;
  
                    /* 0x31f0  30  ??4cLight@@QAEAAV0@ABV0@@Z */
  *(undefined4 *)(this + 4) = *(undefined4 *)(param_1 + 4);
  cAxStr::operator=((cAxStr *)(this + 8),(cAxStr *)(param_1 + 8));
  cAxStr::operator=((cAxStr *)(this + 0xc),(cAxStr *)(param_1 + 0xc));
  *(undefined4 *)(this + 0x10) = *(undefined4 *)(param_1 + 0x10);
  pcVar2 = param_1 + 0x14;
  pcVar3 = this + 0x14;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  pcVar2 = param_1 + 0x54;
  pcVar3 = this + 0x54;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  *(undefined4 *)(this + 0x94) = *(undefined4 *)(param_1 + 0x94);
  *(undefined4 *)(this + 0x98) = *(undefined4 *)(param_1 + 0x98);
  *(undefined4 *)(this + 0x9c) = *(undefined4 *)(param_1 + 0x9c);
  *(undefined4 *)(this + 0xa0) = *(undefined4 *)(param_1 + 0xa0);
  *(undefined4 *)(this + 0xa4) = *(undefined4 *)(param_1 + 0xa4);
  *(undefined4 *)(this + 0xa8) = *(undefined4 *)(param_1 + 0xa8);
  *(undefined4 *)(this + 0xac) = *(undefined4 *)(param_1 + 0xac);
  *(undefined4 *)(this + 0xb0) = *(undefined4 *)(param_1 + 0xb0);
  *(undefined4 *)(this + 0xb4) = *(undefined4 *)(param_1 + 0xb4);
  *(undefined4 *)(this + 0xb8) = *(undefined4 *)(param_1 + 0xb8);
  *(undefined4 *)(this + 0xbc) = *(undefined4 *)(param_1 + 0xbc);
  *(undefined4 *)(this + 0xc0) = *(undefined4 *)(param_1 + 0xc0);
  *(undefined4 *)(this + 0xc4) = *(undefined4 *)(param_1 + 0xc4);
  *(undefined4 *)(this + 200) = *(undefined4 *)(param_1 + 200);
  *(undefined4 *)(this + 0xcc) = *(undefined4 *)(param_1 + 0xcc);
  return this;
}


// ==== cHelper @ 10003340 ====

/* public: __thiscall cHelper::cHelper(class cHelper const &) */

cHelper * __thiscall cHelper::cHelper(cHelper *this,cHelper *param_1)

{
  int iVar1;
  cHelper *pcVar2;
  cHelper *pcVar3;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x3340  5  ??0cHelper@@QAE@ABV0@@Z */
  local_4 = 0xffffffff;
  puStack_8 = &LAB_100103fc;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *(undefined4 *)(this + 4) = *(undefined4 *)(param_1 + 4);
  cAxStr::cAxStr((cAxStr *)(this + 8),(cAxStr *)(param_1 + 8));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(this + 0xc),(cAxStr *)(param_1 + 0xc));
  *(undefined4 *)(this + 0x10) = *(undefined4 *)(param_1 + 0x10);
  pcVar2 = param_1 + 0x14;
  pcVar3 = this + 0x14;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  pcVar2 = param_1 + 0x54;
  pcVar3 = this + 0x54;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  *(undefined4 *)(this + 0x94) = *(undefined4 *)(param_1 + 0x94);
  *(undefined4 *)(this + 0x98) = *(undefined4 *)(param_1 + 0x98);
  *(undefined4 *)(this + 0x9c) = *(undefined4 *)(param_1 + 0x9c);
  *(undefined4 *)(this + 0xa0) = *(undefined4 *)(param_1 + 0xa0);
  *(undefined4 *)(this + 0xa4) = *(undefined4 *)(param_1 + 0xa4);
  *(undefined4 *)(this + 0xa8) = *(undefined4 *)(param_1 + 0xa8);
  *(undefined4 *)(this + 0xac) = *(undefined4 *)(param_1 + 0xac);
  *(undefined4 *)(this + 0xb0) = *(undefined4 *)(param_1 + 0xb0);
  *(undefined4 *)(this + 0xb4) = *(undefined4 *)(param_1 + 0xb4);
  *(undefined4 *)(this + 0xb8) = *(undefined4 *)(param_1 + 0xb8);
  *(undefined4 *)(this + 0xbc) = *(undefined4 *)(param_1 + 0xbc);
  *(undefined ***)this = &cSceneObject::_vftable_;
  *(undefined4 *)(this + 0xc0) = *(undefined4 *)(param_1 + 0xc0);
  *(undefined4 *)(this + 0xc4) = *(undefined4 *)(param_1 + 0xc4);
  *(undefined4 *)(this + 200) = *(undefined4 *)(param_1 + 200);
  *(undefined ***)this = &_vftable_;
  ExceptionList = local_c;
  return this;
}


// ==== operator= @ 10003460 ====

/* public: class cHelper & __thiscall cHelper::operator=(class cHelper const &) */

cHelper * __thiscall cHelper::operator=(cHelper *this,cHelper *param_1)

{
  int iVar1;
  cHelper *pcVar2;
  cHelper *pcVar3;
  
                    /* 0x3460  29  ??4cHelper@@QAEAAV0@ABV0@@Z */
  *(undefined4 *)(this + 4) = *(undefined4 *)(param_1 + 4);
  cAxStr::operator=((cAxStr *)(this + 8),(cAxStr *)(param_1 + 8));
  cAxStr::operator=((cAxStr *)(this + 0xc),(cAxStr *)(param_1 + 0xc));
  *(undefined4 *)(this + 0x10) = *(undefined4 *)(param_1 + 0x10);
  pcVar2 = param_1 + 0x14;
  pcVar3 = this + 0x14;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  pcVar2 = param_1 + 0x54;
  pcVar3 = this + 0x54;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  *(undefined4 *)(this + 0x94) = *(undefined4 *)(param_1 + 0x94);
  *(undefined4 *)(this + 0x98) = *(undefined4 *)(param_1 + 0x98);
  *(undefined4 *)(this + 0x9c) = *(undefined4 *)(param_1 + 0x9c);
  *(undefined4 *)(this + 0xa0) = *(undefined4 *)(param_1 + 0xa0);
  *(undefined4 *)(this + 0xa4) = *(undefined4 *)(param_1 + 0xa4);
  *(undefined4 *)(this + 0xa8) = *(undefined4 *)(param_1 + 0xa8);
  *(undefined4 *)(this + 0xac) = *(undefined4 *)(param_1 + 0xac);
  *(undefined4 *)(this + 0xb0) = *(undefined4 *)(param_1 + 0xb0);
  *(undefined4 *)(this + 0xb4) = *(undefined4 *)(param_1 + 0xb4);
  *(undefined4 *)(this + 0xb8) = *(undefined4 *)(param_1 + 0xb8);
  *(undefined4 *)(this + 0xbc) = *(undefined4 *)(param_1 + 0xbc);
  *(undefined4 *)(this + 0xc0) = *(undefined4 *)(param_1 + 0xc0);
  *(undefined4 *)(this + 0xc4) = *(undefined4 *)(param_1 + 0xc4);
  *(undefined4 *)(this + 200) = *(undefined4 *)(param_1 + 200);
  return this;
}


// ==== operator= @ 100035b0 ====

/* public: class cScene & __thiscall cScene::operator=(class cScene const &) */

cScene * __thiscall cScene::operator=(cScene *this,cScene *param_1)

{
  int iVar1;
  cScene *pcVar2;
  
                    /* 0x35b0  33  ??4cScene@@QAEAAV0@ABV0@@Z */
  pcVar2 = this;
  for (iVar1 = 5; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar2 = *(undefined4 *)param_1;
    param_1 = param_1 + 4;
    pcVar2 = pcVar2 + 4;
  }
  return this;
}


// ==== c3dObject @ 100035d0 ====

/* public: __thiscall c3dObject::c3dObject(void) */

c3dObject * __thiscall c3dObject::c3dObject(c3dObject *this)

{
  cSpline *pcVar1;
  undefined4 uVar2;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x35d0  2  ??0c3dObject@@QAE@XZ */
  local_4 = 0xffffffff;
  puStack_8 = &LAB_10010439;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cSceneObject::cSceneObject((cSceneObject *)this);
  local_4 = 0;
  *(undefined ***)this = &_vftable_;
  *(undefined4 *)(this + 4) = 1;
  *(undefined4 *)(this + 0xc0) = 0;
  *(undefined2 *)(this + 0xca) = 0;
  *(undefined2 *)(this + 0xcc) = 0;
  *(undefined4 *)(this + 0xc4) = 0;
  *(undefined2 *)(this + 200) = 0;
  pcVar1 = operator_new(8);
  local_4._0_1_ = 1;
  if (pcVar1 == (cSpline *)0x0) {
    uVar2 = 0;
  }
  else {
    uVar2 = cSpline::cSpline(pcVar1);
  }
  local_4._0_1_ = 0;
  *(undefined4 *)(this + 0xdc) = uVar2;
  pcVar1 = operator_new(8);
  local_4._0_1_ = 2;
  if (pcVar1 == (cSpline *)0x0) {
    uVar2 = 0;
  }
  else {
    uVar2 = cSpline::cSpline(pcVar1);
  }
  local_4._0_1_ = 0;
  *(undefined4 *)(this + 0xe0) = uVar2;
  pcVar1 = operator_new(8);
  local_4 = CONCAT31(local_4._1_3_,3);
  if (pcVar1 != (cSpline *)0x0) {
    uVar2 = cSpline::cSpline(pcVar1);
    *(undefined4 *)(this + 0xe4) = uVar2;
    ExceptionList = local_c;
    return this;
  }
  *(undefined4 *)(this + 0xe4) = 0;
  ExceptionList = local_c;
  return this;
}


// ==== ~c3dObject @ 100036e0 ====

/* public: virtual __thiscall c3dObject::~c3dObject(void) */

void __thiscall c3dObject::~c3dObject(c3dObject *this)

{
  cSpline *pcVar1;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x36e0  20  ??1c3dObject@@UAE@XZ */
  puStack_8 = &LAB_10010458;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *(undefined ***)this = &_vftable_;
  pcVar1 = *(cSpline **)(this + 0xdc);
  local_4 = 0;
  if (pcVar1 != (cSpline *)0x0) {
    cSpline::~cSpline(pcVar1);
    FUN_10009fb2(pcVar1);
  }
  pcVar1 = *(cSpline **)(this + 0xe0);
  if (pcVar1 != (cSpline *)0x0) {
    cSpline::~cSpline(pcVar1);
    FUN_10009fb2(pcVar1);
  }
  pcVar1 = *(cSpline **)(this + 0xe4);
  if (pcVar1 != (cSpline *)0x0) {
    cSpline::~cSpline(pcVar1);
    FUN_10009fb2(pcVar1);
  }
  FreeVertices(this);
  FreePolygons(this);
  if (*(LPVOID *)(this + 0xc4) != (LPVOID)0x0) {
    FUN_10009fb2(*(LPVOID *)(this + 0xc4));
  }
  *(undefined4 *)(this + 0xc4) = 0;
  *(undefined2 *)(this + 0xca) = 0;
  *(undefined2 *)(this + 0xcc) = 0;
  local_4 = 0xffffffff;
  cSceneObject::~cSceneObject((cSceneObject *)this);
  ExceptionList = local_c;
  return;
}


// ==== FreeVertices @ 100037b0 ====

/* public: void __thiscall c3dObject::FreeVertices(void) */

void __thiscall c3dObject::FreeVertices(c3dObject *this)

{
  LPVOID pvVar1;
  int iVar2;
  int iVar3;
  
                    /* 0x37b0  71  ?FreeVertices@c3dObject@@QAEXXZ */
  iVar2 = 0;
  if (*(short *)(this + 200) != 0) {
    iVar3 = 0;
    do {
      if (*(int *)(this + 0xc4) != 0) {
        pvVar1 = *(LPVOID *)(iVar3 + *(int *)(this + 0xc4));
        if (pvVar1 != (LPVOID)0x0) {
          FUN_10009fb2(pvVar1);
          FUN_10009fb2(*(LPVOID *)(*(int *)(this + 0xc4) + 0x10 + iVar3));
          FUN_10009fb2(*(LPVOID *)(*(int *)(this + 0xc4) + 0x14 + iVar3));
        }
        *(undefined4 *)(*(int *)(this + 0xc4) + iVar3) = 0;
        *(undefined4 *)(*(int *)(this + 0xc4) + 0x10 + iVar3) = 0;
        *(undefined4 *)(*(int *)(this + 0xc4) + 0x14 + iVar3) = 0;
        *(undefined2 *)(*(int *)(this + 0xc4) + 4 + iVar3) = 0;
      }
      iVar2 = iVar2 + 1;
      iVar3 = iVar3 + 0x1c;
    } while (iVar2 < (int)(uint)*(ushort *)(this + 200));
    *(undefined2 *)(this + 0xca) = 0;
    return;
  }
  *(undefined2 *)(this + 0xca) = 0;
  return;
}


// ==== FreePolygons @ 10003860 ====

/* public: void __thiscall c3dObject::FreePolygons(void) */

void __thiscall c3dObject::FreePolygons(c3dObject *this)

{
  LPVOID pvVar1;
  int iVar2;
  int iVar3;
  
                    /* 0x3860  70  ?FreePolygons@c3dObject@@QAEXXZ */
  iVar2 = 0;
  if (*(short *)(this + 200) != 0) {
    iVar3 = 0;
    do {
      if (*(int *)(this + 0xc4) != 0) {
        pvVar1 = *(LPVOID *)(iVar3 + 8 + *(int *)(this + 0xc4));
        if (pvVar1 != (LPVOID)0x0) {
          FUN_10009fb2(pvVar1);
        }
        *(undefined4 *)(*(int *)(this + 0xc4) + 8 + iVar3) = 0;
        *(undefined2 *)(*(int *)(this + 0xc4) + 0xc + iVar3) = 0;
      }
      iVar2 = iVar2 + 1;
      iVar3 = iVar3 + 0x1c;
    } while (iVar2 < (int)(uint)*(ushort *)(this + 200));
    *(undefined2 *)(this + 0xcc) = 0;
    return;
  }
  *(undefined2 *)(this + 0xcc) = 0;
  return;
}


// ==== AllocateBuckets @ 100038d0 ====

/* public: void __thiscall c3dObject::AllocateBuckets(unsigned short) */

void __thiscall c3dObject::AllocateBuckets(c3dObject *this,ushort param_1)

{
  void *pvVar1;
  
                    /* 0x38d0  50  ?AllocateBuckets@c3dObject@@QAEXG@Z */
  pvVar1 = operator_new((uint)param_1 * 0x1c);
  *(ushort *)(this + 200) = param_1;
  *(void **)(this + 0xc4) = pvVar1;
  return;
}


// ==== AllocateVertices @ 10003910 ====

/* public: void __thiscall c3dObject::AllocateVertices(unsigned short,unsigned short) */

void __thiscall c3dObject::AllocateVertices(c3dObject *this,ushort param_1,ushort param_2)

{
  uint uVar1;
  void *pvVar2;
  int iVar3;
  
                    /* 0x3910  52  ?AllocateVertices@c3dObject@@QAEXGG@Z */
  *(ushort *)(this + 0xca) = *(short *)(this + 0xca) + param_2;
  iVar3 = (uint)param_1 * 0x1c;
  *(ushort *)(*(int *)(this + 0xc4) + 4 + iVar3) = param_2;
  if (param_2 != 0) {
    uVar1 = (uint)param_2;
    pvVar2 = operator_new(uVar1 * 0x2c);
    *(void **)(*(int *)(this + 0xc4) + iVar3) = pvVar2;
    pvVar2 = operator_new(uVar1 << 4);
    *(void **)(*(int *)(this + 0xc4) + 0x10 + iVar3) = pvVar2;
    pvVar2 = operator_new(uVar1 * 4);
    *(void **)(*(int *)(this + 0xc4) + 0x14 + iVar3) = pvVar2;
  }
  return;
}


// ==== AllocatePolygons @ 100039a0 ====

/* public: void __thiscall c3dObject::AllocatePolygons(unsigned short,unsigned short) */

void __thiscall c3dObject::AllocatePolygons(c3dObject *this,ushort param_1,ushort param_2)

{
  void *pvVar1;
  
                    /* 0x39a0  51  ?AllocatePolygons@c3dObject@@QAEXGG@Z */
  *(ushort *)(this + 0xcc) = *(short *)(this + 0xcc) + param_2;
  *(ushort *)(*(int *)(this + 0xc4) + 0xc + (uint)param_1 * 0x1c) = param_2;
  if (param_2 != 0) {
    pvVar1 = operator_new((uint)param_2 * 6);
    *(void **)(*(int *)(this + 0xc4) + 8 + (uint)param_1 * 0x1c) = pvVar1;
  }
  return;
}


// ==== CalcNormals @ 10003a00 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: void __thiscall c3dObject::CalcNormals(struct sBucket *) */

void __thiscall c3dObject::CalcNormals(c3dObject *this,sBucket *param_1)

{
  sBucket *psVar1;
  int iVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  float fVar6;
  float fVar7;
  float fVar8;
  float fVar9;
  sBucket *psVar10;
  undefined4 *puVar11;
  float *pfVar12;
  float *pfVar13;
  int iVar14;
  ushort *puVar15;
  int iVar16;
  uint uVar17;
  
                    /* 0x3a00  55  ?CalcNormals@c3dObject@@QAEXPAUsBucket@@@Z */
  psVar10 = param_1;
  iVar2 = *(int *)param_1;
  puVar11 = *(undefined4 **)(param_1 + 0x10);
  iVar14 = 0;
  if (*(short *)(param_1 + 4) != 0) {
    do {
      puVar11[3] = 0;
      puVar11[2] = 0;
      puVar11[1] = 0;
      *puVar11 = 0;
      puVar11 = puVar11 + 4;
      iVar14 = iVar14 + 1;
    } while (iVar14 < (int)(uint)*(ushort *)(param_1 + 4));
  }
  psVar1 = param_1 + 8;
  if ((uint)*(ushort *)(param_1 + 0xc) * 3 != 0) {
    param_1 = (sBucket *)(((uint)*(ushort *)(param_1 + 0xc) * 3 + 2) / 3);
    puVar15 = (ushort *)(*(int *)psVar1 + 4);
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
      fVar4 = (float)_DAT_10011138 / SQRT(fVar7 * fVar7 + fVar6 * fVar6 + fVar3 * fVar3);
      fVar7 = fVar4 * fVar7;
      fVar6 = fVar4 * fVar6;
      pfVar12 = (float *)((uint)puVar15[-2] * 0x10 + *(int *)(psVar10 + 0x10));
      fVar4 = fVar4 * fVar3;
      *pfVar12 = fVar7 + *pfVar12;
      pfVar12[1] = fVar6 + pfVar12[1];
      pfVar12[2] = fVar4 + pfVar12[2];
      pfVar12[3] = pfVar12[3] + _DAT_10011150;
      pfVar12 = (float *)((uint)puVar15[-1] * 0x10 + *(int *)(psVar10 + 0x10));
      *pfVar12 = fVar7 + *pfVar12;
      pfVar12[1] = fVar6 + pfVar12[1];
      pfVar12[2] = fVar4 + pfVar12[2];
      pfVar12[3] = pfVar12[3] + _DAT_10011150;
      pfVar12 = (float *)((uint)*puVar15 * 0x10 + *(int *)(psVar10 + 0x10));
      *pfVar12 = fVar7 + *pfVar12;
      pfVar12[1] = fVar6 + pfVar12[1];
      pfVar12[2] = fVar4 + pfVar12[2];
      pfVar12[3] = pfVar12[3] + _DAT_10011150;
      param_1 = param_1 + -1;
      puVar15 = puVar15 + 3;
    } while (param_1 != (sBucket *)0x0);
  }
  iVar14 = 0;
  iVar16 = 0;
  if (*(short *)(psVar10 + 4) != 0) {
    pfVar12 = (float *)(iVar2 + 0x10);
    do {
      pfVar13 = (float *)(iVar14 + *(int *)(psVar10 + 0x10));
      iVar16 = iVar16 + 1;
      iVar14 = iVar14 + 0x10;
      pfVar12[-1] = *pfVar13 / pfVar13[3];
      *pfVar12 = pfVar13[1] / pfVar13[3];
      pfVar12[1] = pfVar13[2] / pfVar13[3];
      pfVar12 = pfVar12 + 0xb;
    } while (iVar16 < (int)(uint)*(ushort *)(psVar10 + 4));
  }
  return;
}


// ==== CalcNormals @ 10003c20 ====

/* public: void __thiscall c3dObject::CalcNormals(void) */

void __thiscall c3dObject::CalcNormals(c3dObject *this)

{
  sBucket *psVar1;
  int iVar2;
  
                    /* 0x3c20  56  ?CalcNormals@c3dObject@@QAEXXZ */
  iVar2 = 0;
  psVar1 = *(sBucket **)(this + 0xc4);
  if (*(short *)(this + 200) != 0) {
    do {
      CalcNormals(this,psVar1);
      iVar2 = iVar2 + 1;
      psVar1 = psVar1 + 0x1c;
    } while (iVar2 < (int)(uint)*(ushort *)(this + 200));
  }
  return;
}


// ==== CalcEnv @ 10003c60 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: void __thiscall c3dObject::CalcEnv(struct sBucket *) */

void __thiscall c3dObject::CalcEnv(c3dObject *this,sBucket *param_1)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float *pfVar5;
  float *pfVar6;
  int iVar7;
  float *pfVar8;
  float *pfVar9;
  int iVar10;
  int iVar11;
  c3dObject *pcVar12;
  float local_c0 [4];
  float local_b0;
  float local_ac;
  float local_a0;
  float local_9c;
  float local_80 [16];
  float local_40 [16];
  
                    /* 0x3c60  53  ?CalcEnv@c3dObject@@QAEXPAUsBucket@@@Z */
  iVar11 = 0;
  pfVar6 = (float *)(*(int *)(*(int *)(this + 0xbc) + 4) + 0x14);
  pfVar9 = local_80;
  for (iVar7 = 0x10; iVar7 != 0; iVar7 = iVar7 + -1) {
    *pfVar9 = *pfVar6;
    pfVar6 = pfVar6 + 1;
    pfVar9 = pfVar9 + 1;
  }
  pcVar12 = this + 0x14;
  pfVar6 = local_40;
  for (iVar7 = 0x10; iVar7 != 0; iVar7 = iVar7 + -1) {
    *pfVar6 = *(float *)pcVar12;
    pcVar12 = pcVar12 + 4;
    pfVar6 = pfVar6 + 1;
  }
  do {
    pfVar9 = local_80;
    pfVar6 = (float *)((int)local_c0 + iVar11);
    iVar7 = 4;
    do {
      *pfVar6 = 0.0;
      pfVar8 = (float *)((int)local_40 + iVar11);
      fVar1 = *pfVar6;
      iVar10 = 4;
      pfVar5 = pfVar9;
      do {
        fVar2 = *pfVar8;
        fVar3 = *pfVar5;
        pfVar5 = pfVar5 + 4;
        pfVar8 = pfVar8 + 1;
        iVar10 = iVar10 + -1;
        fVar1 = fVar2 * fVar3 + fVar1;
      } while (iVar10 != 0);
      *pfVar6 = fVar1;
      pfVar6 = pfVar6 + 1;
      pfVar9 = pfVar9 + 1;
      iVar7 = iVar7 + -1;
    } while (iVar7 != 0);
    iVar11 = iVar11 + 0x10;
  } while (iVar11 < 0x40);
  if (*(int *)(*(int *)(*(int *)(*(int *)demo_exref + 0x10) + 4 + *(int *)(param_1 + 0x18) * 4) +
              0x14) == 1) {
    iVar7 = 0;
    if (*(short *)(param_1 + 4) != 0) {
      pfVar6 = *(float **)(param_1 + 0x10);
      pfVar9 = (float *)(*(int *)param_1 + 0x20);
      do {
        fVar4 = (float)_DAT_10011138 / pfVar6[3];
        iVar7 = iVar7 + 1;
        fVar1 = *pfVar6;
        fVar2 = pfVar6[1];
        fVar3 = pfVar6[2];
        pfVar9[-1] = (local_c0[0] * fVar4 * fVar1 +
                     local_b0 * fVar4 * fVar2 + local_a0 * fVar4 * fVar3) * (float)_DAT_10011190 +
                     (float)_DAT_10011190;
        *pfVar9 = (local_c0[1] * fVar4 * fVar1 + local_ac * fVar4 * fVar2 + local_9c * fVar4 * fVar3
                  ) * (float)_DAT_10011190 + (float)_DAT_10011190;
        pfVar6 = pfVar6 + 4;
        pfVar9 = pfVar9 + 0xb;
      } while (iVar7 < (int)(uint)*(ushort *)(param_1 + 4));
      return;
    }
  }
  else {
    iVar7 = 0;
    if (*(short *)(param_1 + 4) != 0) {
      pfVar6 = *(float **)(param_1 + 0x10);
      pfVar9 = (float *)(*(int *)param_1 + 0x28);
      do {
        fVar4 = (float)_DAT_10011138 / pfVar6[3];
        iVar7 = iVar7 + 1;
        fVar1 = *pfVar6;
        fVar2 = pfVar6[1];
        fVar3 = pfVar6[2];
        pfVar9[-1] = (local_c0[0] * fVar4 * fVar1 +
                     local_b0 * fVar4 * fVar2 + local_a0 * fVar4 * fVar3) * (float)_DAT_10011190 +
                     (float)_DAT_10011190;
        *pfVar9 = (local_c0[1] * fVar4 * fVar1 + local_ac * fVar4 * fVar2 + local_9c * fVar4 * fVar3
                  ) * (float)_DAT_10011190 + (float)_DAT_10011190;
        pfVar6 = pfVar6 + 4;
        pfVar9 = pfVar9 + 0xb;
      } while (iVar7 < (int)(uint)*(ushort *)(param_1 + 4));
    }
  }
  return;
}


// ==== Handle @ 10003e50 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: virtual void __thiscall c3dObject::Handle(float) */

void __thiscall c3dObject::Handle(c3dObject *this,float param_1)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  undefined4 *puVar5;
  float *pfVar6;
  int iVar7;
  c3dObject *pcVar8;
  undefined1 local_50 [16];
  float local_40 [5];
  float local_2c;
  float local_28;
  undefined4 local_24;
  float local_20;
  float local_1c;
  float local_18;
  undefined4 local_14;
  undefined4 local_10;
  undefined4 local_c;
  undefined4 local_8;
  undefined4 local_4;
  
                    /* 0x3e50  80  ?Handle@c3dObject@@UAEXM@Z */
  if (((byte)this[0xc0] & 1) == 0) {
    puVar5 = (undefined4 *)cSpline::GetVector(*(cSpline **)(this + 0xdc),(float)local_50);
    *(undefined4 *)(this + 0xa4) = *puVar5;
    *(undefined4 *)(this + 0xa8) = puVar5[1];
    *(undefined4 *)(this + 0xac) = puVar5[2];
    puVar5 = (undefined4 *)cSpline::GetVector(*(cSpline **)(this + 0xe4),(float)local_50);
    *(undefined4 *)(this + 0xb0) = *puVar5;
    *(undefined4 *)(this + 0xb4) = puVar5[1];
    *(undefined4 *)(this + 0xb8) = puVar5[2];
    pfVar6 = (float *)cSpline::GetQuat(*(cSpline **)(this + 0xe0),(float)local_50);
    fVar3 = pfVar6[1] + pfVar6[1];
    fVar1 = pfVar6[2] + pfVar6[2];
    local_8 = 0;
    local_c = 0;
    local_10 = 0;
    local_14 = 0;
    local_24 = 0;
    local_40[3] = 0.0;
    fVar2 = pfVar6[3] + pfVar6[3];
    local_4 = 0x3f800000;
    fVar4 = fVar3 * *pfVar6;
    fVar3 = fVar3 * pfVar6[1];
    local_40[0] = (float)_DAT_10011138 - (fVar2 * pfVar6[3] + fVar1 * pfVar6[2]);
    local_40[1] = fVar1 * pfVar6[1] + fVar2 * *pfVar6;
    local_40[2] = fVar2 * pfVar6[1] - fVar1 * *pfVar6;
    local_40[4] = fVar1 * pfVar6[1] - fVar2 * *pfVar6;
    local_2c = (float)_DAT_10011138 - (fVar2 * pfVar6[3] + fVar3);
    local_28 = fVar2 * pfVar6[2] + fVar4;
    local_20 = fVar2 * pfVar6[1] + fVar1 * *pfVar6;
    local_1c = fVar2 * pfVar6[2] - fVar4;
    local_18 = (float)_DAT_10011138 - (fVar1 * pfVar6[2] + fVar3);
    pfVar6 = local_40;
    pcVar8 = this + 0x14;
    for (iVar7 = 0x10; iVar7 != 0; iVar7 = iVar7 + -1) {
      *(float *)pcVar8 = *pfVar6;
      pfVar6 = pfVar6 + 1;
      pcVar8 = pcVar8 + 4;
    }
    SetupMatrices(this);
  }
  return;
}


// ==== SetupMatrices @ 10004000 ====

/* public: void __thiscall c3dObject::SetupMatrices(void) */

void __thiscall c3dObject::SetupMatrices(c3dObject *this)

{
  float *pfVar1;
  int iVar2;
  c3dObject *pcVar3;
  float *pfVar4;
  float local_140 [6];
  undefined4 local_128;
  undefined4 local_124;
  undefined4 local_120;
  undefined4 local_11c;
  undefined4 local_118;
  undefined4 local_114;
  undefined4 local_110;
  undefined4 local_10c;
  undefined4 local_108;
  undefined4 local_104;
  float local_100 [32];
  float local_80 [16];
  float local_40 [16];
  
                    /* 0x4000  116  ?SetupMatrices@c3dObject@@QAEXXZ */
  local_108 = 0;
  local_10c = 0;
  local_110 = 0;
  *(undefined4 *)(this + 0x44) = *(undefined4 *)(this + 0xa4);
  *(undefined4 *)(this + 0x48) = *(undefined4 *)(this + 0xa8);
  *(undefined4 *)(this + 0x4c) = *(undefined4 *)(this + 0xac);
  local_114 = 0;
  local_11c = 0;
  local_120 = 0;
  local_124 = 0;
  local_128 = 0;
  local_140[4] = 0.0;
  local_140[3] = 0.0;
  local_118 = *(undefined4 *)(this + 0xb8);
  local_140[2] = 0.0;
  local_140[1] = 0.0;
  local_104 = 0x3f800000;
  local_140[0] = *(float *)(this + 0xb0);
  local_140[5] = (float)*(undefined4 *)(this + 0xb4);
  pfVar1 = local_140;
  pfVar4 = local_80;
  for (iVar2 = 0x10; iVar2 != 0; iVar2 = iVar2 + -1) {
    *pfVar4 = *pfVar1;
    pfVar1 = pfVar1 + 1;
    pfVar4 = pfVar4 + 1;
  }
  local_100[0xe] = 0.0;
  local_100[0xd] = 0.0;
  local_100[0xc] = 0.0;
  local_100[0xb] = 0.0;
  local_100[9] = 0.0;
  local_100[8] = 0.0;
  local_100[7] = 0.0;
  local_100[6] = 0.0;
  local_100[4] = 0.0;
  local_100[3] = 0.0;
  local_100[2] = 0.0;
  local_100[1] = 0.0;
  local_100[0xf] = 1.0;
  local_100[10] = 1.0;
  local_100[5] = 1.0;
  local_100[0] = 1.0;
  pfVar1 = local_100;
  pfVar4 = local_100 + 0x10;
  for (iVar2 = 0x10; iVar2 != 0; iVar2 = iVar2 + -1) {
    *pfVar4 = *pfVar1;
    pfVar1 = pfVar1 + 1;
    pfVar4 = pfVar4 + 1;
  }
  pfVar1 = (float *)FUN_10004410(local_40,local_100 + 0x10,local_80);
  pfVar4 = local_100;
  for (iVar2 = 0x10; iVar2 != 0; iVar2 = iVar2 + -1) {
    *pfVar4 = *pfVar1;
    pfVar1 = pfVar1 + 1;
    pfVar4 = pfVar4 + 1;
  }
  cMatrix::cMatrix((cMatrix *)local_140);
  local_140[0] = local_100[0];
  local_140[4] = local_100[4];
  local_120 = local_100[8];
  local_110 = local_100[0xc];
  local_140[5] = local_100[5];
  local_140[1] = local_100[1];
  local_140[2] = local_100[2];
  local_11c = local_100[9];
  local_108 = local_100[0xe];
  local_10c = local_100[0xd];
  local_128 = local_100[6];
  local_114 = local_100[0xb];
  local_118 = local_100[10];
  local_140[3] = local_100[3];
  local_124 = local_100[7];
  pcVar3 = this + 0x14;
  pfVar1 = local_100 + 0x10;
  for (iVar2 = 0x10; iVar2 != 0; iVar2 = iVar2 + -1) {
    *pfVar1 = *(float *)pcVar3;
    pcVar3 = pcVar3 + 4;
    pfVar1 = pfVar1 + 1;
  }
  local_104 = local_100[0xf];
  pfVar1 = local_140;
  pfVar4 = local_80;
  for (iVar2 = 0x10; iVar2 != 0; iVar2 = iVar2 + -1) {
    *pfVar4 = *pfVar1;
    pfVar1 = pfVar1 + 1;
    pfVar4 = pfVar4 + 1;
  }
  pfVar1 = (float *)FUN_10004410(local_40,local_80,local_100 + 0x10);
  pfVar4 = local_100;
  for (iVar2 = 0x10; iVar2 != 0; iVar2 = iVar2 + -1) {
    *pfVar4 = *pfVar1;
    pfVar1 = pfVar1 + 1;
    pfVar4 = pfVar4 + 1;
  }
  local_140[0] = local_100[0];
  local_140[4] = local_100[4];
  local_120 = local_100[8];
  local_110 = local_100[0xc];
  local_140[1] = local_100[1];
  local_140[5] = local_100[5];
  local_11c = local_100[9];
  local_10c = local_100[0xd];
  local_140[2] = local_100[2];
  local_128 = local_100[6];
  local_118 = local_100[10];
  local_108 = local_100[0xe];
  local_140[3] = local_100[3];
  local_124 = local_100[7];
  local_114 = local_100[0xb];
  local_104 = local_100[0xf];
  pfVar1 = local_140;
  pcVar3 = this + 0x54;
  for (iVar2 = 0x10; iVar2 != 0; iVar2 = iVar2 + -1) {
    *(float *)pcVar3 = *pfVar1;
    pfVar1 = pfVar1 + 1;
    pcVar3 = pcVar3 + 4;
  }
  return;
}


// ==== Render @ 10004350 ====

/* public: void __thiscall c3dObject::Render(bool) */

void __thiscall c3dObject::Render(c3dObject *this,bool param_1)

{
  sBucket *psVar1;
  int iVar2;
  
                    /* 0x4350  99  ?Render@c3dObject@@QAEX_N@Z */
  (**(code **)(**(int **)d3ddev_exref + 0x2c))(*(int **)d3ddev_exref,1,this + 0x54);
  if (((byte)this[0xc0] & 2) == 0) {
    psVar1 = *(sBucket **)(this + 0xc4);
    iVar2 = 0;
    if (*(short *)(this + 200) != 0) {
      do {
        cAxMaterialManager::SetMaterial
                  (*(cAxMaterialManager **)(*(int *)demo_exref + 0x10),*(int *)(psVar1 + 0x18));
        if (0 < *(int *)(*(int *)(*(int *)(*(int *)demo_exref + 0x10) + 4 +
                                 *(int *)(psVar1 + 0x18) * 4) + 0x14)) {
          CalcEnv(this,psVar1);
        }
        (**(code **)(**(int **)d3ddev_exref + 0x68))
                  (*(int **)d3ddev_exref,4,0x252,*(undefined4 *)psVar1,*(undefined2 *)(psVar1 + 4),
                   *(undefined4 *)(psVar1 + 8),(uint)*(ushort *)(psVar1 + 0xc) * 3,0);
        psVar1 = psVar1 + 0x1c;
        iVar2 = iVar2 + 1;
      } while (iVar2 < (int)(uint)*(ushort *)(this + 200));
    }
  }
  return;
}


// ==== FUN_10004410 @ 10004410 ====

void __cdecl FUN_10004410(float *param_1,float *param_2,float *param_3)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float *pfVar4;
  float *pfVar5;
  int iVar6;
  int iVar7;
  float *pfVar8;
  int iVar9;
  float *pfVar10;
  float *pfVar11;
  float local_40 [16];
  
  pfVar8 = param_2;
  iVar6 = (int)local_40 - (int)param_2;
  param_2 = (float *)0x4;
  do {
    pfVar10 = (float *)(iVar6 + (int)pfVar8);
    iVar9 = 4;
    pfVar11 = param_3;
    do {
      *pfVar10 = 0.0;
      fVar1 = *pfVar10;
      iVar7 = 4;
      pfVar4 = pfVar11;
      pfVar5 = pfVar8;
      do {
        fVar2 = *pfVar5;
        fVar3 = *pfVar4;
        pfVar4 = pfVar4 + 4;
        pfVar5 = pfVar5 + 1;
        iVar7 = iVar7 + -1;
        fVar1 = fVar2 * fVar3 + fVar1;
      } while (iVar7 != 0);
      *pfVar10 = fVar1;
      pfVar10 = pfVar10 + 1;
      pfVar11 = pfVar11 + 1;
      iVar9 = iVar9 + -1;
    } while (iVar9 != 0);
    pfVar8 = pfVar8 + 4;
    param_2 = (float *)((int)param_2 + -1);
  } while (param_2 != (float *)0x0);
  pfVar8 = local_40;
  for (iVar6 = 0x10; iVar6 != 0; iVar6 = iVar6 + -1) {
    *param_1 = *pfVar8;
    pfVar8 = pfVar8 + 1;
    param_1 = param_1 + 1;
  }
  return;
}


// ==== cCamera @ 10004490 ====

/* public: __thiscall cCamera::cCamera(void) */

cCamera * __thiscall cCamera::cCamera(cCamera *this)

{
  cSpline *pcVar1;
  undefined4 uVar2;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x4490  4  ??0cCamera@@QAE@XZ */
  local_4 = 0xffffffff;
  puStack_8 = &LAB_10010499;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cSceneObject::cSceneObject((cSceneObject *)this);
  *(undefined4 *)(this + 0x118) = 0;
  *(undefined4 *)(this + 0x114) = 0;
  *(undefined4 *)(this + 0x110) = 0;
  *(undefined4 *)(this + 0x10c) = 0;
  *(undefined4 *)(this + 0x104) = 0;
  *(undefined4 *)(this + 0x100) = 0;
  *(undefined4 *)(this + 0xfc) = 0;
  *(undefined4 *)(this + 0xf8) = 0;
  *(undefined4 *)(this + 0xf0) = 0;
  *(undefined4 *)(this + 0xec) = 0;
  *(undefined4 *)(this + 0xe8) = 0;
  *(undefined4 *)(this + 0xe4) = 0;
  *(undefined4 *)(this + 0x11c) = 0x3f800000;
  *(undefined4 *)(this + 0x108) = 0x3f800000;
  *(undefined4 *)(this + 0xf4) = 0x3f800000;
  *(undefined4 *)(this + 0xe0) = 0x3f800000;
  local_4 = 0;
  *(undefined ***)this = &_vftable_;
  *(undefined4 *)(this + 4) = 2;
  *(undefined4 *)(this + 0xc0) = 0;
  *(undefined4 *)(this + 0xc4) = 0;
  SetFov(this,45.0);
  SetRoll(this,0.0);
  SetClip(this,10.0,5000.0);
  pcVar1 = operator_new(8);
  local_4._0_1_ = 1;
  if (pcVar1 == (cSpline *)0x0) {
    uVar2 = 0;
  }
  else {
    uVar2 = cSpline::cSpline(pcVar1);
  }
  local_4._0_1_ = 0;
  *(undefined4 *)(this + 0x120) = uVar2;
  pcVar1 = operator_new(8);
  local_4._0_1_ = 2;
  if (pcVar1 == (cSpline *)0x0) {
    uVar2 = 0;
  }
  else {
    uVar2 = cSpline::cSpline(pcVar1);
  }
  local_4._0_1_ = 0;
  *(undefined4 *)(this + 0x124) = uVar2;
  pcVar1 = operator_new(8);
  local_4 = CONCAT31(local_4._1_3_,3);
  if (pcVar1 != (cSpline *)0x0) {
    uVar2 = cSpline::cSpline(pcVar1);
    *(undefined4 *)(this + 0x128) = uVar2;
    ExceptionList = local_c;
    return this;
  }
  *(undefined4 *)(this + 0x128) = 0;
  ExceptionList = local_c;
  return this;
}


// ==== ~cCamera @ 10004610 ====

/* public: virtual __thiscall cCamera::~cCamera(void) */

void __thiscall cCamera::~cCamera(cCamera *this)

{
  cSpline *pcVar1;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x4610  21  ??1cCamera@@UAE@XZ */
  puStack_8 = &LAB_100104b8;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *(undefined ***)this = &_vftable_;
  pcVar1 = *(cSpline **)(this + 0x120);
  local_4 = 0;
  if (pcVar1 != (cSpline *)0x0) {
    cSpline::~cSpline(pcVar1);
    FUN_10009fb2(pcVar1);
  }
  pcVar1 = *(cSpline **)(this + 0x124);
  if (pcVar1 != (cSpline *)0x0) {
    cSpline::~cSpline(pcVar1);
    FUN_10009fb2(pcVar1);
  }
  pcVar1 = *(cSpline **)(this + 0x128);
  if (pcVar1 != (cSpline *)0x0) {
    cSpline::~cSpline(pcVar1);
    FUN_10009fb2(pcVar1);
  }
  local_4 = 0xffffffff;
  cSceneObject::~cSceneObject((cSceneObject *)this);
  ExceptionList = local_c;
  return;
}


// ==== SetTarget @ 100046b0 ====

/* public: void __thiscall cCamera::SetTarget(class cSceneObject *) */

void __thiscall cCamera::SetTarget(cCamera *this,cSceneObject *param_1)

{
                    /* 0x46b0  114  ?SetTarget@cCamera@@QAEXPAVcSceneObject@@@Z */
  *(cSceneObject **)(this + 0xc0) = param_1;
  CalcMatrix(this);
  return;
}


// ==== SetFov @ 100046d0 ====

/* public: void __thiscall cCamera::SetFov(float) */

void __thiscall cCamera::SetFov(cCamera *this,float param_1)

{
                    /* 0x46d0  110  ?SetFov@cCamera@@QAEXM@Z */
  *(float *)(this + 0xd0) = param_1;
  CalcMatrix(this);
  return;
}


// ==== SetRoll @ 100046f0 ====

/* public: void __thiscall cCamera::SetRoll(float) */

void __thiscall cCamera::SetRoll(cCamera *this,float param_1)

{
                    /* 0x46f0  112  ?SetRoll@cCamera@@QAEXM@Z */
  *(float *)(this + 0xd4) = param_1;
  CalcMatrix(this);
  return;
}


// ==== SetClip @ 10004710 ====

/* public: void __thiscall cCamera::SetClip(float,float) */

void __thiscall cCamera::SetClip(cCamera *this,float param_1,float param_2)

{
                    /* 0x4710  109  ?SetClip@cCamera@@QAEXMM@Z */
  *(float *)(this + 0xd8) = param_1;
  *(float *)(this + 0xdc) = param_2;
  CalcMatrix(this);
  return;
}


// ==== CalcMatrix @ 10004730 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: void __thiscall cCamera::CalcMatrix(void) */

void __thiscall cCamera::CalcMatrix(cCamera *this)

{
  float fVar1;
  float fVar2;
  float *pfVar3;
  int iVar4;
  cMatrix *this_00;
  cCamera *pcVar5;
  float fVar6;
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
  cVector local_18 [12];
  cVector local_c [12];
  
                    /* 0x4730  54  ?CalcMatrix@cCamera@@QAEXXZ */
  iVar4 = *(int *)(this + 0xc0);
  if (iVar4 != 0) {
    local_30 = *(float *)(this + 0xa4);
    local_2c = *(float *)(this + 0xa8);
    local_28 = *(float *)(this + 0xac);
    local_24 = *(float *)(iVar4 + 0xa4);
    local_20 = *(float *)(iVar4 + 0xa8);
    local_1c = *(float *)(iVar4 + 0xac);
    pfVar3 = (float *)cVector::cVector(local_18,local_24 - local_30,local_20 - local_2c,
                                       local_1c - local_28);
    local_24 = *pfVar3;
    local_20 = pfVar3[1];
    local_1c = pfVar3[2];
    local_40 = SQRT(local_1c * local_1c + local_20 * local_20 + local_24 * local_24);
    local_48 = local_24 / local_40;
    local_44 = local_20 / local_40;
    local_40 = local_1c / local_40;
    pfVar3 = (float *)cVector::cVector(local_18,local_48 * local_44,local_44 * local_44,
                                       local_40 * local_44);
    local_24 = *pfVar3;
    local_20 = pfVar3[1];
    local_1c = pfVar3[2];
    pfVar3 = (float *)cVector::cVector(local_c,-local_24,_DAT_10011150 - local_20,-local_1c);
    local_3c = *pfVar3;
    local_38 = pfVar3[1];
    local_34 = pfVar3[2];
    local_4c = SQRT(local_34 * local_34 + local_38 * local_38 + local_3c * local_3c);
    local_24 = local_3c;
    local_20 = local_38;
    local_1c = local_34;
    if (local_4c < _DAT_1001119c) {
      pfVar3 = (float *)cVector::cVector(local_c,local_48 * local_44,local_44 * local_44,
                                         local_40 * local_44);
      local_24 = *pfVar3;
      local_20 = pfVar3[1];
      local_1c = pfVar3[2];
      pfVar3 = (float *)cVector::cVector(local_18,-local_24,_DAT_10011150 - local_20,-local_1c);
      local_3c = *pfVar3;
      local_38 = pfVar3[1];
      local_34 = pfVar3[2];
      local_4c = SQRT(local_34 * local_34 + local_38 * local_38 + local_3c * local_3c);
      local_24 = local_3c;
      local_20 = local_38;
      local_1c = local_34;
      if (local_4c < _DAT_1001119c) {
        pfVar3 = (float *)cVector::cVector(local_c,local_48 * local_40,local_40 * local_44,
                                           local_40 * local_40);
        local_24 = *pfVar3;
        local_20 = pfVar3[1];
        local_1c = pfVar3[2];
        pfVar3 = (float *)cVector::cVector(local_18,-local_24,-local_20,_DAT_10011150 - local_1c);
        local_3c = *pfVar3;
        local_38 = pfVar3[1];
        local_34 = pfVar3[2];
      }
    }
    local_3c = local_3c / local_4c;
    this_00 = (cMatrix *)(this + 0x14);
    *(undefined4 *)(this + 0x4c) = 0;
    *(undefined4 *)(this + 0x48) = 0;
    *(undefined4 *)(this + 0x44) = 0;
    *(undefined4 *)(this + 0x40) = 0;
    *(undefined4 *)(this + 0x38) = 0;
    *(undefined4 *)(this + 0x34) = 0;
    *(undefined4 *)(this + 0x30) = 0;
    *(undefined4 *)(this + 0x2c) = 0;
    *(undefined4 *)(this + 0x24) = 0;
    *(undefined4 *)(this + 0x20) = 0;
    *(undefined4 *)(this + 0x1c) = 0;
    *(undefined4 *)(this + 0x18) = 0;
    *(undefined4 *)(this + 0x50) = 0x3f800000;
    *(undefined4 *)(this + 0x3c) = 0x3f800000;
    *(undefined4 *)(this + 0x28) = 0x3f800000;
    *(undefined4 *)this_00 = 0x3f800000;
    *(float *)(this + 0x2c) = local_44;
    *(float *)(this + 0x1c) = local_48;
    local_38 = local_38 / local_4c;
    local_34 = local_34 / local_4c;
    *(float *)(this + 0x28) = local_38;
    *(float *)(this + 0x3c) = local_40;
    *(float *)(this + 0x38) = local_34;
    fVar1 = local_38 * local_40 - local_34 * local_44;
    fVar2 = local_34 * local_48 - local_3c * local_40;
    fVar6 = local_3c * local_44 - local_38 * local_48;
    *(float *)this_00 = fVar1;
    *(float *)(this + 0x18) = local_3c;
    *(float *)(this + 0x24) = fVar2;
    *(float *)(this + 0x34) = fVar6;
    *(float *)(this + 0x44) = -(fVar1 * local_30 + local_2c * fVar2 + local_28 * fVar6);
    fVar6 = cVector::Dot((cVector *)&local_30,(cVector *)&local_3c);
    *(float *)(this + 0x48) = -fVar6;
    fVar6 = cVector::Dot((cVector *)&local_30,(cVector *)&local_48);
    *(float *)(this + 0x4c) = -fVar6;
    cMatrix::Roll(this_00,-*(float *)(this + 0xd4));
    cMatrix::SetProjection
              ((cMatrix *)(this + 0xe0),*(float *)(this + 0xd8),*(float *)(this + 0xdc),
               *(float *)(this + 0xd0) * _DAT_10011198,(float)**(int **)demo_exref,
               (float)(*(int **)demo_exref)[1]);
    pcVar5 = this + 0x54;
    for (iVar4 = 0x10; iVar4 != 0; iVar4 = iVar4 + -1) {
      *(undefined4 *)pcVar5 = *(undefined4 *)this_00;
      this_00 = this_00 + 4;
      pcVar5 = pcVar5 + 4;
    }
  }
  return;
}


// ==== Handle @ 10004b80 ====

/* public: virtual void __thiscall cCamera::Handle(float) */

void __thiscall cCamera::Handle(cCamera *this,float param_1)

{
  undefined4 *puVar1;
  float fVar2;
  undefined1 local_c [12];
  
                    /* 0x4b80  81  ?Handle@cCamera@@UAEXM@Z */
  puVar1 = (undefined4 *)cSpline::GetVector(*(cSpline **)(this + 0x120),(float)local_c);
  *(undefined4 *)(this + 0xa4) = *puVar1;
  *(undefined4 *)(this + 0xa8) = puVar1[1];
  *(undefined4 *)(this + 0xac) = puVar1[2];
  fVar2 = cSpline::GetFloat(*(cSpline **)(this + 0x124),param_1);
  *(float *)(this + 0xd4) = fVar2;
  fVar2 = cSpline::GetFloat(*(cSpline **)(this + 0x128),param_1);
  *(float *)(this + 0xd0) = fVar2;
  return;
}


// ==== SetAsCurrent @ 10004be0 ====

/* public: void __thiscall cCamera::SetAsCurrent(void) */

void __thiscall cCamera::SetAsCurrent(cCamera *this)

{
                    /* 0x4be0  108  ?SetAsCurrent@cCamera@@QAEXXZ */
  CalcMatrix(this);
  (**(code **)(**(int **)d3ddev_exref + 0x2c))(*(int **)d3ddev_exref,2,this + 0x14);
  (**(code **)(**(int **)d3ddev_exref + 0x2c))(*(int **)d3ddev_exref,3,this + 0xe0);
  *(cCamera **)(*(int *)(this + 0xbc) + 4) = this;
  return;
}


// ==== cHelper @ 10004c20 ====

/* public: __thiscall cHelper::cHelper(void) */

cHelper * __thiscall cHelper::cHelper(cHelper *this)

{
  cSpline *pcVar1;
  undefined4 uVar2;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x4c20  6  ??0cHelper@@QAE@XZ */
  local_4 = 0xffffffff;
  puStack_8 = &LAB_100104f9;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cSceneObject::cSceneObject((cSceneObject *)this);
  local_4 = 0;
  *(undefined ***)this = &_vftable_;
  *(undefined4 *)(this + 4) = 3;
  cAxStr::operator=((cAxStr *)(this + 0xc),&DAT_10014f60);
  *(undefined4 *)(this + 0x10) = 0;
  *(undefined4 *)(this + 0xbc) = 0;
  pcVar1 = operator_new(8);
  local_4._0_1_ = 1;
  if (pcVar1 == (cSpline *)0x0) {
    uVar2 = 0;
  }
  else {
    uVar2 = cSpline::cSpline(pcVar1);
  }
  local_4._0_1_ = 0;
  *(undefined4 *)(this + 0xc0) = uVar2;
  pcVar1 = operator_new(8);
  local_4._0_1_ = 2;
  if (pcVar1 == (cSpline *)0x0) {
    uVar2 = 0;
  }
  else {
    uVar2 = cSpline::cSpline(pcVar1);
  }
  local_4._0_1_ = 0;
  *(undefined4 *)(this + 0xc4) = uVar2;
  pcVar1 = operator_new(8);
  local_4 = CONCAT31(local_4._1_3_,3);
  if (pcVar1 != (cSpline *)0x0) {
    uVar2 = cSpline::cSpline(pcVar1);
    *(undefined4 *)(this + 200) = uVar2;
    ExceptionList = local_c;
    return this;
  }
  *(undefined4 *)(this + 200) = 0;
  ExceptionList = local_c;
  return this;
}


// ==== ~cHelper @ 10004d20 ====

/* public: virtual __thiscall cHelper::~cHelper(void) */

void __thiscall cHelper::~cHelper(cHelper *this)

{
  cSpline *pcVar1;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x4d20  22  ??1cHelper@@UAE@XZ */
  puStack_8 = &LAB_10010518;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *(undefined ***)this = &_vftable_;
  pcVar1 = *(cSpline **)(this + 0xc0);
  local_4 = 0;
  if (pcVar1 != (cSpline *)0x0) {
    cSpline::~cSpline(pcVar1);
    FUN_10009fb2(pcVar1);
  }
  pcVar1 = *(cSpline **)(this + 0xc4);
  if (pcVar1 != (cSpline *)0x0) {
    cSpline::~cSpline(pcVar1);
    FUN_10009fb2(pcVar1);
  }
  pcVar1 = *(cSpline **)(this + 200);
  if (pcVar1 != (cSpline *)0x0) {
    cSpline::~cSpline(pcVar1);
    FUN_10009fb2(pcVar1);
  }
  local_4 = 0xffffffff;
  cSceneObject::~cSceneObject((cSceneObject *)this);
  ExceptionList = local_c;
  return;
}


// ==== Handle @ 10004dc0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: virtual void __thiscall cHelper::Handle(float) */

void __thiscall cHelper::Handle(cHelper *this,float param_1)

{
  undefined4 uVar1;
  undefined4 uVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  undefined4 *puVar6;
  float *pfVar7;
  int iVar8;
  float *pfVar9;
  cHelper *pcVar10;
  float *pfVar11;
  float local_128;
  undefined4 local_124;
  undefined4 local_120;
  float local_118;
  float local_114;
  float local_110;
  float local_10c;
  float local_108;
  float local_104;
  float local_100 [16];
  float local_c0 [4];
  float local_b0;
  float local_ac;
  float local_a8;
  undefined4 local_a4;
  float local_a0;
  float local_9c;
  float local_98;
  undefined4 local_94;
  undefined4 local_90;
  undefined4 local_8c;
  undefined4 local_88;
  undefined4 local_84;
  float local_80 [16];
  float local_40 [16];
  
                    /* 0x4dc0  82  ?Handle@cHelper@@UAEXM@Z */
  puVar6 = (undefined4 *)cSpline::GetVector(*(cSpline **)(this + 0xc0),(float)&local_128);
  *(undefined4 *)(this + 0xa4) = *puVar6;
  *(undefined4 *)(this + 0xa8) = puVar6[1];
  *(undefined4 *)(this + 0xac) = puVar6[2];
  puVar6 = (undefined4 *)cSpline::GetVector(*(cSpline **)(this + 200),(float)&local_128);
  *(undefined4 *)(this + 0xb0) = *puVar6;
  *(undefined4 *)(this + 0xb4) = puVar6[1];
  *(undefined4 *)(this + 0xb8) = puVar6[2];
  pfVar7 = (float *)cSpline::GetQuat(*(cSpline **)(this + 0xc4),(float)&local_128);
  cMatrix::Identity((cMatrix *)local_c0);
  fVar5 = pfVar7[1] + pfVar7[1];
  fVar3 = pfVar7[2] + pfVar7[2];
  fVar4 = pfVar7[3] + pfVar7[3];
  local_118 = fVar5 * *pfVar7;
  local_110 = fVar3 * *pfVar7;
  local_108 = fVar4 * *pfVar7;
  fVar5 = fVar5 * pfVar7[1];
  local_114 = fVar4 * pfVar7[1];
  local_10c = fVar3 * pfVar7[2];
  local_104 = fVar4 * pfVar7[2];
  local_c0[0] = (float)_DAT_10011138 - (fVar4 * pfVar7[3] + local_10c);
  local_c0[1] = fVar3 * pfVar7[1] + local_108;
  local_c0[2] = local_114 - local_110;
  local_b0 = fVar3 * pfVar7[1] - local_108;
  uVar1 = *(undefined4 *)(this + 0xa8);
  uVar2 = *(undefined4 *)(this + 0xac);
  local_ac = (float)_DAT_10011138 - (fVar4 * pfVar7[3] + fVar5);
  local_100[0xe] = 0.0;
  local_100[0xd] = 0.0;
  local_100[0xc] = 0.0;
  local_100[0xb] = 0.0;
  local_100[9] = 0.0;
  local_100[8] = 0.0;
  local_a8 = local_104 + local_118;
  local_100[7] = 0.0;
  local_100[6] = 0.0;
  local_100[4] = 0.0;
  local_100[3] = 0.0;
  local_100[2] = 0.0;
  local_100[1] = 0.0;
  local_a0 = local_114 + local_110;
  local_100[0xf] = 1.0;
  local_100[10] = 1.0;
  local_100[5] = 1.0;
  local_100[0] = 1.0;
  local_9c = local_104 - local_118;
  local_98 = (float)_DAT_10011138 - (local_10c + fVar5);
  pfVar7 = local_c0;
  pcVar10 = this + 0x14;
  for (iVar8 = 0x10; iVar8 != 0; iVar8 = iVar8 + -1) {
    *(float *)pcVar10 = *pfVar7;
    pfVar7 = pfVar7 + 1;
    pcVar10 = pcVar10 + 4;
  }
  *(undefined4 *)(this + 0x48) = uVar1;
  *(undefined4 *)(this + 0x44) = *(undefined4 *)(this + 0xa4);
  *(undefined4 *)(this + 0x4c) = uVar2;
  local_128 = *(float *)(this + 0xb0);
  local_124 = *(undefined4 *)(this + 0xb4);
  local_120 = *(undefined4 *)(this + 0xb8);
  cMatrix::Identity((cMatrix *)local_c0);
  local_c0[0] = local_128;
  local_ac = (float)local_124;
  local_98 = (float)local_120;
  pfVar7 = (float *)FUN_10001c30(local_40,local_100,local_c0);
  pfVar9 = pfVar7;
  pfVar11 = local_100;
  for (iVar8 = 0x10; iVar8 != 0; iVar8 = iVar8 + -1) {
    *pfVar11 = *pfVar9;
    pfVar9 = pfVar9 + 1;
    pfVar11 = pfVar11 + 1;
  }
  pcVar10 = this + 0x14;
  pfVar9 = local_80;
  for (iVar8 = 0x10; iVar8 != 0; iVar8 = iVar8 + -1) {
    *pfVar9 = *(float *)pcVar10;
    pcVar10 = pcVar10 + 4;
    pfVar9 = pfVar9 + 1;
  }
  pfVar9 = local_c0;
  for (iVar8 = 0x10; iVar8 != 0; iVar8 = iVar8 + -1) {
    *pfVar9 = *pfVar7;
    pfVar7 = pfVar7 + 1;
    pfVar9 = pfVar9 + 1;
  }
  pfVar7 = (float *)FUN_10004410(local_40,local_c0,local_80);
  pfVar9 = local_100;
  for (iVar8 = 0x10; iVar8 != 0; iVar8 = iVar8 + -1) {
    *pfVar9 = *pfVar7;
    pfVar7 = pfVar7 + 1;
    pfVar9 = pfVar9 + 1;
  }
  local_c0[0] = local_100[0];
  local_b0 = local_100[4];
  local_90 = local_100[0xc];
  local_a0 = local_100[8];
  local_9c = local_100[9];
  local_c0[1] = local_100[1];
  local_ac = local_100[5];
  local_a8 = local_100[6];
  local_8c = local_100[0xd];
  local_c0[2] = local_100[2];
  local_c0[3] = local_100[3];
  local_98 = local_100[10];
  local_88 = local_100[0xe];
  local_84 = local_100[0xf];
  local_a4 = local_100[7];
  local_94 = local_100[0xb];
  pfVar7 = local_c0;
  pcVar10 = this + 0x54;
  for (iVar8 = 0x10; iVar8 != 0; iVar8 = iVar8 + -1) {
    *(float *)pcVar10 = *pfVar7;
    pfVar7 = pfVar7 + 1;
    pcVar10 = pcVar10 + 4;
  }
  return;
}


// ==== cLight @ 10005180 ====

/* public: __thiscall cLight::cLight(void) */

cLight * __thiscall cLight::cLight(cLight *this)

{
  cSpline *this_00;
  undefined4 uVar1;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x5180  8  ??0cLight@@QAE@XZ */
  local_4 = 0xffffffff;
  puStack_8 = &LAB_10010543;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cSceneObject::cSceneObject((cSceneObject *)this);
  local_4 = 0;
  *(undefined ***)this = &_vftable_;
  *(undefined4 *)(this + 0xc0) = 0;
  *(undefined4 *)(this + 4) = 4;
  cAxStr::operator=((cAxStr *)(this + 0xc),&DAT_10014f60);
  *(undefined4 *)(this + 0x10) = 0;
  *(undefined4 *)(this + 0xbc) = 0;
  this_00 = operator_new(8);
  local_4 = CONCAT31(local_4._1_3_,1);
  if (this_00 == (cSpline *)0x0) {
    uVar1 = 0;
  }
  else {
    uVar1 = cSpline::cSpline(this_00);
  }
  *(undefined4 *)(this + 0xc4) = uVar1;
  *(undefined4 *)(this + 0xcc) = 0;
  *(undefined4 *)(this + 200) = 0x41800000;
  ExceptionList = local_c;
  return this;
}


// ==== ~cLight @ 10005220 ====

/* public: virtual __thiscall cLight::~cLight(void) */

void __thiscall cLight::~cLight(cLight *this)

{
  cSpline *this_00;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x5220  23  ??1cLight@@UAE@XZ */
  puStack_8 = &LAB_10010558;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *(undefined ***)this = &_vftable_;
  this_00 = *(cSpline **)(this + 0xc4);
  local_4 = 0;
  if (this_00 != (cSpline *)0x0) {
    cSpline::~cSpline(this_00);
    FUN_10009fb2(this_00);
  }
  local_4 = 0xffffffff;
  cSceneObject::~cSceneObject((cSceneObject *)this);
  ExceptionList = local_c;
  return;
}


// ==== Handle @ 10005290 ====

/* public: virtual void __thiscall cLight::Handle(float) */

void __thiscall cLight::Handle(cLight *this,float param_1)

{
  undefined4 *puVar1;
  undefined1 local_c [12];
  
                    /* 0x5290  83  ?Handle@cLight@@UAEXM@Z */
  if (((byte)this[0xc0] & 1) == 0) {
    puVar1 = (undefined4 *)cSpline::GetVector(*(cSpline **)(this + 0xc4),(float)local_c);
    *(undefined4 *)(this + 0xa4) = *puVar1;
    *(undefined4 *)(this + 0xa8) = puVar1[1];
    *(undefined4 *)(this + 0xac) = puVar1[2];
    SetupMatrices(this);
  }
  return;
}


// ==== SetupMatrices @ 100052e0 ====

/* public: void __thiscall cLight::SetupMatrices(void) */

void __thiscall cLight::SetupMatrices(cLight *this)

{
  int iVar1;
  cLight *pcVar2;
  cLight *pcVar3;
  
                    /* 0x52e0  117  ?SetupMatrices@cLight@@QAEXXZ */
  *(undefined4 *)(this + 0x4c) = 0;
  *(undefined4 *)(this + 0x48) = 0;
  *(undefined4 *)(this + 0x44) = 0;
  *(undefined4 *)(this + 0x40) = 0;
  *(undefined4 *)(this + 0x38) = 0;
  *(undefined4 *)(this + 0x34) = 0;
  *(undefined4 *)(this + 0x30) = 0;
  *(undefined4 *)(this + 0x2c) = 0;
  *(undefined4 *)(this + 0x24) = 0;
  *(undefined4 *)(this + 0x20) = 0;
  *(undefined4 *)(this + 0x1c) = 0;
  *(undefined4 *)(this + 0x18) = 0;
  *(undefined4 *)(this + 0x50) = 0x3f800000;
  *(undefined4 *)(this + 0x3c) = 0x3f800000;
  *(undefined4 *)(this + 0x28) = 0x3f800000;
  *(undefined4 *)(this + 0x14) = 0x3f800000;
  *(undefined4 *)(this + 0x44) = *(undefined4 *)(this + 0xa4);
  *(undefined4 *)(this + 0x48) = *(undefined4 *)(this + 0xa8);
  *(undefined4 *)(this + 0x4c) = *(undefined4 *)(this + 0xac);
  pcVar2 = this + 0x14;
  pcVar3 = this + 0x54;
  for (iVar1 = 0x10; iVar1 != 0; iVar1 = iVar1 + -1) {
    *(undefined4 *)pcVar3 = *(undefined4 *)pcVar2;
    pcVar2 = pcVar2 + 4;
    pcVar3 = pcVar3 + 4;
  }
  return;
}


// ==== Render @ 10005360 ====

/* public: void __thiscall cLight::Render(void) */

void __thiscall cLight::Render(cLight *this)

{
  undefined4 *puVar1;
  int iVar2;
  float *pfVar3;
  cLight *pcVar4;
  float *pfVar5;
  undefined4 *puVar6;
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
  undefined4 auStack_214 [12];
  float fStack_1e4;
  float fStack_1e0;
  undefined4 uStack_1dc;
  float fStack_1d4;
  float fStack_1d0;
  undefined4 uStack_1cc;
  undefined4 uStack_1bc;
  undefined4 uStack_1b8;
  undefined4 uStack_1b4;
  float fStack_1a8;
  float fStack_1a4;
  undefined4 uStack_1a0;
  undefined4 uStack_190;
  undefined4 uStack_18c;
  undefined4 uStack_188;
  float fStack_17c;
  float fStack_178;
  undefined4 uStack_174;
  undefined4 uStack_164;
  undefined4 uStack_160;
  undefined4 uStack_15c;
  float fStack_150;
  float fStack_14c;
  undefined4 uStack_148;
  undefined4 uStack_138;
  undefined4 uStack_134;
  undefined4 uStack_130;
  float afStack_124 [16];
  float afStack_e4 [16];
  cMatrix acStack_a4 [64];
  float afStack_64 [25];
  
                    /* 0x5360  100  ?Render@cLight@@QAEXXZ */
  if (((byte)this[0xc0] & 2) == 0) {
    cAxMaterialManager::SetMaterial
              (*(cAxMaterialManager **)(*(int *)demo_exref + 0x10),*(int *)(this + 0xcc));
    (**(code **)(**(int **)d3ddev_exref + 0x50))(*(int **)d3ddev_exref,0x16,1);
    auStack_214[4] = 0;
    auStack_214[3] = 0;
    auStack_214[2] = 0;
    auStack_214[1] = 0;
    uStack_218 = 0;
    uStack_21c = 0;
    uStack_220 = 0;
    uStack_224 = 0;
    uStack_22c = 0;
    uStack_230 = 0;
    uStack_234 = 0;
    uStack_238 = 0;
    auStack_214[5] = 0x3f800000;
    auStack_214[0] = 0x3f800000;
    uStack_228 = 0x3f800000;
    uStack_23c = 0x3f800000;
    (**(code **)(**(int **)d3ddev_exref + 0x2c))(*(int **)d3ddev_exref,1,&uStack_23c);
    (**(code **)(**(int **)d3ddev_exref + 0x2c))(*(int **)d3ddev_exref,2,&stack0xfffffdb8);
    pfVar3 = (float *)(*(int *)(*(int *)(this + 0xbc) + 4) + 0x14);
    pfVar5 = afStack_124;
    for (iVar2 = 0x10; iVar2 != 0; iVar2 = iVar2 + -1) {
      *pfVar5 = *pfVar3;
      pfVar3 = pfVar3 + 1;
      pfVar5 = pfVar5 + 1;
    }
    pcVar4 = this + 0x14;
    pfVar3 = afStack_e4;
    for (iVar2 = 0x10; iVar2 != 0; iVar2 = iVar2 + -1) {
      *pfVar3 = *(float *)pcVar4;
      pcVar4 = pcVar4 + 4;
      pfVar3 = pfVar3 + 1;
    }
    puVar1 = (undefined4 *)FUN_10004410(afStack_64,afStack_e4,afStack_124);
    puVar6 = auStack_214;
    for (iVar2 = 0x10; iVar2 != 0; iVar2 = iVar2 + -1) {
      *puVar6 = *puVar1;
      puVar1 = puVar1 + 1;
      puVar6 = puVar6 + 1;
    }
    cMatrix::Identity(acStack_a4);
    uStack_1b8 = 0;
    uStack_1b4 = 0;
    uStack_18c = 0x3f800000;
    uStack_188 = 0;
    uStack_160 = 0x3f800000;
    uStack_15c = 0x3f800000;
    uStack_134 = 0;
    uStack_130 = 0x3f800000;
    uStack_138 = 0xffffffff;
    fStack_150 = -*(float *)(this + 200);
    uStack_164 = 0xffffffff;
    uStack_190 = 0xffffffff;
    uStack_1bc = 0xffffffff;
    fStack_1d4 = fStack_150 + fStack_1e4;
    fStack_1d0 = fStack_1e0 + fStack_150;
    uStack_1cc = uStack_1dc;
    fStack_1a8 = *(float *)(this + 200) + fStack_1e4;
    fStack_1a4 = fStack_1e0 + fStack_150;
    uStack_1a0 = uStack_1dc;
    fStack_17c = *(float *)(this + 200) + fStack_1e4;
    fStack_178 = fStack_1e0 + *(float *)(this + 200);
    uStack_174 = uStack_1dc;
    fStack_150 = fStack_150 + fStack_1e4;
    fStack_14c = fStack_1e0 + *(float *)(this + 200);
    uStack_148 = uStack_1dc;
    (**(code **)(**(int **)d3ddev_exref + 100))(*(int **)d3ddev_exref,6,0x252,&fStack_1d4,4,0);
    cCamera::SetAsCurrent(*(cCamera **)(*(int *)(this + 0xbc) + 4));
    (**(code **)(**(int **)d3ddev_exref + 0x50))(*(int **)d3ddev_exref,0x16,3);
  }
  return;
}


// ==== FUN_10005750 @ 10005750 ====

uint __cdecl FUN_10005750(cFile *param_1)

{
  byte bVar1;
  cFile *this;
  cFile *pcVar2;
  undefined4 *puVar3;
  undefined4 uVar4;
  uint uVar5;
  uint uVar6;
  int iVar7;
  int iVar8;
  undefined2 *puVar9;
  int unaff_EBX;
  cFile *pcVar10;
  undefined4 *puVar11;
  int *piVar12;
  undefined4 *puVar13;
  c3dObject *pcVar14;
  cFile *pcVar15;
  undefined2 **ppuVar16;
  void **ppvVar17;
  int *piVar18;
  ushort uVar19;
  undefined1 local_58 [2];
  undefined1 uStack_56;
  undefined1 uStack_55;
  c3dObject *local_54;
  undefined4 *local_50;
  uint local_4c;
  c3dObject *local_48;
  ushort *local_44;
  int local_40;
  undefined2 *local_3c;
  uint local_38;
  undefined2 *local_34;
  undefined2 *local_30 [2];
  int local_28;
  undefined2 *local_24;
  void *local_20 [2];
  undefined1 *local_18;
  int local_14;
  c3dObject *local_10;
  void *local_c;
  undefined1 *local_8;
  int local_4;
  
  this = param_1;
  local_4 = 0xffffffff;
  local_8 = &LAB_10010584;
  local_c = ExceptionList;
  if (DAT_10014f74 == '\0') {
    return (uint)ExceptionList & 0xffffff00;
  }
  ExceptionList = &local_c;
  local_10 = operator_new(0xe8);
  local_4 = 0;
  if (local_10 == (c3dObject *)0x0) {
    local_54 = (c3dObject *)0x0;
  }
  else {
    local_54 = (c3dObject *)c3dObject::c3dObject(local_10);
  }
  local_4 = -1;
  *(undefined4 *)(local_54 + 0xbc) = DAT_10014f68;
  FUN_10005f10(param_1);
  pcVar2 = param_1 + 8;
  pcVar10 = param_1 + 0xc;
  param_1 = (cFile *)0x2;
  if ((cFile *)(*(int *)pcVar2 - *(int *)pcVar10) < (cFile *)0x2) {
    param_1 = (cFile *)(*(int *)pcVar2 - *(int *)pcVar10);
  }
  iVar7 = *(int *)(this + 0xc);
  iVar8 = *(int *)(this + 4);
  puVar3 = (undefined4 *)(iVar8 + iVar7);
  ppvVar17 = local_20;
  for (uVar5 = (uint)param_1 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
    *ppvVar17 = (void *)*puVar3;
    puVar3 = puVar3 + 1;
    ppvVar17 = ppvVar17 + 1;
  }
  for (uVar5 = (uint)param_1 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
    *(undefined1 *)ppvVar17 = *(undefined1 *)puVar3;
    puVar3 = (undefined4 *)((int)puVar3 + 1);
    ppvVar17 = (void **)((int)ppvVar17 + 1);
  }
  pcVar2 = param_1 + iVar7;
  *(cFile **)(this + 0xc) = pcVar2;
  uVar5 = 2;
  if ((uint)(*(int *)(this + 8) - (int)pcVar2) < 2) {
    uVar5 = *(int *)(this + 8) - (int)pcVar2;
  }
  pcVar10 = pcVar2 + iVar8;
  pcVar15 = (cFile *)&local_18;
  for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
    *(undefined1 **)pcVar15 = *(undefined1 **)pcVar10;
    pcVar10 = pcVar10 + 4;
    pcVar15 = pcVar15 + 4;
  }
  for (uVar6 = uVar5 & 3; uVar6 != 0; uVar6 = uVar6 - 1) {
    *pcVar15 = *pcVar10;
    pcVar10 = pcVar10 + 1;
    pcVar15 = pcVar15 + 1;
  }
  *(cFile **)(this + 0xc) = pcVar2 + uVar5;
  uVar5 = (uint)local_20[0] & 0xffff;
  local_4c = uVar5;
  local_20[0] = operator_new(uVar5 * 0x2c);
  if (uVar5 != 0) {
    puVar3 = (undefined4 *)((int)local_20[0] + 8);
    local_34 = (undefined2 *)uVar5;
    do {
      iVar7 = *(int *)(this + 0xc);
      local_3c = (undefined2 *)0x4;
      if ((undefined2 *)(*(int *)(this + 8) - iVar7) < (undefined2 *)0x4) {
        local_3c = (undefined2 *)(*(int *)(this + 8) - iVar7);
      }
      puVar11 = (undefined4 *)(iVar7 + *(int *)(this + 4));
      ppuVar16 = &local_24;
      for (uVar5 = (uint)local_3c >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *ppuVar16 = (undefined2 *)*puVar11;
        puVar11 = puVar11 + 1;
        ppuVar16 = ppuVar16 + 1;
      }
      for (uVar5 = (uint)local_3c & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined1 *)ppuVar16 = *(undefined1 *)puVar11;
        puVar11 = (undefined4 *)((int)puVar11 + 1);
        ppuVar16 = (undefined2 **)((int)ppuVar16 + 1);
      }
      *(int *)(this + 0xc) = iVar7 + (int)local_3c;
      puVar3[-2] = local_24;
      iVar7 = *(int *)(this + 0xc);
      local_3c = (undefined2 *)0x4;
      if ((undefined2 *)(*(int *)(this + 8) - iVar7) < (undefined2 *)0x4) {
        local_3c = (undefined2 *)(*(int *)(this + 8) - iVar7);
      }
      piVar12 = (int *)(iVar7 + *(int *)(this + 4));
      piVar18 = &local_28;
      for (uVar5 = (uint)local_3c >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *piVar18 = *piVar12;
        piVar12 = piVar12 + 1;
        piVar18 = piVar18 + 1;
      }
      for (uVar5 = (uint)local_3c & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(char *)piVar18 = (char)*piVar12;
        piVar12 = (int *)((int)piVar12 + 1);
        piVar18 = (int *)((int)piVar18 + 1);
      }
      *(int *)(this + 0xc) = iVar7 + (int)local_3c;
      puVar3[-1] = local_28;
      iVar7 = *(int *)(this + 0xc);
      local_3c = (undefined2 *)0x4;
      if ((undefined2 *)(*(int *)(this + 8) - iVar7) < (undefined2 *)0x4) {
        local_3c = (undefined2 *)(*(int *)(this + 8) - iVar7);
      }
      ppuVar16 = local_30;
      puVar11 = (undefined4 *)(iVar7 + *(int *)(this + 4));
      for (uVar5 = (uint)local_3c >> 2; ppuVar16 = ppuVar16 + 1, uVar5 != 0; uVar5 = uVar5 - 1) {
        *ppuVar16 = (undefined2 *)*puVar11;
        puVar11 = puVar11 + 1;
      }
      for (uVar5 = (uint)local_3c & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined1 *)ppuVar16 = *(undefined1 *)puVar11;
        puVar11 = (undefined4 *)((int)puVar11 + 1);
        ppuVar16 = (undefined2 **)((int)ppuVar16 + 1);
      }
      *(int *)(this + 0xc) = iVar7 + (int)local_3c;
      *puVar3 = local_30[1];
      local_40 = *(int *)(this + 8);
      uVar5 = (uint)(local_40 != *(int *)(this + 0xc));
      local_44 = *(ushort **)(this + 4);
      puVar13 = (undefined4 *)((int)local_44 + *(int *)(this + 0xc));
      puVar11 = (undefined4 *)register0x00000010;
      for (iVar7 = 0; puVar11 = puVar11 + 1, iVar7 != 0; iVar7 = iVar7 + -1) {
        *puVar11 = *puVar13;
        puVar13 = puVar13 + 1;
      }
      iVar7 = *(int *)(this + 0xc) + uVar5;
      for (; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined1 *)puVar11 = *(undefined1 *)puVar13;
        puVar13 = (undefined4 *)((int)puVar13 + 1);
        puVar11 = (undefined4 *)((int)puVar11 + 1);
      }
      *(int *)(this + 0xc) = iVar7;
      bVar1 = (byte)param_1;
      if ((byte)param_1 < DAT_10014f71) {
        bVar1 = DAT_10014f71;
      }
      local_48 = (c3dObject *)CONCAT31(local_48._1_3_,bVar1);
      local_3c = (undefined2 *)(uint)(local_40 != iVar7);
      puVar9 = local_3c;
      puVar11 = (undefined4 *)((int)local_44 + iVar7);
      puVar13 = (undefined4 *)(local_58 + 2);
      for (iVar8 = 0; iVar8 != 0; iVar8 = iVar8 + -1) {
        *puVar13 = *puVar11;
        puVar11 = puVar11 + 1;
        puVar13 = puVar13 + 1;
      }
      for (; puVar9 != (undefined2 *)0x0; puVar9 = (undefined2 *)((int)puVar9 - 1)) {
        *(undefined1 *)puVar13 = *(undefined1 *)puVar11;
        puVar11 = (undefined4 *)((int)puVar11 + 1);
        puVar13 = (undefined4 *)((int)puVar13 + 1);
      }
      iVar7 = iVar7 + (int)local_3c;
      *(int *)(this + 0xc) = iVar7;
      bVar1 = uStack_56;
      if (uStack_56 < DAT_10014f71) {
        bVar1 = DAT_10014f71;
      }
      local_50 = (undefined4 *)CONCAT31(local_50._1_3_,bVar1);
      local_3c = (undefined2 *)(uint)(local_40 != iVar7);
      puVar9 = local_3c;
      puVar11 = (undefined4 *)((int)local_44 + iVar7);
      puVar13 = (undefined4 *)&uStack_55;
      for (iVar8 = 0; iVar8 != 0; iVar8 = iVar8 + -1) {
        *puVar13 = *puVar11;
        puVar11 = puVar11 + 1;
        puVar13 = puVar13 + 1;
      }
      for (; puVar9 != (undefined2 *)0x0; puVar9 = (undefined2 *)((int)puVar9 - 1)) {
        *(undefined1 *)puVar13 = *(undefined1 *)puVar11;
        puVar11 = (undefined4 *)((int)puVar11 + 1);
        puVar13 = (undefined4 *)((int)puVar13 + 1);
      }
      *(int *)(this + 0xc) = iVar7 + (int)local_3c;
      bVar1 = uStack_55;
      if (uStack_55 < DAT_10014f71) {
        bVar1 = DAT_10014f71;
      }
      local_38 = CONCAT31(local_38._1_3_,bVar1);
      puVar3[4] = ((((uint)local_48 & 0xff) - 0x100) * 0x100 + ((uint)local_50 & 0xff)) * 0x100 +
                  (uint)bVar1;
      iVar7 = *(int *)(this + 0xc);
      local_3c = (undefined2 *)0x4;
      if ((undefined2 *)(*(int *)(this + 8) - iVar7) < (undefined2 *)0x4) {
        local_3c = (undefined2 *)(*(int *)(this + 8) - iVar7);
      }
      puVar11 = (undefined4 *)(iVar7 + *(int *)(this + 4));
      ppuVar16 = local_30;
      for (uVar5 = (uint)local_3c >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *ppuVar16 = (undefined2 *)*puVar11;
        puVar11 = puVar11 + 1;
        ppuVar16 = ppuVar16 + 1;
      }
      for (uVar5 = (uint)local_3c & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined1 *)ppuVar16 = *(undefined1 *)puVar11;
        puVar11 = (undefined4 *)((int)puVar11 + 1);
        ppuVar16 = (undefined2 **)((int)ppuVar16 + 1);
      }
      *(int *)(this + 0xc) = iVar7 + (int)local_3c;
      puVar3[5] = local_30[0];
      iVar7 = *(int *)(this + 0xc);
      local_3c = (undefined2 *)0x4;
      if ((undefined2 *)(*(int *)(this + 8) - iVar7) < (undefined2 *)0x4) {
        local_3c = (undefined2 *)(*(int *)(this + 8) - iVar7);
      }
      ppvVar17 = local_20;
      puVar11 = (undefined4 *)(iVar7 + *(int *)(this + 4));
      for (uVar5 = (uint)local_3c >> 2; ppvVar17 = ppvVar17 + 1, uVar5 != 0; uVar5 = uVar5 - 1) {
        *ppvVar17 = (void *)*puVar11;
        puVar11 = puVar11 + 1;
      }
      for (uVar5 = (uint)local_3c & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined1 *)ppvVar17 = *(undefined1 *)puVar11;
        puVar11 = (undefined4 *)((int)puVar11 + 1);
        ppvVar17 = (void **)((int)ppvVar17 + 1);
      }
      *(int *)(this + 0xc) = iVar7 + (int)local_3c;
      puVar3[7] = 0;
      puVar3[8] = 0;
      puVar3[6] = local_20[1];
      local_34 = (undefined2 *)((int)local_34 - 1);
      puVar3 = puVar3 + 0xb;
    } while (local_34 != (undefined2 *)0x0);
    local_34 = (undefined2 *)0x0;
    uVar5 = local_4c;
  }
  puVar9 = (undefined2 *)((uint)local_18 & 0xffff);
  local_24 = operator_new((int)puVar9 * 6);
  local_34 = local_24;
  if (puVar9 != (undefined2 *)0x0) {
    do {
      local_3c = puVar9;
      local_38 = 3;
      do {
        iVar7 = *(int *)(this + 0xc);
        uVar5 = 2;
        if ((uint)(*(int *)(this + 8) - iVar7) < 2) {
          uVar5 = *(int *)(this + 8) - iVar7;
        }
        puVar11 = (undefined4 *)(iVar7 + *(int *)(this + 4));
        puVar3 = (undefined4 *)register0x00000010;
        for (uVar6 = uVar5 >> 2; puVar3 = puVar3 + 1, uVar6 != 0; uVar6 = uVar6 - 1) {
          *puVar3 = *puVar11;
          puVar11 = puVar11 + 1;
        }
        for (uVar6 = uVar5 & 3; uVar6 != 0; uVar6 = uVar6 - 1) {
          *(undefined1 *)puVar3 = *(undefined1 *)puVar11;
          puVar11 = (undefined4 *)((int)puVar11 + 1);
          puVar3 = (undefined4 *)((int)puVar3 + 1);
        }
        *(uint *)(this + 0xc) = iVar7 + uVar5;
        *local_34 = param_1._0_2_;
        local_34 = local_34 + 1;
        local_38 = local_38 + -1;
      } while (local_38 != 0);
      puVar9 = (undefined2 *)((int)local_3c - 1U);
    } while ((undefined2 *)((int)local_3c - 1U) != (undefined2 *)0x0);
    local_38 = 0;
    local_3c = (undefined2 *)0x0;
    uVar5 = local_4c;
  }
  puVar3 = operator_new(uVar5 * 2);
  pcVar14 = local_54;
  iVar7 = *(int *)(this + 0xc);
  param_1 = (cFile *)0x4;
  if ((cFile *)(*(int *)(this + 8) - iVar7) < (cFile *)0x4) {
    param_1 = (cFile *)(*(int *)(this + 8) - iVar7);
  }
  piVar12 = (int *)(iVar7 + *(int *)(this + 4));
  piVar18 = &local_28;
  for (uVar5 = (uint)param_1 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
    *piVar18 = *piVar12;
    piVar12 = piVar12 + 1;
    piVar18 = piVar18 + 1;
  }
  for (uVar5 = (uint)param_1 & 3; iVar8 = local_28, uVar5 != 0; uVar5 = uVar5 - 1) {
    *(char *)piVar18 = (char)*piVar12;
    piVar12 = (int *)((int)piVar12 + 1);
    piVar18 = (int *)((int)piVar18 + 1);
  }
  *(cFile **)(this + 0xc) = param_1 + iVar7;
  local_50 = puVar3;
  c3dObject::AllocateBuckets(local_54,(ushort)local_28);
  local_3c = (undefined2 *)0x0;
  if (0 < iVar8) {
    param_1 = (cFile *)0x0;
    do {
      cFile::ReadString(this);
      local_8 = (undefined1 *)0x1;
      cAxStr::toLower((cAxStr *)&local_44);
      cAxStr::~cAxStr((cAxStr *)local_20);
      uVar5 = 4;
      if ((uint)(*(int *)(this + 8) - *(int *)(this + 0xc)) < 4) {
        uVar5 = *(int *)(this + 8) - *(int *)(this + 0xc);
      }
      iVar7 = *(int *)(this + 0xc);
      puVar3 = (undefined4 *)(*(int *)(this + 4) + iVar7);
      ppuVar16 = &local_3c;
      for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
        *ppuVar16 = (undefined2 *)*puVar3;
        puVar3 = puVar3 + 1;
        ppuVar16 = ppuVar16 + 1;
      }
      iVar7 = iVar7 + uVar5;
      for (uVar5 = uVar5 & 3; puVar9 = local_3c, uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined1 *)ppuVar16 = *(undefined1 *)puVar3;
        puVar3 = (undefined4 *)((int)puVar3 + 1);
        ppuVar16 = (undefined2 **)((int)ppuVar16 + 1);
      }
      *(int *)(this + 0xc) = iVar7;
      uVar5 = 4;
      if ((uint)(*(int *)(this + 8) - iVar7) < 4) {
        uVar5 = *(int *)(this + 8) - iVar7;
      }
      puVar3 = (undefined4 *)(*(int *)(this + 4) + iVar7);
      ppuVar16 = &local_24;
      for (uVar6 = uVar5 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
        *ppuVar16 = (undefined2 *)*puVar3;
        puVar3 = puVar3 + 1;
        ppuVar16 = ppuVar16 + 1;
      }
      for (uVar6 = uVar5 & 3; uVar6 != 0; uVar6 = uVar6 - 1) {
        *(undefined1 *)ppuVar16 = *(undefined1 *)puVar3;
        puVar3 = (undefined4 *)((int)puVar3 + 1);
        ppuVar16 = (undefined2 **)((int)ppuVar16 + 1);
      }
      *(uint *)(this + 0xc) = iVar7 + uVar5;
      if (local_3c == (undefined2 *)0x0) {
        *(undefined4 *)(*(int *)(unaff_EBX + 0xc4) + 0x18 + local_4) = 0xffffffff;
        puVar3 = _local_58;
      }
      else {
        local_18 = &stack0xffffff8c;
        cAxStr::cAxStr((cAxStr *)&stack0xffffff8c,(cAxStr *)&local_48);
        iVar7 = cAxMaterialManager::GetMaterial(*(cAxMaterialManager **)(*(int *)demo_exref + 0x10))
        ;
        pcVar14 = local_54;
        *(int *)(param_1 + *(int *)(local_54 + 0xc4) + 0x18) = iVar7;
        uVar19 = (ushort)local_3c;
        c3dObject::AllocateVertices(local_54,uVar19,(ushort)local_20[1]);
        c3dObject::AllocatePolygons(pcVar14,uVar19,(ushort)puVar9);
        puVar3 = local_50;
        iVar7 = 0;
        if (0 < (int)local_4c) {
          puVar11 = local_50;
          for (uVar5 = local_4c >> 1; uVar5 != 0; uVar5 = uVar5 - 1) {
            *puVar11 = 0xffffffff;
            puVar11 = puVar11 + 1;
          }
          for (uVar5 = (uint)((local_4c & 1) != 0); puVar9 = local_34, uVar5 != 0; uVar5 = uVar5 - 1
              ) {
            *(undefined2 *)puVar11 = 0xffff;
            puVar11 = (undefined4 *)((int)puVar11 + 2);
          }
        }
        local_30[0] = *(undefined2 **)(param_1 + *(int *)(pcVar14 + 0xc4) + 8);
        local_10 = *(c3dObject **)(param_1 + *(int *)(pcVar14 + 0xc4));
        if (0 < (int)puVar9) {
          do {
            local_30[1] = puVar9;
            iVar8 = *(int *)(this + 0xc);
            local_38 = 4;
            if ((uint)(*(int *)(this + 8) - iVar8) < 4) {
              local_38 = *(int *)(this + 8) - iVar8;
            }
            piVar12 = (int *)(iVar8 + *(int *)(this + 4));
            piVar18 = &local_14;
            for (uVar5 = local_38 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
              *piVar18 = *piVar12;
              piVar12 = piVar12 + 1;
              piVar18 = piVar18 + 1;
            }
            for (uVar5 = local_38 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
              *(char *)piVar18 = (char)*piVar12;
              piVar12 = (int *)((int)piVar12 + 1);
              piVar18 = (int *)((int)piVar18 + 1);
            }
            *(uint *)(this + 0xc) = iVar8 + local_38;
            local_38 = 3;
            local_48 = local_10 + iVar7 * 0x2c;
            local_44 = local_24 + local_14 * 3 + 2;
            do {
              uVar5 = (uint)*local_44;
              if (*(short *)((int)local_50 + uVar5 * 2) == -1) {
                puVar11 = (undefined4 *)((int)local_20[0] + uVar5 * 0x2c);
                puVar13 = puVar11;
                pcVar14 = local_48;
                for (iVar8 = 0xb; iVar8 != 0; iVar8 = iVar8 + -1) {
                  *(undefined4 *)pcVar14 = *puVar13;
                  puVar13 = puVar13 + 1;
                  pcVar14 = pcVar14 + 4;
                }
                *(undefined4 *)(*(int *)(param_1 + *(int *)(local_54 + 0xc4) + 0x14) + iVar7 * 4) =
                     puVar11[6];
                *(short *)((int)local_50 + uVar5 * 2) = (short)iVar7;
                iVar7 = iVar7 + 1;
                local_48 = local_48 + 0x2c;
              }
              *local_30[0] = *(undefined2 *)((int)local_50 + uVar5 * 2);
              local_30[0] = local_30[0] + 1;
              local_44 = local_44 + -1;
              local_38 = local_38 + -1;
            } while (local_38 != 0);
            puVar9 = (undefined2 *)((int)local_30[1] + -1);
          } while ((undefined2 *)((int)local_30[1] + -1) != (undefined2 *)0x0);
          local_38 = 0;
          local_30[1] = (undefined2 *)0x0;
          pcVar14 = local_54;
        }
        c3dObject::CalcNormals(pcVar14,(sBucket *)(param_1 + *(int *)(pcVar14 + 0xc4)));
      }
      local_4 = -1;
      cAxStr::~cAxStr((cAxStr *)&local_40);
      local_3c = (undefined2 *)((int)local_3c + 1);
      param_1 = param_1 + 0x1c;
      pcVar14 = local_54;
    } while ((int)local_3c < local_28);
  }
  FUN_10009fb2(puVar3);
  FUN_10009fb2(local_24);
  FUN_10009fb2(local_20[0]);
  FUN_10006380(this,*(cSpline **)(pcVar14 + 0xdc));
  FUN_10006050(this,*(cSpline **)(pcVar14 + 0xe0));
  uVar4 = FUN_10006380(this,*(cSpline **)(pcVar14 + 0xe4));
  ExceptionList = local_c;
  return CONCAT31((int3)((uint)uVar4 >> 8),1);
}


// ==== FUN_10005f10 @ 10005f10 ====

void __cdecl FUN_10005f10(cFile *param_1)

{
  cAxStr *this;
  cAxStr *pcVar1;
  cAxStr *pcVar2;
  int iVar3;
  void *unaff_EDI;
  undefined4 uStack_30;
  undefined1 *local_c;
  undefined1 *local_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  local_8 = &LAB_100105a2;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  pcVar1 = (cAxStr *)cFile::ReadString(param_1);
  local_8 = (undefined1 *)0x0;
  this = (cAxStr *)(param_1 + 8);
  cAxStr::operator=(this,pcVar1);
  local_8 = (undefined1 *)0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000000);
  cAxStr::toLower(this);
  cAxStr::~cAxStr((cAxStr *)&local_4);
  pcVar2 = (cAxStr *)cFile::ReadString(param_1);
  pcVar1 = (cAxStr *)(param_1 + 0xc);
  uStack_30 = 0x10005f9a;
  cAxStr::operator=(pcVar1,pcVar2);
  cAxStr::~cAxStr((cAxStr *)&local_8);
  uStack_30 = 0x10005fb5;
  cAxStr::toLower(pcVar1);
  uStack_30 = 0x10005fbb;
  cAxStr::~cAxStr((cAxStr *)&local_8);
  uStack_30 = 0x10005fc3;
  iVar3 = cAxStr::Length(pcVar1);
  if (iVar3 != 0) {
    local_c = (undefined1 *)&uStack_30;
    cAxStr::cAxStr((cAxStr *)&uStack_30,pcVar1);
    iVar3 = FUN_10006f70((undefined4 *)*DAT_10014f68);
    local_c = (undefined1 *)&uStack_30;
    *(int *)(param_1 + 0x10) = iVar3;
    cAxStr::cAxStr((cAxStr *)&uStack_30,this);
    FUN_10006ef0((void *)*DAT_10014f68,*(int *)(param_1 + 0x10),param_1);
    ExceptionList = unaff_EDI;
    return;
  }
  local_c = (undefined1 *)&uStack_30;
  *(undefined4 *)(param_1 + 0x10) = 0;
  cAxStr::cAxStr((cAxStr *)&uStack_30,this);
  FUN_10006e10((void *)*DAT_10014f68,param_1);
  ExceptionList = unaff_EDI;
  return;
}


// ==== FUN_10006050 @ 10006050 ====

void __cdecl FUN_10006050(cFile *param_1,cSpline *param_2)

{
  int iVar1;
  int iVar2;
  float fVar3;
  cFile *this;
  undefined4 uVar4;
  uint uVar5;
  int *piVar6;
  cFile *pcVar7;
  cFile *pcVar8;
  cFile *pcVar9;
  int *piVar10;
  cFile *pcVar11;
  cFile *local_40;
  undefined4 local_38;
  undefined4 local_34;
  undefined4 local_30;
  undefined4 local_2c;
  undefined4 local_28;
  undefined4 local_24;
  undefined4 local_20;
  undefined4 local_1c;
  int local_18 [5];
  undefined4 local_4;
  
  this = param_1;
  cFile::Read(param_1,&param_1,1);
  cFile::Read(this,&param_1,4);
  if (0 < (int)param_1) {
    local_40 = param_1;
    do {
      iVar1 = *(int *)(this + 8);
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - *(int *)(this + 0xc)) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - *(int *)(this + 0xc));
      }
      iVar2 = *(int *)(this + 4);
      piVar10 = local_18;
      piVar6 = (int *)(*(int *)(this + 0xc) + iVar2);
      for (uVar5 = (uint)param_1 >> 2; piVar10 = piVar10 + 1, uVar5 != 0; uVar5 = uVar5 - 1) {
        *piVar10 = *piVar6;
        piVar6 = piVar6 + 1;
      }
      for (uVar5 = (uint)param_1 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(char *)piVar10 = (char)*piVar6;
        piVar6 = (int *)((int)piVar6 + 1);
        piVar10 = (int *)((int)piVar10 + 1);
      }
      pcVar7 = param_1 + *(int *)(this + 0xc);
      *(cFile **)(this + 0xc) = pcVar7;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar7) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar7);
      }
      pcVar9 = pcVar7 + iVar2;
      pcVar8 = (cFile *)local_18;
      for (uVar5 = (uint)param_1 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(int *)pcVar8 = *(int *)pcVar9;
        pcVar9 = pcVar9 + 4;
        pcVar8 = pcVar8 + 4;
      }
      for (uVar5 = (uint)param_1 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *pcVar8 = *pcVar9;
        pcVar9 = pcVar9 + 1;
        pcVar8 = pcVar8 + 1;
      }
      pcVar7 = param_1 + (int)pcVar7;
      *(cFile **)(this + 0xc) = pcVar7;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar7) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar7);
      }
      pcVar9 = pcVar7 + iVar2;
      pcVar8 = (cFile *)&local_1c;
      for (uVar5 = (uint)param_1 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pcVar8 = *(undefined4 *)pcVar9;
        pcVar9 = pcVar9 + 4;
        pcVar8 = pcVar8 + 4;
      }
      for (uVar5 = (uint)param_1 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *pcVar8 = *pcVar9;
        pcVar9 = pcVar9 + 1;
        pcVar8 = pcVar8 + 1;
      }
      pcVar7 = param_1 + (int)pcVar7;
      *(cFile **)(this + 0xc) = pcVar7;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar7) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar7);
      }
      pcVar9 = pcVar7 + iVar2;
      pcVar8 = (cFile *)&local_20;
      for (uVar5 = (uint)param_1 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pcVar8 = *(undefined4 *)pcVar9;
        pcVar9 = pcVar9 + 4;
        pcVar8 = pcVar8 + 4;
      }
      for (uVar5 = (uint)param_1 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *pcVar8 = *pcVar9;
        pcVar9 = pcVar9 + 1;
        pcVar8 = pcVar8 + 1;
      }
      pcVar7 = param_1 + (int)pcVar7;
      *(cFile **)(this + 0xc) = pcVar7;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar7) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar7);
      }
      pcVar9 = pcVar7 + iVar2;
      pcVar8 = (cFile *)&local_24;
      for (uVar5 = (uint)param_1 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pcVar8 = *(undefined4 *)pcVar9;
        pcVar9 = pcVar9 + 4;
        pcVar8 = pcVar8 + 4;
      }
      for (uVar5 = (uint)param_1 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *pcVar8 = *pcVar9;
        pcVar9 = pcVar9 + 1;
        pcVar8 = pcVar8 + 1;
      }
      pcVar7 = param_1 + (int)pcVar7;
      *(cFile **)(this + 0xc) = pcVar7;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar7) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar7);
      }
      pcVar9 = pcVar7 + iVar2;
      pcVar8 = (cFile *)&local_28;
      for (uVar5 = (uint)param_1 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pcVar8 = *(undefined4 *)pcVar9;
        pcVar9 = pcVar9 + 4;
        pcVar8 = pcVar8 + 4;
      }
      for (uVar5 = (uint)param_1 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *pcVar8 = *pcVar9;
        pcVar9 = pcVar9 + 1;
        pcVar8 = pcVar8 + 1;
      }
      pcVar7 = param_1 + (int)pcVar7;
      *(cFile **)(this + 0xc) = pcVar7;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar7) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar7);
      }
      pcVar9 = pcVar7 + iVar2;
      pcVar8 = (cFile *)&local_38;
      for (uVar5 = (uint)param_1 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pcVar8 = *(undefined4 *)pcVar9;
        pcVar9 = pcVar9 + 4;
        pcVar8 = pcVar8 + 4;
      }
      for (uVar5 = (uint)param_1 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *pcVar8 = *pcVar9;
        pcVar9 = pcVar9 + 1;
        pcVar8 = pcVar8 + 1;
      }
      pcVar7 = param_1 + (int)pcVar7;
      local_18[2] = local_38;
      *(cFile **)(this + 0xc) = pcVar7;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar7) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar7);
      }
      pcVar9 = pcVar7 + iVar2;
      pcVar8 = (cFile *)&local_34;
      for (uVar5 = (uint)param_1 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pcVar8 = *(undefined4 *)pcVar9;
        pcVar9 = pcVar9 + 4;
        pcVar8 = pcVar8 + 4;
      }
      for (uVar5 = (uint)param_1 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *pcVar8 = *pcVar9;
        pcVar9 = pcVar9 + 1;
        pcVar8 = pcVar8 + 1;
      }
      pcVar7 = param_1 + (int)pcVar7;
      local_18[3] = local_34;
      *(cFile **)(this + 0xc) = pcVar7;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar7) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar7);
      }
      pcVar9 = param_1;
      pcVar8 = pcVar7 + iVar2;
      pcVar11 = (cFile *)&local_30;
      for (uVar5 = (uint)param_1 >> 2; uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pcVar11 = *(undefined4 *)pcVar8;
        pcVar8 = pcVar8 + 4;
        pcVar11 = pcVar11 + 4;
      }
      for (uVar5 = (uint)param_1 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *pcVar11 = *pcVar8;
        pcVar8 = pcVar8 + 1;
        pcVar11 = pcVar11 + 1;
      }
      param_1 = (cFile *)0x4;
      pcVar7 = pcVar7 + (int)pcVar9;
      *(cFile **)(this + 0xc) = pcVar7;
      local_18[4] = local_30;
      if ((cFile *)(iVar1 - (int)pcVar7) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar7);
      }
      pcVar9 = pcVar7 + iVar2;
      pcVar8 = (cFile *)&local_2c;
      for (uVar5 = (uint)param_1 >> 2; uVar4 = local_28, uVar5 != 0; uVar5 = uVar5 - 1) {
        *(undefined4 *)pcVar8 = *(undefined4 *)pcVar9;
        pcVar9 = pcVar9 + 4;
        pcVar8 = pcVar8 + 4;
      }
      fVar3 = (float)local_18[1];
      for (uVar5 = (uint)param_1 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
        *pcVar8 = *pcVar9;
        pcVar9 = pcVar9 + 1;
        pcVar8 = pcVar8 + 1;
      }
      local_4 = local_2c;
      *(cFile **)(this + 0xc) = pcVar7 + (int)param_1;
      cSpline::AddKey(param_2,fVar3,local_18[2],local_18[3],local_18[4],local_2c,local_18[2],
                      local_18[3],local_18[4],local_2c,local_18[0],local_1c,local_20,local_24,uVar4)
      ;
      local_40 = local_40 + -1;
    } while (local_40 != (cFile *)0x0);
  }
  cSpline::InitQuat(param_2);
  return;
}


// ==== FUN_10006380 @ 10006380 ====

void __cdecl FUN_10006380(cFile *param_1,cSpline *param_2)

{
  int iVar1;
  int iVar2;
  float fVar3;
  cFile *pcVar4;
  uint uVar5;
  uint uVar6;
  undefined4 *puVar7;
  int *piVar8;
  cFile *pcVar9;
  cFile *pcVar10;
  cFile *pcVar11;
  undefined4 *puVar12;
  int *piVar13;
  cFile *pcVar14;
  cFile *local_38;
  undefined4 local_30;
  undefined4 local_2c;
  undefined4 local_28;
  cFile local_24 [4];
  cFile local_20 [4];
  cFile local_1c [4];
  cFile local_18 [4];
  cFile local_14 [4];
  int local_10 [4];
  
  pcVar4 = param_1;
  cFile::Read(param_1,&param_1,1);
  iVar1 = *(int *)(pcVar4 + 0xc);
  uVar6 = 4;
  if ((uint)(*(int *)(pcVar4 + 8) - iVar1) < 4) {
    uVar6 = *(int *)(pcVar4 + 8) - iVar1;
  }
  puVar7 = (undefined4 *)(iVar1 + *(int *)(pcVar4 + 4));
  puVar12 = (undefined4 *)register0x00000010;
  for (uVar5 = uVar6 >> 2; puVar12 = puVar12 + 1, uVar5 != 0; uVar5 = uVar5 - 1) {
    *puVar12 = *puVar7;
    puVar7 = puVar7 + 1;
  }
  for (uVar5 = uVar6 & 3; uVar5 != 0; uVar5 = uVar5 - 1) {
    *(undefined1 *)puVar12 = *(undefined1 *)puVar7;
    puVar7 = (undefined4 *)((int)puVar7 + 1);
    puVar12 = (undefined4 *)((int)puVar12 + 1);
  }
  *(uint *)(pcVar4 + 0xc) = iVar1 + uVar6;
  if (0 < (int)param_1) {
    local_38 = param_1;
    do {
      iVar1 = *(int *)(pcVar4 + 8);
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - *(int *)(pcVar4 + 0xc)) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - *(int *)(pcVar4 + 0xc));
      }
      iVar2 = *(int *)(pcVar4 + 4);
      piVar8 = (int *)(*(int *)(pcVar4 + 0xc) + iVar2);
      piVar13 = local_10;
      for (uVar6 = (uint)param_1 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
        *piVar13 = *piVar8;
        piVar8 = piVar8 + 1;
        piVar13 = piVar13 + 1;
      }
      for (uVar6 = (uint)param_1 & 3; uVar6 != 0; uVar6 = uVar6 - 1) {
        *(char *)piVar13 = (char)*piVar8;
        piVar8 = (int *)((int)piVar8 + 1);
        piVar13 = (int *)((int)piVar13 + 1);
      }
      pcVar9 = param_1 + *(int *)(pcVar4 + 0xc);
      *(cFile **)(pcVar4 + 0xc) = pcVar9;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar9) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar9);
      }
      pcVar11 = pcVar9 + iVar2;
      pcVar10 = local_14;
      for (uVar6 = (uint)param_1 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
        *(undefined4 *)pcVar10 = *(undefined4 *)pcVar11;
        pcVar11 = pcVar11 + 4;
        pcVar10 = pcVar10 + 4;
      }
      for (uVar6 = (uint)param_1 & 3; uVar6 != 0; uVar6 = uVar6 - 1) {
        *pcVar10 = *pcVar11;
        pcVar11 = pcVar11 + 1;
        pcVar10 = pcVar10 + 1;
      }
      pcVar9 = param_1 + (int)pcVar9;
      *(cFile **)(pcVar4 + 0xc) = pcVar9;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar9) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar9);
      }
      pcVar11 = pcVar9 + iVar2;
      pcVar10 = local_18;
      for (uVar6 = (uint)param_1 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
        *(undefined4 *)pcVar10 = *(undefined4 *)pcVar11;
        pcVar11 = pcVar11 + 4;
        pcVar10 = pcVar10 + 4;
      }
      for (uVar6 = (uint)param_1 & 3; uVar6 != 0; uVar6 = uVar6 - 1) {
        *pcVar10 = *pcVar11;
        pcVar11 = pcVar11 + 1;
        pcVar10 = pcVar10 + 1;
      }
      pcVar9 = param_1 + (int)pcVar9;
      *(cFile **)(pcVar4 + 0xc) = pcVar9;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar9) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar9);
      }
      pcVar11 = pcVar9 + iVar2;
      pcVar10 = local_1c;
      for (uVar6 = (uint)param_1 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
        *(undefined4 *)pcVar10 = *(undefined4 *)pcVar11;
        pcVar11 = pcVar11 + 4;
        pcVar10 = pcVar10 + 4;
      }
      for (uVar6 = (uint)param_1 & 3; uVar6 != 0; uVar6 = uVar6 - 1) {
        *pcVar10 = *pcVar11;
        pcVar11 = pcVar11 + 1;
        pcVar10 = pcVar10 + 1;
      }
      pcVar9 = param_1 + (int)pcVar9;
      *(cFile **)(pcVar4 + 0xc) = pcVar9;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar9) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar9);
      }
      pcVar11 = pcVar9 + iVar2;
      pcVar10 = local_20;
      for (uVar6 = (uint)param_1 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
        *(undefined4 *)pcVar10 = *(undefined4 *)pcVar11;
        pcVar11 = pcVar11 + 4;
        pcVar10 = pcVar10 + 4;
      }
      for (uVar6 = (uint)param_1 & 3; uVar6 != 0; uVar6 = uVar6 - 1) {
        *pcVar10 = *pcVar11;
        pcVar11 = pcVar11 + 1;
        pcVar10 = pcVar10 + 1;
      }
      pcVar9 = param_1 + (int)pcVar9;
      *(cFile **)(pcVar4 + 0xc) = pcVar9;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar9) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar9);
      }
      pcVar11 = pcVar9 + iVar2;
      pcVar10 = local_24;
      for (uVar6 = (uint)param_1 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
        *(undefined4 *)pcVar10 = *(undefined4 *)pcVar11;
        pcVar11 = pcVar11 + 4;
        pcVar10 = pcVar10 + 4;
      }
      for (uVar6 = (uint)param_1 & 3; uVar6 != 0; uVar6 = uVar6 - 1) {
        *pcVar10 = *pcVar11;
        pcVar11 = pcVar11 + 1;
        pcVar10 = pcVar10 + 1;
      }
      pcVar9 = param_1 + (int)pcVar9;
      *(cFile **)(pcVar4 + 0xc) = pcVar9;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar9) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar9);
      }
      pcVar11 = pcVar9 + iVar2;
      pcVar10 = (cFile *)&local_30;
      for (uVar6 = (uint)param_1 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
        *(undefined4 *)pcVar10 = *(undefined4 *)pcVar11;
        pcVar11 = pcVar11 + 4;
        pcVar10 = pcVar10 + 4;
      }
      for (uVar6 = (uint)param_1 & 3; uVar6 != 0; uVar6 = uVar6 - 1) {
        *pcVar10 = *pcVar11;
        pcVar11 = pcVar11 + 1;
        pcVar10 = pcVar10 + 1;
      }
      pcVar9 = param_1 + (int)pcVar9;
      local_10[1] = local_30;
      *(cFile **)(pcVar4 + 0xc) = pcVar9;
      param_1 = (cFile *)0x4;
      if ((cFile *)(iVar1 - (int)pcVar9) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar9);
      }
      pcVar11 = param_1;
      pcVar10 = pcVar9 + iVar2;
      pcVar14 = (cFile *)&local_2c;
      for (uVar6 = (uint)param_1 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
        *(undefined4 *)pcVar14 = *(undefined4 *)pcVar10;
        pcVar10 = pcVar10 + 4;
        pcVar14 = pcVar14 + 4;
      }
      for (uVar6 = (uint)param_1 & 3; uVar6 != 0; uVar6 = uVar6 - 1) {
        *pcVar14 = *pcVar10;
        pcVar10 = pcVar10 + 1;
        pcVar14 = pcVar14 + 1;
      }
      param_1 = (cFile *)0x4;
      pcVar9 = pcVar9 + (int)pcVar11;
      *(cFile **)(pcVar4 + 0xc) = pcVar9;
      local_10[2] = local_2c;
      if ((cFile *)(iVar1 - (int)pcVar9) < (cFile *)0x4) {
        param_1 = (cFile *)(iVar1 - (int)pcVar9);
      }
      pcVar11 = pcVar9 + iVar2;
      pcVar10 = (cFile *)&local_28;
      for (uVar6 = (uint)param_1 >> 2; uVar6 != 0; uVar6 = uVar6 - 1) {
        *(undefined4 *)pcVar10 = *(undefined4 *)pcVar11;
        pcVar11 = pcVar11 + 4;
        pcVar10 = pcVar10 + 4;
      }
      fVar3 = (float)local_10[0];
      for (uVar6 = (uint)param_1 & 3; uVar6 != 0; uVar6 = uVar6 - 1) {
        *pcVar10 = *pcVar11;
        pcVar11 = pcVar11 + 1;
        pcVar10 = pcVar10 + 1;
      }
      local_10[3] = local_28;
      *(cFile **)(pcVar4 + 0xc) = pcVar9 + (int)param_1;
      cSpline::AddKey(param_2,fVar3);
      local_38 = local_38 + -1;
    } while (local_38 != (cFile *)0x0);
  }
  cSpline::InitVector(param_2);
  return;
}


// ==== FUN_10006680 @ 10006680 ====

uint __cdecl FUN_10006680(cFile *param_1)

{
  cCamera *this;
  int iVar1;
  undefined4 uVar2;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  puStack_8 = &LAB_100105bb;
  local_c = ExceptionList;
  if (DAT_10014f73 == '\0') {
    return (uint)ExceptionList & 0xffffff00;
  }
  ExceptionList = &local_c;
  this = operator_new(300);
  local_4 = 0;
  if (this == (cCamera *)0x0) {
    iVar1 = 0;
  }
  else {
    iVar1 = cCamera::cCamera(this);
  }
  local_4 = 0xffffffff;
  *(undefined4 *)(iVar1 + 0xbc) = DAT_10014f68;
  FUN_10005f10(param_1);
  FUN_10006380(param_1,*(cSpline **)(iVar1 + 0x120));
  FUN_10006740((uint)param_1,*(cSpline **)(iVar1 + 0x124));
  uVar2 = FUN_10006740((uint)param_1,*(cSpline **)(iVar1 + 0x128));
  ExceptionList = local_c;
  return CONCAT31((int3)((uint)uVar2 >> 8),1);
}


// ==== FUN_10006740 @ 10006740 ====

void __cdecl FUN_10006740(uint param_1,cSpline *param_2)

{
  int iVar1;
  uint uVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  undefined4 *puVar6;
  int *piVar7;
  int iVar8;
  float *pfVar9;
  float *pfVar10;
  undefined4 *puVar11;
  int *piVar12;
  uint local_24;
  float local_1c [6];
  int local_4;
  
  uVar2 = param_1;
  iVar5 = *(int *)(param_1 + 0xc) + (uint)(*(int *)(param_1 + 8) != *(int *)(param_1 + 0xc));
  *(int *)(param_1 + 0xc) = iVar5;
  uVar4 = *(int *)(param_1 + 8) - iVar5;
  uVar3 = 4;
  if (uVar4 < 4) {
    uVar3 = uVar4;
  }
  puVar6 = (undefined4 *)(*(int *)(param_1 + 4) + iVar5);
  puVar11 = (undefined4 *)register0x00000010;
  for (uVar4 = uVar3 >> 2; puVar11 = puVar11 + 1, uVar4 != 0; uVar4 = uVar4 - 1) {
    *puVar11 = *puVar6;
    puVar6 = puVar6 + 1;
  }
  for (uVar4 = uVar3 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
    *(undefined1 *)puVar11 = *(undefined1 *)puVar6;
    puVar6 = (undefined4 *)((int)puVar6 + 1);
    puVar11 = (undefined4 *)((int)puVar11 + 1);
  }
  *(uint *)(param_1 + 0xc) = iVar5 + uVar3;
  if (0 < (int)param_1) {
    local_24 = param_1;
    do {
      iVar5 = *(int *)(uVar2 + 8);
      uVar3 = iVar5 - *(int *)(uVar2 + 0xc);
      param_1 = 4;
      if (uVar3 < 4) {
        param_1 = uVar3;
      }
      iVar1 = *(int *)(uVar2 + 4);
      piVar7 = (int *)(*(int *)(uVar2 + 0xc) + iVar1);
      piVar12 = &local_4;
      for (uVar3 = param_1 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
        *piVar12 = *piVar7;
        piVar7 = piVar7 + 1;
        piVar12 = piVar12 + 1;
      }
      for (uVar3 = param_1 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
        *(char *)piVar12 = (char)*piVar7;
        piVar7 = (int *)((int)piVar7 + 1);
        piVar12 = (int *)((int)piVar12 + 1);
      }
      iVar8 = param_1 + *(int *)(uVar2 + 0xc);
      *(int *)(uVar2 + 0xc) = iVar8;
      param_1 = 4;
      if ((uint)(iVar5 - iVar8) < 4) {
        param_1 = iVar5 - iVar8;
      }
      pfVar10 = (float *)(iVar8 + iVar1);
      pfVar9 = local_1c + 4;
      for (uVar3 = param_1 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
        *pfVar9 = *pfVar10;
        pfVar10 = pfVar10 + 1;
        pfVar9 = pfVar9 + 1;
      }
      for (uVar3 = param_1 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
        *(undefined1 *)pfVar9 = *(undefined1 *)pfVar10;
        pfVar10 = (float *)((int)pfVar10 + 1);
        pfVar9 = (float *)((int)pfVar9 + 1);
      }
      iVar8 = param_1 + iVar8;
      *(int *)(uVar2 + 0xc) = iVar8;
      param_1 = 4;
      if ((uint)(iVar5 - iVar8) < 4) {
        param_1 = iVar5 - iVar8;
      }
      pfVar10 = (float *)(iVar8 + iVar1);
      pfVar9 = local_1c + 3;
      for (uVar3 = param_1 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
        *pfVar9 = *pfVar10;
        pfVar10 = pfVar10 + 1;
        pfVar9 = pfVar9 + 1;
      }
      for (uVar3 = param_1 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
        *(undefined1 *)pfVar9 = *(undefined1 *)pfVar10;
        pfVar10 = (float *)((int)pfVar10 + 1);
        pfVar9 = (float *)((int)pfVar9 + 1);
      }
      iVar8 = param_1 + iVar8;
      *(int *)(uVar2 + 0xc) = iVar8;
      param_1 = 4;
      if ((uint)(iVar5 - iVar8) < 4) {
        param_1 = iVar5 - iVar8;
      }
      pfVar10 = (float *)(iVar8 + iVar1);
      pfVar9 = local_1c + 2;
      for (uVar3 = param_1 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
        *pfVar9 = *pfVar10;
        pfVar10 = pfVar10 + 1;
        pfVar9 = pfVar9 + 1;
      }
      for (uVar3 = param_1 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
        *(undefined1 *)pfVar9 = *(undefined1 *)pfVar10;
        pfVar10 = (float *)((int)pfVar10 + 1);
        pfVar9 = (float *)((int)pfVar9 + 1);
      }
      iVar8 = param_1 + iVar8;
      *(int *)(uVar2 + 0xc) = iVar8;
      param_1 = 4;
      if ((uint)(iVar5 - iVar8) < 4) {
        param_1 = iVar5 - iVar8;
      }
      pfVar10 = local_1c;
      pfVar9 = (float *)(iVar8 + iVar1);
      for (uVar3 = param_1 >> 2; pfVar10 = pfVar10 + 1, uVar3 != 0; uVar3 = uVar3 - 1) {
        *pfVar10 = *pfVar9;
        pfVar9 = pfVar9 + 1;
      }
      for (uVar3 = param_1 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
        *(undefined1 *)pfVar10 = *(undefined1 *)pfVar9;
        pfVar9 = (float *)((int)pfVar9 + 1);
        pfVar10 = (float *)((int)pfVar10 + 1);
      }
      iVar8 = param_1 + iVar8;
      *(int *)(uVar2 + 0xc) = iVar8;
      param_1 = 4;
      if ((uint)(iVar5 - iVar8) < 4) {
        param_1 = iVar5 - iVar8;
      }
      uVar3 = param_1;
      pfVar10 = (float *)(iVar8 + iVar1);
      pfVar9 = local_1c;
      for (uVar4 = param_1 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
        *pfVar9 = *pfVar10;
        pfVar10 = pfVar10 + 1;
        pfVar9 = pfVar9 + 1;
      }
      for (uVar4 = param_1 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
        *(undefined1 *)pfVar9 = *(undefined1 *)pfVar10;
        pfVar10 = (float *)((int)pfVar10 + 1);
        pfVar9 = (float *)((int)pfVar9 + 1);
      }
      param_1 = 4;
      iVar8 = iVar8 + uVar3;
      *(int *)(uVar2 + 0xc) = iVar8;
      if ((uint)(iVar5 - iVar8) < 4) {
        param_1 = iVar5 - iVar8;
      }
      pfVar10 = (float *)(iVar1 + iVar8);
      pfVar9 = local_1c + 5;
      for (uVar3 = param_1 >> 2; uVar3 != 0; uVar3 = uVar3 - 1) {
        *pfVar9 = *pfVar10;
        pfVar10 = pfVar10 + 1;
        pfVar9 = pfVar9 + 1;
      }
      for (uVar3 = param_1 & 3; uVar3 != 0; uVar3 = uVar3 - 1) {
        *(undefined1 *)pfVar9 = *(undefined1 *)pfVar10;
        pfVar10 = (float *)((int)pfVar10 + 1);
        pfVar9 = (float *)((int)pfVar9 + 1);
      }
      *(uint *)(uVar2 + 0xc) = iVar8 + param_1;
      cSpline::AddKey(param_2,(float)local_4,local_1c[5],local_1c[4],local_1c[3],local_1c[2],
                      local_1c[1],local_1c[0]);
      local_24 = local_24 - 1;
    } while (local_24 != 0);
  }
  cSpline::InitVector(param_2);
  return;
}


// ==== FUN_100069d2 @ 100069d2 ====

undefined4 FUN_100069d2(void)

{
  cAxStr *pcVar1;
  int iVar2;
  undefined4 extraout_EAX;
  cSceneObject *pcVar3;
  cHelper *pcStack00000004;
  undefined1 uStack0000000c;
  undefined3 uStack0000000d;
  undefined4 uStack00000010;
  cFile *in_stack_00000018;
  
  pcStack00000004 = operator_new(0xcc);
  pcVar3 = (cSceneObject *)0x0;
  uStack00000010 = 0;
  if (pcStack00000004 != (cHelper *)0x0) {
    pcVar3 = (cSceneObject *)cHelper::cHelper(pcStack00000004);
  }
  uStack00000010 = 0xffffffff;
  *(undefined4 *)(pcVar3 + 0xbc) = DAT_10014f68;
  cFile::ReadString(in_stack_00000018);
  _uStack0000000c = 1;
  FUN_10005f10(in_stack_00000018);
  pcVar1 = (cAxStr *)cAxStr::cAxStr((cAxStr *)&stack0x00000014,s_Target_100140a8);
  uStack0000000c = 2;
  iVar2 = cAxStr::operator==((cAxStr *)&stack0xfffffffc,pcVar1);
  _uStack0000000c = CONCAT31(uStack0000000d,1);
  cAxStr::~cAxStr((cAxStr *)&stack0x00000014);
  if ((iVar2 != 0) && (*(int *)(*(cCamera **)(pcVar3 + 0x10) + 4) == 2)) {
    cCamera::SetTarget(*(cCamera **)(pcVar3 + 0x10),pcVar3);
  }
  FUN_10006380(in_stack_00000018,*(cSpline **)(pcVar3 + 0xc0));
  FUN_10006050(in_stack_00000018,*(cSpline **)(pcVar3 + 0xc4));
  FUN_10006380(in_stack_00000018,*(cSpline **)(pcVar3 + 200));
  _uStack0000000c = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0xfffffffc);
  ExceptionList = pcStack00000004;
  return CONCAT31((int3)((uint)extraout_EAX >> 8),1);
}


// ==== FUN_10006ad0 @ 10006ad0 ====

uint __cdecl FUN_10006ad0(cFile *param_1)

{
  cLight *this;
  int iVar1;
  undefined4 uVar2;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
  local_4 = 0xffffffff;
  puStack_8 = &LAB_1001060b;
  local_c = ExceptionList;
  if (DAT_10014f70 == '\0') {
    return (uint)ExceptionList & 0xffffff00;
  }
  ExceptionList = &local_c;
  this = operator_new(0xd0);
  local_4 = 0;
  if (this == (cLight *)0x0) {
    iVar1 = 0;
  }
  else {
    iVar1 = cLight::cLight(this);
  }
  local_4 = 0xffffffff;
  *(undefined4 *)(iVar1 + 0xbc) = DAT_10014f68;
  FUN_10005f10(param_1);
  uVar2 = FUN_10006380(param_1,*(cSpline **)(iVar1 + 0xc4));
  ExceptionList = local_c;
  return CONCAT31((int3)((uint)uVar2 >> 8),1);
}


// ==== LoadZeu @ 10006b70 ====

/* class cScene * __cdecl LoadZeu(class cAxStr) */

cScene * __cdecl LoadZeu(void)

{
  int iVar1;
  cScene *pcVar2;
  cFile *pcVar3;
  uint uVar4;
  short unaff_BX;
  uint uVar5;
  undefined4 *puVar6;
  undefined4 *puVar7;
  void *pvStack_c;
  undefined1 *puStack_8;
  int local_4;
  
                    /* 0x6b70  93  ?LoadZeu@@YAPAVcScene@@VcAxStr@@@Z */
  puStack_8 = &LAB_10010634;
  pvStack_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &pvStack_c;
  pcVar2 = operator_new(0x14);
  local_4._0_1_ = 1;
  if (pcVar2 == (cScene *)0x0) {
    DAT_10014f68 = (cScene *)0x0;
  }
  else {
    DAT_10014f68 = (cScene *)cScene::cScene(pcVar2);
  }
  local_4 = (uint)local_4._1_3_ << 8;
  DAT_10014f6e = 5;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffdc,(cAxStr *)&stack0x00000004);
  pcVar3 = cFileSys::OpenFile(*(cFileSys **)fsys_exref);
  iVar1 = *(int *)(pcVar3 + 0xc);
  uVar5 = 2;
  if ((uint)(*(int *)(pcVar3 + 8) - iVar1) < 2) {
    uVar5 = *(int *)(pcVar3 + 8) - iVar1;
  }
  puVar6 = (undefined4 *)(*(int *)(pcVar3 + 4) + iVar1);
  puVar7 = (undefined4 *)&stack0xffffffec;
  for (uVar4 = uVar5 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
    *puVar7 = *puVar6;
    puVar6 = puVar6 + 1;
    puVar7 = puVar7 + 1;
  }
  for (uVar4 = uVar5 & 3; uVar4 != 0; uVar4 = uVar4 - 1) {
    *(undefined1 *)puVar7 = *(undefined1 *)puVar6;
    puVar6 = (undefined4 *)((int)puVar6 + 1);
    puVar7 = (undefined4 *)((int)puVar7 + 1);
  }
  *(uint *)(pcVar3 + 0xc) = iVar1 + uVar5;
  if (unaff_BX != 1) {
    AxError(true,s_Incorrect_file_version__100140b0);
  }
  DAT_10014f74 = 0;
  DAT_10014f72 = 0;
  DAT_10014f70 = 1;
  DAT_10014f73 = 1;
  *(undefined4 *)(pcVar3 + 0xc) = 2;
  FUN_10006d00((int)pcVar3,*(int *)(pcVar3 + 8),0);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffd8,(cAxStr *)&stack0x00000000);
  FUN_10006cf0();
  DAT_10014f74 = 1;
  DAT_10014f72 = 1;
  DAT_10014f70 = 0;
  DAT_10014f73 = 0;
  *(undefined4 *)(pcVar3 + 0xc) = 2;
  FUN_10006d00((int)pcVar3,*(int *)(pcVar3 + 8),0);
  cFileSys::CloseFile(*(cFileSys **)fsys_exref,pcVar3);
  pcVar2 = DAT_10014f68;
  puStack_8 = (undefined1 *)0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000000);
  ExceptionList = &stack0xffffffdc;
  return pcVar2;
}


// ==== FUN_10006cf0 @ 10006cf0 ====

undefined1 FUN_10006cf0(void)

{
  cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
  return 1;
}


// ==== FUN_10006d00 @ 10006d00 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

uint __cdecl FUN_10006d00(int param_1,int param_2,undefined2 param_3)

{
  short sVar1;
  char cVar2;
  uint uVar3;
  uint uVar4;
  int iVar5;
  short *psVar6;
  undefined4 *puVar7;
  int iVar8;
  short local_8;
  undefined2 uStack_6;
  undefined2 uStack_4;
  
  iVar8 = *(int *)(param_1 + 0xc);
  _DAT_10014f66 = param_3;
  do {
    if (param_2 <= iVar8) {
      return CONCAT31((int3)((uint)iVar8 >> 8),1);
    }
    uVar4 = *(int *)(param_1 + 8) - iVar8;
    uVar3 = 6;
    if (uVar4 < 6) {
      uVar3 = uVar4;
    }
    puVar7 = (undefined4 *)(*(int *)(param_1 + 4) + iVar8);
    psVar6 = &local_8;
    for (uVar4 = uVar3 >> 2; uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined4 *)psVar6 = *puVar7;
      puVar7 = puVar7 + 1;
      psVar6 = psVar6 + 2;
    }
    for (uVar4 = uVar3 & 3; sVar1 = local_8, uVar4 != 0; uVar4 = uVar4 - 1) {
      *(undefined1 *)psVar6 = *(undefined1 *)puVar7;
      puVar7 = (undefined4 *)((int)puVar7 + 1);
      psVar6 = (short *)((int)psVar6 + 1);
    }
    *(uint *)(param_1 + 0xc) = iVar8 + uVar3;
    iVar5 = 0;
    _DAT_10014f64 = local_8;
    if (DAT_10014f6e == 0) {
LAB_10006d97:
      *(int *)(param_1 + 0xc) = CONCAT22(uStack_4,uStack_6) + iVar8;
    }
    else {
      psVar6 = &DAT_10014030;
      do {
        if (local_8 == *psVar6) {
          if (iVar5 < 0) goto LAB_10006d97;
          iVar8 = iVar8 + CONCAT22(uStack_4,uStack_6);
          cVar2 = (**(code **)(iVar5 * 0xc + 0x10014038))(param_1);
          if (((cVar2 != '\0') && (*(char *)(iVar5 * 0xc + 0x10014036) != '\0')) &&
             (uVar3 = FUN_10006d00(param_1,iVar8,sVar1), (char)uVar3 == '\0')) {
            return uVar3 & 0xffffff00;
          }
          *(int *)(param_1 + 0xc) = iVar8;
          _DAT_10014f6c = sVar1;
          goto LAB_10006de7;
        }
        iVar5 = iVar5 + 1;
        psVar6 = psVar6 + 6;
      } while (iVar5 < (int)(uint)DAT_10014f6e);
      *(int *)(param_1 + 0xc) = CONCAT22(uStack_4,uStack_6) + iVar8;
    }
LAB_10006de7:
    iVar8 = *(int *)(param_1 + 0xc);
  } while( true );
}


// ==== FUN_10006e10 @ 10006e10 ====

void __thiscall FUN_10006e10(void *this,undefined4 param_1)

{
  int iVar1;
  int iVar2;
  undefined4 *puVar3;
  uint uVar4;
  void *extraout_ECX;
  void *local_c;
  undefined1 *puStack_8;
  int local_4;
  
  puStack_8 = &LAB_10010654;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  puVar3 = operator_new(0x1c);
  local_4._0_1_ = 1;
  if (puVar3 == (undefined4 *)0x0) {
    puVar3 = (undefined4 *)0x0;
  }
  else {
    cAxStr::cAxStr((cAxStr *)(puVar3 + 1));
  }
  local_4 = (uint)local_4._1_3_ << 8;
  *puVar3 = param_1;
  cAxStr::operator=((cAxStr *)(puVar3 + 1),(cAxStr *)&stack0x00000008);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffe0,(cAxStr *)&stack0x00000008);
  uVar4 = FUN_10007200(extraout_ECX);
  puVar3[2] = uVar4;
  puVar3[6] = 0;
  puVar3[3] = 0;
  puVar3[4] = 0;
  iVar1 = *(int *)this;
  if (iVar1 == 0) {
    puVar3[5] = 0;
    *(undefined4 **)this = puVar3;
  }
  else {
    for (iVar2 = *(int *)(iVar1 + 0x18); iVar2 != 0; iVar2 = *(int *)(iVar2 + 0x18)) {
      iVar1 = iVar2;
    }
    puVar3[5] = iVar1;
    *(undefined4 **)(iVar1 + 0x18) = puVar3;
  }
  *(undefined4 **)((int)this + 4) = puVar3;
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000008);
  ExceptionList = local_c;
  return;
}


// ==== FUN_10006ef0 @ 10006ef0 ====

void __thiscall FUN_10006ef0(void *this,int param_1,undefined4 param_2)

{
  int *piVar1;
  void *pvStack_18;
  void *local_c;
  undefined1 *puStack_8;
  uint local_4;
  
  puStack_8 = &LAB_10010672;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  pvStack_18 = this;
  cAxStr::cAxStr((cAxStr *)&pvStack_18,(cAxStr *)&stack0x0000000c);
  local_4 = local_4 & 0xffffff00;
  piVar1 = FUN_10007130(this,param_1,(int *)0x0);
  FUN_10007040(this,(int)piVar1,param_2);
  local_4 = 0xffffffff;
  pvStack_18 = (void *)0x10006f55;
  cAxStr::~cAxStr((cAxStr *)&stack0x0000000c);
  ExceptionList = local_c;
  return;
}


// ==== FUN_10006f70 @ 10006f70 ====

int __fastcall FUN_10006f70(undefined4 *param_1)

{
  uint uVar1;
  int *piVar2;
  int iVar3;
  void *extraout_ECX;
  int *piVar4;
  int *piVar5;
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
  puStack_8 = &LAB_10010689;
  local_c = ExceptionList;
  piVar4 = (int *)0x0;
  local_4 = 0;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)&stack0xffffffdc,(cAxStr *)&stack0x00000004);
  uVar1 = FUN_10007200(extraout_ECX);
  piVar5 = (int *)*param_1;
  do {
    if (piVar5 == (int *)0x0) {
LAB_10006feb:
      piVar5 = piVar4;
LAB_10006fed:
      if (piVar5 == (int *)0x0) {
        local_4 = 0xffffffff;
        cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
        iVar3 = 0;
      }
      else {
        iVar3 = *piVar5;
        local_4 = 0xffffffff;
        cAxStr::~cAxStr((cAxStr *)&stack0x00000004);
      }
      ExceptionList = local_c;
      return iVar3;
    }
    if ((*piVar5 == 0) || (piVar5[2] == uVar1)) {
      if ((piVar5 != (int *)0x0) && ((*piVar5 != 0 && (piVar5[2] == uVar1)))) goto LAB_10006fed;
      goto LAB_10006feb;
    }
    if (((int *)piVar5[4] != (int *)0x0) &&
       (piVar2 = FUN_10007190(param_1,uVar1,(int *)piVar5[4]), piVar2 != (int *)0x0)) {
      piVar4 = piVar2;
    }
    piVar5 = (int *)piVar5[6];
  } while( true );
}


// ==== FUN_10007040 @ 10007040 ====

void __thiscall FUN_10007040(void *this,int param_1,undefined4 param_2)

{
  int iVar1;
  int iVar2;
  undefined4 *puVar3;
  uint uVar4;
  void *extraout_ECX;
  void *local_c;
  undefined1 *puStack_8;
  int local_4;
  
  puStack_8 = &LAB_100106b4;
  local_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &local_c;
  if (param_1 == 0) {
    ExceptionList = &local_c;
    AxError(true,s_Could_not_add_child_because_ther_100140c8);
  }
  puVar3 = operator_new(0x1c);
  local_4._0_1_ = 1;
  if (puVar3 == (undefined4 *)0x0) {
    puVar3 = (undefined4 *)0x0;
  }
  else {
    cAxStr::cAxStr((cAxStr *)(puVar3 + 1));
  }
  local_4 = (uint)local_4._1_3_ << 8;
  *puVar3 = param_2;
  cAxStr::operator=((cAxStr *)(puVar3 + 1),(cAxStr *)&stack0x0000000c);
  cAxStr::cAxStr((cAxStr *)&stack0xffffffe0,(cAxStr *)&stack0x0000000c);
  uVar4 = FUN_10007200(extraout_ECX);
  puVar3[2] = uVar4;
  puVar3[6] = 0;
  puVar3[3] = param_1;
  puVar3[4] = 0;
  if ((param_1 == 0) || (iVar1 = *(int *)(param_1 + 0x10), iVar1 == 0)) {
    puVar3[5] = 0;
    *(undefined4 **)(param_1 + 0x10) = puVar3;
  }
  else {
    for (iVar2 = *(int *)(iVar1 + 0x18); iVar2 != 0; iVar2 = *(int *)(iVar2 + 0x18)) {
      iVar1 = iVar2;
    }
    *(undefined4 **)(iVar1 + 0x18) = puVar3;
    puVar3[5] = iVar1;
  }
  *(undefined4 **)((int)this + 4) = puVar3;
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x0000000c);
  ExceptionList = local_c;
  return;
}


// ==== FUN_10007130 @ 10007130 ====

int * __thiscall FUN_10007130(void *this,int param_1,int *param_2)

{
  int *piVar1;
  int *piVar2;
  
  if (param_2 == (int *)0x0) {
    param_2 = *(int **)this;
  }
  piVar2 = (int *)0x0;
  if (param_2 != (int *)0x0) {
    while (*param_2 != param_1) {
      if (((int *)param_2[4] != (int *)0x0) &&
         (piVar1 = FUN_10007130(this,param_1,(int *)param_2[4]), piVar1 != (int *)0x0)) {
        piVar2 = piVar1;
      }
      param_2 = (int *)param_2[6];
      if (param_2 == (int *)0x0) {
        return piVar2;
      }
    }
    if ((param_2 != (int *)0x0) && (*param_2 == param_1)) {
      return param_2;
    }
  }
  return piVar2;
}


// ==== FUN_10007190 @ 10007190 ====

int * __thiscall FUN_10007190(void *this,int param_1,int *param_2)

{
  int *piVar1;
  int *piVar2;
  
  if (param_2 == (int *)0x0) {
    param_2 = *(int **)this;
  }
  piVar2 = (int *)0x0;
  if (param_2 != (int *)0x0) {
    while ((*param_2 != 0 && (param_2[2] != param_1))) {
      if (((int *)param_2[4] != (int *)0x0) &&
         (piVar1 = FUN_10007190(this,param_1,(int *)param_2[4]), piVar1 != (int *)0x0)) {
        piVar2 = piVar1;
      }
      param_2 = (int *)param_2[6];
      if (param_2 == (int *)0x0) {
        return piVar2;
      }
    }
    if (((param_2 != (int *)0x0) && (*param_2 != 0)) && (param_2[2] == param_1)) {
      return param_2;
    }
  }
  return piVar2;
}


// ==== FUN_10007200 @ 10007200 ====

uint __fastcall FUN_10007200(void *param_1)

{
  char *pcVar1;
  char cVar2;
  char *pcVar3;
  uint uVar4;
  void *pvStack_c;
  undefined1 *local_8;
  undefined4 local_4;
  
  local_8 = &LAB_100106c9;
  pvStack_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &pvStack_c;
  cAxStr::toLower((cAxStr *)&stack0x00000004);
  cAxStr::~cAxStr((cAxStr *)&stack0xffffffec);
  pcVar3 = cAxStr::data((cAxStr *)&stack0x00000000);
  uVar4 = 0;
  cVar2 = *pcVar3;
  while (cVar2 != '\0') {
    uVar4 = (uVar4 >> 4 | uVar4 << 0x1c) ^ (int)cVar2;
    pcVar1 = pcVar3 + 1;
    pcVar3 = pcVar3 + 1;
    cVar2 = *pcVar1;
  }
  local_8 = (undefined1 *)0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000000);
  ExceptionList = param_1;
  return uVar4;
}


// ==== cScene @ 10007280 ====

/* public: __thiscall cScene::cScene(void) */

cScene * __thiscall cScene::cScene(cScene *this)

{
  undefined4 *puVar1;
  
                    /* 0x7280  12  ??0cScene@@QAE@XZ */
  puVar1 = operator_new(8);
  if (puVar1 != (undefined4 *)0x0) {
    *puVar1 = 0;
    puVar1[1] = 0;
    *(undefined4 **)this = puVar1;
    *(undefined4 *)(this + 4) = 0;
    *(undefined4 *)(this + 8) = 0x41f00000;
    return this;
  }
  *(undefined4 *)(this + 4) = 0;
  *(undefined4 *)this = 0;
  *(undefined4 *)(this + 8) = 0x41f00000;
  return this;
}


// ==== ~cScene @ 100072c0 ====

/* public: __thiscall cScene::~cScene(void) */

void __thiscall cScene::~cScene(cScene *this)

{
  undefined4 *puVar1;
  LPVOID pvVar2;
  
                    /* 0x72c0  24  ??1cScene@@QAE@XZ */
  puVar1 = *(undefined4 **)this;
  if (puVar1 != (undefined4 *)0x0) {
    pvVar2 = (LPVOID)*puVar1;
    if (pvVar2 != (LPVOID)0x0) {
      if (*(LPVOID *)((int)pvVar2 + 0x10) != (LPVOID)0x0) {
        FUN_10007970(*(LPVOID *)((int)pvVar2 + 0x10));
      }
      if (*(LPVOID *)((int)pvVar2 + 0x18) != (LPVOID)0x0) {
        FUN_10007970(*(LPVOID *)((int)pvVar2 + 0x18));
      }
      FUN_100079b0((int)pvVar2);
      FUN_10009fb2(pvVar2);
    }
    FUN_10009fb2(puVar1);
  }
  return;
}


// ==== HandleNode @ 10007310 ====

/* public: void __thiscall cScene::HandleNode(struct sNode<class cSceneObject> *,float) */

void __thiscall cScene::HandleNode(cScene *this,sNode<cSceneObject> *param_1,float param_2)

{
  cCamera *pcVar1;
  
  for (; param_1 != (sNode<cSceneObject> *)0x0; param_1 = *(sNode<cSceneObject> **)(param_1 + 0x18))
  {
    pcVar1 = *(cCamera **)param_1;
    if (((pcVar1 != (cCamera *)0x0) &&
        ((**(code **)(*(int *)pcVar1 + 4))(param_2), *(int *)(pcVar1 + 4) == 2)) &&
       (pcVar1 == *(cCamera **)(this + 4))) {
      cCamera::SetAsCurrent(*(cCamera **)(this + 4));
    }
    if (*(sNode<cSceneObject> **)(param_1 + 0x10) != (sNode<cSceneObject> *)0x0) {
      HandleNode(this,*(sNode<cSceneObject> **)(param_1 + 0x10),param_2);
    }
  }
  return;
}


// ==== RenderNode @ 10007360 ====

/* public: void __thiscall cScene::RenderNode(struct sNode<class cSceneObject> *,bool) */

void __thiscall cScene::RenderNode(cScene *this,sNode<cSceneObject> *param_1,bool param_2)

{
  c3dObject *this_00;
  
  for (; param_1 != (sNode<cSceneObject> *)0x0; param_1 = *(sNode<cSceneObject> **)(param_1 + 0x18))
  {
    this_00 = *(c3dObject **)param_1;
    if (this_00 != (c3dObject *)0x0) {
      if (*(int *)(this_00 + 4) == 1) {
        c3dObject::Render(this_00,param_2);
      }
      if ((*(int *)(this_00 + 4) == 4) && (param_2)) {
        cLight::Render((cLight *)this_00);
      }
    }
    if (*(sNode<cSceneObject> **)(param_1 + 0x10) != (sNode<cSceneObject> *)0x0) {
      RenderNode(this,*(sNode<cSceneObject> **)(param_1 + 0x10),param_2);
    }
  }
  return;
}


// ==== HiearchyNode @ 100073c0 ====

/* public: void __thiscall cScene::HiearchyNode(struct sNode<class cSceneObject> *) */

void __thiscall cScene::HiearchyNode(cScene *this,sNode<cSceneObject> *param_1)

{
  float fVar1;
  float fVar2;
  float fVar3;
  int iVar4;
  float *pfVar5;
  float *pfVar6;
  int iVar7;
  int iVar8;
  float *pfVar9;
  int iVar10;
  float *pfVar11;
  int local_254;
  float local_240 [4];
  undefined4 local_230;
  undefined4 local_22c;
  undefined4 local_228;
  undefined4 local_224;
  undefined4 local_220;
  undefined4 local_21c;
  undefined4 local_218;
  undefined4 local_214;
  undefined4 local_210;
  undefined4 local_20c;
  undefined4 local_208;
  undefined4 local_204;
  float local_200 [4];
  undefined4 local_1f0;
  undefined4 local_1ec;
  undefined4 local_1e8;
  undefined4 local_1e4;
  undefined4 local_1e0;
  undefined4 local_1dc;
  undefined4 local_1d8;
  undefined4 local_1d4;
  undefined4 local_1d0;
  undefined4 local_1cc;
  undefined4 local_1c8;
  undefined4 local_1c4;
  float local_1c0 [4];
  undefined4 local_1b0;
  undefined4 local_1ac;
  undefined4 local_1a8;
  undefined4 local_1a4;
  undefined4 local_1a0;
  undefined4 local_19c;
  undefined4 local_198;
  undefined4 local_194;
  undefined4 local_190;
  undefined4 local_18c;
  undefined4 local_188;
  undefined4 local_184;
  float local_180 [4];
  undefined4 local_170;
  undefined4 local_16c;
  undefined4 local_168;
  undefined4 local_164;
  undefined4 local_160;
  undefined4 local_15c;
  undefined4 local_158;
  undefined4 local_154;
  undefined4 local_150;
  undefined4 local_14c;
  undefined4 local_148;
  undefined4 local_144;
  float local_140 [16];
  float local_100 [16];
  float local_c0 [16];
  float local_80 [16];
  float local_40 [16];
  
  for (; param_1 != (sNode<cSceneObject> *)0x0; param_1 = *(sNode<cSceneObject> **)(param_1 + 0x18))
  {
    iVar4 = *(int *)param_1;
    if (((iVar4 != 0) && (iVar8 = *(int *)(iVar4 + 0x10), iVar8 != 0)) && (*(int *)(iVar8 + 4) != 2)
       ) {
      iVar10 = 0;
      pfVar6 = (float *)(iVar8 + 0x14);
      pfVar11 = local_80;
      for (iVar7 = 0x10; iVar7 != 0; iVar7 = iVar7 + -1) {
        *pfVar11 = *pfVar6;
        pfVar6 = pfVar6 + 1;
        pfVar11 = pfVar11 + 1;
      }
      pfVar6 = (float *)(iVar4 + 0x14);
      pfVar11 = local_140;
      for (iVar8 = 0x10; iVar8 != 0; iVar8 = iVar8 + -1) {
        *pfVar11 = *pfVar6;
        pfVar6 = pfVar6 + 1;
        pfVar11 = pfVar11 + 1;
      }
      do {
        pfVar11 = local_80;
        pfVar6 = (float *)((int)local_1c0 + iVar10);
        local_254 = 4;
        do {
          *pfVar6 = 0.0;
          pfVar9 = (float *)((int)local_140 + iVar10);
          fVar1 = *pfVar6;
          iVar8 = 4;
          pfVar5 = pfVar11;
          do {
            fVar2 = *pfVar9;
            fVar3 = *pfVar5;
            pfVar5 = pfVar5 + 4;
            pfVar9 = pfVar9 + 1;
            iVar8 = iVar8 + -1;
            fVar1 = fVar2 * fVar3 + fVar1;
          } while (iVar8 != 0);
          *pfVar6 = fVar1;
          pfVar6 = pfVar6 + 1;
          pfVar11 = pfVar11 + 1;
          local_254 = local_254 + -1;
        } while (local_254 != 0);
        iVar10 = iVar10 + 0x10;
      } while (iVar10 < 0x40);
      cMatrix::cMatrix((cMatrix *)local_240);
      local_240[0] = local_1c0[0];
      local_230 = local_1b0;
      local_220 = local_1a0;
      local_210 = local_190;
      local_240[1] = local_1c0[1];
      local_22c = local_1ac;
      local_21c = local_19c;
      local_20c = local_18c;
      local_240[2] = local_1c0[2];
      local_228 = local_1a8;
      local_218 = local_198;
      local_208 = local_188;
      local_240[3] = local_1c0[3];
      local_224 = local_1a4;
      local_214 = local_194;
      local_204 = local_184;
      pfVar6 = local_240;
      pfVar11 = (float *)(iVar4 + 0x14);
      for (iVar8 = 0x10; iVar8 != 0; iVar8 = iVar8 + -1) {
        *pfVar11 = *pfVar6;
        pfVar6 = pfVar6 + 1;
        pfVar11 = pfVar11 + 1;
      }
      pfVar6 = (float *)(*(int *)(iVar4 + 0x10) + 0x54);
      pfVar11 = local_100;
      for (iVar8 = 0x10; iVar8 != 0; iVar8 = iVar8 + -1) {
        *pfVar11 = *pfVar6;
        pfVar6 = pfVar6 + 1;
        pfVar11 = pfVar11 + 1;
      }
      pfVar6 = (float *)(iVar4 + 0x54);
      pfVar11 = local_c0;
      for (iVar8 = 0x10; iVar8 != 0; iVar8 = iVar8 + -1) {
        *pfVar11 = *pfVar6;
        pfVar6 = pfVar6 + 1;
        pfVar11 = pfVar11 + 1;
      }
      pfVar6 = (float *)FUN_10004410(local_40,local_c0,local_100);
      pfVar11 = local_180;
      for (iVar8 = 0x10; iVar8 != 0; iVar8 = iVar8 + -1) {
        *pfVar11 = *pfVar6;
        pfVar6 = pfVar6 + 1;
        pfVar11 = pfVar11 + 1;
      }
      cMatrix::Identity((cMatrix *)local_200);
      local_200[0] = local_180[0];
      local_1f0 = local_170;
      local_1e0 = local_160;
      local_1d0 = local_150;
      local_200[1] = local_180[1];
      local_1ec = local_16c;
      local_1dc = local_15c;
      local_1cc = local_14c;
      local_200[2] = local_180[2];
      local_1e8 = local_168;
      local_200[3] = local_180[3];
      local_1d8 = local_158;
      local_1c8 = local_148;
      local_1c4 = local_144;
      local_1e4 = local_164;
      local_1d4 = local_154;
      pfVar6 = local_200;
      pfVar11 = (float *)(iVar4 + 0x54);
      for (iVar8 = 0x10; iVar8 != 0; iVar8 = iVar8 + -1) {
        *pfVar11 = *pfVar6;
        pfVar6 = pfVar6 + 1;
        pfVar11 = pfVar11 + 1;
      }
      iVar8 = *(int *)(iVar4 + 0x10);
      fVar1 = *(float *)(iVar8 + 0xb4);
      fVar2 = *(float *)(iVar8 + 0xb8);
      *(float *)(iVar4 + 0xb0) = *(float *)(iVar4 + 0xb0) * *(float *)(iVar8 + 0xb0);
      *(float *)(iVar4 + 0xb4) = *(float *)(iVar4 + 0xb4) * fVar1;
      *(float *)(iVar4 + 0xb8) = *(float *)(iVar4 + 0xb8) * fVar2;
    }
    if (*(sNode<cSceneObject> **)(param_1 + 0x10) != (sNode<cSceneObject> *)0x0) {
      HiearchyNode(this,*(sNode<cSceneObject> **)(param_1 + 0x10));
    }
  }
  return;
}


// ==== Render @ 10007700 ====

/* public: void __thiscall cScene::Render(float) */

void __thiscall cScene::Render(cScene *this,float param_1)

{
                    /* 0x7700  101  ?Render@cScene@@QAEXM@Z */
  HandleNode(this,(sNode<cSceneObject> *)**(undefined4 **)this,param_1);
  HiearchyNode(this,(sNode<cSceneObject> *)**(undefined4 **)this);
  RenderNode(this,(sNode<cSceneObject> *)**(undefined4 **)this,false);
  RenderNode(this,(sNode<cSceneObject> *)**(undefined4 **)this,true);
  return;
}


// ==== Get3dObject @ 10007740 ====

/* public: class c3dObject * __thiscall cScene::Get3dObject(class cAxStr) */

c3dObject * __thiscall cScene::Get3dObject(cScene *this)

{
  c3dObject *pcVar1;
  cScene *pcStack_18;
  void *pvStack_c;
  undefined1 *local_8;
  undefined4 local_4;
  
                    /* 0x7740  72  ?Get3dObject@cScene@@QAEPAVc3dObject@@VcAxStr@@@Z */
  local_8 = &LAB_100106e9;
  pvStack_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &pvStack_c;
  pcStack_18 = this;
  cAxStr::toLower((cAxStr *)&stack0x00000004);
  pcVar1 = (c3dObject *)FUN_10006f70(*(undefined4 **)this);
  local_8 = (undefined1 *)0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000000);
  ExceptionList = &pcStack_18;
  return pcVar1;
}


// ==== GetCamera @ 100077b0 ====

/* public: class cCamera * __thiscall cScene::GetCamera(class cAxStr) */

cCamera * __thiscall cScene::GetCamera(cScene *this)

{
  cCamera *pcVar1;
  cScene *pcStack_18;
  void *pvStack_c;
  undefined1 *local_8;
  undefined4 local_4;
  
                    /* 0x77b0  73  ?GetCamera@cScene@@QAEPAVcCamera@@VcAxStr@@@Z */
  local_8 = &LAB_10010709;
  pvStack_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &pvStack_c;
  pcStack_18 = this;
  cAxStr::toLower((cAxStr *)&stack0x00000004);
  pcVar1 = (cCamera *)FUN_10006f70(*(undefined4 **)this);
  local_8 = (undefined1 *)0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000000);
  ExceptionList = &pcStack_18;
  return pcVar1;
}


// ==== GetLight @ 10007820 ====

/* public: class cLight * __thiscall cScene::GetLight(class cAxStr) */

cLight * __thiscall cScene::GetLight(cScene *this)

{
  cLight *pcVar1;
  cScene *pcStack_18;
  void *pvStack_c;
  undefined1 *local_8;
  undefined4 local_4;
  
                    /* 0x7820  76  ?GetLight@cScene@@QAEPAVcLight@@VcAxStr@@@Z */
  local_8 = &LAB_10010729;
  pvStack_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &pvStack_c;
  pcStack_18 = this;
  cAxStr::toLower((cAxStr *)&stack0x00000004);
  pcVar1 = (cLight *)FUN_10006f70(*(undefined4 **)this);
  local_8 = (undefined1 *)0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000000);
  ExceptionList = &pcStack_18;
  return pcVar1;
}


// ==== GetHelper @ 10007890 ====

/* public: class cHelper * __thiscall cScene::GetHelper(class cAxStr) */

cHelper * __thiscall cScene::GetHelper(cScene *this)

{
  cHelper *pcVar1;
  cScene *pcStack_18;
  void *pvStack_c;
  undefined1 *local_8;
  undefined4 local_4;
  
                    /* 0x7890  75  ?GetHelper@cScene@@QAEPAVcHelper@@VcAxStr@@@Z */
  local_8 = &LAB_10010749;
  pvStack_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &pvStack_c;
  pcStack_18 = this;
  cAxStr::toLower((cAxStr *)&stack0x00000004);
  pcVar1 = (cHelper *)FUN_10006f70(*(undefined4 **)this);
  local_8 = (undefined1 *)0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000000);
  ExceptionList = &pcStack_18;
  return pcVar1;
}


// ==== GetObjectA @ 10007900 ====

/* public: class cSceneObject * __thiscall cScene::GetObjectA(class cAxStr) */

cSceneObject * __thiscall cScene::GetObjectA(cScene *this)

{
  cSceneObject *pcVar1;
  cScene *pcStack_18;
  void *pvStack_c;
  undefined1 *local_8;
  undefined4 local_4;
  
                    /* 0x7900  77  ?GetObjectA@cScene@@QAEPAVcSceneObject@@VcAxStr@@@Z */
  local_8 = &LAB_10010769;
  pvStack_c = ExceptionList;
  local_4 = 0;
  ExceptionList = &pvStack_c;
  pcStack_18 = this;
  cAxStr::toLower((cAxStr *)&stack0x00000004);
  pcVar1 = (cSceneObject *)FUN_10006f70(*(undefined4 **)this);
  local_8 = (undefined1 *)0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0x00000000);
  ExceptionList = &pcStack_18;
  return pcVar1;
}


// ==== FUN_10007970 @ 10007970 ====

void FUN_10007970(LPVOID param_1)

{
  if (param_1 != (LPVOID)0x0) {
    if (*(LPVOID *)((int)param_1 + 0x10) != (LPVOID)0x0) {
      FUN_10007970(*(LPVOID *)((int)param_1 + 0x10));
    }
    if (*(LPVOID *)((int)param_1 + 0x18) != (LPVOID)0x0) {
      FUN_10007970(*(LPVOID *)((int)param_1 + 0x18));
    }
    FUN_100079b0((int)param_1);
    FUN_10009fb2(param_1);
  }
  return;
}


// ==== FUN_100079b0 @ 100079b0 ====

void __fastcall FUN_100079b0(int param_1)

{
                    /* WARNING: Could not recover jumptable at 0x100079b3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(param_1 + 4));
  return;
}


// ==== cSceneObject @ 100079c0 ====

/* public: __thiscall cSceneObject::cSceneObject(void) */

cSceneObject * __thiscall cSceneObject::cSceneObject(cSceneObject *this)

{
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x79c0  14  ??0cSceneObject@@QAE@XZ */
  local_4 = 0xffffffff;
  puStack_8 = &LAB_10010798;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  cAxStr::cAxStr((cAxStr *)(this + 8));
  local_4 = 0;
  cAxStr::cAxStr((cAxStr *)(this + 0xc));
  *(undefined4 *)(this + 0x4c) = 0;
  *(undefined4 *)(this + 0x48) = 0;
  *(undefined4 *)(this + 0x44) = 0;
  *(undefined4 *)(this + 0x40) = 0;
  *(undefined4 *)(this + 0x38) = 0;
  *(undefined4 *)(this + 0x34) = 0;
  *(undefined4 *)(this + 0x30) = 0;
  *(undefined4 *)(this + 0x2c) = 0;
  *(undefined4 *)(this + 0x24) = 0;
  *(undefined4 *)(this + 0x20) = 0;
  *(undefined4 *)(this + 0x1c) = 0;
  *(undefined4 *)(this + 0x18) = 0;
  *(undefined4 *)(this + 0x50) = 0x3f800000;
  *(undefined4 *)(this + 0x3c) = 0x3f800000;
  *(undefined4 *)(this + 0x28) = 0x3f800000;
  *(undefined4 *)(this + 0x14) = 0x3f800000;
  *(undefined4 *)(this + 0x8c) = 0;
  *(undefined4 *)(this + 0x88) = 0;
  *(undefined4 *)(this + 0x84) = 0;
  *(undefined4 *)(this + 0x80) = 0;
  *(undefined4 *)(this + 0x78) = 0;
  *(undefined4 *)(this + 0x74) = 0;
  *(undefined4 *)(this + 0x70) = 0;
  *(undefined4 *)(this + 0x6c) = 0;
  *(undefined4 *)(this + 100) = 0;
  *(undefined4 *)(this + 0x60) = 0;
  *(undefined4 *)(this + 0x5c) = 0;
  *(undefined4 *)(this + 0x58) = 0;
  *(undefined4 *)(this + 0x90) = 0x3f800000;
  *(undefined4 *)(this + 0x7c) = 0x3f800000;
  *(undefined4 *)(this + 0x68) = 0x3f800000;
  *(undefined4 *)(this + 0x54) = 0x3f800000;
  *(undefined4 *)(this + 0xa0) = 0;
  *(undefined4 *)(this + 0x9c) = 0;
  *(undefined4 *)(this + 0x98) = 0;
  *(undefined4 *)(this + 0x94) = 0x3f800000;
  local_4 = CONCAT31(local_4._1_3_,1);
  *(undefined ***)this = &_vftable_;
  *(undefined4 *)(this + 4) = 0;
  cAxStr::operator=((cAxStr *)(this + 0xc),&DAT_10014f60);
  *(undefined4 *)(this + 0x10) = 0;
  *(undefined4 *)(this + 0xbc) = 0;
  ExceptionList = local_c;
  return this;
}


// ==== ~cSceneObject @ 10007ac0 ====

/* public: virtual __thiscall cSceneObject::~cSceneObject(void) */

void __thiscall cSceneObject::~cSceneObject(cSceneObject *this)

{
  void *local_c;
  undefined1 *puStack_8;
  undefined4 local_4;
  
                    /* 0x7ac0  25  ??1cSceneObject@@UAE@XZ */
  puStack_8 = &LAB_100107bc;
  local_c = ExceptionList;
  ExceptionList = &local_c;
  *(undefined ***)this = &_vftable_;
  local_4 = 0;
  cAxStr::~cAxStr((cAxStr *)(this + 0xc));
  local_4 = 0xffffffff;
  cAxStr::~cAxStr((cAxStr *)(this + 8));
  ExceptionList = local_c;
  return;
}


// ==== Handle @ 10007b20 ====

/* public: virtual void __thiscall cSceneObject::Handle(float) */

void __thiscall cSceneObject::Handle(cSceneObject *this,float param_1)

{
                    /* 0x7b20  84  ?Handle@cSceneObject@@UAEXM@Z */
  return;
}


// ==== cSpline @ 10007b30 ====

/* public: __thiscall cSpline::cSpline(void) */

void __thiscall cSpline::cSpline(cSpline *this)

{
                    /* 0x7b30  15  ??0cSpline@@QAE@XZ */
  *(undefined4 *)this = 0;
  return;
}


// ==== ~cSpline @ 10007b40 ====

/* public: __thiscall cSpline::~cSpline(void) */

void __thiscall cSpline::~cSpline(cSpline *this)

{
  LPVOID pvVar1;
  LPVOID pvVar2;
  
                    /* 0x7b40  26  ??1cSpline@@QAE@XZ */
  pvVar2 = *(LPVOID *)this;
  while (pvVar2 != (LPVOID)0x0) {
    pvVar1 = *(LPVOID *)((int)pvVar2 + 0x78);
    FUN_10009fb2(pvVar2);
    pvVar2 = pvVar1;
  }
  return;
}


// ==== AddKey @ 10007b60 ====

/* public: void __thiscall cSpline::AddKey(float,float,float,float,float,float,float) */

void __thiscall
cSpline::AddKey(cSpline *this,float param_1,float param_2,float param_3,float param_4,float param_5,
               float param_6,float param_7)

{
  int iVar1;
  int iVar2;
  float *pfVar3;
  void *pvVar4;
  
                    /* 0x7b60  47  ?AddKey@cSpline@@QAEXMMMMMMM@Z */
  iVar1 = *(int *)this;
  if (iVar1 == 0) {
    pfVar3 = operator_new(0x80);
    if (pfVar3 == (float *)0x0) {
      *(undefined4 *)this = 0;
      pfVar3 = (float *)0x0;
      uRam0000007c = 0;
      uRam00000078 = 0;
    }
    else {
      pfVar3[9] = 0.0;
      pfVar3[8] = 0.0;
      pfVar3[7] = 0.0;
      pfVar3[6] = 1.0;
      pfVar3[0x15] = 0.0;
      pfVar3[0x14] = 0.0;
      pfVar3[0x13] = 0.0;
      pfVar3[0x12] = 1.0;
      pfVar3[0x19] = 0.0;
      pfVar3[0x18] = 0.0;
      pfVar3[0x17] = 0.0;
      pfVar3[0x16] = 1.0;
      pfVar3[0x1d] = 0.0;
      pfVar3[0x1c] = 0.0;
      pfVar3[0x1b] = 0.0;
      pfVar3[0x1a] = 1.0;
      *(float **)this = pfVar3;
      pfVar3[0x1f] = 0.0;
      pfVar3[0x1e] = 0.0;
    }
  }
  else {
    for (iVar2 = *(int *)(iVar1 + 0x78); iVar2 != 0; iVar2 = *(int *)(iVar2 + 0x78)) {
      iVar1 = iVar2;
    }
    pvVar4 = operator_new(0x80);
    if (pvVar4 == (void *)0x0) {
      pvVar4 = (void *)0x0;
    }
    else {
      *(undefined4 *)((int)pvVar4 + 0x24) = 0;
      *(undefined4 *)((int)pvVar4 + 0x20) = 0;
      *(undefined4 *)((int)pvVar4 + 0x1c) = 0;
      *(undefined4 *)((int)pvVar4 + 0x18) = 0x3f800000;
      *(undefined4 *)((int)pvVar4 + 0x54) = 0;
      *(undefined4 *)((int)pvVar4 + 0x50) = 0;
      *(undefined4 *)((int)pvVar4 + 0x4c) = 0;
      *(undefined4 *)((int)pvVar4 + 0x48) = 0x3f800000;
      *(undefined4 *)((int)pvVar4 + 100) = 0;
      *(undefined4 *)((int)pvVar4 + 0x60) = 0;
      *(undefined4 *)((int)pvVar4 + 0x5c) = 0;
      *(undefined4 *)((int)pvVar4 + 0x58) = 0x3f800000;
      *(undefined4 *)((int)pvVar4 + 0x74) = 0;
      *(undefined4 *)((int)pvVar4 + 0x70) = 0;
      *(undefined4 *)((int)pvVar4 + 0x6c) = 0;
      *(undefined4 *)((int)pvVar4 + 0x68) = 0x3f800000;
    }
    *(void **)(iVar1 + 0x78) = pvVar4;
    *(int *)((int)pvVar4 + 0x7c) = iVar1;
    pfVar3 = *(float **)(iVar1 + 0x78);
    pfVar3[0x1e] = 0.0;
  }
  *pfVar3 = param_1;
  pfVar3[7] = param_2;
  pfVar3[1] = param_3;
  pfVar3[3] = param_4;
  pfVar3[2] = param_5;
  pfVar3[4] = param_6;
  pfVar3[5] = param_7;
  return;
}


// ==== AddKey @ 10007c70 ====

/* public: void __thiscall cSpline::AddKey(float,class cVector,float,float,float,float,float) */

void __thiscall
cSpline::AddKey(cSpline *this,undefined4 param_1,undefined4 param_3,undefined4 param_4,
               undefined4 param_5,undefined4 param_6,undefined4 param_7,undefined4 param_8,
               undefined4 param_9,undefined4 param_10)

{
  int iVar1;
  int iVar2;
  undefined4 *puVar3;
  void *pvVar4;
  
                    /* 0x7c70  49  ?AddKey@cSpline@@QAEXMVcVector@@MMMMM@Z */
  iVar1 = *(int *)this;
  if (iVar1 == 0) {
    puVar3 = operator_new(0x80);
    if (puVar3 == (undefined4 *)0x0) {
      *(undefined4 *)this = 0;
      puVar3 = (undefined4 *)0x0;
      uRam0000007c = 0;
      uRam00000078 = 0;
    }
    else {
      puVar3[9] = 0;
      puVar3[8] = 0;
      puVar3[7] = 0;
      puVar3[6] = 0x3f800000;
      puVar3[0x15] = 0;
      puVar3[0x14] = 0;
      puVar3[0x13] = 0;
      puVar3[0x12] = 0x3f800000;
      puVar3[0x19] = 0;
      puVar3[0x18] = 0;
      puVar3[0x17] = 0;
      puVar3[0x16] = 0x3f800000;
      puVar3[0x1d] = 0;
      puVar3[0x1c] = 0;
      puVar3[0x1b] = 0;
      puVar3[0x1a] = 0x3f800000;
      *(undefined4 **)this = puVar3;
      puVar3[0x1f] = 0;
      puVar3[0x1e] = 0;
    }
  }
  else {
    for (iVar2 = *(int *)(iVar1 + 0x78); iVar2 != 0; iVar2 = *(int *)(iVar2 + 0x78)) {
      iVar1 = iVar2;
    }
    pvVar4 = operator_new(0x80);
    if (pvVar4 == (void *)0x0) {
      pvVar4 = (void *)0x0;
    }
    else {
      *(undefined4 *)((int)pvVar4 + 0x24) = 0;
      *(undefined4 *)((int)pvVar4 + 0x20) = 0;
      *(undefined4 *)((int)pvVar4 + 0x1c) = 0;
      *(undefined4 *)((int)pvVar4 + 0x18) = 0x3f800000;
      *(undefined4 *)((int)pvVar4 + 0x54) = 0;
      *(undefined4 *)((int)pvVar4 + 0x50) = 0;
      *(undefined4 *)((int)pvVar4 + 0x4c) = 0;
      *(undefined4 *)((int)pvVar4 + 0x48) = 0x3f800000;
      *(undefined4 *)((int)pvVar4 + 100) = 0;
      *(undefined4 *)((int)pvVar4 + 0x60) = 0;
      *(undefined4 *)((int)pvVar4 + 0x5c) = 0;
      *(undefined4 *)((int)pvVar4 + 0x58) = 0x3f800000;
      *(undefined4 *)((int)pvVar4 + 0x74) = 0;
      *(undefined4 *)((int)pvVar4 + 0x70) = 0;
      *(undefined4 *)((int)pvVar4 + 0x6c) = 0;
      *(undefined4 *)((int)pvVar4 + 0x68) = 0x3f800000;
    }
    *(void **)(iVar1 + 0x78) = pvVar4;
    *(int *)((int)pvVar4 + 0x7c) = iVar1;
    puVar3 = *(undefined4 **)(iVar1 + 0x78);
    puVar3[0x1e] = 0;
  }
  *puVar3 = param_1;
  puVar3[7] = param_3;
  puVar3[8] = param_4;
  puVar3[9] = param_5;
  puVar3[1] = param_6;
  puVar3[3] = param_7;
  puVar3[2] = param_8;
  puVar3[4] = param_9;
  puVar3[5] = param_10;
  return;
}


// ==== AddKey @ 10007d90 ====

/* public: void __thiscall cSpline::AddKey(float,class cQuat,class
   cQuat,float,float,float,float,float) */

void __thiscall
cSpline::AddKey(cSpline *this,undefined4 param_1,undefined4 param_3,undefined4 param_4,
               undefined4 param_5,undefined4 param_6,undefined4 param_7,undefined4 param_8,
               undefined4 param_9,undefined4 param_10,undefined4 param_11,undefined4 param_12,
               undefined4 param_13,undefined4 param_14,undefined4 param_15)

{
  int iVar1;
  int iVar2;
  undefined4 *puVar3;
  void *pvVar4;
  
                    /* 0x7d90  48  ?AddKey@cSpline@@QAEXMVcQuat@@0MMMMM@Z */
  iVar1 = *(int *)this;
  if (iVar1 == 0) {
    puVar3 = operator_new(0x80);
    if (puVar3 == (undefined4 *)0x0) {
      *(undefined4 *)this = 0;
      puVar3 = (undefined4 *)0x0;
      uRam0000007c = 0;
      uRam00000078 = 0;
    }
    else {
      puVar3[9] = 0;
      puVar3[8] = 0;
      puVar3[7] = 0;
      puVar3[6] = 0x3f800000;
      puVar3[0x15] = 0;
      puVar3[0x14] = 0;
      puVar3[0x13] = 0;
      puVar3[0x12] = 0x3f800000;
      puVar3[0x19] = 0;
      puVar3[0x18] = 0;
      puVar3[0x17] = 0;
      puVar3[0x16] = 0x3f800000;
      puVar3[0x1d] = 0;
      puVar3[0x1c] = 0;
      puVar3[0x1b] = 0;
      puVar3[0x1a] = 0x3f800000;
      *(undefined4 **)this = puVar3;
      puVar3[0x1f] = 0;
      puVar3[0x1e] = 0;
    }
  }
  else {
    for (iVar2 = *(int *)(iVar1 + 0x78); iVar2 != 0; iVar2 = *(int *)(iVar2 + 0x78)) {
      iVar1 = iVar2;
    }
    pvVar4 = operator_new(0x80);
    if (pvVar4 == (void *)0x0) {
      pvVar4 = (void *)0x0;
    }
    else {
      *(undefined4 *)((int)pvVar4 + 0x24) = 0;
      *(undefined4 *)((int)pvVar4 + 0x20) = 0;
      *(undefined4 *)((int)pvVar4 + 0x1c) = 0;
      *(undefined4 *)((int)pvVar4 + 0x18) = 0x3f800000;
      *(undefined4 *)((int)pvVar4 + 0x54) = 0;
      *(undefined4 *)((int)pvVar4 + 0x50) = 0;
      *(undefined4 *)((int)pvVar4 + 0x4c) = 0;
      *(undefined4 *)((int)pvVar4 + 0x48) = 0x3f800000;
      *(undefined4 *)((int)pvVar4 + 100) = 0;
      *(undefined4 *)((int)pvVar4 + 0x60) = 0;
      *(undefined4 *)((int)pvVar4 + 0x5c) = 0;
      *(undefined4 *)((int)pvVar4 + 0x58) = 0x3f800000;
      *(undefined4 *)((int)pvVar4 + 0x74) = 0;
      *(undefined4 *)((int)pvVar4 + 0x70) = 0;
      *(undefined4 *)((int)pvVar4 + 0x6c) = 0;
      *(undefined4 *)((int)pvVar4 + 0x68) = 0x3f800000;
    }
    *(void **)(iVar1 + 0x78) = pvVar4;
    *(int *)((int)pvVar4 + 0x7c) = iVar1;
    puVar3 = *(undefined4 **)(iVar1 + 0x78);
    puVar3[0x1e] = 0;
  }
  *puVar3 = param_1;
  puVar3[7] = param_4;
  puVar3[8] = param_5;
  puVar3[9] = param_6;
  puVar3[6] = param_3;
  puVar3[0x1b] = param_8;
  puVar3[0x1c] = param_9;
  puVar3[0x1d] = param_10;
  puVar3[0x1a] = param_7;
  puVar3[1] = param_11;
  puVar3[3] = param_12;
  puVar3[2] = param_13;
  puVar3[4] = param_14;
  puVar3[5] = param_15;
  return;
}


// ==== CompDeriv @ 10007ed0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* private: void __thiscall cSpline::CompDeriv(struct sKey *,struct sKey *,struct sKey *) */

void __thiscall cSpline::CompDeriv(cSpline *this,sKey *param_1,sKey *param_2,sKey *param_3)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  float fVar6;
  
                    /* 0x7ed0  60  ?CompDeriv@cSpline@@AAEXPAUsKey@@00@Z */
  fVar1 = (*(float *)param_3 - *(float *)param_1) * _DAT_10011130;
  fVar2 = (*(float *)param_2 - *(float *)param_1) / fVar1;
  fVar1 = (*(float *)param_3 - *(float *)param_2) / fVar1;
  fVar3 = ABS(*(float *)(param_2 + 0xc));
  fVar4 = (fVar3 + fVar2) - fVar3 * fVar2;
  fVar2 = (fVar3 + fVar1) - fVar3 * fVar1;
  fVar3 = (_DAT_10011150 - *(float *)(param_2 + 4)) * _DAT_10011130;
  fVar6 = _DAT_10011150 - *(float *)(param_2 + 8);
  fVar5 = fVar3 * (_DAT_10011150 - *(float *)(param_2 + 0xc));
  fVar3 = (_DAT_100111a0 - (_DAT_10011150 - *(float *)(param_2 + 0xc))) * fVar3;
  fVar1 = fVar5 * (_DAT_100111a0 - fVar6) * fVar4;
  fVar4 = fVar3 * fVar6 * fVar4;
  fVar3 = fVar3 * (_DAT_100111a0 - fVar6) * fVar2;
  fVar2 = fVar5 * fVar6 * fVar2;
  FUN_10008060(*(float *)(param_1 + 0x18),*(float *)(param_2 + 0x18),*(float *)(param_3 + 0x18),
               (float *)(param_2 + 0x28),(float *)(param_2 + 0x38),fVar1,fVar4,fVar3,fVar2);
  FUN_10008060(*(float *)(param_1 + 0x1c),*(float *)(param_2 + 0x1c),*(float *)(param_3 + 0x1c),
               (float *)(param_2 + 0x2c),(float *)(param_2 + 0x3c),fVar1,fVar4,fVar3,fVar2);
  FUN_10008060(*(float *)(param_1 + 0x20),*(float *)(param_2 + 0x20),*(float *)(param_3 + 0x20),
               (float *)(param_2 + 0x30),(float *)(param_2 + 0x40),fVar1,fVar4,fVar3,fVar2);
  FUN_10008060(*(float *)(param_1 + 0x24),*(float *)(param_2 + 0x24),*(float *)(param_3 + 0x24),
               (float *)(param_2 + 0x34),(float *)(param_2 + 0x44),fVar1,fVar4,fVar3,fVar2);
  return;
}


// ==== FUN_10008060 @ 10008060 ====

void __cdecl
FUN_10008060(float param_1,float param_2,float param_3,float *param_4,float *param_5,float param_6,
            float param_7,float param_8,float param_9)

{
  *param_4 = (param_3 - param_2) * param_7 + (param_2 - param_1) * param_6;
  *param_5 = (param_3 - param_2) * param_9 + (param_2 - param_1) * param_8;
  return;
}


// ==== CompDerivFirst @ 100080a0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* private: void __thiscall cSpline::CompDerivFirst(struct sKey *,struct sKey *,struct sKey *) */

void __thiscall cSpline::CompDerivFirst(cSpline *this,sKey *param_1,sKey *param_2,sKey *param_3)

{
  float fVar1;
  float fVar2;
  
                    /* 0x80a0  61  ?CompDerivFirst@cSpline@@AAEXPAUsKey@@00@Z */
  fVar1 = (_DAT_100111a8 -
          (*(float *)param_2 - *(float *)param_1) /
          ((*(float *)param_3 - *(float *)param_1) + (*(float *)param_3 - *(float *)param_1))) +
          _DAT_10011130;
  fVar2 = _DAT_10011150 - *(float *)(param_1 + 4);
  *(float *)(param_1 + 0x38) =
       (fVar1 * (*(float *)(param_3 + 0x18) - *(float *)(param_1 + 0x18)) +
       ((*(float *)(param_2 + 0x18) - *(float *)(param_1 + 0x18)) -
       (*(float *)(param_3 + 0x18) - *(float *)(param_1 + 0x18)) * _DAT_10011130) * _DAT_100111a4) *
       fVar2;
  *(float *)(param_1 + 0x3c) =
       (fVar1 * (*(float *)(param_3 + 0x1c) - *(float *)(param_1 + 0x1c)) +
       ((*(float *)(param_2 + 0x1c) - *(float *)(param_1 + 0x1c)) -
       (*(float *)(param_3 + 0x1c) - *(float *)(param_1 + 0x1c)) * _DAT_10011130) * _DAT_100111a4) *
       fVar2;
  *(float *)(param_1 + 0x40) =
       (fVar1 * (*(float *)(param_3 + 0x20) - *(float *)(param_1 + 0x20)) +
       ((*(float *)(param_2 + 0x20) - *(float *)(param_1 + 0x20)) -
       (*(float *)(param_3 + 0x20) - *(float *)(param_1 + 0x20)) * _DAT_10011130) * _DAT_100111a4) *
       fVar2;
  *(float *)(param_1 + 0x44) =
       (fVar1 * (*(float *)(param_3 + 0x24) - *(float *)(param_1 + 0x24)) +
       ((*(float *)(param_2 + 0x24) - *(float *)(param_1 + 0x24)) -
       (*(float *)(param_3 + 0x24) - *(float *)(param_1 + 0x24)) * _DAT_10011130) * _DAT_100111a4) *
       fVar2;
  return;
}


// ==== CompDerivLast @ 10008190 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* private: void __thiscall cSpline::CompDerivLast(struct sKey *,struct sKey *,struct sKey *) */

void __thiscall cSpline::CompDerivLast(cSpline *this,sKey *param_1,sKey *param_2,sKey *param_3)

{
  float fVar1;
  float fVar2;
  
                    /* 0x8190  62  ?CompDerivLast@cSpline@@AAEXPAUsKey@@00@Z */
  fVar1 = (_DAT_100111a8 -
          (*(float *)param_3 - *(float *)param_2) /
          ((*(float *)param_3 - *(float *)param_1) + (*(float *)param_3 - *(float *)param_1))) +
          _DAT_10011130;
  fVar2 = _DAT_10011150 - *(float *)(param_3 + 4);
  *(float *)(param_3 + 0x28) =
       (fVar1 * (*(float *)(param_3 + 0x18) - *(float *)(param_1 + 0x18)) +
       ((*(float *)(param_3 + 0x18) - *(float *)(param_2 + 0x18)) -
       (*(float *)(param_3 + 0x18) - *(float *)(param_1 + 0x18)) * _DAT_10011130) * _DAT_100111a4) *
       fVar2;
  *(float *)(param_3 + 0x2c) =
       (fVar1 * (*(float *)(param_3 + 0x1c) - *(float *)(param_1 + 0x1c)) +
       ((*(float *)(param_3 + 0x1c) - *(float *)(param_2 + 0x1c)) -
       (*(float *)(param_3 + 0x1c) - *(float *)(param_1 + 0x1c)) * _DAT_10011130) * _DAT_100111a4) *
       fVar2;
  *(float *)(param_3 + 0x30) =
       (fVar1 * (*(float *)(param_3 + 0x20) - *(float *)(param_1 + 0x20)) +
       ((*(float *)(param_3 + 0x20) - *(float *)(param_2 + 0x20)) -
       (*(float *)(param_3 + 0x20) - *(float *)(param_1 + 0x20)) * _DAT_10011130) * _DAT_100111a4) *
       fVar2;
  *(float *)(param_3 + 0x34) =
       (fVar1 * (*(float *)(param_3 + 0x24) - *(float *)(param_1 + 0x24)) +
       ((*(float *)(param_3 + 0x24) - *(float *)(param_2 + 0x24)) -
       (*(float *)(param_3 + 0x24) - *(float *)(param_1 + 0x24)) * _DAT_10011130) * _DAT_100111a4) *
       fVar2;
  return;
}


// ==== CompDerivLoopFirst @ 10008280 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* private: void __thiscall cSpline::CompDerivLoopFirst(struct sKey *,struct sKey *,struct sKey
   *,float) */

void __thiscall
cSpline::CompDerivLoopFirst(cSpline *this,sKey *param_1,sKey *param_2,sKey *param_3,float param_4)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  float fVar6;
  
                    /* 0x8280  63  ?CompDerivLoopFirst@cSpline@@AAEXPAUsKey@@00M@Z */
  fVar1 = ((*(float *)param_3 - *(float *)param_1) + param_4) * _DAT_10011130;
  fVar2 = ((*(float *)param_2 - *(float *)param_1) + param_4) / fVar1;
  fVar1 = (*(float *)param_3 - *(float *)param_2) / fVar1;
  fVar3 = ABS(*(float *)(param_2 + 0xc));
  fVar4 = (fVar3 + fVar2) - fVar3 * fVar2;
  fVar2 = (fVar3 + fVar1) - fVar3 * fVar1;
  fVar3 = (_DAT_10011150 - *(float *)(param_2 + 4)) * _DAT_10011130;
  fVar6 = _DAT_10011150 - *(float *)(param_2 + 8);
  fVar5 = fVar3 * (_DAT_10011150 - *(float *)(param_2 + 0xc));
  fVar3 = (_DAT_100111a0 - (_DAT_10011150 - *(float *)(param_2 + 0xc))) * fVar3;
  fVar1 = fVar5 * (_DAT_100111a0 - fVar6) * fVar4;
  fVar4 = fVar3 * fVar6 * fVar4;
  fVar3 = fVar3 * (_DAT_100111a0 - fVar6) * fVar2;
  fVar2 = fVar5 * fVar6 * fVar2;
  FUN_10008060(*(float *)(param_1 + 0x18),*(float *)(param_2 + 0x18),*(float *)(param_3 + 0x18),
               (float *)(param_2 + 0x28),(float *)(param_2 + 0x38),fVar1,fVar4,fVar3,fVar2);
  FUN_10008060(*(float *)(param_1 + 0x1c),*(float *)(param_2 + 0x1c),*(float *)(param_3 + 0x1c),
               (float *)(param_2 + 0x2c),(float *)(param_2 + 0x3c),fVar1,fVar4,fVar3,fVar2);
  FUN_10008060(*(float *)(param_1 + 0x20),*(float *)(param_2 + 0x20),*(float *)(param_3 + 0x20),
               (float *)(param_2 + 0x30),(float *)(param_2 + 0x40),fVar1,fVar4,fVar3,fVar2);
  FUN_10008060(*(float *)(param_1 + 0x24),*(float *)(param_2 + 0x24),*(float *)(param_3 + 0x24),
               (float *)(param_2 + 0x34),(float *)(param_2 + 0x44),fVar1,fVar4,fVar3,fVar2);
  return;
}


// ==== CompDerivLoopLast @ 10008420 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* private: void __thiscall cSpline::CompDerivLoopLast(struct sKey *,struct sKey *,struct sKey
   *,float) */

void __thiscall
cSpline::CompDerivLoopLast(cSpline *this,sKey *param_1,sKey *param_2,sKey *param_3,float param_4)

{
  float fVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float fVar5;
  float fVar6;
  
                    /* 0x8420  64  ?CompDerivLoopLast@cSpline@@AAEXPAUsKey@@00M@Z */
  fVar1 = ((*(float *)param_3 - *(float *)param_1) + param_4) * _DAT_10011130;
  fVar2 = (*(float *)param_2 - *(float *)param_1) / fVar1;
  fVar1 = ((*(float *)param_3 - *(float *)param_2) + param_4) / fVar1;
  fVar3 = ABS(*(float *)(param_2 + 0xc));
  fVar4 = (fVar3 + fVar2) - fVar3 * fVar2;
  fVar2 = (fVar3 + fVar1) - fVar3 * fVar1;
  fVar3 = (_DAT_10011150 - *(float *)(param_2 + 4)) * _DAT_10011130;
  fVar6 = _DAT_10011150 - *(float *)(param_2 + 8);
  fVar5 = fVar3 * (_DAT_10011150 - *(float *)(param_2 + 0xc));
  fVar3 = (_DAT_100111a0 - (_DAT_10011150 - *(float *)(param_2 + 0xc))) * fVar3;
  fVar1 = fVar5 * (_DAT_100111a0 - fVar6) * fVar4;
  fVar4 = fVar3 * fVar6 * fVar4;
  fVar3 = fVar3 * (_DAT_100111a0 - fVar6) * fVar2;
  fVar2 = fVar5 * fVar6 * fVar2;
  FUN_10008060(*(float *)(param_1 + 0x18),*(float *)(param_2 + 0x18),*(float *)(param_3 + 0x18),
               (float *)(param_2 + 0x28),(float *)(param_2 + 0x38),fVar1,fVar4,fVar3,fVar2);
  FUN_10008060(*(float *)(param_1 + 0x1c),*(float *)(param_2 + 0x1c),*(float *)(param_3 + 0x1c),
               (float *)(param_2 + 0x2c),(float *)(param_2 + 0x3c),fVar1,fVar4,fVar3,fVar2);
  FUN_10008060(*(float *)(param_1 + 0x20),*(float *)(param_2 + 0x20),*(float *)(param_3 + 0x20),
               (float *)(param_2 + 0x30),(float *)(param_2 + 0x40),fVar1,fVar4,fVar3,fVar2);
  FUN_10008060(*(float *)(param_1 + 0x24),*(float *)(param_2 + 0x24),*(float *)(param_3 + 0x24),
               (float *)(param_2 + 0x34),(float *)(param_2 + 0x44),fVar1,fVar4,fVar3,fVar2);
  return;
}


// ==== CompDerivTwo @ 100085b0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* private: void __thiscall cSpline::CompDerivTwo(struct sKey *) */

void __thiscall cSpline::CompDerivTwo(cSpline *this,sKey *param_1)

{
  int iVar1;
  float fVar2;
  
                    /* 0x85b0  65  ?CompDerivTwo@cSpline@@AAEXPAUsKey@@@Z */
  fVar2 = _DAT_10011150;
  iVar1 = *(int *)(param_1 + 0x78);
  *(undefined4 *)(param_1 + 0x28) = 0;
  fVar2 = fVar2 - *(float *)(param_1 + 4);
  *(undefined4 *)(param_1 + 0x2c) = 0;
  *(undefined4 *)(param_1 + 0x30) = 0;
  *(undefined4 *)(param_1 + 0x34) = 0;
  *(float *)(param_1 + 0x38) = (*(float *)(iVar1 + 0x18) - *(float *)(param_1 + 0x18)) * fVar2;
  *(float *)(param_1 + 0x3c) = (*(float *)(iVar1 + 0x1c) - *(float *)(param_1 + 0x1c)) * fVar2;
  *(float *)(param_1 + 0x40) = (*(float *)(iVar1 + 0x20) - *(float *)(param_1 + 0x20)) * fVar2;
  *(float *)(param_1 + 0x44) = (*(float *)(iVar1 + 0x24) - *(float *)(param_1 + 0x24)) * fVar2;
  *(undefined4 *)(iVar1 + 0x38) = 0;
  *(undefined4 *)(iVar1 + 0x3c) = 0;
  fVar2 = _DAT_10011150 - *(float *)(iVar1 + 4);
  *(undefined4 *)(iVar1 + 0x40) = 0;
  *(undefined4 *)(iVar1 + 0x44) = 0;
  *(float *)(iVar1 + 0x28) = (*(float *)(iVar1 + 0x18) - *(float *)(param_1 + 0x18)) * fVar2;
  *(float *)(iVar1 + 0x2c) = (*(float *)(iVar1 + 0x1c) - *(float *)(param_1 + 0x1c)) * fVar2;
  *(float *)(iVar1 + 0x30) = (*(float *)(iVar1 + 0x20) - *(float *)(param_1 + 0x20)) * fVar2;
  *(float *)(iVar1 + 0x34) = (*(float *)(iVar1 + 0x24) - *(float *)(param_1 + 0x24)) * fVar2;
  return;
}


// ==== CompAB @ 10008650 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* private: void __thiscall cSpline::CompAB(struct sKey *,struct sKey *,struct sKey *) */

void __thiscall cSpline::CompAB(cSpline *this,sKey *param_1,sKey *param_2,sKey *param_3)

{
  sKey *psVar1;
  float fVar2;
  float fVar3;
  float fVar4;
  float *pfVar5;
  undefined4 *puVar6;
  float10 fVar7;
  float10 fVar8;
  float fVar9;
  float local_124;
  float local_120;
  float local_11c;
  float local_118;
  float local_114;
  float local_110;
  float local_10c;
  float local_108;
  float local_104;
  float local_100;
  float local_fc;
  float local_f8;
  float local_f4;
  float local_f0;
  float local_ec;
  float local_e8;
  float local_e4;
  float local_e0;
  float local_dc;
  float local_d8;
  float local_d4;
  float local_d0;
  float local_cc;
  float local_c8;
  float local_c4;
  float local_c0;
  float local_bc;
  float local_b8;
  float local_b4;
  float local_b0;
  float local_ac;
  float local_a8;
  float local_a4;
  float local_a0;
  float local_9c;
  float local_98;
  float local_94;
  float local_90;
  float local_8c;
  float local_88;
  float local_84;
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
  float local_20 [4];
  float local_10 [4];
  
                    /* 0x8650  59  ?CompAB@cSpline@@AAEXPAUsKey@@00@Z */
  local_9c = 0.0;
  local_80 = *(float *)(param_2 + 0x18);
  local_a0 = 0.0;
  local_a4 = 0.0;
  local_7c = *(float *)(param_2 + 0x1c);
  local_a8 = 1.0;
  local_ac = 0.0;
  local_78 = *(float *)(param_2 + 0x20);
  local_b0 = 0.0;
  psVar1 = param_2 + 0x68;
  local_74 = *(float *)(param_2 + 0x24);
  local_b4 = 0.0;
  local_b8 = 1.0;
  local_e4 = 0.0;
  local_98 = *(float *)psVar1;
  local_e8 = 0.0;
  local_ec = 0.0;
  local_94 = *(float *)(param_2 + 0x6c);
  local_f0 = 1.0;
  local_d4 = 0.0;
  local_90 = *(float *)(param_2 + 0x70);
  local_d8 = 0.0;
  local_dc = 0.0;
  local_e0 = 1.0;
  local_8c = *(float *)(param_2 + 0x74);
  local_44 = 0.0;
  local_48 = 0.0;
  local_4c = 0.0;
  local_50 = 1.0;
  local_64 = 0.0;
  local_68 = 0.0;
  local_6c = 0.0;
  local_70 = 1.0;
  local_34 = 0.0;
  local_38 = 0.0;
  local_3c = 0.0;
  local_40 = 1.0;
  local_54 = 0.0;
  local_58 = 0.0;
  local_5c = 0.0;
  local_60 = 1.0;
  local_104 = 0.0;
  local_108 = 0.0;
  local_10c = 0.0;
  local_110 = 1.0;
  local_f4 = 0.0;
  local_f8 = 0.0;
  local_fc = 0.0;
  local_100 = 1.0;
  local_120 = 1.0;
  local_bc = 0.0;
  local_c0 = 0.0;
  local_c4 = 0.0;
  local_c8 = 1.0;
  if (param_1 != (sKey *)0x0) {
    local_120 = *(float *)(param_1 + 0x18);
    local_11c = *(float *)(param_1 + 0x1c);
    local_118 = *(float *)(param_1 + 0x20);
    local_114 = *(float *)(param_1 + 0x24);
    local_110 = *(float *)(param_1 + 0x68);
    local_10c = *(float *)(param_1 + 0x6c);
    local_108 = *(float *)(param_1 + 0x70);
    local_104 = *(float *)(param_1 + 0x74);
  }
  if (param_3 != (sKey *)0x0) {
    local_c8 = *(float *)(param_3 + 0x18);
    local_c4 = *(float *)(param_3 + 0x1c);
    local_c0 = *(float *)(param_3 + 0x20);
    local_bc = *(float *)(param_3 + 0x24);
    local_100 = *(float *)(param_3 + 0x68);
    local_fc = *(float *)(param_3 + 0x6c);
    local_f8 = *(float *)(param_3 + 0x70);
    local_f4 = *(float *)(param_3 + 0x74);
  }
  if (param_1 != (sKey *)0x0) {
    if (ABS(local_80 - local_120) <= (float)_DAT_100111b0) {
      local_a8 = local_110;
      local_a4 = local_10c;
      local_a0 = local_108;
      local_9c = local_104;
      if (*(float *)psVar1 * local_110 +
          local_10c * *(float *)(param_2 + 0x6c) +
          local_108 * *(float *)(param_2 + 0x70) + local_104 * *(float *)(param_2 + 0x74) <
          (float)_DAT_10011148) {
        fVar9 = SQRT(local_104 * local_104 +
                     local_108 * local_108 + local_10c * local_10c + local_110 * local_110);
        if (fVar9 == _DAT_10011154) {
          fVar9 = _DAT_10011150;
        }
        fVar9 = (float)_DAT_10011138 / fVar9;
        local_a8 = fVar9 * local_110;
        local_a4 = -(local_10c * fVar9);
        local_a0 = -(local_108 * fVar9);
        local_9c = -(local_104 * fVar9);
      }
      local_120 = *(float *)psVar1;
      local_11c = *(float *)(param_2 + 0x6c);
      local_118 = *(float *)(param_2 + 0x70);
      local_114 = *(float *)(param_2 + 0x74);
      cQuat::Clear((cQuat *)&local_30);
      cQuat::Clear((cQuat *)&local_110);
      pfVar5 = (float *)cQuat::Inv((cQuat *)&local_a8);
      local_30 = *pfVar5;
      local_2c = pfVar5[1];
      local_28 = pfVar5[2];
      local_24 = pfVar5[3];
      pfVar5 = (float *)FUN_10009a10(local_20,&local_30,&local_120);
      local_110 = *pfVar5;
      local_10c = pfVar5[1];
      local_108 = pfVar5[2];
      local_104 = pfVar5[3];
      fVar9 = SQRT(local_10c * local_10c + local_108 * local_108 + local_104 * local_104);
      fVar7 = (float10)local_120 * (float10)local_a8 +
              (float10)local_a4 * (float10)local_11c +
              (float10)local_a0 * (float10)local_118 + (float10)local_9c * (float10)local_114;
      if (fVar7 == (float10)_DAT_10011154) {
        fVar7 = (float10)_DAT_10011140;
      }
      else {
        fVar7 = (float10)fpatan((float10)fVar9 / fVar7,(float10)1);
      }
      if (fVar9 != _DAT_10011154) {
        fVar7 = fVar7 / (float10)fVar9;
      }
      local_120 = 0.0;
      local_e0 = 0.0;
      local_11c = (float)(fVar7 * (float10)local_10c);
      local_118 = (float)(fVar7 * (float10)local_108);
      local_114 = (float)(fVar7 * (float10)local_104);
      local_dc = local_11c;
      local_d8 = local_118;
      local_d4 = local_114;
    }
    else {
      local_10c = *(float *)(param_2 + 0x1c);
      local_110 = *(float *)(param_2 + 0x18);
      local_11c = local_10c * _DAT_10011140;
      local_108 = *(float *)(param_2 + 0x20);
      local_104 = *(float *)(param_2 + 0x24);
      local_120 = 0.0;
      local_118 = local_108 * _DAT_10011140;
      local_e0 = 0.0;
      local_114 = local_104 * _DAT_10011140;
      local_dc = local_11c;
      local_d8 = local_118;
      local_d4 = local_114;
    }
  }
  if (param_3 != (sKey *)0x0) {
    if (ABS(local_c8 - local_80) <= (float)_DAT_100111b0) {
      local_b4 = local_fc;
      local_b8 = local_100;
      local_b0 = local_f8;
      local_ac = local_f4;
      if (local_f4 * local_8c + local_f8 * local_90 + local_fc * local_94 + local_100 * local_98 <
          (float)_DAT_10011148) {
        fVar9 = cQuat::Mod((cQuat *)&local_b8);
        fVar9 = (float)_DAT_10011138 / fVar9;
        local_b8 = fVar9 * local_b8;
        local_b4 = -(local_b4 * fVar9);
        local_b0 = -(local_b0 * fVar9);
        local_ac = -(local_ac * fVar9);
      }
      local_120 = local_b8;
      local_11c = local_b4;
      local_118 = local_b0;
      local_114 = local_ac;
      cQuat::Clear((cQuat *)&local_80);
      cQuat::Clear((cQuat *)&local_100);
      pfVar5 = (float *)cQuat::Inv((cQuat *)&local_98);
      local_80 = *pfVar5;
      local_7c = pfVar5[1];
      local_78 = pfVar5[2];
      local_74 = pfVar5[3];
      pfVar5 = (float *)FUN_10009a10(local_10,&local_80,&local_120);
      local_100 = *pfVar5;
      local_fc = pfVar5[1];
      local_f8 = pfVar5[2];
      local_f4 = pfVar5[3];
      fVar7 = SQRT((float10)local_fc * (float10)local_fc +
                   (float10)local_f8 * (float10)local_f8 + (float10)local_f4 * (float10)local_f4);
      fVar8 = (float10)local_120 * (float10)local_98 +
              (float10)local_94 * (float10)local_11c +
              (float10)local_90 * (float10)local_118 + (float10)local_8c * (float10)local_114;
      if (fVar8 == (float10)_DAT_10011154) {
        local_124 = 6.2831855;
      }
      else {
        fVar8 = (float10)fpatan(fVar7 / fVar8,(float10)1);
        local_124 = (float)fVar8;
      }
      if (fVar7 != (float10)_DAT_10011154) {
        local_124 = (float)((float10)local_124 / fVar7);
      }
      cQuat::Clear((cQuat *)&local_c8);
      local_ec = local_124 * local_fc;
      local_c8 = 0.0;
      local_f0 = 0.0;
      local_e8 = local_124 * local_f8;
      local_e4 = local_124 * local_f4;
      local_c4 = local_ec;
      local_c0 = local_e8;
      local_bc = local_e4;
    }
    else {
      local_11c = local_c4 * _DAT_10011140;
      local_120 = 0.0;
      local_f0 = 0.0;
      local_118 = local_c0 * _DAT_10011140;
      local_114 = local_bc * _DAT_10011140;
      local_ec = local_11c;
      local_e8 = local_118;
      local_e4 = local_114;
    }
  }
  if (param_1 == (sKey *)0x0) {
    local_e0 = local_f0;
    local_dc = local_ec;
    local_d8 = local_e8;
    local_d4 = local_e4;
  }
  if (param_3 == (sKey *)0x0) {
    local_f0 = local_e0;
    local_ec = local_dc;
    local_e8 = local_d8;
    local_e4 = local_d4;
  }
  local_124 = 1.0;
  fVar9 = _DAT_10011150;
  if ((param_1 != (sKey *)0x0) && (param_3 != (sKey *)0x0)) {
    fVar3 = (*(float *)param_3 - *(float *)param_1) * _DAT_10011130;
    fVar9 = (*(float *)param_2 - *(float *)param_1) / fVar3;
    fVar3 = (*(float *)param_3 - *(float *)param_2) / fVar3;
    fVar2 = ABS(*(float *)(param_2 + 0xc));
    fVar9 = (fVar2 + fVar9) - fVar2 * fVar9;
    local_124 = (fVar2 + fVar3) - fVar2 * fVar3;
  }
  local_cc = (_DAT_10011150 - *(float *)(param_2 + 4)) * _DAT_10011130;
  local_d0 = _DAT_10011150 - *(float *)(param_2 + 8);
  local_88 = _DAT_100111a0 - local_d0;
  local_84 = local_cc * (_DAT_10011150 - *(float *)(param_2 + 0xc));
  local_cc = (_DAT_100111a0 - (_DAT_10011150 - *(float *)(param_2 + 0xc))) * local_cc;
  fVar2 = _DAT_10011150 - local_84 * local_88 * fVar9;
  fVar9 = -(local_cc * local_d0 * fVar9);
  fVar3 = local_cc * local_88 * local_124;
  fVar4 = local_84 * local_d0 * local_124 - _DAT_10011150;
  local_4c = (local_dc * fVar3 + local_ec * fVar4) * _DAT_10011130;
  local_6c = (local_dc * fVar2 + local_ec * fVar9) * _DAT_10011130;
  local_48 = (local_d8 * fVar3 + local_e8 * fVar4) * _DAT_10011130;
  local_68 = (local_d8 * fVar2 + local_e8 * fVar9) * _DAT_10011130;
  local_44 = (local_d4 * fVar3 + local_e4 * fVar4) * _DAT_10011130;
  local_64 = (local_d4 * fVar2 + local_e4 * fVar9) * _DAT_10011130;
  local_50 = (local_e0 * fVar3 + local_f0 * fVar4) * _DAT_10011130;
  local_70 = (local_e0 * fVar2 + local_f0 * fVar9) * _DAT_10011130;
  pfVar5 = (float *)cQuat::Exp((cQuat *)&local_50);
  local_40 = *pfVar5;
  local_3c = pfVar5[1];
  local_38 = pfVar5[2];
  local_34 = pfVar5[3];
  pfVar5 = (float *)cQuat::Exp((cQuat *)&local_70);
  local_60 = *pfVar5;
  local_5c = pfVar5[1];
  local_58 = pfVar5[2];
  local_54 = pfVar5[3];
  puVar6 = (undefined4 *)FUN_10009a10(local_20,&local_98,&local_40);
  *(undefined4 *)(param_2 + 0x48) = *puVar6;
  *(undefined4 *)(param_2 + 0x4c) = puVar6[1];
  *(undefined4 *)(param_2 + 0x50) = puVar6[2];
  *(undefined4 *)(param_2 + 0x54) = puVar6[3];
  puVar6 = (undefined4 *)FUN_10009a10(local_20,&local_98,&local_60);
  *(undefined4 *)(param_2 + 0x58) = *puVar6;
  *(undefined4 *)(param_2 + 0x5c) = puVar6[1];
  *(undefined4 *)(param_2 + 0x60) = puVar6[2];
  *(undefined4 *)(param_2 + 100) = puVar6[3];
  return;
}


// ==== FUN_10009200 @ 10009200 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 __cdecl FUN_10009200(float param_1,float param_2,float param_3)

{
  float fVar1;
  float10 fVar2;
  
  fVar1 = param_2 + param_3;
  if (fVar1 == _DAT_10011154) {
    return (float10)param_1;
  }
  if (_DAT_10011150 < fVar1) {
    param_2 = param_2 / fVar1;
    param_3 = param_3 / fVar1;
  }
  fVar2 = (float10)_DAT_10011150 / (((float10)_DAT_100111a0 - (float10)param_2) - (float10)param_3);
  if (param_1 < param_2) {
    return (fVar2 / (float10)param_2) * (float10)param_1 * (float10)param_1;
  }
  if (param_1 < _DAT_10011150 - param_3) {
    return (((float10)param_1 + (float10)param_1) - (float10)param_2) * fVar2;
  }
  return (float10)_DAT_10011150 -
         (fVar2 / (float10)param_3) * ((float10)_DAT_10011150 - (float10)param_1) *
         ((float10)_DAT_10011150 - (float10)param_1);
}


// ==== InitVector @ 100092c0 ====

/* public: void __thiscall cSpline::InitVector(void) */

void __thiscall cSpline::InitVector(cSpline *this)

{
  sKey *psVar1;
  int iVar2;
  sKey *psVar3;
  sKey *psVar4;
  
                    /* 0x92c0  89  ?InitVector@cSpline@@QAEXXZ */
  psVar1 = *(sKey **)this;
  *(sKey **)(this + 4) = psVar1;
  for (iVar2 = *(int *)(psVar1 + 0x78); iVar2 != 0; iVar2 = *(int *)(iVar2 + 0x78)) {
    iVar2 = *(int *)(*(int *)(this + 4) + 0x78);
    *(int *)(this + 4) = iVar2;
  }
  if ((psVar1 != (sKey *)0x0) && (psVar3 = *(sKey **)(psVar1 + 0x78), psVar3 != (sKey *)0x0)) {
    if (*(int *)(psVar3 + 0x78) != 0) {
      psVar4 = *(sKey **)(psVar3 + 0x78);
      while (psVar4 != (sKey *)0x0) {
        CompDeriv(this,*(sKey **)(psVar3 + 0x7c),psVar3,psVar4);
        psVar3 = *(sKey **)(psVar3 + 0x78);
        psVar4 = *(sKey **)(psVar3 + 0x78);
      }
      CompDerivFirst(this,psVar1,*(sKey **)(psVar1 + 0x78),
                     *(sKey **)(*(sKey **)(psVar1 + 0x78) + 0x78));
      CompDerivLast(this,*(sKey **)(*(sKey **)(psVar3 + 0x7c) + 0x7c),*(sKey **)(psVar3 + 0x7c),
                    psVar3);
      return;
    }
    CompDerivTwo(this,psVar1);
  }
  return;
}


// ==== InitQuat @ 10009350 ====

/* public: void __thiscall cSpline::InitQuat(void) */

void __thiscall cSpline::InitQuat(cSpline *this)

{
  sKey *psVar1;
  int iVar2;
  sKey *psVar3;
  sKey *psVar4;
  
                    /* 0x9350  88  ?InitQuat@cSpline@@QAEXXZ */
  psVar1 = *(sKey **)this;
  *(sKey **)(this + 4) = psVar1;
  for (iVar2 = *(int *)(psVar1 + 0x78); iVar2 != 0; iVar2 = *(int *)(iVar2 + 0x78)) {
    iVar2 = *(int *)(*(int *)(this + 4) + 0x78);
    *(int *)(this + 4) = iVar2;
  }
  if ((psVar1 != (sKey *)0x0) && (psVar3 = *(sKey **)(psVar1 + 0x78), psVar3 != (sKey *)0x0)) {
    if (*(int *)(psVar3 + 0x78) != 0) {
      psVar4 = *(sKey **)(psVar3 + 0x78);
      while (psVar4 != (sKey *)0x0) {
        CompAB(this,*(sKey **)(psVar3 + 0x7c),psVar3,psVar4);
        psVar3 = *(sKey **)(psVar3 + 0x78);
        psVar4 = *(sKey **)(psVar3 + 0x78);
      }
      CompAB(this,(sKey *)0x0,psVar1,*(sKey **)(psVar1 + 0x78));
      CompAB(this,psVar1,*(sKey **)(this + 4),(sKey *)0x0);
      return;
    }
    CompAB(this,(sKey *)0x0,psVar1,psVar3);
    CompAB(this,psVar1,*(sKey **)(this + 4),(sKey *)0x0);
  }
  return;
}


// ==== GetFloat @ 100093e0 ====

/* public: float __thiscall cSpline::GetFloat(float) */

float __thiscall cSpline::GetFloat(cSpline *this,float param_1)

{
  float *pfVar1;
  undefined1 local_c [12];
  
                    /* 0x93e0  74  ?GetFloat@cSpline@@QAEMM@Z */
  pfVar1 = (float *)GetVector(this,(float)local_c);
  return *pfVar1;
}


// ==== GetVector @ 10009400 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: class cVector __thiscall cSpline::GetVector(float) */

void __thiscall cSpline::GetVector(cSpline *this,float param_1)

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
  float *pfVar11;
  float fVar12;
  float *pfVar13;
  float *pfVar14;
  float10 fVar15;
  float10 fVar16;
  float in_stack_00000008;
  
                    /* 0x9400  79  ?GetVector@cSpline@@QAE?AVcVector@@M@Z */
  if (in_stack_00000008 < (float)_DAT_10011148) {
    in_stack_00000008 = 0.0;
  }
  if (*(float **)this != (float *)0x0) {
    pfVar14 = *(float **)(this + 4);
    if (in_stack_00000008 < **(float **)(this + 4)) {
      pfVar14 = *(float **)this;
    }
    pfVar11 = (float *)pfVar14[0x1e];
    while ((pfVar13 = pfVar11, pfVar13 != (float *)0x0 && (*pfVar13 < in_stack_00000008))) {
      pfVar14 = pfVar13;
      pfVar11 = (float *)pfVar13[0x1e];
    }
    *(float **)(this + 4) = pfVar14;
    pfVar11 = (float *)pfVar14[0x1e];
    if ((pfVar11 != (float *)0x0) && (*pfVar14 <= in_stack_00000008)) {
      fVar15 = FUN_10009200((in_stack_00000008 - *pfVar14) / (*pfVar11 - *pfVar14),pfVar14[5],
                            pfVar11[4]);
      fVar12 = pfVar14[0x1e];
      fVar1 = (float)(fVar15 * fVar15);
      fVar16 = fVar15 * fVar15 * fVar15;
      fVar2 = (float)(((fVar16 + fVar16) - (float10)fVar1 * (float10)_DAT_100111b8) +
                     (float10)_DAT_10011150);
      fVar3 = (float)((float10)fVar1 * (float10)_DAT_100111b8 - (fVar16 + fVar16));
      fVar15 = ((float10)(float)fVar16 - ((float10)fVar1 + (float10)fVar1)) + fVar15;
      fVar16 = (float10)(float)fVar16 - (float10)fVar1;
      fVar1 = *(float *)((int)fVar12 + 0x30);
      fVar4 = *(float *)((int)fVar12 + 0x20);
      fVar5 = pfVar14[0x10];
      fVar6 = pfVar14[8];
      fVar7 = *(float *)((int)fVar12 + 0x34);
      fVar8 = *(float *)((int)fVar12 + 0x24);
      fVar9 = pfVar14[0x11];
      fVar10 = pfVar14[9];
      *(float *)param_1 =
           (float)((float10)fVar2 * (float10)pfVar14[7] +
                  fVar15 * (float10)pfVar14[0xf] +
                  (float10)fVar3 * (float10)*(float *)((int)fVar12 + 0x1c) +
                  fVar16 * (float10)*(float *)((int)fVar12 + 0x2c));
      *(float *)((int)param_1 + 4) =
           (float)((float10)fVar2 * (float10)fVar6 +
                  fVar15 * (float10)fVar5 +
                  (float10)fVar3 * (float10)fVar4 + fVar16 * (float10)fVar1);
      *(float *)((int)param_1 + 8) =
           (float)((float10)fVar2 * (float10)fVar10 +
                  fVar15 * (float10)fVar9 +
                  (float10)fVar3 * (float10)fVar8 + fVar16 * (float10)fVar7);
      return;
    }
    fVar1 = pfVar14[8];
    fVar2 = pfVar14[9];
    *(float *)param_1 = pfVar14[7];
    *(float *)((int)param_1 + 4) = fVar1;
    *(float *)((int)param_1 + 8) = fVar2;
    return;
  }
  *(undefined4 *)param_1 = 0;
  *(undefined4 *)((int)param_1 + 4) = 0;
  *(undefined4 *)((int)param_1 + 8) = 0;
  return;
}


// ==== GetQuat @ 100095c0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */
/* public: class cQuat __thiscall cSpline::GetQuat(float) */

void __thiscall cSpline::GetQuat(cSpline *this,float param_1)

{
  float fVar1;
  double dVar2;
  float *pfVar3;
  float fVar4;
  float fVar5;
  float fVar6;
  float fVar7;
  undefined4 uVar8;
  undefined4 uVar9;
  undefined4 uVar10;
  float fVar11;
  float *pfVar12;
  undefined4 *puVar13;
  float *pfVar14;
  float10 fVar15;
  float10 fVar16;
  float10 fVar17;
  float10 fVar18;
  float fVar19;
  float in_stack_00000008;
  float local_28;
  float local_24;
  float local_20;
  float local_1c;
  float local_18;
  float local_14;
  float local_10;
  float local_c;
  
                    /* 0x95c0  78  ?GetQuat@cSpline@@QAE?AVcQuat@@M@Z */
  local_c = 0.0;
  local_10 = 0.0;
  local_14 = 0.0;
  local_18 = 1.0;
  if (in_stack_00000008 < (float)_DAT_10011148) {
    *(undefined4 *)param_1 = 0x3f800000;
    *(undefined4 *)((int)param_1 + 4) = 0;
    *(undefined4 *)((int)param_1 + 8) = 0;
    *(undefined4 *)((int)param_1 + 0xc) = 0;
    return;
  }
  if (*(float **)this != (float *)0x0) {
    pfVar14 = *(float **)(this + 4);
    if (in_stack_00000008 < **(float **)(this + 4)) {
      pfVar14 = *(float **)this;
    }
    pfVar3 = (float *)pfVar14[0x1e];
    while ((pfVar12 = pfVar3, pfVar12 != (float *)0x0 && (*pfVar12 < in_stack_00000008))) {
      pfVar14 = pfVar12;
      pfVar3 = (float *)pfVar12[0x1e];
    }
    *(float **)(this + 4) = pfVar14;
    pfVar3 = (float *)pfVar14[0x1e];
    if ((pfVar3 != (float *)0x0) && (*pfVar14 <= in_stack_00000008)) {
      fVar15 = FUN_10009200((in_stack_00000008 - *pfVar14) / (*pfVar3 - *pfVar14),pfVar14[5],
                            pfVar3[4]);
      fVar1 = (float)fVar15;
      local_28 = pfVar14[0x1a];
      local_24 = pfVar14[0x1b];
      local_20 = pfVar14[0x1c];
      local_1c = pfVar14[0x1d];
      fVar19 = pfVar14[0x1e];
      fVar7 = *(float *)((int)fVar19 + 0x18) - pfVar14[6];
      fVar4 = *(float *)((int)fVar19 + 0x68);
      fVar5 = *(float *)((int)fVar19 + 0x6c);
      fVar11 = fVar7 * (float)_DAT_100111c0;
      fVar6 = *(float *)((int)fVar19 + 0x70);
      fVar19 = *(float *)((int)fVar19 + 0x74);
      if (fVar7 <= _DAT_10011154) {
        fVar15 = FUN_1000a0bf((double)fVar11);
      }
      else {
        fVar15 = FUN_1000a18e((double)fVar11);
      }
      if ((float)_DAT_10011160 <=
          (float)_DAT_10011138 -
          ABS(fVar4 * local_28 + fVar19 * local_1c + fVar6 * local_20 + fVar5 * local_24)) {
        fVar16 = (float10)FUN_10009b10();
        fVar18 = (float10)fsin(fVar16);
        fVar7 = (float)((float10)fVar1 * ((float10)(float)fVar15 * (float10)_DAT_10011158 + fVar16))
        ;
        fVar16 = (float10)fsin(fVar16 - (float10)fVar7);
        fVar16 = fVar16 / (float10)(double)fVar18;
        fVar17 = (float10)fsin((float10)fVar7);
        fVar17 = fVar17 / (float10)(double)fVar18;
      }
      else {
        fVar16 = (float10)_DAT_10011138 - (float10)fVar1;
        fVar17 = (float10)fVar1;
      }
      local_14 = (float)((float10)local_24 * fVar16 + (float10)fVar5 * fVar17);
      local_10 = (float)((float10)local_20 * fVar16 + (float10)fVar6 * fVar17);
      local_c = (float)((float10)local_1c * fVar16 + (float10)fVar19 * fVar17);
      local_18 = (float)((float10)local_28 * fVar16 + (float10)fVar4 * fVar17);
      fVar19 = pfVar14[0x1e];
      fVar4 = *(float *)((int)fVar19 + 0x48);
      fVar5 = *(float *)((int)fVar19 + 0x4c);
      fVar6 = *(float *)((int)fVar19 + 0x50);
      fVar7 = *(float *)((int)fVar19 + 0x54);
      fVar19 = cQuat::DotUnit((cQuat *)(pfVar14 + 0x16),*(float *)((int)fVar19 + 0x48),
                              *(undefined4 *)((int)fVar19 + 0x4c),
                              *(undefined4 *)((int)fVar19 + 0x50),
                              *(undefined4 *)((int)fVar19 + 0x54));
      if ((float)_DAT_10011160 <= (float)_DAT_10011138 - ABS(fVar19)) {
        fVar16 = (float10)FUN_10009b10();
        fVar18 = (float10)fsin(fVar16);
        dVar2 = (double)((float10)fVar1 * ((float10)(float)fVar15 * (float10)_DAT_10011158 + fVar16)
                        );
        fVar15 = (float10)fsin(fVar16 - (float10)dVar2);
        fVar19 = (float)(fVar15 / (float10)(float)fVar18);
        fVar15 = (float10)fsin((float10)dVar2);
        fVar15 = fVar15 / (float10)(float)fVar18;
      }
      else {
        fVar19 = (float)_DAT_10011138 - fVar1;
        fVar15 = (float10)fVar1;
      }
      cQuat::Clear((cQuat *)&local_28);
      fVar11 = (float)fVar15;
      local_24 = fVar5 * fVar11 + pfVar14[0x17] * fVar19;
      local_20 = fVar6 * fVar11 + pfVar14[0x18] * fVar19;
      local_1c = fVar7 * fVar11 + pfVar14[0x19] * fVar19;
      local_28 = pfVar14[0x16] * fVar19 + fVar4 * fVar11;
      puVar13 = (undefined4 *)
                cQuat::SlerpLong((cQuat *)&local_18,&local_28,local_28,local_24,local_20,local_1c,
                                 ((_DAT_10011150 - fVar1) + (_DAT_10011150 - fVar1)) * fVar1,0);
      uVar8 = puVar13[1];
      uVar9 = puVar13[2];
      uVar10 = puVar13[3];
      *(undefined4 *)param_1 = *puVar13;
      *(undefined4 *)((int)param_1 + 4) = uVar8;
      *(undefined4 *)((int)param_1 + 8) = uVar9;
      *(undefined4 *)((int)param_1 + 0xc) = uVar10;
      return;
    }
    *(float *)param_1 = pfVar14[0x1a];
    *(float *)((int)param_1 + 4) = pfVar14[0x1b];
    *(float *)((int)param_1 + 8) = pfVar14[0x1c];
    *(float *)((int)param_1 + 0xc) = pfVar14[0x1d];
    return;
  }
  *(undefined4 *)param_1 = 0x3f800000;
  *(undefined4 *)((int)param_1 + 4) = 0;
  *(undefined4 *)((int)param_1 + 8) = 0;
  *(undefined4 *)((int)param_1 + 0xc) = 0;
  return;
}


// ==== FUN_10009a10 @ 10009a10 ====

void __cdecl FUN_10009a10(float *param_1,float *param_2,float *param_3)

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
  float fVar13;
  float fVar14;
  float fVar15;
  float fVar16;
  float fVar17;
  float fVar18;
  float fVar19;
  float fVar20;
  float fVar21;
  float fVar22;
  float fVar23;
  float fVar24;
  
  fVar1 = param_2[2];
  fVar2 = param_3[3];
  fVar3 = *param_2;
  fVar4 = param_3[1];
  fVar5 = param_2[1];
  fVar6 = *param_3;
  fVar7 = param_2[3];
  fVar8 = param_3[2];
  fVar9 = param_2[3];
  fVar10 = param_3[1];
  fVar11 = *param_2;
  fVar12 = param_3[2];
  fVar13 = param_2[2];
  fVar14 = *param_3;
  fVar15 = param_2[1];
  fVar16 = param_3[3];
  fVar17 = param_2[1];
  fVar18 = param_3[2];
  fVar19 = *param_2;
  fVar20 = param_3[3];
  fVar21 = param_2[3];
  fVar22 = *param_3;
  fVar23 = param_2[2];
  fVar24 = param_3[1];
  *param_1 = ((*param_2 * *param_3 - param_2[1] * param_3[1]) - param_2[2] * param_3[2]) -
             param_2[3] * param_3[3];
  param_1[1] = (fVar5 * fVar6 + fVar3 * fVar4 + fVar1 * fVar2) - fVar7 * fVar8;
  param_1[2] = (fVar13 * fVar14 + fVar11 * fVar12 + fVar9 * fVar10) - fVar15 * fVar16;
  param_1[3] = (fVar21 * fVar22 + fVar19 * fVar20 + fVar17 * fVar18) - fVar23 * fVar24;
  return;
}


// ==== FUN_10009ac0 @ 10009ac0 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_10009ac0(void)

{
  void *extraout_ECX;
  
  FUN_10009ad8();
  _DAT_10014f7c = FUN_1000a456();
  FUN_1000a406(extraout_ECX);
  return;
}


// ==== FUN_10009ad8 @ 10009ad8 ====

void FUN_10009ad8(void)

{
  PTR_LAB_10014138 = &LAB_1000a4d9;
  PTR_LAB_10014134 = __cfltcvt;
  PTR_LAB_1001413c = __fassign;
  PTR_LAB_10014140 = FUN_1000a47f;
  PTR_LAB_10014144 = &LAB_1000a527;
  PTR_LAB_10014148 = __cfltcvt;
  return;
}


// ==== FUN_10009b10 @ 10009b10 ====

void FUN_10009b10(void)

{
  float10 in_ST0;
  double dVar1;
  
  dVar1 = (double)in_ST0;
  FUN_1000ab68(SUB84(dVar1,0),(uint)((ulonglong)dVar1 >> 0x20));
  FUN_10009b2d(SUB84(dVar1,0),(uint)((ulonglong)dVar1 >> 0x20));
  return;
}


// ==== FUN_10009b2d @ 10009b2d ====

void __cdecl FUN_10009b2d(int param_1,uint param_2)

{
  uint in_EAX;
  bool in_ZF;
  ushort in_FPUControlWord;
  float10 in_ST0;
  float10 extraout_ST0;
  undefined4 unaff_retaddr;
  
  if (in_ZF) {
    if (((in_EAX & 0xfffff) != 0) || (param_1 != 0)) {
      FUN_1000ab0c();
    }
LAB_10009bbc:
    if (DAT_10014f78 == 0) {
      __startOneArgErrorHandling(&DAT_10014110,0xd,in_FPUControlWord,unaff_retaddr,param_1,param_2);
      return;
    }
  }
  else {
    if (in_FPUControlWord != 0x27f) {
      in_EAX = FUN_1000aaf5();
      in_ST0 = extraout_ST0;
    }
    if (in_EAX < 0x3ff00000) {
      fpatan(SQRT(((float10)1 - in_ST0) * ((float10)1 + in_ST0)),in_ST0);
    }
    else if ((0x3ff00000 < in_EAX) || ((param_2 & 0xfffff) != 0 || param_1 != 0)) goto LAB_10009bbc;
    if (DAT_10014f78 == 0) {
      __math_exit(&DAT_10014110,0xd,unaff_retaddr,param_1,param_2);
      return;
    }
  }
  return;
}


// ==== FUN_10009bdb @ 10009bdb ====

void FUN_10009bdb(undefined *UNRECOVERED_JUMPTABLE)

{
  ExceptionList = *(void **)ExceptionList;
                    /* WARNING: Could not recover jumptable at 0x10009c06. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10009c0f @ 10009c0f ====

void FUN_10009c0f(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x10009c14. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10009c16 @ 10009c16 ====

void FUN_10009c16(undefined4 param_1,undefined *UNRECOVERED_JUMPTABLE)

{
  LOCK();
  UNLOCK();
                    /* WARNING: Could not recover jumptable at 0x10009c1b. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  (*(code *)UNRECOVERED_JUMPTABLE)();
  return;
}


// ==== FUN_10009c1d @ 10009c1d ====

void FUN_10009c1d(PVOID param_1,PEXCEPTION_RECORD param_2)

{
  void *pvVar1;
  
  pvVar1 = ExceptionList;
  RtlUnwind(param_1,(PVOID)0x10009c45,param_2,(PVOID)0x0);
  param_2->ExceptionFlags = param_2->ExceptionFlags & 0xfffffffd;
  *(void **)pvVar1 = ExceptionList;
  ExceptionList = pvVar1;
  return;
}


// ==== FUN_10009c6c @ 10009c6c ====

undefined4 __cdecl
FUN_10009c6c(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4)

{
  int *in_EAX;
  undefined4 uVar1;
  
  uVar1 = FUN_1000ac6c(param_1,param_2,param_3,param_4,in_EAX,0,(PVOID)0x0,'\0');
  return uVar1;
}


// ==== FUN_10009ca2 @ 10009ca2 ====

undefined4 __cdecl
FUN_10009ca2(undefined4 param_1,undefined4 param_2,undefined4 param_3,int param_4,int param_5)

{
  undefined4 uVar1;
  void *local_18;
  code *local_14;
  undefined4 local_10;
  undefined4 local_c;
  int local_8;
  
  local_10 = param_2;
  local_14 = FUN_10009cf6;
  local_8 = param_4 + 1;
  local_c = param_1;
  local_18 = ExceptionList;
  ExceptionList = &local_18;
  uVar1 = __CallSettingFrame_12(param_3,param_1,param_5);
  ExceptionList = local_18;
  return uVar1;
}


// ==== FUN_10009cf6 @ 10009cf6 ====

void __cdecl FUN_10009cf6(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3)

{
  FUN_1000ac6c(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),param_2,'\0');
  return;
}


// ==== FUN_10009d1b @ 10009d1b ====

undefined4 __cdecl
FUN_10009d1b(undefined4 *param_1,undefined4 param_2,undefined4 param_3,undefined4 param_4,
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
  local_28 = FUN_10009dd1;
  local_24 = param_5;
  local_20 = param_2;
  local_1c = param_6;
  local_18 = param_7;
  local_8 = 0;
  local_14 = 0x10009da3;
  local_2c = ExceptionList;
  ExceptionList = &local_2c;
  local_34 = param_1;
  local_30 = param_3;
  ppuVar3 = &local_34;
  uVar2 = *param_1;
  pDVar1 = FUN_1000b541();
  (*(code *)pDVar1[0x1a])(uVar2,ppuVar3);
  if (local_8 != 0) {
    *local_2c = *(undefined4 *)ExceptionList;
  }
  ExceptionList = local_2c;
  return 0;
}


// ==== FUN_10009dd1 @ 10009dd1 ====

undefined4 __cdecl FUN_10009dd1(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3)

{
  undefined4 uVar1;
  
  if ((param_1->ExceptionFlags & 0x66) != 0) {
    *(undefined4 *)((int)param_2 + 0x24) = 1;
    return 1;
  }
  FUN_1000ac6c(param_1,*(PVOID *)((int)param_2 + 0xc),param_3,0,*(int **)((int)param_2 + 8),
               *(int *)((int)param_2 + 0x10),*(PVOID *)((int)param_2 + 0x14),'\x01');
  if (*(int *)((int)param_2 + 0x24) == 0) {
    FUN_10009c1d(param_2,param_1);
  }
                    /* WARNING: Could not recover jumptable at 0x10009e3b. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  uVar1 = (**(code **)((int)param_2 + 0x18))();
  return uVar1;
}


// ==== FUN_10009e46 @ 10009e46 ====

int __cdecl FUN_10009e46(int param_1,int param_2,int param_3,uint *param_4,uint *param_5)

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
      FUN_1000b6a9();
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
    FUN_1000b6a9();
  }
  return iVar1 + uVar5 * 0x14;
}


// ==== __global_unwind2 @ 10009ec4 ====

/* Library Function - Single Match
    __global_unwind2
   
   Library: Visual Studio */

void __cdecl __global_unwind2(PVOID param_1)

{
  RtlUnwind(param_1,(PVOID)0x10009edc,(PEXCEPTION_RECORD)0x0,(PVOID)0x0);
  return;
}


// ==== __local_unwind2 @ 10009f06 ====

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
  puStack_18 = &LAB_10009ee4;
  pvStack_1c = ExceptionList;
  ExceptionList = &pvStack_1c;
  while( true ) {
    iVar1 = *(int *)(param_1 + 8);
    iVar2 = *(int *)(param_1 + 0xc);
    if ((iVar2 == -1) || (iVar2 == param_2)) break;
    local_14 = *(undefined4 *)(iVar1 + iVar2 * 0xc);
    *(undefined4 *)(param_1 + 0xc) = local_14;
    if (*(int *)(iVar1 + 4 + iVar2 * 0xc) == 0) {
      FUN_10009f9a();
      (**(code **)(iVar1 + 8 + iVar2 * 0xc))();
    }
  }
  ExceptionList = pvStack_1c;
  return;
}


// ==== __abnormal_termination @ 10009f6e ====

/* Library Function - Single Match
    __abnormal_termination
   
   Library: Visual Studio */

int __cdecl __abnormal_termination(void)

{
  int iVar1;
  
  iVar1 = 0;
  if ((*(undefined1 **)((int)ExceptionList + 4) == &LAB_10009ee4) &&
     (*(int *)((int)ExceptionList + 8) == *(int *)(*(int *)((int)ExceptionList + 0xc) + 0xc))) {
    iVar1 = 1;
  }
  return iVar1;
}


// ==== __NLG_Notify1 @ 10009f91 ====

/* Library Function - Single Match
    __NLG_Notify1
   
   Libraries: Visual Studio 2017 Debug, Visual Studio 2017 Release, Visual Studio 2019 Debug, Visual
   Studio 2019 Release */

void __fastcall __NLG_Notify1(undefined4 param_1)

{
  undefined4 in_EAX;
  undefined4 unaff_EBP;
  
  DAT_10014120 = param_1;
  DAT_1001411c = in_EAX;
  DAT_10014124 = unaff_EBP;
  return;
}


// ==== FUN_10009f9a @ 10009f9a ====

void FUN_10009f9a(void)

{
  undefined4 in_EAX;
  int unaff_EBP;
  
  DAT_10014120 = *(undefined4 *)(unaff_EBP + 8);
  DAT_1001411c = in_EAX;
  DAT_10014124 = unaff_EBP;
  return;
}


// ==== FUN_10009fb2 @ 10009fb2 ====

void __cdecl FUN_10009fb2(LPVOID param_1)

{
  FUN_1000b6ff(param_1);
  return;
}


// ==== FUN_10009fbd @ 10009fbd ====

void FUN_10009fbd(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100111c8;
  puStack_10 = &LAB_1000b750;
  local_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &local_14;
  while( true ) {
    param_3 = param_3 + -1;
    if (param_3 < 0) break;
    (*(code *)param_4)();
  }
  local_8 = 0xffffffff;
  FUN_1000a025();
  ExceptionList = local_14;
  return;
}


// ==== FUN_1000a025 @ 1000a025 ====

void FUN_1000a025(void)

{
  int unaff_EBP;
  
  if (*(int *)(unaff_EBP + -0x1c) == 0) {
    FUN_1000a03d(*(undefined4 *)(unaff_EBP + 8),*(undefined4 *)(unaff_EBP + 0xc),
                 *(int *)(unaff_EBP + 0x10),*(undefined **)(unaff_EBP + 0x14));
  }
  return;
}


// ==== FUN_1000a03d @ 1000a03d ====

void FUN_1000a03d(undefined4 param_1,undefined4 param_2,int param_3,undefined *param_4)

{
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100111d8;
  puStack_10 = &LAB_1000b750;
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


// ==== FUN_1000a09b @ 1000a09b ====

undefined4 __cdecl FUN_1000a09b(undefined4 *param_1)

{
  undefined4 uVar1;
  
  if (*(int *)*param_1 != -0x1f928c9d) {
    return 0;
  }
  uVar1 = FUN_1000b648();
  return uVar1;
}


// ==== operator_new @ 1000a0b1 ====

/* Library Function - Single Match
    void * __cdecl operator new(unsigned int)
   
   Library: Visual Studio 2003 Release */

void * __cdecl operator_new(uint param_1)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(param_1,1);
  return pvVar1;
}


// ==== FUN_1000a0bf @ 1000a0bf ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 __cdecl FUN_1000a0bf(double param_1)

{
  double dVar1;
  uint uVar2;
  int iVar3;
  float10 fVar4;
  uint uVar5;
  
  uVar2 = FUN_1000c0df();
  if ((param_1._6_2_ & 0x7ff0) == 0x7ff0) {
    iVar3 = FUN_1000bfa7(SUB84(param_1,0),(uint)((ulonglong)param_1 >> 0x20));
    if (0 < iVar3) {
      if (iVar3 < 3) {
        FUN_1000c0df();
        return (float10)param_1;
      }
      if (iVar3 == 3) {
        fVar4 = FUN_1000b8b4(0xc,param_1);
        return fVar4;
      }
    }
    dVar1 = param_1 + _DAT_10011138;
    uVar5 = 8;
  }
  else {
    fVar4 = __frnd(param_1);
    dVar1 = (double)fVar4;
    if ((dVar1 == param_1) || ((uVar2 & 0x20) != 0)) {
      FUN_1000c0df();
      return (float10)dVar1;
    }
    uVar5 = 0x10;
  }
  fVar4 = FUN_1000b908(uVar5,0xc,param_1,dVar1,uVar2);
  return fVar4;
}


// ==== FUN_1000a18e @ 1000a18e ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 __cdecl FUN_1000a18e(double param_1)

{
  double dVar1;
  uint uVar2;
  int iVar3;
  float10 fVar4;
  uint uVar5;
  
  uVar2 = FUN_1000c0df();
  if ((param_1._6_2_ & 0x7ff0) == 0x7ff0) {
    iVar3 = FUN_1000bfa7(SUB84(param_1,0),(uint)((ulonglong)param_1 >> 0x20));
    if (0 < iVar3) {
      if (iVar3 < 3) {
        FUN_1000c0df();
        return (float10)param_1;
      }
      if (iVar3 == 3) {
        fVar4 = FUN_1000b8b4(0xb,param_1);
        return fVar4;
      }
    }
    dVar1 = param_1 + _DAT_10011138;
    uVar5 = 8;
  }
  else {
    fVar4 = __frnd(param_1);
    dVar1 = (double)fVar4;
    if ((dVar1 == param_1) || ((uVar2 & 0x20) != 0)) {
      FUN_1000c0df();
      return (float10)dVar1;
    }
    uVar5 = 0x10;
  }
  fVar4 = FUN_1000b908(uVar5,0xb,param_1,dVar1,uVar2);
  return fVar4;
}


// ==== FUN_1000a25d @ 1000a25d ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_1000a25d(undefined4 param_1,int param_2)

{
  int iVar1;
  undefined4 uVar2;
  
  if (param_2 == 1) {
    DAT_10014f98 = GetVersion();
    iVar1 = FUN_1000c8be(1);
    if (iVar1 != 0) {
      _DAT_10014fa4 = DAT_10014f98 >> 8 & 0xff;
      _DAT_10014fa0 = DAT_10014f98 & 0xff;
      DAT_10014f98 = DAT_10014f98 >> 0x10;
      _DAT_10014f9c = _DAT_10014fa0 * 0x100 + _DAT_10014fa4;
      iVar1 = FUN_1000b4bc();
      if (iVar1 != 0) {
        DAT_10015674 = GetCommandLineA();
        DAT_10014f84 = FUN_1000c78c();
        FUN_1000c276();
        FUN_1000c53f();
        FUN_1000c486();
        FUN_1000c158();
        DAT_10014f80 = DAT_10014f80 + 1;
        goto LAB_1000a330;
      }
      FUN_1000c8fa();
    }
LAB_1000a2bd:
    uVar2 = 0;
  }
  else {
    if (param_2 == 0) {
      if (DAT_10014f80 < 1) goto LAB_1000a2bd;
      DAT_10014f80 = DAT_10014f80 + -1;
      if (DAT_10014fd0 == 0) {
        FUN_1000c196();
      }
      FUN_1000c432();
      FUN_1000b510();
      FUN_1000c8fa();
    }
    else if (param_2 == 3) {
      FUN_1000b5a8((LPVOID)0x0);
    }
LAB_1000a330:
    uVar2 = 1;
  }
  return uVar2;
}


// ==== entry @ 1000a336 ====

int entry(undefined4 param_1,int param_2,undefined4 param_3)

{
  int iVar1;
  int iVar2;
  int iVar3;
  
  iVar1 = param_2;
  iVar2 = DAT_10014f80;
  if (param_2 != 0) {
    if ((param_2 != 1) && (param_2 != 2)) goto LAB_1000a37e;
    if ((DAT_10015678 != (code *)0x0) &&
       (iVar2 = (*DAT_10015678)(param_1,param_2,param_3), iVar2 == 0)) {
      return 0;
    }
    iVar2 = FUN_1000a25d(param_1,param_2);
  }
  if (iVar2 == 0) {
    return 0;
  }
LAB_1000a37e:
  iVar2 = FUN_1000c96f();
  if (param_2 == 1) {
    if (iVar2 != 0) {
      return iVar2;
    }
    FUN_1000a25d(param_1,0);
  }
  if ((param_2 != 0) && (param_2 != 3)) {
    return iVar2;
  }
  iVar3 = FUN_1000a25d(param_1,param_2);
  param_2 = iVar2;
  if (iVar3 == 0) {
    param_2 = 0;
  }
  if (param_2 != 0) {
    if (DAT_10015678 != (code *)0x0) {
      iVar2 = (*DAT_10015678)(param_1,iVar1,param_3);
      return iVar2;
    }
    return param_2;
  }
  return 0;
}


// ==== __amsg_exit @ 1000a3d3 ====

/* Library Function - Single Match
    __amsg_exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __amsg_exit(int param_1)

{
  if ((DAT_10014f8c == 1) || ((DAT_10014f8c == 0 && (DAT_10014f90 == 1)))) {
    FUN_1000c975();
  }
  FUN_1000c9ae(param_1);
  (*(code *)PTR___exit_10014130)(0xff);
  return;
}


// ==== FUN_1000a406 @ 1000a406 ====

void __fastcall FUN_1000a406(void *param_1)

{
  FUN_1000cb36(param_1,0x10000,0x30000);
  return;
}


// ==== FUN_1000a418 @ 1000a418 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 FUN_1000a418(void)

{
  if (_DAT_10011138 < _DAT_100111e8 - (_DAT_100111e8 / _DAT_100111f0) * _DAT_100111f0) {
    return 1;
  }
  return 0;
}


// ==== FUN_1000a456 @ 1000a456 ====

void FUN_1000a456(void)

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
  FUN_1000a418();
  return;
}


// ==== FUN_1000a47f @ 1000a47f ====

void __cdecl FUN_1000a47f(char *param_1)

{
  char cVar1;
  char cVar2;
  undefined *this;
  uint uVar3;
  undefined *puVar4;
  
  this = (undefined *)(int)*param_1;
  uVar3 = FUN_1000ccdc((uint)this);
  if (uVar3 != 0x65) {
    do {
      param_1 = param_1 + 1;
      if (DAT_10014368 < 2) {
        uVar3 = (byte)PTR_DAT_10014374[*param_1 * 2] & 4;
        this = PTR_DAT_10014374;
      }
      else {
        puVar4 = (undefined *)0x4;
        uVar3 = FUN_1000cc67(this,(int)*param_1,4);
        this = puVar4;
      }
    } while (uVar3 != 0);
  }
  cVar2 = *param_1;
  *param_1 = DAT_1001436c;
  do {
    param_1 = param_1 + 1;
    cVar1 = *param_1;
    *param_1 = cVar2;
    cVar2 = cVar1;
  } while (*param_1 != '\0');
  return;
}


// ==== __fassign @ 1000a53f ====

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
    FUN_1000d1a8(in_ECX,(uint *)&local_c,(byte *)number);
    *(void **)argument = local_c;
    *(void **)(argument + 4) = local_8;
    return;
  }
  FUN_1000d1d5(in_ECX,(uint *)&number,(byte *)number);
  *(char **)argument = number;
  return;
}


// ==== FUN_1000a57d @ 1000a57d ====

undefined1 * __cdecl FUN_1000a57d(undefined8 *param_1,undefined1 *param_2,int param_3,int param_4)

{
  uint local_2c [6];
  int local_14 [4];
  
  FUN_1000d279((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),local_14,local_2c);
  FUN_1000d202(param_2 + (uint)(0 < param_3) + (uint)(local_14[0] == 0x2d),param_3 + 1,(int)local_14
              );
  FUN_1000a5de(param_2,param_3,param_4,local_14,'\0');
  return param_2;
}


// ==== FUN_1000a5de @ 1000a5de ====

undefined1 * __cdecl
FUN_1000a5de(undefined1 *param_1,int param_2,int param_3,int *param_4,char param_5)

{
  undefined1 *puVar1;
  undefined1 *puVar2;
  uint *puVar3;
  int iVar4;
  
  if (param_5 != '\0') {
    FUN_1000a880(param_1 + (*param_4 == 0x2d),(uint)(0 < param_2));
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
    *puVar2 = DAT_1001436c;
  }
  puVar3 = FUN_1000d390((uint *)(puVar2 + param_2 + (uint)(param_5 == '\0')),(uint *)"e+000");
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


// ==== FUN_1000a6a0 @ 1000a6a0 ====

char * __cdecl FUN_1000a6a0(undefined8 *param_1,char *param_2,size_t param_3)

{
  uint local_2c [6];
  int local_14;
  int local_10;
  
  FUN_1000d279((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),&local_14,local_2c);
  FUN_1000d202(param_2 + (local_14 == 0x2d),local_10 + param_3,(int)&local_14);
  FUN_1000a6f5(param_2,param_3,&local_14,'\0');
  return param_2;
}


// ==== FUN_1000a6f5 @ 1000a6f5 ====

char * __cdecl FUN_1000a6f5(char *param_1,size_t param_2,int *param_3,char param_4)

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
    FUN_1000a880(pcVar3,1);
    *pcVar3 = '0';
    pcVar3 = pcVar3 + 1;
  }
  else {
    pcVar3 = pcVar3 + param_3[1];
  }
  if (0 < (int)param_2) {
    FUN_1000a880(pcVar3,1);
    *pcVar3 = DAT_1001436c;
    iVar1 = param_3[1];
    if (iVar1 < 0) {
      if ((param_4 != '\0') || (-iVar1 <= (int)param_2)) {
        param_2 = -iVar1;
      }
      FUN_1000a880(pcVar3 + 1,param_2);
      _memset(pcVar3 + 1,0x30,param_2);
    }
  }
  return param_1;
}


// ==== FUN_1000a79c @ 1000a79c ====

void __cdecl FUN_1000a79c(undefined8 *param_1,char *param_2,size_t param_3,int param_4)

{
  int iVar1;
  char *pcVar2;
  char *pcVar3;
  uint local_2c [6];
  int local_14;
  int local_10;
  
  FUN_1000d279((int)*param_1,(int)((ulonglong)*param_1 >> 0x20),&local_14,local_2c);
  iVar1 = local_10 + -1;
  FUN_1000d202(param_2 + (local_14 == 0x2d),param_3,(int)&local_14);
  local_10 = local_10 + -1;
  if ((local_10 < -4) || ((int)param_3 <= local_10)) {
    FUN_1000a5de(param_2,param_3,param_4,&local_14,'\x01');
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
    FUN_1000a6f5(param_2,param_3,&local_14,'\x01');
  }
  return;
}


// ==== __cfltcvt @ 1000a82f ====

/* Library Function - Single Match
    __cfltcvt
   
   Library: Visual Studio 2003 Release */

errno_t __cdecl
__cfltcvt(double *arg,char *buffer,size_t sizeInBytes,int format,int precision,int caps)

{
  char *pcVar1;
  undefined1 *puVar2;
  
  if ((sizeInBytes == 0x65) || (sizeInBytes == 0x45)) {
    puVar2 = FUN_1000a57d(arg,buffer,format,precision);
  }
  else {
    if (sizeInBytes == 0x66) {
      pcVar1 = FUN_1000a6a0(arg,buffer,format);
      return (errno_t)pcVar1;
    }
    puVar2 = (undefined1 *)FUN_1000a79c(arg,buffer,format,precision);
  }
  return (errno_t)puVar2;
}


// ==== FUN_1000a880 @ 1000a880 ====

void __cdecl FUN_1000a880(char *param_1,int param_2)

{
  size_t sVar1;
  
  if (param_2 != 0) {
    sVar1 = _strlen(param_1);
    FUN_1000d4e0((undefined4 *)(param_1 + param_2),(undefined4 *)param_1,sVar1 + 1);
  }
  return;
}


// ==== FUN_1000aa80 @ 1000aa80 ====

float10 __fastcall
FUN_1000aa80(undefined4 param_1,uint param_2,undefined2 param_3,undefined4 param_4,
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
  FUN_1000d8a4(param_2,&local_24,&param_3);
  return (float10)dStack_c;
}


// ==== __startOneArgErrorHandling @ 1000aa97 ====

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
  FUN_1000d8a4(param_2,&local_24,&param_3);
  return (float10)local_c;
}


// ==== FUN_1000aaf5 @ 1000aaf5 ====

void FUN_1000aaf5(void)

{
  return;
}


// ==== FUN_1000ab0c @ 1000ab0c ====

undefined4 FUN_1000ab0c(void)

{
  uint in_EAX;
  
  if ((in_EAX & 0x80000) != 0) {
    return 7;
  }
  return 1;
}


// ==== FUN_1000ab68 @ 1000ab68 ====

uint __cdecl FUN_1000ab68(undefined4 param_1,uint param_2)

{
  if ((param_2 & 0x7ff00000) != 0x7ff00000) {
    return param_2 & 0x7ff00000;
  }
  return param_2;
}


// ==== __math_exit @ 1000ab8b ====

/* Library Function - Single Match
    __math_exit
   
   Library: Visual Studio */

void __fastcall
__math_exit(undefined4 param_1,uint param_2,undefined4 param_3,undefined4 param_4,undefined4 param_5
           )

{
  ushort in_FPUStatusWord;
  ushort unaff_retaddr;
  
  if (((unaff_retaddr != 0x27f) && ((unaff_retaddr & 0x20) != 0)) &&
     ((in_FPUStatusWord & 0x20) != 0)) {
    __startOneArgErrorHandling(param_1,param_2,unaff_retaddr,param_3,param_4,param_5);
    return;
  }
  return;
}


// ==== FUN_1000ac6c @ 1000ac6c ====

undefined4 __cdecl
FUN_1000ac6c(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int *param_5,
            int param_6,PVOID param_7,char param_8)

{
  code *pcVar1;
  undefined4 uVar2;
  
  if (*param_5 != 0x19930520) {
    FUN_1000b6a9();
  }
  if ((param_1->ExceptionFlags & 0x66) == 0) {
    if (param_5[3] != 0) {
      if (((param_1->ExceptionCode == 0xe06d7363) && (0x19930520 < param_1->ExceptionInformation[0])
          ) && (pcVar1 = *(code **)(param_1->ExceptionInformation[2] + 8), pcVar1 != (code *)0x0)) {
        uVar2 = (*pcVar1)(param_1,param_2,param_3,param_4,param_5,param_6,param_7,param_8);
        return uVar2;
      }
      FUN_1000ad07(param_1,param_2,param_3,param_4,(int)param_5,param_8,param_6,param_7);
    }
  }
  else if ((param_5[1] != 0) && (param_6 == 0)) {
    FUN_1000afc1((int)param_2,param_4,(int)param_5,-1);
  }
  return 1;
}


// ==== FUN_1000ad07 @ 1000ad07 ====

void __cdecl
FUN_1000ad07(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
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
    FUN_1000b6a9();
  }
  if (param_1->ExceptionCode == 0xe06d7363) {
    if (((param_1->NumberParameters == 3) && (param_1->ExceptionInformation[0] == 0x19930520)) &&
       (param_1->ExceptionInformation[2] == 0)) {
      pDVar3 = FUN_1000b541();
      if (pDVar3[0x1b] == 0) {
        return;
      }
      pDVar3 = FUN_1000b541();
      param_1 = (PEXCEPTION_RECORD)pDVar3[0x1b];
      pDVar3 = FUN_1000b541();
      param_3 = pDVar3[0x1c];
      local_18 = CONCAT31(local_18._1_3_,1);
      bVar2 = FUN_1000d9d8(param_1,1);
      if (CONCAT31(extraout_var,bVar2) == 0) {
        FUN_1000b6a9();
      }
      if (param_1->ExceptionCode != 0xe06d7363) goto LAB_1000ae8f;
      if (((param_1->NumberParameters == 3) && (param_1->ExceptionInformation[0] == 0x19930520)) &&
         (param_1->ExceptionInformation[2] == 0)) {
        FUN_1000b6a9();
      }
    }
    iVar5 = local_14;
    if (((param_1->ExceptionCode == 0xe06d7363) && (param_1->NumberParameters == 3)) &&
       (param_1->ExceptionInformation[0] == 0x19930520)) {
      piVar4 = (int *)FUN_10009e46(param_5,param_7,local_14,&local_8,&local_1c);
      do {
        if (local_1c <= local_8) {
          if (param_6 == '\0') {
            return;
          }
          FUN_1000b3e3((int)param_1);
          return;
        }
        if ((*piVar4 <= iVar5) && (iVar5 <= piVar4[1])) {
          pbVar1 = (byte *)piVar4[4];
          for (local_10 = piVar4[3]; iVar5 = local_14, 0 < local_10; local_10 = local_10 + -1) {
            piVar6 = *(int **)(param_1->ExceptionInformation[2] + 0xc);
            for (local_c = *piVar6; 0 < local_c; local_c = local_c + -1) {
              piVar6 = piVar6 + 1;
              iVar5 = FUN_1000af64(pbVar1,(byte *)*piVar6,(uint *)param_1->ExceptionInformation[2]);
              if (iVar5 != 0) {
                FUN_1000b05f(param_1,param_2,param_3,param_4,param_5,pbVar1,(byte *)*piVar6,piVar4,
                             param_7,param_8);
                iVar5 = local_14;
                goto LAB_1000ae6f;
              }
            }
            pbVar1 = pbVar1 + 0x10;
          }
        }
LAB_1000ae6f:
        local_8 = local_8 + 1;
        piVar4 = piVar4 + 5;
      } while( true );
    }
  }
LAB_1000ae8f:
  if (param_6 == '\0') {
    FUN_1000aeba(param_1,param_2,param_3,param_4,param_5,local_14,param_7,param_8);
    return;
  }
  FUN_1000b648();
  return;
}


// ==== FUN_1000aeba @ 1000aeba ====

void __cdecl
FUN_1000aeba(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
            int param_6,int param_7,PVOID param_8)

{
  DWORD *pDVar1;
  int iVar2;
  int *piVar3;
  int iVar4;
  uint local_c;
  uint local_8;
  
  pDVar1 = FUN_1000b541();
  if ((pDVar1[0x1a] != 0) &&
     (iVar2 = FUN_10009d1b(&param_1->ExceptionCode,param_2,param_3,param_4,param_5,param_7,param_8),
     iVar2 != 0)) {
    return;
  }
  piVar3 = (int *)FUN_10009e46(param_5,param_7,param_6,&local_8,&local_c);
  for (; local_8 < local_c; local_8 = local_8 + 1) {
    if ((*piVar3 <= param_6) && (param_6 <= piVar3[1])) {
      iVar4 = piVar3[3] * 0x10 + piVar3[4];
      iVar2 = *(int *)(iVar4 + -0xc);
      if ((iVar2 == 0) || (*(char *)(iVar2 + 8) == '\0')) {
        FUN_1000b05f(param_1,param_2,param_3,param_4,param_5,(byte *)(iVar4 + -0x10),(byte *)0x0,
                     piVar3,param_7,param_8);
      }
    }
    piVar3 = piVar3 + 5;
  }
  return;
}


// ==== FUN_1000af64 @ 1000af64 ====

undefined4 __cdecl FUN_1000af64(byte *param_1,byte *param_2,uint *param_3)

{
  int iVar1;
  undefined4 uVar2;
  
  iVar1 = *(int *)(param_1 + 4);
  if ((iVar1 == 0) || (*(char *)(iVar1 + 8) == '\0')) {
LAB_1000afbb:
    uVar2 = 1;
  }
  else {
    if (iVar1 == *(int *)(param_2 + 4)) {
LAB_1000af95:
      if (((((*param_2 & 2) == 0) || ((*param_1 & 8) != 0)) &&
          (((*param_3 & 1) == 0 || ((*param_1 & 1) != 0)))) &&
         (((*param_3 & 2) == 0 || ((*param_1 & 2) != 0)))) goto LAB_1000afbb;
    }
    else {
      iVar1 = _strcmp((char *)(iVar1 + 8),(char *)(*(int *)(param_2 + 4) + 8));
      if (iVar1 == 0) goto LAB_1000af95;
    }
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_1000afc1 @ 1000afc1 ====

void __cdecl FUN_1000afc1(int param_1,undefined4 param_2,int param_3,int param_4)

{
  int iVar1;
  int iVar2;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_10011278;
  puStack_10 = &LAB_1000b750;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  for (iVar2 = *(int *)(param_1 + 8); local_8 = 0xffffffff, iVar2 != param_4;
      iVar2 = *(int *)(*(int *)(param_3 + 8) + iVar2 * 8)) {
    if ((iVar2 < 0) || (*(int *)(param_3 + 4) <= iVar2)) {
      FUN_1000b6a9();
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


// ==== FUN_1000b05f @ 1000b05f ====

void __cdecl
FUN_1000b05f(PEXCEPTION_RECORD param_1,PVOID param_2,DWORD param_3,undefined4 param_4,int param_5,
            byte *param_6,byte *param_7,int *param_8,int param_9,PVOID param_10)

{
  undefined *UNRECOVERED_JUMPTABLE;
  
  if (param_7 != (byte *)0x0) {
    FUN_1000b21f((int)param_1,(int)param_2,param_6,param_7);
  }
  if (param_10 == (PVOID)0x0) {
    param_10 = param_2;
  }
  FUN_10009c1d(param_10,param_1);
  FUN_1000afc1((int)param_2,param_4,param_5,*param_8);
  *(int *)((int)param_2 + 8) = param_8[1] + 1;
  UNRECOVERED_JUMPTABLE =
       (undefined *)
       FUN_1000b0da((DWORD)param_1,param_2,param_3,param_5,*(undefined4 *)(param_6 + 0xc),param_9,
                    0x100);
  if (UNRECOVERED_JUMPTABLE != (undefined *)0x0) {
    FUN_10009bdb(UNRECOVERED_JUMPTABLE);
  }
  return;
}


// ==== FUN_1000b0da @ 1000b0da ====

undefined4 __cdecl
FUN_1000b0da(DWORD param_1,undefined4 param_2,DWORD param_3,undefined4 param_4,undefined4 param_5,
            int param_6,int param_7)

{
  DWORD *pDVar1;
  undefined4 uVar2;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_10011288;
  puStack_10 = &LAB_1000b750;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  FUN_1000b541();
  FUN_1000b541();
  pDVar1 = FUN_1000b541();
  pDVar1[0x1b] = param_1;
  pDVar1 = FUN_1000b541();
  pDVar1[0x1c] = param_3;
  local_8 = 1;
  uVar2 = FUN_10009ca2(param_2,param_4,param_5,param_6,param_7);
  local_8 = 0xffffffff;
  FUN_1000b1a7();
  ExceptionList = local_14;
  return uVar2;
}


// ==== FUN_1000b1a7 @ 1000b1a7 ====

void FUN_1000b1a7(void)

{
  DWORD *pDVar1;
  int unaff_EBP;
  int unaff_ESI;
  int *unaff_EDI;
  
  *(undefined4 *)(unaff_ESI + -4) = *(undefined4 *)(unaff_EBP + -0x28);
  pDVar1 = FUN_1000b541();
  pDVar1[0x1b] = *(DWORD *)(unaff_EBP + -0x1c);
  pDVar1 = FUN_1000b541();
  pDVar1[0x1c] = *(DWORD *)(unaff_EBP + -0x20);
  if ((((*unaff_EDI == -0x1f928c9d) && (unaff_EDI[4] == 3)) && (unaff_EDI[5] == 0x19930520)) &&
     ((*(int *)(unaff_EBP + -0x24) == 0 && (*(int *)(unaff_EBP + -0x2c) != 0)))) {
    __abnormal_termination();
    FUN_1000b3e3((int)unaff_EDI);
  }
  return;
}


// ==== FUN_1000b1f5 @ 1000b1f5 ====

undefined4 __cdecl FUN_1000b1f5(int *param_1)

{
  int *piVar1;
  
  piVar1 = (int *)*param_1;
  if ((((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) &&
     (piVar1[7] == 0)) {
    return 1;
  }
  return 0;
}


// ==== FUN_1000b21f @ 1000b21f ====

void __cdecl FUN_1000b21f(int param_1,int param_2,byte *param_3,byte *param_4)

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
  
  puStack_c = &DAT_100112a0;
  puStack_10 = &LAB_1000b750;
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
        bVar2 = FUN_1000d9d8(*(void **)(param_1 + 0x18),1);
        if ((CONCAT31(extraout_var_03,bVar2) != 0) &&
           (bVar2 = FUN_1000d9f4(piVar1,1), CONCAT31(extraout_var_04,bVar2) != 0)) {
          uVar5 = *(uint *)(param_4 + 0x14);
          puVar4 = (undefined4 *)FUN_1000b44a(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_1000d4e0(piVar1,puVar4,uVar5);
          ExceptionList = local_14;
          return;
        }
      }
      else {
        ExceptionList = &local_14;
        bVar2 = FUN_1000d9d8(*(void **)(param_1 + 0x18),1);
        if (((CONCAT31(extraout_var_05,bVar2) != 0) &&
            (bVar2 = FUN_1000d9f4(piVar1,1), CONCAT31(extraout_var_06,bVar2) != 0)) &&
           (bVar2 = FUN_1000da10(*(FARPROC *)(param_4 + 0x18)), CONCAT31(extraout_var_07,bVar2) != 0
           )) {
          if ((*param_4 & 4) != 0) {
            FUN_1000b44a(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
            FUN_10009c16(piVar1,*(undefined **)(param_4 + 0x18));
            ExceptionList = local_14;
            return;
          }
          FUN_1000b44a(*(int *)(param_1 + 0x18),(int *)(param_4 + 8));
          FUN_10009c0f(piVar1,*(undefined **)(param_4 + 0x18));
          ExceptionList = local_14;
          return;
        }
      }
    }
    else {
      ExceptionList = &local_14;
      bVar2 = FUN_1000d9d8(*(void **)(param_1 + 0x18),1);
      if ((CONCAT31(extraout_var_01,bVar2) != 0) &&
         (bVar2 = FUN_1000d9f4(piVar1,1), CONCAT31(extraout_var_02,bVar2) != 0)) {
        FUN_1000d4e0(piVar1,*(undefined4 **)(param_1 + 0x18),*(uint *)(param_4 + 0x14));
        if (*(int *)(param_4 + 0x14) != 4) {
          ExceptionList = local_14;
          return;
        }
        iVar3 = *piVar1;
        if (iVar3 == 0) {
          ExceptionList = local_14;
          return;
        }
        goto LAB_1000b2ad;
      }
    }
  }
  else {
    ExceptionList = &local_14;
    bVar2 = FUN_1000d9d8(*(void **)(param_1 + 0x18),1);
    if ((CONCAT31(extraout_var,bVar2) != 0) &&
       (bVar2 = FUN_1000d9f4(piVar1,1), CONCAT31(extraout_var_00,bVar2) != 0)) {
      iVar3 = *(int *)(param_1 + 0x18);
      *piVar1 = iVar3;
LAB_1000b2ad:
      iVar3 = FUN_1000b44a(iVar3,(int *)(param_4 + 8));
      *piVar1 = iVar3;
      ExceptionList = local_14;
      return;
    }
  }
  FUN_1000b6a9();
  ExceptionList = local_14;
  return;
}


// ==== FUN_1000b3e3 @ 1000b3e3 ====

void __cdecl FUN_1000b3e3(int param_1)

{
  undefined *UNRECOVERED_JUMPTABLE;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100112b0;
  puStack_10 = &LAB_1000b750;
  local_14 = ExceptionList;
  if ((param_1 != 0) &&
     (UNRECOVERED_JUMPTABLE = *(undefined **)(*(int *)(param_1 + 0x1c) + 4),
     UNRECOVERED_JUMPTABLE != (undefined *)0x0)) {
    local_8 = 0;
    ExceptionList = &local_14;
    FUN_10009c0f(*(undefined4 *)(param_1 + 0x18),UNRECOVERED_JUMPTABLE);
  }
  ExceptionList = local_14;
  return;
}


// ==== FUN_1000b44a @ 1000b44a ====

int __cdecl FUN_1000b44a(int param_1,int *param_2)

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


// ==== __CallSettingFrame@12 @ 1000b470 ====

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


// ==== FUN_1000b4bc @ 1000b4bc ====

undefined4 FUN_1000b4bc(void)

{
  DWORD *lpTlsValue;
  BOOL BVar1;
  DWORD DVar2;
  
  FUN_1000db41();
  DAT_10014190 = TlsAlloc();
  if (DAT_10014190 != 0xffffffff) {
    lpTlsValue = (DWORD *)FUN_1000dab4(1,0x74);
    if (lpTlsValue != (DWORD *)0x0) {
      BVar1 = TlsSetValue(DAT_10014190,lpTlsValue);
      if (BVar1 != 0) {
        FUN_1000b52e((int)lpTlsValue);
        DVar2 = GetCurrentThreadId();
        lpTlsValue[1] = 0xffffffff;
        *lpTlsValue = DVar2;
        return 1;
      }
    }
  }
  return 0;
}


// ==== FUN_1000b510 @ 1000b510 ====

void FUN_1000b510(void)

{
  FUN_1000db6a();
  if (DAT_10014190 != 0xffffffff) {
    TlsFree(DAT_10014190);
    DAT_10014190 = 0xffffffff;
  }
  return;
}


// ==== FUN_1000b52e @ 1000b52e ====

void __cdecl FUN_1000b52e(int param_1)

{
  *(undefined **)(param_1 + 0x50) = &DAT_10014670;
  *(undefined4 *)(param_1 + 0x14) = 1;
  return;
}


// ==== FUN_1000b541 @ 1000b541 ====

DWORD * FUN_1000b541(void)

{
  DWORD dwErrCode;
  DWORD *lpTlsValue;
  BOOL BVar1;
  DWORD DVar2;
  
  dwErrCode = GetLastError();
  lpTlsValue = TlsGetValue(DAT_10014190);
  if (lpTlsValue == (DWORD *)0x0) {
    lpTlsValue = (DWORD *)FUN_1000dab4(1,0x74);
    if (lpTlsValue != (DWORD *)0x0) {
      BVar1 = TlsSetValue(DAT_10014190,lpTlsValue);
      if (BVar1 != 0) {
        FUN_1000b52e((int)lpTlsValue);
        DVar2 = GetCurrentThreadId();
        lpTlsValue[1] = 0xffffffff;
        *lpTlsValue = DVar2;
        goto LAB_1000b59c;
      }
    }
    __amsg_exit(0x10);
  }
LAB_1000b59c:
  SetLastError(dwErrCode);
  return lpTlsValue;
}


// ==== FUN_1000b5a8 @ 1000b5a8 ====

void __cdecl FUN_1000b5a8(LPVOID param_1)

{
  if (DAT_10014190 != 0xffffffff) {
    if ((param_1 != (LPVOID)0x0) || (param_1 = TlsGetValue(DAT_10014190), param_1 != (LPVOID)0x0)) {
      if (*(LPVOID *)((int)param_1 + 0x24) != (LPVOID)0x0) {
        FUN_1000b6ff(*(LPVOID *)((int)param_1 + 0x24));
      }
      if (*(LPVOID *)((int)param_1 + 0x28) != (LPVOID)0x0) {
        FUN_1000b6ff(*(LPVOID *)((int)param_1 + 0x28));
      }
      if (*(LPVOID *)((int)param_1 + 0x30) != (LPVOID)0x0) {
        FUN_1000b6ff(*(LPVOID *)((int)param_1 + 0x30));
      }
      if (*(LPVOID *)((int)param_1 + 0x38) != (LPVOID)0x0) {
        FUN_1000b6ff(*(LPVOID *)((int)param_1 + 0x38));
      }
      if (*(LPVOID *)((int)param_1 + 0x40) != (LPVOID)0x0) {
        FUN_1000b6ff(*(LPVOID *)((int)param_1 + 0x40));
      }
      if (*(LPVOID *)((int)param_1 + 0x44) != (LPVOID)0x0) {
        FUN_1000b6ff(*(LPVOID *)((int)param_1 + 0x44));
      }
      if (*(undefined **)((int)param_1 + 0x50) != &DAT_10014670) {
        FUN_1000b6ff(*(undefined **)((int)param_1 + 0x50));
      }
      FUN_1000b6ff(param_1);
    }
    TlsSetValue(DAT_10014190,(LPVOID)0x0);
    return;
  }
  return;
}


// ==== FUN_1000b648 @ 1000b648 ====

void FUN_1000b648(void)

{
  DWORD *pDVar1;
  void *pvStack_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100112c0;
  puStack_10 = &LAB_1000b750;
  pvStack_14 = ExceptionList;
  local_8 = 0;
  ExceptionList = &pvStack_14;
  pDVar1 = FUN_1000b541();
  if (pDVar1[0x18] != 0) {
    local_8 = 1;
    pDVar1 = FUN_1000b541();
    (*(code *)pDVar1[0x18])();
  }
  local_8 = 0xffffffff;
  FUN_1000dc4c();
  return;
}


// ==== FUN_1000b6a9 @ 1000b6a9 ====

void FUN_1000b6a9(void)

{
  void *pvStack_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  puStack_c = &DAT_100112d8;
  puStack_10 = &LAB_1000b750;
  pvStack_14 = ExceptionList;
  ExceptionList = &pvStack_14;
  if (PTR_FUN_10014194 != (undefined *)0x0) {
    local_8 = 1;
    ExceptionList = &pvStack_14;
    (*(code *)PTR_FUN_10014194)();
  }
  local_8 = 0xffffffff;
  FUN_1000b648();
  return;
}


// ==== FUN_1000b6ff @ 1000b6ff ====

void __cdecl FUN_1000b6ff(LPVOID param_1)

{
  uint *puVar1;
  
  if (param_1 != (LPVOID)0x0) {
    FUN_1000dbd6(9);
    puVar1 = (uint *)FUN_1000dca1((int)param_1);
    if (puVar1 != (uint *)0x0) {
      FUN_1000dccc(puVar1,(uint)param_1);
      FUN_1000dc37(9);
      return;
    }
    FUN_1000dc37(9);
    HeapFree(DAT_10015540,0,param_1);
  }
  return;
}


// ==== FUN_1000b80d @ 1000b80d ====

void FUN_1000b80d(int param_1)

{
  __local_unwind2(*(int *)(param_1 + 0x18),*(int *)(param_1 + 0x1c));
  return;
}


// ==== _malloc @ 1000b828 ====

/* Library Function - Single Match
    _malloc
   
   Library: Visual Studio 2003 Release */

void * __cdecl _malloc(size_t _Size)

{
  void *pvVar1;
  
  pvVar1 = __nh_malloc(_Size,DAT_10015148);
  return pvVar1;
}


// ==== __nh_malloc @ 1000b83a ====

/* Library Function - Single Match
    __nh_malloc
   
   Library: Visual Studio 2003 Release */

void * __cdecl __nh_malloc(size_t _Size,int _NhFlag)

{
  int *piVar1;
  int iVar2;
  
  if (_Size < 0xffffffe1) {
    do {
      piVar1 = FUN_1000b866((uint *)_Size);
      if (piVar1 != (int *)0x0) {
        return piVar1;
      }
      if (_NhFlag == 0) {
        return (void *)0x0;
      }
      iVar2 = FUN_1000e4ac(_Size);
    } while (iVar2 != 0);
  }
  return (void *)0x0;
}


// ==== FUN_1000b866 @ 1000b866 ====

int * __cdecl FUN_1000b866(uint *param_1)

{
  int *piVar1;
  
  if (param_1 <= DAT_100146f8) {
    FUN_1000dbd6(9);
    piVar1 = FUN_1000dff7(param_1);
    FUN_1000dc37(9);
    if (piVar1 != (int *)0x0) {
      return piVar1;
    }
  }
  if (param_1 == (uint *)0x0) {
    param_1 = (uint *)0x1;
  }
  piVar1 = HeapAlloc(DAT_10015540,0,(int)param_1 + 0xfU & 0xfffffff0);
  return piVar1;
}


// ==== FUN_1000b8b4 @ 1000b8b4 ====

float10 __cdecl FUN_1000b8b4(int param_1,double param_2)

{
  DWORD *pDVar1;
  float10 fVar2;
  
  if (DAT_10014868 == 0) {
    fVar2 = FUN_1000be6a(1,param_1);
    return fVar2;
  }
  pDVar1 = FUN_1000e4c7();
  *pDVar1 = 0x21;
  FUN_1000c0df();
  return (float10)param_2;
}


// ==== FUN_1000b908 @ 1000b908 ====

float10 __cdecl
FUN_1000b908(uint param_1,uint param_2,undefined8 param_3,double param_4,uint param_5)

{
  bool bVar1;
  undefined3 extraout_var;
  int iVar2;
  float10 fVar3;
  uint local_5c [14];
  uint local_24;
  
  bVar1 = FUN_1000bc53(param_1,&param_4,param_5);
  if (CONCAT31(extraout_var,bVar1) == 0) {
    local_24 = local_24 & 0xfffffffe;
    FUN_1000b9a0(local_5c,&param_5,param_1,param_2,&param_3,&param_4);
  }
  iVar2 = FUN_1000bf3f((byte)param_1);
  if ((DAT_10014868 == 0) && (iVar2 != 0)) {
    fVar3 = FUN_1000be6a(iVar2,param_2);
    return fVar3;
  }
  FUN_1000bef2(iVar2);
  FUN_1000c0df();
  return (float10)param_4;
}


// ==== FUN_1000b9a0 @ 1000b9a0 ====

void __cdecl
FUN_1000b9a0(uint *param_1,uint *param_2,uint param_3,uint param_4,undefined8 *param_5,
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
  uVar3 = FUN_1000c0c2();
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
        goto LAB_1000bb15;
      }
      uVar3 = *param_1 & 0xfffffffe | 2;
    }
    *param_1 = uVar3;
  }
LAB_1000bb15:
  uVar3 = *puVar1 & 0x300;
  if (uVar3 == 0) {
    uVar3 = *param_1 & 0xffffffeb | 8;
LAB_1000bb4b:
    *param_1 = uVar3;
  }
  else {
    if (uVar3 == 0x200) {
      uVar3 = *param_1 & 0xffffffe7 | 4;
      goto LAB_1000bb4b;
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
  FUN_1000c0d0();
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
        goto LAB_1000bc20;
      }
      uVar3 = *puVar1 & 0xfffffbff | 0x800;
    }
    *puVar1 = uVar3;
  }
LAB_1000bc20:
  uVar3 = *param_1 >> 2 & 7;
  if (uVar3 == 0) {
    uVar3 = *puVar1 & 0xfffff3ff | 0x300;
  }
  else {
    if (uVar3 != 1) {
      if (uVar3 == 2) {
        *puVar1 = *puVar1 & 0xfffff3ff;
      }
      goto LAB_1000bc49;
    }
    uVar3 = *puVar1 & 0xfffff3ff | 0x200;
  }
  *puVar1 = uVar3;
LAB_1000bc49:
  *puVar2 = *(undefined8 *)(param_1 + 0x10);
  return;
}


// ==== FUN_1000bc53 @ 1000bc53 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

bool __cdecl FUN_1000bc53(uint param_1,double *param_2,uint param_3)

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
    FUN_1000c102();
    uVar3 = param_1 & 0x17;
    goto LAB_1000be48;
  }
  if (((param_1 & 4) != 0) && ((param_3 & 4) != 0)) {
    FUN_1000c102();
    uVar3 = param_1 & 0x1b;
    goto LAB_1000be48;
  }
  if (((param_1 & 1) == 0) || ((param_3 & 8) == 0)) {
    if (((param_1 & 2) != 0) && ((param_3 & 0x10) != 0)) {
      bVar4 = (param_1 & 0x10) != 0;
      dVar1 = *param_2;
      if (dVar1 != _DAT_10011148) {
        fVar5 = FUN_1000c001(SUB84(dVar1,0),(uint)((ulonglong)dVar1 >> 0x20),&local_8);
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
          if ((double)fVar5 < _DAT_10011148) {
            local_10 = -local_10;
          }
        }
        *param_2 = local_10;
        bVar2 = bVar4;
      }
      if (bVar2) {
        FUN_1000c102();
      }
      uVar3 = param_1 & 0x1d;
    }
    goto LAB_1000be48;
  }
  FUN_1000c102();
  uVar3 = param_3 & 0xc00;
  dVar1 = _DAT_10014270;
  if (uVar3 == 0) {
    if (*param_2 <= _DAT_10011148) {
      dVar1 = -_DAT_10014270;
    }
LAB_1000bd68:
    *param_2 = dVar1;
  }
  else {
    if (uVar3 == 0x400) {
      dVar1 = _DAT_10014280;
      if (*param_2 <= _DAT_10011148) {
        dVar1 = -_DAT_10014270;
      }
      goto LAB_1000bd68;
    }
    if (uVar3 == 0x800) {
      if (*param_2 <= _DAT_10011148) {
        dVar1 = -_DAT_10014280;
      }
      goto LAB_1000bd68;
    }
    if (uVar3 == 0xc00) {
      dVar1 = _DAT_10014280;
      if (*param_2 <= _DAT_10011148) {
        dVar1 = -_DAT_10014280;
      }
      goto LAB_1000bd68;
    }
  }
  uVar3 = param_1 & 0x1e;
LAB_1000be48:
  if (((param_1 & 0x10) != 0) && ((param_3 & 0x20) != 0)) {
    FUN_1000c102();
    uVar3 = uVar3 & 0xffffffef;
  }
  return uVar3 == 0;
}


// ==== FUN_1000be6a @ 1000be6a ====

float10 __cdecl FUN_1000be6a(int param_1,int param_2)

{
  int iVar1;
  undefined4 in_stack_0000001c;
  undefined4 in_stack_00000020;
  
  iVar1 = FUN_1000bf1a(param_2);
  if (iVar1 != 0) {
    FUN_1000c0df();
    iVar1 = FUN_1000e4d0();
    if (iVar1 == 0) {
      FUN_1000bef2(param_1);
    }
    return (float10)(double)CONCAT44(in_stack_00000020,in_stack_0000001c);
  }
  FUN_1000c0df();
  FUN_1000bef2(param_1);
  return (float10)(double)CONCAT44(in_stack_00000020,in_stack_0000001c);
}


// ==== FUN_1000bef2 @ 1000bef2 ====

void __cdecl FUN_1000bef2(int param_1)

{
  DWORD *pDVar1;
  
  if (param_1 == 1) {
    pDVar1 = FUN_1000e4c7();
    *pDVar1 = 0x21;
  }
  else if ((1 < param_1) && (param_1 < 4)) {
    pDVar1 = FUN_1000e4c7();
    *pDVar1 = 0x22;
    return;
  }
  return;
}


// ==== FUN_1000bf1a @ 1000bf1a ====

undefined4 __cdecl FUN_1000bf1a(int param_1)

{
  int *piVar1;
  int iVar2;
  
  iVar2 = 0;
  piVar1 = &DAT_10014198;
  do {
    if (*piVar1 == param_1) {
      return *(undefined4 *)(iVar2 * 8 + 0x1001419c);
    }
    piVar1 = piVar1 + 2;
    iVar2 = iVar2 + 1;
  } while ((int)piVar1 < 0x10014270);
  return 0;
}


// ==== FUN_1000bf3f @ 1000bf3f ====

int __cdecl FUN_1000bf3f(byte param_1)

{
  undefined4 uStack_4;
  
  if ((param_1 & 0x20) == 0) {
    if ((param_1 & 8) == 0) {
      if ((param_1 & 4) == 0) {
        if ((param_1 & 1) == 0) {
          return (param_1 & 2) << 1;
        }
        uStack_4 = 3;
      }
      else {
        uStack_4 = 2;
      }
    }
    else {
      uStack_4 = 1;
    }
  }
  else {
    uStack_4 = 5;
  }
  return uStack_4;
}


// ==== __frnd @ 1000bf6c ====

/* Library Function - Single Match
    __frnd
   
   Libraries: Visual Studio 2008 Release, Visual Studio 2010 Release, Visual Studio 2012 Release,
   Visual Studio 2019 Release */

float10 __cdecl __frnd(double param_1)

{
  return (float10)ROUND(param_1);
}


// ==== FUN_1000bf7e @ 1000bf7e ====

float10 __cdecl FUN_1000bf7e(undefined8 param_1,short param_2)

{
  undefined8 local_c;
  
  local_c = (double)CONCAT26((param_2 + 0x3fe) * 0x10 | param_1._6_2_ & 0x800f,(int6)param_1);
  return (float10)local_c;
}


// ==== FUN_1000bfa7 @ 1000bfa7 ====

undefined4 __cdecl FUN_1000bfa7(int param_1,uint param_2)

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


// ==== FUN_1000c001 @ 1000c001 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

float10 __cdecl FUN_1000c001(uint param_1,uint param_2,int *param_3)

{
  ushort uVar1;
  int iVar2;
  bool bVar3;
  int iVar4;
  float10 fVar5;
  undefined8 local_c;
  
  if ((double)CONCAT17(param_2._3_1_,CONCAT16(param_2._2_1_,CONCAT24((ushort)param_2,param_1))) ==
      _DAT_10011148) {
    iVar4 = 0;
    local_c = 0.0;
  }
  else if (((param_2 & 0x7ff00000) == 0) && (((param_2 & 0xfffff) != 0 || (param_1 != 0)))) {
    iVar4 = -0x3fd;
    if (_DAT_10011148 <=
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
    fVar5 = FUN_1000bf7e(CONCAT17(param_2._3_1_,
                                  CONCAT16(param_2._2_1_,CONCAT24((ushort)param_2,param_1))),0);
    local_c = (double)fVar5;
  }
  else {
    fVar5 = FUN_1000bf7e(CONCAT17(param_2._3_1_,
                                  CONCAT16(param_2._2_1_,CONCAT24((ushort)param_2,param_1))),0);
    local_c = (double)fVar5;
    iVar4 = (short)((ushort)(param_2 >> 0x14) & 0x7ff) + -0x3fe;
  }
  *param_3 = iVar4;
  return (float10)local_c;
}


// ==== FUN_1000c0c2 @ 1000c0c2 ====

int FUN_1000c0c2(void)

{
  short in_FPUStatusWord;
  
  return (int)in_FPUStatusWord;
}


// ==== FUN_1000c0d0 @ 1000c0d0 ====

int FUN_1000c0d0(void)

{
  short in_FPUStatusWord;
  
  return (int)in_FPUStatusWord;
}


// ==== FUN_1000c0df @ 1000c0df ====

int FUN_1000c0df(void)

{
  short in_FPUControlWord;
  
  return (int)in_FPUControlWord;
}


// ==== FUN_1000c102 @ 1000c102 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_1000c102(void)

{
  return;
}


// ==== FUN_1000c158 @ 1000c158 ====

void FUN_1000c158(void)

{
  if (PTR_FUN_10014100 != (undefined *)0x0) {
    (*(code *)PTR_FUN_10014100)();
  }
  FUN_1000c25c((undefined4 *)&DAT_10014008,(undefined4 *)&DAT_10014014);
  FUN_1000c25c((undefined4 *)&DAT_10014000,(undefined4 *)&DAT_10014004);
  return;
}


// ==== __exit @ 1000c185 ====

/* Library Function - Single Match
    __exit
   
   Library: Visual Studio 2003 Release */

void __cdecl __exit(int _Code)

{
  FUN_1000c1a5(_Code,1,0);
  return;
}


// ==== FUN_1000c196 @ 1000c196 ====

void FUN_1000c196(void)

{
  FUN_1000c1a5(0,0,1);
  return;
}


// ==== FUN_1000c1a5 @ 1000c1a5 ====

void __cdecl FUN_1000c1a5(UINT param_1,int param_2,int param_3)

{
  HANDLE hProcess;
  undefined4 *puVar1;
  UINT uExitCode;
  
  FUN_1000c24a();
  if (DAT_10014fd4 == 1) {
    uExitCode = param_1;
    hProcess = GetCurrentProcess();
    TerminateProcess(hProcess,uExitCode);
  }
  DAT_10014fd0 = 1;
  DAT_10014fcc = (undefined1)param_3;
  if (param_2 == 0) {
    if ((DAT_10015670 != (undefined4 *)0x0) &&
       (puVar1 = (undefined4 *)(DAT_1001566c - 4), DAT_10015670 <= puVar1)) {
      do {
        if ((code *)*puVar1 != (code *)0x0) {
          (*(code *)*puVar1)();
        }
        puVar1 = puVar1 + -1;
      } while (DAT_10015670 <= puVar1);
    }
    FUN_1000c25c((undefined4 *)&DAT_10014018,(undefined4 *)&DAT_1001401c);
  }
  FUN_1000c25c((undefined4 *)&DAT_10014020,(undefined4 *)&DAT_10014028);
  if (param_3 == 0) {
    DAT_10014fd4 = 1;
                    /* WARNING: Subroutine does not return */
    ExitProcess(param_1);
  }
  FUN_1000c253();
  return;
}


// ==== FUN_1000c24a @ 1000c24a ====

void FUN_1000c24a(void)

{
  FUN_1000dbd6(0xd);
  return;
}


// ==== FUN_1000c253 @ 1000c253 ====

void FUN_1000c253(void)

{
  FUN_1000dc37(0xd);
  return;
}


// ==== FUN_1000c25c @ 1000c25c ====

void __cdecl FUN_1000c25c(undefined4 *param_1,undefined4 *param_2)

{
  for (; param_1 < param_2; param_1 = param_1 + 1) {
    if ((code *)*param_1 != (code *)0x0) {
      (*(code *)*param_1)();
    }
  }
  return;
}


// ==== FUN_1000c276 @ 1000c276 ====

void FUN_1000c276(void)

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
  DAT_10015660 = 0x20;
  DAT_10015560 = puVar2;
  for (; puVar2 < DAT_10015560 + 0x120; puVar2 = puVar2 + 9) {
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
    if ((int)DAT_10015660 < (int)UVar8) {
      puVar2 = &DAT_10015564;
      do {
        puVar3 = _malloc(0x480);
        UVar9 = DAT_10015660;
        if (puVar3 == (undefined4 *)0x0) break;
        DAT_10015660 = DAT_10015660 + 0x20;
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
      } while ((int)DAT_10015660 < (int)UVar8);
    }
    uVar7 = 0;
    if (0 < (int)UVar9) {
      do {
        if (((*(HANDLE *)local_8 != (HANDLE)0xffffffff) && ((*pUVar5 & 1) != 0)) &&
           (((*pUVar5 & 8) != 0 || (DVar4 = GetFileType(*(HANDLE *)local_8), DVar4 != 0)))) {
          puVar2 = (undefined4 *)((int)(&DAT_10015560)[(int)uVar7 >> 5] + (uVar7 & 0x1f) * 0x24);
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
    puVar2 = DAT_10015560 + iVar6 * 9;
    if (DAT_10015560[iVar6 * 9] == -1) {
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
          goto LAB_1000c41b;
        }
      }
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x40;
    }
    else {
      *(byte *)(puVar2 + 1) = *(byte *)(puVar2 + 1) | 0x80;
    }
LAB_1000c41b:
    iVar6 = iVar6 + 1;
    if (2 < iVar6) {
      SetHandleCount(DAT_10015660);
      return;
    }
  } while( true );
}


// ==== FUN_1000c432 @ 1000c432 ====

void FUN_1000c432(void)

{
  LPCRITICAL_SECTION lpCriticalSection;
  uint *puVar1;
  uint uVar2;
  
  puVar1 = &DAT_10015560;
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
      FUN_1000b6ff((LPVOID)*puVar1);
      *puVar1 = 0;
    }
    puVar1 = puVar1 + 1;
  } while ((int)puVar1 < 0x10015660);
  return;
}


// ==== FUN_1000c486 @ 1000c486 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_1000c486(void)

{
  char cVar1;
  size_t sVar2;
  undefined4 *puVar3;
  void *pvVar4;
  int iVar5;
  uint *puVar6;
  
  if (DAT_10015668 == 0) {
    FUN_1000e8ab();
  }
  iVar5 = 0;
  for (puVar6 = DAT_10014f84; (char)*puVar6 != '\0'; puVar6 = (uint *)((int)puVar6 + sVar2 + 1)) {
    if ((char)*puVar6 != '=') {
      iVar5 = iVar5 + 1;
    }
    sVar2 = _strlen((char *)puVar6);
  }
  puVar3 = _malloc(iVar5 * 4 + 4);
  _DAT_10014fb4 = puVar3;
  if (puVar3 == (undefined4 *)0x0) {
    __amsg_exit(9);
  }
  cVar1 = (char)*DAT_10014f84;
  puVar6 = DAT_10014f84;
  while (cVar1 != '\0') {
    sVar2 = _strlen((char *)puVar6);
    if ((char)*puVar6 != '=') {
      pvVar4 = _malloc(sVar2 + 1);
      *puVar3 = pvVar4;
      if (pvVar4 == (void *)0x0) {
        __amsg_exit(9);
      }
      FUN_1000d390((uint *)*puVar3,puVar6);
      puVar3 = puVar3 + 1;
    }
    puVar6 = (uint *)((int)puVar6 + sVar2 + 1);
    cVar1 = (char)*puVar6;
  }
  FUN_1000b6ff(DAT_10014f84);
  DAT_10014f84 = (uint *)0x0;
  *puVar3 = 0;
  _DAT_10015664 = 1;
  return;
}


// ==== FUN_1000c53f @ 1000c53f ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_1000c53f(void)

{
  undefined4 *puVar1;
  byte *pbVar2;
  int local_c;
  int local_8;
  
  if (DAT_10015668 == 0) {
    FUN_1000e8ab();
  }
  GetModuleFileNameA((HMODULE)0x0,&DAT_10014fd8,0x104);
  _DAT_10014fc4 = &DAT_10014fd8;
  pbVar2 = &DAT_10014fd8;
  if (*DAT_10015674 != 0) {
    pbVar2 = DAT_10015674;
  }
  FUN_1000c5d8(pbVar2,(undefined4 *)0x0,(byte *)0x0,&local_8,&local_c);
  puVar1 = _malloc(local_c + local_8 * 4);
  if (puVar1 == (undefined4 *)0x0) {
    __amsg_exit(8);
  }
  FUN_1000c5d8(pbVar2,puVar1,(byte *)(puVar1 + local_8),&local_8,&local_c);
  _DAT_10014fac = puVar1;
  _DAT_10014fa8 = local_8 + -1;
  return;
}


// ==== FUN_1000c5d8 @ 1000c5d8 ====

void __cdecl FUN_1000c5d8(byte *param_1,undefined4 *param_2,byte *param_3,int *param_4,int *param_5)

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
      if (((*(byte *)((int)&DAT_10015420 + bVar1 + 1) & 4) != 0) &&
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
      if ((*(byte *)((int)&DAT_10015420 + bVar1 + 1) & 4) != 0) {
        *param_5 = *param_5 + 1;
        if (param_3 != (byte *)0x0) {
          *param_3 = *pbVar4;
          param_3 = param_3 + 1;
        }
        pbVar4 = param_1 + 2;
      }
      if (bVar1 == 0x20) break;
      if (bVar1 == 0) goto LAB_1000c683;
      param_1 = pbVar4;
    } while (bVar1 != 9);
    if (bVar1 == 0) {
LAB_1000c683:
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
          if ((*(byte *)((int)&DAT_10015420 + bVar1 + 1) & 4) != 0) {
            pbVar4 = pbVar4 + 1;
            *param_5 = *param_5 + 1;
          }
        }
        else {
          if ((*(byte *)((int)&DAT_10015420 + bVar1 + 1) & 4) != 0) {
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


// ==== FUN_1000c78c @ 1000c78c ====

LPSTR FUN_1000c78c(void)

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
  if (DAT_100150dc == 0) {
    lpWideCharStr = GetEnvironmentStringsW();
    if (lpWideCharStr != (LPWCH)0x0) {
      DAT_100150dc = 1;
LAB_1000c7e3:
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
        FUN_1000b6ff(pCVar6);
        local_8 = (LPSTR)0x0;
      }
      FreeEnvironmentStringsW(lpWideCharStr);
      return local_8;
    }
    pCVar9 = GetEnvironmentStrings();
    if (pCVar9 == (LPCH)0x0) {
      return (LPSTR)0x0;
    }
    DAT_100150dc = 2;
  }
  else {
    if (DAT_100150dc == 1) goto LAB_1000c7e3;
    if (DAT_100150dc != 2) {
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
    FUN_1000e8d0((undefined4 *)pCVar6,(undefined4 *)pCVar9,(uint)(pcVar7 + (1 - (int)pCVar9)));
  }
  FreeEnvironmentStringsA(pCVar9);
  return pCVar6;
}


// ==== FUN_1000c8be @ 1000c8be ====

undefined4 __cdecl FUN_1000c8be(int param_1)

{
  int iVar1;
  
  DAT_10015540 = HeapCreate((uint)(param_1 == 0),0x1000,0);
  if (DAT_10015540 != (HANDLE)0x0) {
    iVar1 = FUN_1000dc63();
    if (iVar1 != 0) {
      return 1;
    }
    HeapDestroy(DAT_10015540);
  }
  return 0;
}


// ==== FUN_1000c8fa @ 1000c8fa ====

void FUN_1000c8fa(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  iVar1 = 0;
  if (0 < DAT_10015538) {
    puVar2 = (undefined4 *)((int)DAT_1001553c + 0xc);
    do {
      VirtualFree((LPVOID)*puVar2,0x100000,0x4000);
      VirtualFree((LPVOID)*puVar2,0,0x8000);
      HeapFree(DAT_10015540,0,(LPVOID)puVar2[1]);
      puVar2 = puVar2 + 5;
      iVar1 = iVar1 + 1;
    } while (iVar1 < DAT_10015538);
  }
  HeapFree(DAT_10015540,0,DAT_1001553c);
  HeapDestroy(DAT_10015540);
  return;
}


// ==== FUN_1000c96f @ 1000c96f ====

undefined4 FUN_1000c96f(void)

{
  return 1;
}


// ==== FUN_1000c975 @ 1000c975 ====

void FUN_1000c975(void)

{
  if ((DAT_10014f8c == 1) || ((DAT_10014f8c == 0 && (DAT_10014f90 == 1)))) {
    FUN_1000c9ae(0xfc);
    if (DAT_100150e0 != (code *)0x0) {
      (*DAT_100150e0)();
    }
    FUN_1000c9ae(0xff);
  }
  return;
}


// ==== FUN_1000c9ae @ 1000c9ae ====

void __cdecl FUN_1000c9ae(DWORD param_1)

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
  pDVar2 = &DAT_100142d8;
  do {
    if (param_1 == *pDVar2) break;
    pDVar2 = pDVar2 + 2;
    iVar5 = iVar5 + 1;
  } while ((int)pDVar2 < 0x10014368);
  if (param_1 == (&DAT_100142d8)[iVar5 * 2]) {
    if ((DAT_10014f8c == 1) || ((DAT_10014f8c == 0 && (DAT_10014f90 == 1)))) {
      pDVar2 = &param_1;
      puVar1 = (undefined4 *)(iVar5 * 8 + 0x100142dc);
      lpOverlapped = (LPOVERLAPPED)0x0;
      sVar4 = _strlen((char *)*puVar1);
      lpBuffer = (LPCVOID)*puVar1;
      hFile = GetStdHandle(0xfffffff4);
      WriteFile(hFile,lpBuffer,sVar4,pDVar2,lpOverlapped);
    }
    else if (param_1 != 0xfc) {
      DVar3 = GetModuleFileNameA((HMODULE)0x0,(LPSTR)local_1a8,0x104);
      if (DVar3 == 0) {
        FUN_1000d390(local_1a8,(uint *)"<program name unknown>");
      }
      _Dest = local_1a8;
      sVar4 = _strlen((char *)local_1a8);
      if (0x3c < sVar4 + 1) {
        sVar4 = _strlen((char *)local_1a8);
        _Dest = (uint *)(auStackY_1e3 + sVar4);
        _strncpy((char *)_Dest,"...",3);
      }
      FUN_1000d390(local_a4,(uint *)"Runtime Error!\n\nProgram: ");
      FUN_1000d3a0(local_a4,_Dest);
      FUN_1000d3a0(local_a4,(uint *)&DAT_10011658);
      FUN_1000d3a0(local_a4,*(uint **)(iVar5 * 8 + 0x100142dc));
      auStackY_1e3._3_4_ = 0x1000cad2;
      FUN_1000ec05(local_a4,"Microsoft Visual C++ Runtime Library",0x12010);
    }
  }
  return;
}


// ==== FUN_1000cb01 @ 1000cb01 ====

uint __thiscall FUN_1000cb01(void *this,uint param_1,uint param_2)

{
  uint uVar1;
  undefined2 in_FPUControlWord;
  undefined4 local_8;
  
  local_8 = CONCAT22((short)((uint)this >> 0x10),in_FPUControlWord);
  uVar1 = FUN_1000cb4c(local_8);
  uVar1 = uVar1 & ~param_2 | param_1 & param_2;
  FUN_1000cbde(uVar1);
  return uVar1;
}


// ==== FUN_1000cb36 @ 1000cb36 ====

void __thiscall FUN_1000cb36(void *this,uint param_1,uint param_2)

{
  FUN_1000cb01(this,param_1,param_2 & 0xfff7ffff);
  return;
}


// ==== FUN_1000cb4c @ 1000cb4c ====

uint __cdecl FUN_1000cb4c(uint param_1)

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


// ==== FUN_1000cbde @ 1000cbde ====

uint __cdecl FUN_1000cbde(uint param_1)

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


// ==== FUN_1000cc67 @ 1000cc67 ====

uint __thiscall FUN_1000cc67(void *this,int param_1,uint param_2)

{
  BOOL BVar1;
  int iVar2;
  undefined4 local_8;
  
  if (param_1 + 1U < 0x101) {
    param_1._2_2_ = *(ushort *)(PTR_DAT_10014374 + param_1 * 2);
  }
  else {
    if ((PTR_DAT_10014374[(param_1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      local_8 = CONCAT31((int3)((uint)this >> 8),(char)param_1) & 0xffff00ff;
      iVar2 = 1;
    }
    else {
      local_8._0_2_ = CONCAT11((char)param_1,(char)((uint)param_1 >> 8));
      local_8 = CONCAT22((short)((uint)this >> 0x10),(undefined2)local_8) & 0xff00ffff;
      iVar2 = 2;
    }
    BVar1 = FUN_1000ef4d(1,(LPCSTR)&local_8,iVar2,(LPWORD)((int)&param_1 + 2),0,0,1);
    if (BVar1 == 0) {
      return 0;
    }
  }
  return param_1._2_2_ & param_2;
}


// ==== FUN_1000ccdc @ 1000ccdc ====

uint __cdecl FUN_1000ccdc(uint param_1)

{
  void *extraout_ECX;
  bool bVar1;
  void *this;
  
  if (DAT_1001518c == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      return param_1 + 0x20;
    }
  }
  else {
    InterlockedIncrement((LONG *)&DAT_100152ec);
    bVar1 = DAT_100152e8 != 0;
    this = extraout_ECX;
    if (bVar1) {
      InterlockedDecrement((LONG *)&DAT_100152ec);
      this = (void *)0x13;
      FUN_1000dbd6(0x13);
    }
    param_1 = FUN_1000cd4b(this,param_1);
    if (bVar1) {
      FUN_1000dc37(0x13);
    }
    else {
      InterlockedDecrement((LONG *)&DAT_100152ec);
    }
  }
  return param_1;
}


// ==== FUN_1000cd4b @ 1000cd4b ====

uint __thiscall FUN_1000cd4b(void *this,uint param_1)

{
  uint uVar1;
  uint uVar2;
  int iVar3;
  void *local_8;
  
  uVar1 = param_1;
  if (DAT_1001518c == 0) {
    if ((0x40 < (int)param_1) && ((int)param_1 < 0x5b)) {
      uVar1 = param_1 + 0x20;
    }
  }
  else {
    iVar3 = 1;
    local_8 = this;
    if ((int)param_1 < 0x100) {
      if (DAT_10014368 < 2) {
        uVar2 = (byte)PTR_DAT_10014374[param_1 * 2] & 1;
      }
      else {
        uVar2 = FUN_1000cc67(this,param_1,1);
      }
      if (uVar2 == 0) {
        return uVar1;
      }
    }
    if ((PTR_DAT_10014374[((int)uVar1 >> 8 & 0xffU) * 2 + 1] & 0x80) == 0) {
      param_1 = CONCAT31((int3)(param_1 >> 8),(char)uVar1) & 0xffff00ff;
    }
    else {
      uVar2 = param_1 >> 0x10;
      param_1._0_2_ = CONCAT11((char)uVar1,(char)(uVar1 >> 8));
      param_1 = CONCAT22((short)uVar2,(undefined2)param_1) & 0xff00ffff;
      iVar3 = 2;
    }
    iVar3 = FUN_1000f096(DAT_1001518c,0x100,(char *)&param_1,iVar3,(LPWSTR)&local_8,3,0,1);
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


// ==== FUN_1000ce16 @ 1000ce16 ====

undefined4 __cdecl FUN_1000ce16(int param_1,int param_2)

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


// ==== FUN_1000ce5f @ 1000ce5f ====

void __cdecl FUN_1000ce5f(int param_1,int param_2)

{
  int iVar1;
  int iVar2;
  uint *puVar3;
  
  puVar3 = (uint *)(param_1 + (param_2 / 0x20) * 4);
  iVar1 = FUN_1000f2e5(*puVar3,1 << (0x1fU - (char)(param_2 % 0x20) & 0x1f),puVar3);
  iVar2 = param_2 / 0x20 + -1;
  if (-1 < iVar2) {
    puVar3 = (uint *)(param_1 + iVar2 * 4);
    do {
      if (iVar1 == 0) {
        return;
      }
      iVar1 = FUN_1000f2e5(*puVar3,1,puVar3);
      iVar2 = iVar2 + -1;
      puVar3 = puVar3 + -1;
    } while (-1 < iVar2);
  }
  return;
}


// ==== FUN_1000ceb5 @ 1000ceb5 ====

undefined4 __cdecl FUN_1000ceb5(int param_1,int param_2)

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
     (iVar2 = FUN_1000ce16(param_1,param_2 + 1), iVar2 == 0)) {
    local_8 = FUN_1000ce5f(param_1,param_2 + -1);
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


// ==== FUN_1000cf41 @ 1000cf41 ====

void __cdecl FUN_1000cf41(int param_1,undefined4 *param_2)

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


// ==== FUN_1000cf5c @ 1000cf5c ====

void __cdecl FUN_1000cf5c(undefined4 *param_1)

{
  *param_1 = 0;
  param_1[1] = 0;
  param_1[2] = 0;
  return;
}


// ==== FUN_1000cf68 @ 1000cf68 ====

undefined4 __cdecl FUN_1000cf68(int *param_1)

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


// ==== FUN_1000cf83 @ 1000cf83 ====

void __cdecl FUN_1000cf83(uint *param_1,uint param_2)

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


// ==== FUN_1000d010 @ 1000d010 ====

undefined4 __cdecl FUN_1000d010(ushort *param_1,uint *param_2,int *param_3)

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
    iVar2 = FUN_1000cf68((int *)&local_10);
    if (iVar2 != 0) {
LAB_1000d13c:
      uVar5 = 0;
      goto LAB_1000d13e;
    }
    FUN_1000cf5c(&local_10);
  }
  else {
    FUN_1000cf41((int)local_1c,&local_10);
    iVar2 = FUN_1000ceb5((int)&local_10,param_3[2]);
    if (iVar2 != 0) {
      iVar4 = uVar3 - 0x3ffe;
    }
    iVar2 = param_3[1];
    if (iVar4 < iVar2 - param_3[2]) {
      FUN_1000cf5c(&local_10);
    }
    else {
      if (iVar2 < iVar4) {
        if (*param_3 <= iVar4) {
          FUN_1000cf5c(&local_10);
          local_10 = local_10 | 0x80000000;
          FUN_1000cf83(&local_10,param_3[3]);
          iVar4 = param_3[5] + *param_3;
          uVar5 = 1;
          goto LAB_1000d13e;
        }
        local_10 = local_10 & 0x7fffffff;
        iVar4 = param_3[5] + iVar4;
        FUN_1000cf83(&local_10,param_3[3]);
        goto LAB_1000d13c;
      }
      FUN_1000cf41((int)&local_10,local_1c);
      FUN_1000cf83(&local_10,iVar2 - iVar4);
      FUN_1000ceb5((int)&local_10,param_3[2]);
      FUN_1000cf83(&local_10,param_3[3] + 1);
    }
  }
  iVar4 = 0;
  uVar5 = 2;
LAB_1000d13e:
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


// ==== FUN_1000d17c @ 1000d17c ====

void __cdecl FUN_1000d17c(ushort *param_1,uint *param_2)

{
  FUN_1000d010(param_1,param_2,(int *)&DAT_10014580);
  return;
}


// ==== FUN_1000d192 @ 1000d192 ====

void __cdecl FUN_1000d192(ushort *param_1,uint *param_2)

{
  FUN_1000d010(param_1,param_2,(int *)&DAT_10014598);
  return;
}


// ==== FUN_1000d1a8 @ 1000d1a8 ====

void __thiscall FUN_1000d1a8(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_1000f486(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_1000d17c(local_10,param_1);
  return;
}


// ==== FUN_1000d1d5 @ 1000d1d5 ====

void __thiscall FUN_1000d1d5(void *this,uint *param_1,byte *param_2)

{
  ushort local_10 [6];
  
  FUN_1000f486(this,local_10,(int *)&param_2,param_2,0,0,0,0);
  FUN_1000d192(local_10,param_1);
  return;
}


// ==== FUN_1000d202 @ 1000d202 ====

void __cdecl FUN_1000d202(char *param_1,int param_2,int param_3)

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
    FUN_1000d4e0((undefined4 *)pcVar1,(undefined4 *)_Str,sVar3 + 1);
  }
  return;
}


// ==== FUN_1000d279 @ 1000d279 ====

int * __cdecl FUN_1000d279(undefined4 param_1,undefined4 param_2,int *param_3,uint *param_4)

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
  FUN_1000d2d5(&local_10,&param_1);
  iVar3 = FUN_1000f957(local_10,uStack_c,CONCAT22(uVar4,uStack_8),0x11,0,&local_2c);
  puVar2 = param_4;
  piVar1 = param_3;
  param_3[2] = iVar3;
  *param_3 = (int)local_2a;
  param_3[1] = (int)local_2c;
  FUN_1000d390(param_4,local_28);
  piVar1[3] = (int)puVar2;
  return piVar1;
}


// ==== FUN_1000d2d5 @ 1000d2d5 ====

void __cdecl FUN_1000d2d5(uint *param_1,uint *param_2)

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


// ==== FUN_1000d390 @ 1000d390 ====

uint * __cdecl FUN_1000d390(uint *param_1,uint *param_2)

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
    if (bVar1 == 0) goto LAB_1000d478;
    *(byte *)puVar4 = bVar1;
    puVar4 = (uint *)((int)puVar4 + 1);
  }
  do {
    uVar2 = *param_2;
    uVar3 = *param_2;
    param_2 = param_2 + 1;
    if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
      if ((char)uVar3 == '\0') {
LAB_1000d478:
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


// ==== FUN_1000d3a0 @ 1000d3a0 ====

uint * __cdecl FUN_1000d3a0(uint *param_1,uint *param_2)

{
  byte bVar1;
  uint uVar2;
  uint *puVar3;
  uint uVar4;
  uint *puVar5;
  
  puVar3 = param_1;
  do {
    if (((uint)puVar3 & 3) == 0) goto LAB_1000d3bc;
    uVar4 = *puVar3;
    puVar3 = (uint *)((int)puVar3 + 1);
  } while ((byte)uVar4 != 0);
  goto LAB_1000d3ef;
  while( true ) {
    if ((uVar4 & 0xff0000) == 0) {
      puVar5 = (uint *)((int)puVar5 + 2);
      goto joined_r0x1000d40b;
    }
    if ((uVar4 & 0xff000000) == 0) break;
LAB_1000d3bc:
    do {
      puVar5 = puVar3;
      puVar3 = puVar5 + 1;
    } while (((*puVar5 ^ 0xffffffff ^ *puVar5 + 0x7efefeff) & 0x81010100) == 0);
    uVar4 = *puVar5;
    if ((char)uVar4 == '\0') goto joined_r0x1000d40b;
    if ((char)(uVar4 >> 8) == '\0') {
      puVar5 = (uint *)((int)puVar5 + 1);
      goto joined_r0x1000d40b;
    }
  }
LAB_1000d3ef:
  puVar5 = (uint *)((int)puVar3 + -1);
joined_r0x1000d40b:
  do {
    if (((uint)param_2 & 3) == 0) {
      do {
        uVar2 = *param_2;
        uVar4 = *param_2;
        param_2 = param_2 + 1;
        if (((uVar2 ^ 0xffffffff ^ uVar2 + 0x7efefeff) & 0x81010100) != 0) {
          if ((char)uVar4 == '\0') {
LAB_1000d478:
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
    if (bVar1 == 0) goto LAB_1000d478;
    *(byte *)puVar5 = bVar1;
    puVar5 = (uint *)((int)puVar5 + 1);
  } while( true );
}


// ==== _memset @ 1000d480 ====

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


// ==== FUN_1000d4e0 @ 1000d4e0 ====

undefined4 * __cdecl FUN_1000d4e0(undefined4 *param_1,undefined4 *param_2,uint param_3)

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
          goto switchD_1000d697_caseD_2;
        case 3:
          goto switchD_1000d697_caseD_3;
        }
        goto switchD_1000d697_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_1000d697_caseD_0;
      case 1:
        goto switchD_1000d697_caseD_1;
      case 2:
        goto switchD_1000d697_caseD_2;
      case 3:
        goto switchD_1000d697_caseD_3;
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
              goto switchD_1000d697_caseD_2;
            case 3:
              goto switchD_1000d697_caseD_3;
            }
            goto switchD_1000d697_caseD_1;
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
              goto switchD_1000d697_caseD_2;
            case 3:
              goto switchD_1000d697_caseD_3;
            }
            goto switchD_1000d697_caseD_1;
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
              goto switchD_1000d697_caseD_2;
            case 3:
              goto switchD_1000d697_caseD_3;
            }
            goto switchD_1000d697_caseD_1;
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
switchD_1000d697_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_1000d697_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_1000d697_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_1000d697_caseD_0:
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
        goto switchD_1000d515_caseD_2;
      case 3:
        goto switchD_1000d515_caseD_3;
      }
      goto switchD_1000d515_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_1000d515_caseD_0;
    case 1:
      goto switchD_1000d515_caseD_1;
    case 2:
      goto switchD_1000d515_caseD_2;
    case 3:
      goto switchD_1000d515_caseD_3;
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
            goto switchD_1000d515_caseD_2;
          case 3:
            goto switchD_1000d515_caseD_3;
          }
          goto switchD_1000d515_caseD_1;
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
            goto switchD_1000d515_caseD_2;
          case 3:
            goto switchD_1000d515_caseD_3;
          }
          goto switchD_1000d515_caseD_1;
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
            goto switchD_1000d515_caseD_2;
          case 3:
            goto switchD_1000d515_caseD_3;
          }
          goto switchD_1000d515_caseD_1;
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
switchD_1000d515_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_1000d515_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_1000d515_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_1000d515_caseD_0:
  return param_1;
}


// ==== _strlen @ 1000d820 ====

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
    if (((uint)puVar2 & 3) == 0) goto LAB_1000d840;
    uVar1 = *puVar2;
    puVar2 = (uint *)((int)puVar2 + 1);
  } while ((char)uVar1 != '\0');
LAB_1000d873:
  return (size_t)((int)puVar2 + (-1 - (int)_Str));
LAB_1000d840:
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
  goto LAB_1000d873;
}


// ==== FUN_1000d8a4 @ 1000d8a4 ====

void __cdecl FUN_1000d8a4(uint param_1,int *param_2,ushort *param_3)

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
LAB_1000d8e9:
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
    if (iVar2 == 5) goto LAB_1000d8e9;
    if (iVar2 == 7) {
      *param_2 = 1;
      goto LAB_1000d93f;
    }
    if (iVar2 != 8) goto LAB_1000d93f;
    uVar3 = 0x10;
  }
  bVar1 = FUN_1000bc53(uVar3,(double *)(param_2 + 6),(uint)param_3);
  if (CONCAT31(extraout_var,bVar1) == 0) {
    if (((param_1 == 0x10) || (param_1 == 0x16)) || (param_1 == 0x1d)) {
      local_34 = *(undefined8 *)(param_2 + 4);
      local_24 = local_24 & 0xffffffe3 | 3;
    }
    else {
      local_24 = local_24 & 0xfffffffe;
    }
    FUN_1000b9a0(local_5c,(uint *)&param_3,uVar3,param_1,(undefined8 *)(param_2 + 2),
                 (undefined8 *)(param_2 + 6));
  }
LAB_1000d93f:
  FUN_1000c0df();
  if (((*param_2 != 8) && (DAT_10014868 == 0)) && (iVar2 = FUN_1000e4d0(), iVar2 != 0)) {
    return;
  }
  FUN_1000bef2(*param_2);
  return;
}


// ==== FUN_1000d974 @ 1000d974 ====

int FUN_1000d974(int *param_1)

{
  int *piVar1;
  bool bVar2;
  int iVar3;
  undefined3 extraout_var;
  
  piVar1 = (int *)*param_1;
  if (((*piVar1 == -0x1f928c9d) && (piVar1[4] == 3)) && (piVar1[5] == 0x19930520)) {
    iVar3 = FUN_1000b648();
    return iVar3;
  }
  if ((DAT_100150e4 != (FARPROC)0x0) &&
     (bVar2 = FUN_1000da10(DAT_100150e4), CONCAT31(extraout_var,bVar2) != 0)) {
    iVar3 = (*DAT_100150e4)(param_1);
    return iVar3;
  }
  return 0;
}


// ==== FUN_1000d9d8 @ 1000d9d8 ====

bool __cdecl FUN_1000d9d8(void *param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadReadPtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_1000d9f4 @ 1000d9f4 ====

bool __cdecl FUN_1000d9f4(LPVOID param_1,UINT_PTR param_2)

{
  BOOL BVar1;
  
  BVar1 = IsBadWritePtr(param_1,param_2);
  return BVar1 == 0;
}


// ==== FUN_1000da10 @ 1000da10 ====

bool __cdecl FUN_1000da10(FARPROC param_1)

{
  BOOL BVar1;
  
  BVar1 = IsBadCodePtr(param_1);
  return BVar1 == 0;
}


// ==== _strcmp @ 1000da30 ====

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
      if (bVar4 != *_Str2) goto LAB_1000da74;
      _Str2 = _Str2 + 1;
      if (bVar4 == 0) {
        return 0;
      }
      if (((uint)_Str1 & 2) == 0) goto LAB_1000da40;
    }
    uVar1 = *(undefined2 *)_Str1;
    _Str1 = _Str1 + 2;
    bVar4 = (byte)uVar1;
    bVar5 = bVar4 < (byte)*_Str2;
    if (bVar4 != *_Str2) goto LAB_1000da74;
    if (bVar4 == 0) {
      return 0;
    }
    bVar4 = (byte)((ushort)uVar1 >> 8);
    bVar5 = bVar4 < (byte)_Str2[1];
    if (bVar4 != _Str2[1]) goto LAB_1000da74;
    if (bVar4 == 0) {
      return 0;
    }
    _Str2 = _Str2 + 2;
  }
LAB_1000da40:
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
LAB_1000da74:
  return (uint)bVar5 * -2 + 1;
}


// ==== FUN_1000dab4 @ 1000dab4 ====

int * __cdecl FUN_1000dab4(int param_1,int param_2)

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
      if (_Size < DAT_100146f8 || (int)_Size - (int)DAT_100146f8 == 0) {
        FUN_1000dbd6(9);
        piVar1 = FUN_1000dff7(_Size);
        FUN_1000dc37(9);
        if (piVar1 != (int *)0x0) {
          _memset(piVar1,0,(size_t)_Size);
          return piVar1;
        }
      }
      piVar1 = HeapAlloc(DAT_10015540,8,(SIZE_T)puVar3);
      if (piVar1 != (int *)0x0) {
        return piVar1;
      }
    }
    if (DAT_10015148 == 0) {
      return (int *)0x0;
    }
    iVar2 = FUN_1000e4ac(puVar3);
  } while (iVar2 != 0);
  return (int *)0x0;
}


// ==== FUN_1000db41 @ 1000db41 ====

void FUN_1000db41(void)

{
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_100145f4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_100145e4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_100145d4);
  InitializeCriticalSection((LPCRITICAL_SECTION)PTR_DAT_100145b4);
  return;
}


// ==== FUN_1000db6a @ 1000db6a ====

void FUN_1000db6a(void)

{
  undefined **ppuVar1;
  
  ppuVar1 = (undefined **)&DAT_100145b0;
  do {
    if (((((LPCRITICAL_SECTION)*ppuVar1 != (LPCRITICAL_SECTION)0x0) &&
         (ppuVar1 != &PTR_DAT_100145f4)) && (ppuVar1 != &PTR_DAT_100145e4)) &&
       ((ppuVar1 != &PTR_DAT_100145d4 && (ppuVar1 != &PTR_DAT_100145b4)))) {
      DeleteCriticalSection((LPCRITICAL_SECTION)*ppuVar1);
      FUN_1000b6ff(*ppuVar1);
    }
    ppuVar1 = ppuVar1 + 1;
  } while ((int)ppuVar1 < 0x10014670);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_100145d4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_100145e4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_100145f4);
  DeleteCriticalSection((LPCRITICAL_SECTION)PTR_DAT_100145b4);
  return;
}


// ==== FUN_1000dbd6 @ 1000dbd6 ====

void __cdecl FUN_1000dbd6(int param_1)

{
  int *piVar1;
  LPCRITICAL_SECTION lpCriticalSection;
  
  piVar1 = &DAT_100145b0 + param_1;
  if ((&DAT_100145b0)[param_1] == 0) {
    lpCriticalSection = _malloc(0x18);
    if (lpCriticalSection == (LPCRITICAL_SECTION)0x0) {
      __amsg_exit(0x11);
    }
    FUN_1000dbd6(0x11);
    if (*piVar1 == 0) {
      InitializeCriticalSection(lpCriticalSection);
      *piVar1 = (int)lpCriticalSection;
    }
    else {
      FUN_1000b6ff(lpCriticalSection);
    }
    FUN_1000dc37(0x11);
  }
  EnterCriticalSection((LPCRITICAL_SECTION)*piVar1);
  return;
}


// ==== FUN_1000dc37 @ 1000dc37 ====

void __cdecl FUN_1000dc37(int param_1)

{
  LeaveCriticalSection((LPCRITICAL_SECTION)(&DAT_100145b0)[param_1]);
  return;
}


// ==== FUN_1000dc4c @ 1000dc4c ====

void FUN_1000dc4c(void)

{
  FUN_1000c9ae(10);
  FUN_1000ed8e((DWORD *)0x16);
                    /* WARNING: Subroutine does not return */
  __exit(3);
}


// ==== FUN_1000dc63 @ 1000dc63 ====

undefined4 FUN_1000dc63(void)

{
  DAT_1001553c = HeapAlloc(DAT_10015540,0,0x140);
  if (DAT_1001553c == (LPVOID)0x0) {
    return 0;
  }
  DAT_10015534 = 0;
  DAT_10015538 = 0;
  DAT_10015530 = DAT_1001553c;
  DAT_10015528 = 0x10;
  return 1;
}


// ==== FUN_1000dca1 @ 1000dca1 ====

uint __cdecl FUN_1000dca1(int param_1)

{
  uint uVar1;
  
  uVar1 = DAT_1001553c;
  while( true ) {
    if (DAT_1001553c + DAT_10015538 * 0x14 <= uVar1) {
      return 0;
    }
    if ((uint)(param_1 - *(int *)(uVar1 + 0xc)) < 0x100000) break;
    uVar1 = uVar1 + 0x14;
  }
  return uVar1;
}


// ==== FUN_1000dccc @ 1000dccc ====

void __cdecl FUN_1000dccc(uint *param_1,uint param_2)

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
  uVar5 = DAT_1001552c;
  puVar2 = DAT_10015534;
  if ((*piVar3 == 0) && (uVar5 = uVar10, puVar2 = param_1, DAT_10015534 != (uint *)0x0)) {
    VirtualFree((LPVOID)(DAT_1001552c * 0x8000 + DAT_10015534[3]),0x8000,0x4000);
    DAT_10015534[2] = DAT_10015534[2] | 0x80000000U >> ((byte)DAT_1001552c & 0x1f);
    *(undefined4 *)(DAT_10015534[4] + 0xc4 + DAT_1001552c * 4) = 0;
    *(char *)(DAT_10015534[4] + 0x43) = *(char *)(DAT_10015534[4] + 0x43) + -1;
    if (*(char *)(DAT_10015534[4] + 0x43) == '\0') {
      DAT_10015534[1] = DAT_10015534[1] & 0xfffffffe;
    }
    puVar2 = param_1;
    if (DAT_10015534[2] == 0xffffffff) {
      VirtualFree((LPVOID)DAT_10015534[3],0,0x8000);
      HeapFree(DAT_10015540,0,(LPVOID)DAT_10015534[4]);
      FUN_1000d4e0(DAT_10015534,DAT_10015534 + 5,
                   (DAT_10015538 * 0x14 - (int)DAT_10015534) + -0x14 + DAT_1001553c);
      DAT_10015538 = DAT_10015538 + -1;
      if (DAT_10015534 < param_1) {
        param_1 = param_1 + -5;
      }
      DAT_10015530 = DAT_1001553c;
      puVar2 = param_1;
    }
  }
  DAT_10015534 = puVar2;
  DAT_1001552c = uVar5;
  return;
}


// ==== FUN_1000dff7 @ 1000dff7 ====

int * __cdecl FUN_1000dff7(uint *param_1)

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
  
  puVar8 = DAT_1001553c + DAT_10015538 * 5;
  uVar6 = (int)param_1 + 0x17U & 0xfffffff0;
  iVar7 = ((int)((int)param_1 + 0x17U) >> 4) + -1;
  bVar5 = (byte)iVar7;
  param_1 = DAT_10015530;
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
  puVar11 = DAT_1001553c;
  if (param_1 == puVar8) {
    for (; (puVar11 < DAT_10015530 && ((puVar11[1] & local_c) == 0 && (*puVar11 & local_10) == 0));
        puVar11 = puVar11 + 5) {
    }
    param_1 = puVar11;
    if (puVar11 == DAT_10015530) {
      for (; (puVar11 < puVar8 && (puVar11[2] == 0)); puVar11 = puVar11 + 5) {
      }
      puVar12 = DAT_1001553c;
      param_1 = puVar11;
      if (puVar11 == puVar8) {
        for (; (puVar12 < DAT_10015530 && (puVar12[2] == 0)); puVar12 = puVar12 + 5) {
        }
        param_1 = puVar12;
        if ((puVar12 == DAT_10015530) && (param_1 = FUN_1000e300(), param_1 == (uint *)0x0)) {
          return (int *)0x0;
        }
      }
      iVar7 = FUN_1000e3b1((int)param_1);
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
  DAT_10015530 = param_1;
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
    if (iVar9 == 0) goto LAB_1000e2bd;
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
LAB_1000e2bd:
  piVar10 = (int *)((int)piVar10 + iVar9);
  *piVar10 = uVar6 + 1;
  *(uint *)((int)piVar10 + (uVar6 - 4)) = uVar6 + 1;
  iVar7 = *piVar2;
  *piVar2 = iVar7 + 1;
  if (((iVar7 == 0) && (param_1 == DAT_10015534)) && (local_8 == DAT_1001552c)) {
    DAT_10015534 = (uint *)0x0;
  }
  *piVar4 = local_8;
  return piVar10 + 1;
}


// ==== FUN_1000e300 @ 1000e300 ====

undefined4 * FUN_1000e300(void)

{
  undefined4 *puVar1;
  LPVOID pvVar2;
  
  if (DAT_10015538 == DAT_10015528) {
    pvVar2 = HeapReAlloc(DAT_10015540,0,DAT_1001553c,(DAT_10015528 * 5 + 0x50) * 4);
    if (pvVar2 == (LPVOID)0x0) {
      return (undefined4 *)0x0;
    }
    DAT_10015528 = DAT_10015528 + 0x10;
    DAT_1001553c = pvVar2;
  }
  puVar1 = (undefined4 *)((int)DAT_1001553c + DAT_10015538 * 0x14);
  pvVar2 = HeapAlloc(DAT_10015540,8,0x41c4);
  puVar1[4] = pvVar2;
  if (pvVar2 != (LPVOID)0x0) {
    pvVar2 = VirtualAlloc((LPVOID)0x0,0x100000,0x2000,4);
    puVar1[3] = pvVar2;
    if (pvVar2 != (LPVOID)0x0) {
      puVar1[2] = 0xffffffff;
      *puVar1 = 0;
      puVar1[1] = 0;
      DAT_10015538 = DAT_10015538 + 1;
      *(undefined4 *)puVar1[4] = 0xffffffff;
      return puVar1;
    }
    HeapFree(DAT_10015540,0,(LPVOID)puVar1[4]);
  }
  return (undefined4 *)0x0;
}


// ==== FUN_1000e3b1 @ 1000e3b1 ====

int __cdecl FUN_1000e3b1(int param_1)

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


// ==== FUN_1000e4ac @ 1000e4ac ====

undefined4 __cdecl FUN_1000e4ac(undefined4 param_1)

{
  int iVar1;
  
  if (DAT_1001514c != (code *)0x0) {
    iVar1 = (*DAT_1001514c)(param_1);
    if (iVar1 != 0) {
      return 1;
    }
  }
  return 0;
}


// ==== FUN_1000e4c7 @ 1000e4c7 ====

DWORD * FUN_1000e4c7(void)

{
  DWORD *pDVar1;
  
  pDVar1 = FUN_1000b541();
  return pDVar1 + 2;
}


// ==== FUN_1000e4d0 @ 1000e4d0 ====

undefined4 FUN_1000e4d0(void)

{
  return 0;
}


// ==== FUN_1000e4d3 @ 1000e4d3 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_1000e4d3(int param_1)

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
  
  FUN_1000dbd6(0x19);
  CodePage = FUN_1000e680(param_1);
  if (CodePage != DAT_100152f0) {
    if (CodePage != 0) {
      iVar12 = 0;
      pUVar5 = &DAT_10014878;
LAB_1000e510:
      if (*pUVar5 != CodePage) goto code_r0x1000e514;
      local_8 = 0;
      puVar15 = &DAT_10015420;
      for (iVar10 = 0x40; iVar10 != 0; iVar10 = iVar10 + -1) {
        *puVar15 = 0;
        puVar15 = puVar15 + 1;
      }
      iVar12 = iVar12 * 0x30;
      *(undefined1 *)puVar15 = 0;
      pbVar13 = (byte *)(iVar12 + 0x10014888);
      do {
        bVar3 = *pbVar13;
        pbVar11 = pbVar13;
        while ((bVar3 != 0 && (bVar3 = pbVar11[1], bVar3 != 0))) {
          uVar8 = (uint)*pbVar11;
          if (uVar8 <= bVar3) {
            bVar4 = (&DAT_10014870)[local_8];
            do {
              pbVar2 = (byte *)((int)&DAT_10015420 + uVar8 + 1);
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
      _DAT_1001530c = 1;
      DAT_100152f0 = CodePage;
      DAT_10015524 = FUN_1000e6ca(CodePage);
      DAT_10015300 = *(undefined4 *)(iVar12 + 0x1001487c);
      DAT_10015304 = *(undefined4 *)(iVar12 + 0x10014880);
      DAT_10015308 = *(undefined4 *)(iVar12 + 0x10014884);
      goto LAB_1000e664;
    }
    goto LAB_1000e65f;
  }
  goto LAB_1000e4fa;
code_r0x1000e514:
  pUVar5 = pUVar5 + 0xc;
  iVar12 = iVar12 + 1;
  if (0x10014967 < (int)pUVar5) goto code_r0x1000e51f;
  goto LAB_1000e510;
code_r0x1000e51f:
  BVar6 = GetCPInfo(CodePage,&local_1c);
  uVar8 = 1;
  if (BVar6 == 1) {
    DAT_10015524 = 0;
    puVar15 = &DAT_10015420;
    for (iVar12 = 0x40; iVar12 != 0; iVar12 = iVar12 + -1) {
      *puVar15 = 0;
      puVar15 = puVar15 + 1;
    }
    *(undefined1 *)puVar15 = 0;
    if (local_1c.MaxCharSize < 2) {
      _DAT_1001530c = 0;
      DAT_100152f0 = CodePage;
    }
    else {
      DAT_100152f0 = CodePage;
      if (local_1c.LeadByte[0] != '\0') {
        pBVar9 = local_1c.LeadByte + 1;
        do {
          bVar3 = *pBVar9;
          if (bVar3 == 0) break;
          for (uVar7 = (uint)pBVar9[-1]; uVar7 <= bVar3; uVar7 = uVar7 + 1) {
            pbVar13 = (byte *)((int)&DAT_10015420 + uVar7 + 1);
            *pbVar13 = *pbVar13 | 4;
          }
          pBVar1 = pBVar9 + 1;
          pBVar9 = pBVar9 + 2;
        } while (*pBVar1 != 0);
      }
      do {
        pbVar13 = (byte *)((int)&DAT_10015420 + uVar8 + 1);
        *pbVar13 = *pbVar13 | 8;
        uVar8 = uVar8 + 1;
      } while (uVar8 < 0xff);
      DAT_10015524 = FUN_1000e6ca(CodePage);
      _DAT_1001530c = 1;
    }
    DAT_10015300 = 0;
    DAT_10015304 = 0;
    DAT_10015308 = 0;
  }
  else {
    if (DAT_10015150 == 0) {
      uVar14 = 0xffffffff;
      goto LAB_1000e671;
    }
LAB_1000e65f:
    FUN_1000e6fd();
  }
LAB_1000e664:
  FUN_1000e726();
LAB_1000e4fa:
  uVar14 = 0;
LAB_1000e671:
  FUN_1000dc37(0x19);
  return uVar14;
}


// ==== FUN_1000e680 @ 1000e680 ====

int __cdecl FUN_1000e680(int param_1)

{
  int iVar1;
  bool bVar2;
  
  if (param_1 == -2) {
    DAT_10015150 = 1;
                    /* WARNING: Could not recover jumptable at 0x1000e69a. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetOEMCP();
    return iVar1;
  }
  if (param_1 == -3) {
    DAT_10015150 = 1;
                    /* WARNING: Could not recover jumptable at 0x1000e6af. Too many branches */
                    /* WARNING: Treating indirect jump as call */
    iVar1 = GetACP();
    return iVar1;
  }
  bVar2 = param_1 == -4;
  if (bVar2) {
    param_1 = DAT_1001519c;
  }
  DAT_10015150 = (uint)bVar2;
  return param_1;
}


// ==== FUN_1000e6ca @ 1000e6ca ====

undefined4 __cdecl FUN_1000e6ca(int param_1)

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


// ==== FUN_1000e6fd @ 1000e6fd ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void FUN_1000e6fd(void)

{
  int iVar1;
  undefined4 *puVar2;
  
  puVar2 = &DAT_10015420;
  for (iVar1 = 0x40; iVar1 != 0; iVar1 = iVar1 + -1) {
    *puVar2 = 0;
    puVar2 = puVar2 + 1;
  }
  *(undefined1 *)puVar2 = 0;
  DAT_100152f0 = 0;
  _DAT_1001530c = 0;
  DAT_10015524 = 0;
  DAT_10015300 = 0;
  DAT_10015304 = 0;
  DAT_10015308 = 0;
  return;
}


// ==== FUN_1000e726 @ 1000e726 ====

void FUN_1000e726(void)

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
  
  BVar2 = GetCPInfo(DAT_100152f0,&local_18);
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
    FUN_1000ef4d(1,local_118,0x100,local_518,DAT_100152f0,DAT_10015524,0);
    FUN_1000f096(DAT_10015524,0x100,local_118,0x100,local_218,0x100,DAT_100152f0,0);
    FUN_1000f096(DAT_10015524,0x200,local_118,0x100,local_318,0x100,DAT_100152f0,0);
    uVar3 = 0;
    puVar7 = local_518;
    do {
      if ((*puVar7 & 1) == 0) {
        if ((*puVar7 & 2) != 0) {
          pbVar1 = (byte *)((int)&DAT_10015420 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          uVar8 = *(undefined1 *)((int)local_318 + uVar3);
          goto LAB_1000e832;
        }
        (&DAT_10015320)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_10015420 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        uVar8 = *(undefined1 *)((int)local_218 + uVar3);
LAB_1000e832:
        (&DAT_10015320)[uVar3] = uVar8;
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
          pbVar1 = (byte *)((int)&DAT_10015420 + uVar3 + 1);
          *pbVar1 = *pbVar1 | 0x20;
          cVar4 = (char)uVar3 + -0x20;
          goto LAB_1000e87c;
        }
        (&DAT_10015320)[uVar3] = 0;
      }
      else {
        pbVar1 = (byte *)((int)&DAT_10015420 + uVar3 + 1);
        *pbVar1 = *pbVar1 | 0x10;
        cVar4 = (char)uVar3 + ' ';
LAB_1000e87c:
        (&DAT_10015320)[uVar3] = cVar4;
      }
      uVar3 = uVar3 + 1;
    } while (uVar3 < 0x100);
  }
  return;
}


// ==== FUN_1000e8ab @ 1000e8ab ====

void FUN_1000e8ab(void)

{
  if (DAT_10015668 == 0) {
    FUN_1000e4d3(-3);
    DAT_10015668 = 1;
  }
  return;
}


// ==== FUN_1000e8d0 @ 1000e8d0 ====

undefined4 * __cdecl FUN_1000e8d0(undefined4 *param_1,undefined4 *param_2,uint param_3)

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
          goto switchD_1000ea87_caseD_2;
        case 3:
          goto switchD_1000ea87_caseD_3;
        }
        goto switchD_1000ea87_caseD_1;
      }
    }
    else {
      switch(param_3) {
      case 0:
        goto switchD_1000ea87_caseD_0;
      case 1:
        goto switchD_1000ea87_caseD_1;
      case 2:
        goto switchD_1000ea87_caseD_2;
      case 3:
        goto switchD_1000ea87_caseD_3;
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
              goto switchD_1000ea87_caseD_2;
            case 3:
              goto switchD_1000ea87_caseD_3;
            }
            goto switchD_1000ea87_caseD_1;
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
              goto switchD_1000ea87_caseD_2;
            case 3:
              goto switchD_1000ea87_caseD_3;
            }
            goto switchD_1000ea87_caseD_1;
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
              goto switchD_1000ea87_caseD_2;
            case 3:
              goto switchD_1000ea87_caseD_3;
            }
            goto switchD_1000ea87_caseD_1;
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
switchD_1000ea87_caseD_1:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      return param_1;
    case 2:
switchD_1000ea87_caseD_2:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      return param_1;
    case 3:
switchD_1000ea87_caseD_3:
      *(undefined1 *)((int)puVar4 + 3) = *(undefined1 *)((int)puVar3 + 3);
      *(undefined1 *)((int)puVar4 + 2) = *(undefined1 *)((int)puVar3 + 2);
      *(undefined1 *)((int)puVar4 + 1) = *(undefined1 *)((int)puVar3 + 1);
      return param_1;
    }
switchD_1000ea87_caseD_0:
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
        goto switchD_1000e905_caseD_2;
      case 3:
        goto switchD_1000e905_caseD_3;
      }
      goto switchD_1000e905_caseD_1;
    }
  }
  else {
    switch(param_3) {
    case 0:
      goto switchD_1000e905_caseD_0;
    case 1:
      goto switchD_1000e905_caseD_1;
    case 2:
      goto switchD_1000e905_caseD_2;
    case 3:
      goto switchD_1000e905_caseD_3;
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
            goto switchD_1000e905_caseD_2;
          case 3:
            goto switchD_1000e905_caseD_3;
          }
          goto switchD_1000e905_caseD_1;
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
            goto switchD_1000e905_caseD_2;
          case 3:
            goto switchD_1000e905_caseD_3;
          }
          goto switchD_1000e905_caseD_1;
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
            goto switchD_1000e905_caseD_2;
          case 3:
            goto switchD_1000e905_caseD_3;
          }
          goto switchD_1000e905_caseD_1;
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
switchD_1000e905_caseD_1:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    return param_1;
  case 2:
switchD_1000e905_caseD_2:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    return param_1;
  case 3:
switchD_1000e905_caseD_3:
    *(undefined1 *)puVar3 = *(undefined1 *)param_2;
    *(undefined1 *)((int)puVar3 + 1) = *(undefined1 *)((int)param_2 + 1);
    *(undefined1 *)((int)puVar3 + 2) = *(undefined1 *)((int)param_2 + 2);
    return param_1;
  }
switchD_1000e905_caseD_0:
  return param_1;
}


// ==== FUN_1000ec05 @ 1000ec05 ====

int __cdecl FUN_1000ec05(undefined4 param_1,undefined4 param_2,undefined4 param_3)

{
  HMODULE hModule;
  int iVar1;
  
  iVar1 = 0;
  if (DAT_10015154 == (FARPROC)0x0) {
    hModule = LoadLibraryA("user32.dll");
    if (hModule != (HMODULE)0x0) {
      DAT_10015154 = GetProcAddress(hModule,"MessageBoxA");
      if (DAT_10015154 != (FARPROC)0x0) {
        DAT_10015158 = GetProcAddress(hModule,"GetActiveWindow");
        DAT_1001515c = GetProcAddress(hModule,"GetLastActivePopup");
        goto LAB_1000ec54;
      }
    }
    iVar1 = 0;
  }
  else {
LAB_1000ec54:
    if (DAT_10015158 != (FARPROC)0x0) {
      iVar1 = (*DAT_10015158)();
      if ((iVar1 != 0) && (DAT_1001515c != (FARPROC)0x0)) {
        iVar1 = (*DAT_1001515c)(iVar1);
      }
    }
    iVar1 = (*DAT_10015154)(iVar1,param_1,param_2,param_3);
  }
  return iVar1;
}


// ==== _strncpy @ 1000ec90 ====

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
        goto joined_r0x1000ecce;
      }
    }
    do {
      if (((uint)puVar5 & 3) == 0) {
        uVar4 = _Count >> 2;
        cVar3 = '\0';
        if (uVar4 == 0) goto LAB_1000ed0b;
        goto LAB_1000ed79;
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
joined_r0x1000ed75:
          while( true ) {
            uVar4 = uVar4 - 1;
            puVar5 = puVar5 + 1;
            if (uVar4 == 0) break;
LAB_1000ed79:
            *puVar5 = 0;
          }
          cVar3 = '\0';
          _Count = _Count & 3;
          if (_Count != 0) goto LAB_1000ed0b;
          return _Dest;
        }
        if ((char)(uVar2 >> 8) == '\0') {
          *puVar5 = uVar2 & 0xff;
          goto joined_r0x1000ed75;
        }
        if ((uVar2 & 0xff0000) == 0) {
          *puVar5 = uVar2 & 0xffff;
          goto joined_r0x1000ed75;
        }
        if ((uVar2 & 0xff000000) == 0) {
          *puVar5 = uVar2;
          goto joined_r0x1000ed75;
        }
      }
      *puVar5 = uVar2;
      puVar5 = puVar5 + 1;
      uVar4 = uVar4 - 1;
joined_r0x1000ecce:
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
LAB_1000ed0b:
        *(char *)puVar5 = cVar3;
        puVar5 = (uint *)((int)puVar5 + 1);
      }
      return _Dest;
    }
    _Count = _Count - 1;
  } while (_Count != 0);
  return _Dest;
}


// ==== FUN_1000ed8e @ 1000ed8e ====

undefined4 __cdecl FUN_1000ed8e(DWORD *param_1)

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
    puVar7 = &DAT_10015160;
    pcVar6 = DAT_10015160;
LAB_1000ee14:
    bVar1 = true;
    FUN_1000dbd6(1);
    pDVar2 = param_1;
  }
  else {
    if (((param_1 != (DWORD *)0x4) && (param_1 != (DWORD *)0x8)) && (param_1 != (DWORD *)0xb)) {
      if (param_1 == (DWORD *)0xf) {
        puVar7 = &DAT_1001516c;
        pcVar6 = DAT_1001516c;
      }
      else if (param_1 == (DWORD *)0x15) {
        puVar7 = &DAT_10015164;
        pcVar6 = DAT_10015164;
      }
      else {
        if (param_1 != (DWORD *)0x16) {
          return 0xffffffff;
        }
        puVar7 = &DAT_10015168;
        pcVar6 = DAT_10015168;
      }
      goto LAB_1000ee14;
    }
    pDVar2 = FUN_1000b541();
    uVar3 = FUN_1000ef10((int)param_1,pDVar2[0x14]);
    puVar7 = (undefined4 *)(uVar3 + 8);
    pcVar6 = (code *)*puVar7;
  }
  if (pcVar6 == (code *)0x1) {
    if (!bVar1) {
      return 0;
    }
    FUN_1000dc37(1);
    return 0;
  }
  if (pcVar6 == (code *)0x0) {
    if (bVar1) {
      FUN_1000dc37(1);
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
      goto LAB_1000ee88;
    }
  }
  else {
LAB_1000ee88:
    if (param_1 == (DWORD *)0x8) {
      if (DAT_100146e8 < DAT_100146ec + DAT_100146e8) {
        iVar4 = DAT_100146e8 * 0xc;
        iVar5 = DAT_100146e8;
        do {
          iVar4 = iVar4 + 0xc;
          *(undefined4 *)((pDVar2[0x14] - 4) + iVar4) = 0;
          iVar5 = iVar5 + 1;
        } while (iVar5 < DAT_100146ec + DAT_100146e8);
      }
      goto LAB_1000eec6;
    }
  }
  *puVar7 = 0;
LAB_1000eec6:
  if (bVar1) {
    FUN_1000dc37(1);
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


// ==== FUN_1000ef10 @ 1000ef10 ====

uint __cdecl FUN_1000ef10(int param_1,uint param_2)

{
  int *piVar1;
  uint uVar2;
  uint uVar3;
  
  uVar2 = param_2;
  if (*(int *)(param_2 + 4) != param_1) {
    uVar3 = param_2;
    do {
      uVar2 = uVar3 + 0xc;
      if (param_2 + DAT_100146f4 * 0xc <= uVar2) break;
      piVar1 = (int *)(uVar3 + 0x10);
      uVar3 = uVar2;
    } while (*piVar1 != param_1);
  }
  if ((param_2 + DAT_100146f4 * 0xc <= uVar2) || (*(int *)(uVar2 + 4) != param_1)) {
    uVar2 = 0;
  }
  return uVar2;
}


// ==== FUN_1000ef4d @ 1000ef4d ====

BOOL __cdecl
FUN_1000ef4d(DWORD param_1,LPCSTR param_2,int param_3,LPWORD param_4,UINT param_5,LCID param_6,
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
  puStack_c = &DAT_100116d8;
  puStack_10 = &LAB_1000b750;
  local_14 = ExceptionList;
  local_1c = &stack0xffffffc8;
  iVar3 = DAT_10015174;
  ExceptionList = &local_14;
  puVar1 = &stack0xffffffc8;
  if (DAT_10015174 == 0) {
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
  DAT_10015174 = iVar3;
  if (DAT_10015174 != 2) {
    if (DAT_10015174 == 1) {
      if (param_5 == 0) {
        param_5 = DAT_1001519c;
      }
      iVar3 = MultiByteToWideChar(param_5,(-(uint)(param_7 != 0) & 8) + 1,param_2,param_3,
                                  (LPWSTR)0x0,0);
      if (iVar3 != 0) {
        local_8 = 0;
        FUN_1000fbf0();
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
    param_6 = DAT_1001518c;
  }
  BVar2 = GetStringTypeA(param_6,param_1,param_2,param_3,param_4);
  ExceptionList = local_14;
  return BVar2;
}


// ==== FUN_1000f096 @ 1000f096 ====

int __cdecl
FUN_1000f096(LCID param_1,uint param_2,char *param_3,int param_4,LPWSTR param_5,int param_6,
            UINT param_7,int param_8)

{
  int iVar1;
  int iVar2;
  void *local_14;
  undefined1 *puStack_10;
  undefined *puStack_c;
  undefined4 local_8;
  
  local_8 = 0xffffffff;
  puStack_c = &DAT_100116e8;
  puStack_10 = &LAB_1000b750;
  local_14 = ExceptionList;
  ExceptionList = &local_14;
  if (DAT_100151a4 == 0) {
    ExceptionList = &local_14;
    iVar1 = LCMapStringW(0,0x100,L"",1,(LPWSTR)0x0,0);
    if (iVar1 == 0) {
      iVar1 = LCMapStringA(0,0x100,"",1,(LPSTR)0x0,0);
      if (iVar1 == 0) {
        ExceptionList = local_14;
        return 0;
      }
      DAT_100151a4 = 2;
    }
    else {
      DAT_100151a4 = 1;
    }
  }
  if (0 < param_4) {
    param_4 = FUN_1000f2ba(param_3,param_4);
  }
  if (DAT_100151a4 == 2) {
    iVar1 = LCMapStringA(param_1,param_2,param_3,param_4,(LPSTR)param_5,param_6);
    ExceptionList = local_14;
    return iVar1;
  }
  if (DAT_100151a4 == 1) {
    if (param_7 == 0) {
      param_7 = DAT_1001519c;
    }
    iVar1 = MultiByteToWideChar(param_7,(-(uint)(param_8 != 0) & 8) + 1,param_3,param_4,(LPWSTR)0x0,
                                0);
    if (iVar1 != 0) {
      local_8 = 0;
      FUN_1000fbf0();
      local_8 = 0xffffffff;
      if ((&stack0x00000000 != (undefined1 *)0x3c) &&
         (iVar2 = MultiByteToWideChar(param_7,1,param_3,param_4,(LPWSTR)&stack0xffffffc4,iVar1),
         iVar2 != 0)) {
        iVar2 = LCMapStringW(param_1,param_2,(LPCWSTR)&stack0xffffffc4,iVar1,(LPWSTR)0x0,0);
        if (iVar2 != 0) {
          if ((param_2 & 0x400) == 0) {
            local_8 = 1;
            FUN_1000fbf0();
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


// ==== FUN_1000f2ba @ 1000f2ba ====

int __cdecl FUN_1000f2ba(char *param_1,int param_2)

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


// ==== FUN_1000f2e5 @ 1000f2e5 ====

undefined4 __cdecl FUN_1000f2e5(uint param_1,uint param_2,uint *param_3)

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


// ==== ___add_12 @ 1000f306 ====

/* Library Function - Single Match
    ___add_12
   
   Library: Visual Studio 2003 Release */

void __cdecl ___add_12(uint *param_1,uint *param_2)

{
  int iVar1;
  
  iVar1 = FUN_1000f2e5(*param_1,*param_2,param_1);
  if (iVar1 != 0) {
    iVar1 = FUN_1000f2e5(param_1[1],1,param_1 + 1);
    if (iVar1 != 0) {
      param_1[2] = param_1[2] + 1;
    }
  }
  iVar1 = FUN_1000f2e5(param_1[1],param_2[1],param_1 + 1);
  if (iVar1 != 0) {
    param_1[2] = param_1[2] + 1;
  }
  FUN_1000f2e5(param_1[2],param_2[2],param_1 + 2);
  return;
}


// ==== FUN_1000f364 @ 1000f364 ====

void __cdecl FUN_1000f364(uint *param_1)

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


// ==== FUN_1000f392 @ 1000f392 ====

void __cdecl FUN_1000f392(uint *param_1)

{
  uint uVar1;
  
  uVar1 = param_1[1];
  param_1[1] = uVar1 >> 1 | param_1[2] << 0x1f;
  param_1[2] = param_1[2] >> 1;
  *param_1 = *param_1 >> 1 | uVar1 << 0x1f;
  return;
}


// ==== FUN_1000f3bf @ 1000f3bf ====

void __cdecl FUN_1000f3bf(char *param_1,int param_2,uint *param_3)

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
      FUN_1000f364(puVar1);
      FUN_1000f364(puVar1);
      ___add_12(puVar1,&local_14);
      FUN_1000f364(puVar1);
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
    FUN_1000f364(puVar1);
    local_8 = local_8 + 0xffff;
  }
  *(undefined2 *)((int)puVar1 + 10) = (undefined2)local_8;
  return;
}


// ==== FUN_1000f486 @ 1000f486 ====

undefined4 __thiscall
FUN_1000f486(void *this,ushort *param_1,int *param_2,byte *param_3,int param_4,int param_5,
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
LAB_1000f4dd:
  local_14 = iVar5;
  pbVar7 = pbVar8;
  iVar5 = 1;
  bVar6 = *pbVar7;
  pbVar8 = pbVar7 + 1;
  iVar2 = local_14;
  switch(iVar9) {
  case 0:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) {
LAB_1000f4fa:
      local_14 = iVar2;
      iVar9 = 3;
      goto LAB_1000f71f;
    }
    if (bVar6 == DAT_1001436c) goto LAB_1000f509;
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
      if (bVar6 != 0x30) goto LAB_1000f7f9;
    }
    goto LAB_1000f4dd;
  case 1:
    local_14 = 1;
    if (('0' < (char)bVar6) && (iVar2 = iVar5, (char)bVar6 < ':')) goto LAB_1000f4fa;
    iVar9 = iVar1;
    if (bVar6 != DAT_1001436c) {
      iVar9 = iVar5;
      if ((bVar6 == 0x2b) || (iVar9 = local_14, bVar6 == 0x2d)) goto LAB_1000f58e;
      iVar9 = iVar5;
      local_14 = iVar5;
      if (bVar6 != 0x30) goto LAB_1000f567;
    }
    goto LAB_1000f4dd;
  case 2:
    if (('0' < (char)bVar6) && ((char)bVar6 < ':')) goto LAB_1000f4fa;
    if (bVar6 == DAT_1001436c) {
LAB_1000f509:
      iVar9 = 5;
      iVar5 = local_14;
    }
    else {
      iVar9 = iVar5;
      pbVar7 = param_3;
      iVar5 = local_14;
      if (bVar6 != 0x30) goto LAB_1000f7fe;
    }
    goto LAB_1000f4dd;
  case 3:
    local_14 = iVar5;
    while( true ) {
      if (DAT_10014368 < 2) {
        uVar3 = (byte)PTR_DAT_10014374[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_10014374;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_1000cc67(this,(uint)bVar6,4);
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
    if (bVar6 != DAT_1001436c) goto LAB_1000f67b;
    goto LAB_1000f4dd;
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
      if (DAT_10014368 < 2) {
        uVar3 = (byte)PTR_DAT_10014374[(uint)bVar6 * 2] & 4;
        this = PTR_DAT_10014374;
      }
      else {
        pbVar7 = (byte *)0x4;
        uVar3 = FUN_1000cc67(this,(uint)bVar6,4);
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
LAB_1000f67b:
    iVar9 = local_14;
    if ((bVar6 == 0x2b) || (bVar6 == 0x2d)) {
LAB_1000f58e:
      local_14 = iVar9;
      iVar9 = 0xb;
      pbVar8 = pbVar8 + -1;
      iVar5 = local_14;
    }
    else {
LAB_1000f567:
      if (((char)bVar6 < 'D') ||
         (('E' < (char)bVar6 && (((char)bVar6 < 'd' || ('e' < (char)bVar6)))))) goto LAB_1000f7f9;
      iVar9 = 6;
      iVar5 = local_14;
    }
    goto LAB_1000f4dd;
  case 5:
    local_28 = iVar5;
    if (DAT_10014368 < 2) {
      uVar3 = (byte)PTR_DAT_10014374[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_10014374;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_1000cc67(this,(uint)bVar6,4);
      this = pbVar7;
    }
    iVar9 = iVar1;
    pbVar7 = param_3;
    if (uVar3 != 0) goto LAB_1000f71f;
    goto LAB_1000f7fe;
  case 6:
    pbVar7 = pbVar7 + -1;
    this = pbVar7;
    param_3 = pbVar7;
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      if (bVar6 == 0x2b) goto LAB_1000f754;
      if (bVar6 == 0x2d) goto LAB_1000f748;
      if (bVar6 != 0x30) goto LAB_1000f7fe;
LAB_1000f6ed:
      iVar9 = 8;
      iVar5 = local_14;
      goto LAB_1000f4dd;
    }
    break;
  case 7:
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) {
      pbVar7 = param_3;
      if (bVar6 == 0x30) goto LAB_1000f6ed;
      goto LAB_1000f7fe;
    }
    break;
  case 8:
    local_24 = 1;
    while (bVar6 == 0x30) {
      bVar6 = *pbVar8;
      pbVar8 = pbVar8 + 1;
    }
    if (((char)bVar6 < '1') || ('9' < (char)bVar6)) goto LAB_1000f7f9;
    break;
  case 9:
    local_24 = 1;
    pbVar7 = (byte *)0x0;
    goto LAB_1000f77f;
  default:
    goto switchD_1000f4e9_caseD_a;
  case 0xb:
    if (param_7 != 0) {
      if (bVar6 == 0x2b) {
LAB_1000f754:
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      else {
        param_3 = pbVar7;
        if (bVar6 != 0x2d) goto LAB_1000f7fe;
LAB_1000f748:
        local_1c = -1;
        iVar9 = 7;
        this = pbVar7;
        param_3 = pbVar7;
        iVar5 = local_14;
      }
      goto LAB_1000f4dd;
    }
    iVar9 = 10;
    pbVar8 = pbVar7;
switchD_1000f4e9_caseD_a:
    pbVar7 = pbVar8;
    iVar5 = local_14;
    if (iVar9 != 10) goto LAB_1000f4dd;
    goto LAB_1000f7fe;
  }
  iVar9 = 9;
LAB_1000f71f:
  pbVar8 = pbVar8 + -1;
  iVar5 = local_14;
  goto LAB_1000f4dd;
LAB_1000f77f:
  if (DAT_10014368 < 2) {
    uVar3 = (byte)PTR_DAT_10014374[(uint)bVar6 * 2] & 4;
    this = PTR_DAT_10014374;
  }
  else {
    pbVar10 = (byte *)0x4;
    uVar3 = FUN_1000cc67(this,(uint)bVar6,4);
    this = pbVar10;
  }
  if (uVar3 == 0) goto LAB_1000f7c9;
  this = (void *)(int)(char)bVar6;
  pbVar7 = (byte *)((int)this + (int)pbVar7 * 10 + -0x30);
  if (0x1450 < (int)pbVar7) goto LAB_1000f7c1;
  bVar6 = *pbVar8;
  pbVar8 = pbVar8 + 1;
  goto LAB_1000f77f;
LAB_1000f7c1:
  pbVar7 = (byte *)0x1451;
LAB_1000f7c9:
  while( true ) {
    local_20 = pbVar7;
    if (DAT_10014368 < 2) {
      uVar3 = (byte)PTR_DAT_10014374[(uint)bVar6 * 2] & 4;
      this = PTR_DAT_10014374;
    }
    else {
      pbVar7 = (byte *)0x4;
      uVar3 = FUN_1000cc67(this,(uint)bVar6,4);
      this = pbVar7;
    }
    if (uVar3 == 0) break;
    bVar6 = *pbVar8;
    pbVar8 = pbVar8 + 1;
    pbVar7 = local_20;
  }
LAB_1000f7f9:
  pbVar7 = pbVar8 + -1;
LAB_1000f7fe:
  *param_2 = (int)pbVar7;
  if (local_14 == 0) {
    local_44 = 0;
    local_3a = 0;
    local_3e = (byte *)0x0;
    param_3 = (byte *)0x0;
    local_18 = 4;
    goto LAB_1000f90c;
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
    FUN_1000f3bf(local_60,local_8,(uint *)&local_44);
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
        FUN_1000fefa((int *)&local_44,(uint)pbVar8,param_4);
        param_3 = (byte *)CONCAT22(uStack_40,uStack_42);
        goto LAB_1000f891;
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
LAB_1000f891:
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
LAB_1000f90c:
  *(byte **)(param_1 + 3) = local_3e;
  *(byte **)(param_1 + 1) = param_3;
  param_1[5] = local_3a | (ushort)local_2c;
  *param_1 = local_44;
  return local_18;
}


// ==== FUN_1000f957 @ 1000f957 ====

undefined4 __cdecl
FUN_1000f957(uint param_1,uint param_2,uint param_3,int param_4,byte param_5,short *param_6)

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
          if ((param_2 != 0x80000000) || (param_1 != 0)) goto LAB_1000fa4c;
          pcVar11 = "1#INF";
        }
        else {
          if (param_1 != 0) {
LAB_1000fa4c:
            pcVar11 = "1#QNAN";
            goto LAB_1000fa51;
          }
          pcVar11 = "1#IND";
        }
        FUN_1000d390((uint *)(param_6 + 2),(uint *)pcVar11);
        *(undefined1 *)((int)psVar3 + 3) = 5;
      }
      else {
        pcVar11 = "1#SNAN";
LAB_1000fa51:
        FUN_1000d390((uint *)(param_6 + 2),(uint *)pcVar11);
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
    FUN_1000fefa((int *)&local_14,-(int)sVar8,1);
    if (0x3ffe < CONCAT11(cStack_9,local_a)) {
      sVar8 = sVar8 + 1;
      FUN_1000fcda((int *)&local_14,(int *)&local_20);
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
        FUN_1000f364((uint *)&local_14);
        param_6 = (short *)((int)param_6 + -1);
      } while (param_6 != (short *)0x0);
      if (iVar9 < 0) {
        param_6 = (short *)0x0;
        for (uVar5 = -iVar9 & 0xff; uVar5 != 0; uVar5 = uVar5 - 1) {
          FUN_1000f392((uint *)&local_14);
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
          FUN_1000f364((uint *)&local_14);
          FUN_1000f364((uint *)&local_14);
          ___add_12((uint *)&local_14,&param_1);
          FUN_1000f364((uint *)&local_14);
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
            if (psVar1 <= psVar7) goto LAB_1000fba9;
            break;
          }
          *(char *)psVar7 = '0';
        }
        psVar7 = (short *)((int)psVar7 + 1);
        *psVar3 = *psVar3 + 1;
LAB_1000fba9:
        *(char *)psVar7 = (char)*psVar7 + '\x01';
LAB_1000fbab:
        cVar4 = ((char)psVar7 - (char)psVar3) + -3;
        *(char *)((int)psVar3 + 3) = cVar4;
        *(undefined1 *)(cVar4 + 4 + (int)psVar3) = 0;
        return local_8;
      }
      for (; psVar1 <= psVar7; psVar7 = (short *)((int)psVar7 + -1)) {
        if ((char)*psVar7 != '0') {
          if (psVar1 <= psVar7) goto LAB_1000fbab;
          break;
        }
      }
      *psVar3 = 0;
      *(undefined1 *)(psVar3 + 1) = 0x20;
      *(undefined1 *)((int)psVar3 + 3) = 1;
      *(char *)psVar1 = '0';
      goto LAB_1000fbe1;
    }
  }
  *psVar3 = 0;
  *(undefined1 *)(psVar3 + 1) = 0x20;
  *(undefined1 *)((int)psVar3 + 3) = 1;
  *(undefined1 *)(psVar3 + 2) = 0x30;
LAB_1000fbe1:
  *(undefined1 *)((int)psVar3 + 5) = 0;
  return 1;
}


// ==== FUN_1000fbf0 @ 1000fbf0 ====

/* WARNING: Unable to track spacebase fully for stack */

void FUN_1000fbf0(void)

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


// ==== FUN_1000fc20 @ 1000fc20 ====

int __cdecl FUN_1000fc20(byte *param_1,byte *param_2)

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


// ==== _strncmp @ 1000fc60 ====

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


// ==== FUN_1000fca0 @ 1000fca0 ====

byte * __cdecl FUN_1000fca0(byte *param_1,byte *param_2)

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


// ==== FUN_1000fcda @ 1000fcda ====

void __cdecl FUN_1000fcda(int *param_1,int *param_2)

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
LAB_1000fd7d:
      piVar4[2] = 0;
      piVar4[1] = 0;
      *piVar4 = 0;
      return;
    }
    if (((uVar6 != 0) || (piVar1 = (int *)((int)piVar1 + 1), (param_1[2] & 0x7fffffffU) != 0)) ||
       ((uVar6 = 0, param_1[1] != 0 || (*param_1 != 0)))) {
      param_1 = piVar1;
      if (((uVar9 == 0) && (param_1 = (int *)((int)param_1 + 1), (param_2[2] & 0x7fffffffU) == 0))
         && ((param_2[1] == 0 && (*param_2 == 0)))) goto LAB_1000fd7d;
      local_14 = 0;
      local_8 = &local_24;
      param_2 = (int *)0x5;
      do {
        if (0 < (int)param_2) {
          local_c = (ushort *)(local_14 * 2 + (int)piVar4);
          local_10 = (ushort *)(piVar5 + 2);
          local_1c = param_2;
          do {
            iVar8 = FUN_1000f2e5(*(uint *)(local_8 + -2),(uint)*local_c * (uint)*local_10,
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
LAB_1000fe31:
        param_1._0_2_ = (ushort)param_1 - 1;
        if ((short)(ushort)param_1 < 0) {
          iVar8 = -(int)(short)(ushort)param_1;
          param_1._0_2_ = (ushort)param_1 + (short)iVar8;
          do {
            if ((local_28 & 1) != 0) {
              local_18 = local_18 + 1;
            }
            FUN_1000f392((uint *)&local_28);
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
          FUN_1000f364((uint *)&local_28);
          param_1 = (int *)((int)param_1 + 0xffff);
        } while (0 < (short)(ushort)param_1);
        if ((short)(ushort)param_1 < 1) goto LAB_1000fe31;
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
      if (0x7ffe < (ushort)param_1) goto LAB_1000feda;
      uVar6 = (ushort)param_1 | uVar11;
      *(undefined2 *)piVar4 = uStack_26;
      *(uint *)((int)piVar4 + 2) = CONCAT22(uStack_22,local_24);
      *(uint *)((int)piVar4 + 6) = CONCAT13(bStack_1d,CONCAT12(uStack_1e,local_20));
    }
    *(ushort *)((int)piVar4 + 10) = uVar6;
  }
  else {
LAB_1000feda:
    piVar4[1] = 0;
    *piVar4 = 0;
    piVar4[2] = (-(uint)(uVar11 != 0) & 0x80000000) + 0x7fff8000;
  }
  return;
}


// ==== FUN_1000fefa @ 1000fefa ====

void __cdecl FUN_1000fefa(int *param_1,uint param_2,int param_3)

{
  uint uVar1;
  uint uVar2;
  undefined **ppuVar3;
  undefined **ppuVar4;
  undefined2 local_10;
  undefined4 local_e;
  undefined2 uStack_a;
  undefined *puStack_8;
  
  ppuVar3 = &PTR_DAT_10014b20;
  if (param_2 != 0) {
    if ((int)param_2 < 0) {
      param_2 = -param_2;
      ppuVar3 = (undefined **)0x10014c80;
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
        FUN_1000fcda(param_1,(int *)ppuVar4);
      }
    }
  }
  return;
}


// ==== FUN_1000ff80 @ 1000ff80 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

uint __thiscall FUN_1000ff80(void *this,byte *param_1,byte *param_2)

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
  
  iVar2 = _DAT_100152ec;
  if (DAT_1001518c == 0) {
    bVar5 = 0xff;
    do {
      do {
        cVar6 = '\0';
        if (bVar5 == 0) goto LAB_1000ffce;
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
LAB_1000ffce:
    uVar7 = (uint)cVar6;
  }
  else {
    LOCK();
    _DAT_100152ec = _DAT_100152ec + 1;
    UNLOCK();
    bVar1 = 0 < DAT_100152e8;
    if (bVar1) {
      LOCK();
      UNLOCK();
      _DAT_100152ec = iVar2;
      FUN_1000dbd6(0x13);
      this = extraout_ECX;
    }
    uVar9 = (uint)bVar1;
    uVar7 = 0xff;
    uVar8 = 0;
    do {
      do {
        if ((char)uVar7 == '\0') goto LAB_1001002f;
        bVar5 = *param_2;
        uVar7 = CONCAT31((int3)(uVar7 >> 8),bVar5);
        param_2 = param_2 + 1;
        bVar4 = *param_1;
        uVar8 = CONCAT31((int3)(uVar8 >> 8),bVar4);
        param_1 = param_1 + 1;
      } while (bVar5 == bVar4);
      uVar8 = FUN_1000cd4b(this,uVar8);
      uVar7 = FUN_1000cd4b(this_00,uVar7);
      this = extraout_ECX_00;
    } while ((byte)uVar8 == (byte)uVar7);
    uVar8 = (uint)((byte)uVar8 < (byte)uVar7);
    uVar7 = (1 - uVar8) - (uint)(uVar8 != 0);
LAB_1001002f:
    if (uVar9 == 0) {
      LOCK();
      _DAT_100152ec = _DAT_100152ec + -1;
      UNLOCK();
    }
    else {
      FUN_1000dc37(0x13);
    }
  }
  return uVar7;
}


// ==== FUN_10010050 @ 10010050 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

undefined4 __cdecl FUN_10010050(byte *param_1,char *param_2,void *param_3)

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
  
  iVar2 = _DAT_100152ec;
  uVar6 = 0;
  if (param_3 != (void *)0x0) {
    if (DAT_1001518c == 0) {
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
        if (bVar3 != (byte)uVar4) goto LAB_100100af;
        param_3 = (void *)((int)param_3 + -1);
      } while (param_3 != (void *)0x0);
      uVar6 = 0;
      bVar3 = (byte)(uVar4 >> 8);
      bVar8 = bVar3 < (byte)uVar4;
      if (bVar3 != (byte)uVar4) {
LAB_100100af:
        uVar6 = 0xffffffff;
        if (!bVar8) {
          uVar6 = 1;
        }
      }
    }
    else {
      LOCK();
      _DAT_100152ec = _DAT_100152ec + 1;
      UNLOCK();
      bVar8 = 0 < DAT_100152e8;
      if (bVar8) {
        LOCK();
        UNLOCK();
        _DAT_100152ec = iVar2;
        FUN_1000dbd6(0x13);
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
        uVar7 = FUN_1000cd4b(param_3,uVar7);
        uVar5 = FUN_1000cd4b(this,uVar5);
        bVar8 = uVar5 < uVar7;
        if (uVar5 != uVar7) goto LAB_10010125;
        param_3 = (void *)((int)param_3 + -1);
      } while (param_3 != (void *)0x0);
      uVar6 = 0;
      bVar8 = uVar5 < uVar7;
      if (uVar5 != uVar7) {
LAB_10010125:
        uVar6 = 0xffffffff;
        if (!bVar8) {
          uVar6 = 1;
        }
      }
      if (uVar9 == 0) {
        LOCK();
        _DAT_100152ec = _DAT_100152ec + -1;
        UNLOCK();
      }
      else {
        FUN_1000dc37(0x13);
      }
    }
  }
  return uVar6;
}


// ==== Unwind@10010370 @ 10010370 ====

void Unwind_10010370(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10010376. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@10010390 @ 10010390 ====

void Unwind_10010390(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10010396. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@100103b0 @ 100103b0 ====

void Unwind_100103b0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100103b6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@100103d0 @ 100103d0 ====

void Unwind_100103d0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100103d6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@100103f0 @ 100103f0 ====

void Unwind_100103f0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100103f6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@10010410 @ 10010410 ====

void Unwind_10010410(void)

{
  int unaff_EBP;
  
  cSceneObject::~cSceneObject(*(cSceneObject **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@10010418 @ 10010418 ====

void Unwind_10010418(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10010423 @ 10010423 ====

void Unwind_10010423(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@1001042e @ 1001042e ====

void Unwind_1001042e(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10010450 @ 10010450 ====

void Unwind_10010450(void)

{
  int unaff_EBP;
  
  cSceneObject::~cSceneObject(*(cSceneObject **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10010470 @ 10010470 ====

void Unwind_10010470(void)

{
  int unaff_EBP;
  
  cSceneObject::~cSceneObject(*(cSceneObject **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@10010478 @ 10010478 ====

void Unwind_10010478(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10010483 @ 10010483 ====

void Unwind_10010483(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@1001048e @ 1001048e ====

void Unwind_1001048e(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100104b0 @ 100104b0 ====

void Unwind_100104b0(void)

{
  int unaff_EBP;
  
  cSceneObject::~cSceneObject(*(cSceneObject **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100104d0 @ 100104d0 ====

void Unwind_100104d0(void)

{
  int unaff_EBP;
  
  cSceneObject::~cSceneObject(*(cSceneObject **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@100104d8 @ 100104d8 ====

void Unwind_100104d8(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100104e3 @ 100104e3 ====

void Unwind_100104e3(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100104ee @ 100104ee ====

void Unwind_100104ee(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10010510 @ 10010510 ====

void Unwind_10010510(void)

{
  int unaff_EBP;
  
  cSceneObject::~cSceneObject(*(cSceneObject **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10010530 @ 10010530 ====

void Unwind_10010530(void)

{
  int unaff_EBP;
  
  cSceneObject::~cSceneObject(*(cSceneObject **)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@10010538 @ 10010538 ====

void Unwind_10010538(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10010550 @ 10010550 ====

void Unwind_10010550(void)

{
  int unaff_EBP;
  
  cSceneObject::~cSceneObject(*(cSceneObject **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10010570 @ 10010570 ====

void Unwind_10010570(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@1001057b @ 1001057b ====

void Unwind_1001057b(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1001057e. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + -0x40));
  return;
}


// ==== Unwind@10010590 @ 10010590 ====

void Unwind_10010590(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10010593. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@10010599 @ 10010599 ====

void Unwind_10010599(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1001059c. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@100105b0 @ 100105b0 ====

void Unwind_100105b0(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100105d0 @ 100105d0 ====

void Unwind_100105d0(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@100105db @ 100105db ====

void Unwind_100105db(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100105de. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + -0x14));
  return;
}


// ==== Unwind@100105e4 @ 100105e4 ====

void Unwind_100105e4(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100105e7. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@10010600 @ 10010600 ====

void Unwind_10010600(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10010620 @ 10010620 ====

void Unwind_10010620(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10010623. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@10010629 @ 10010629 ====

void Unwind_10010629(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10010640 @ 10010640 ====

void Unwind_10010640(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10010643. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 8));
  return;
}


// ==== Unwind@10010649 @ 10010649 ====

void Unwind_10010649(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10010660 @ 10010660 ====

void Unwind_10010660(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10010663. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 0xc));
  return;
}


// ==== Unwind@10010669 @ 10010669 ====

void Unwind_10010669(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x1001066c. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr(*(cAxStr **)(unaff_EBP + -0x10));
  return;
}


// ==== Unwind@10010680 @ 10010680 ====

void Unwind_10010680(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10010683. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@100106a0 @ 100106a0 ====

void Unwind_100106a0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100106a3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 0xc));
  return;
}


// ==== Unwind@100106a9 @ 100106a9 ====

void Unwind_100106a9(void)

{
  int unaff_EBP;
  
  FUN_10009fb2(*(LPVOID *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@100106c0 @ 100106c0 ====

void Unwind_100106c0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100106c3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@100106e0 @ 100106e0 ====

void Unwind_100106e0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100106e3. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@10010700 @ 10010700 ====

void Unwind_10010700(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10010703. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@10010720 @ 10010720 ====

void Unwind_10010720(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10010723. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@10010740 @ 10010740 ====

void Unwind_10010740(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10010743. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@10010760 @ 10010760 ====

void Unwind_10010760(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10010763. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(unaff_EBP + 4));
  return;
}


// ==== Unwind@10010780 @ 10010780 ====

void Unwind_10010780(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10010786. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


// ==== Unwind@1001078c @ 1001078c ====

void Unwind_1001078c(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x10010792. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 0xc));
  return;
}


// ==== Unwind@100107b0 @ 100107b0 ====

void Unwind_100107b0(void)

{
  int unaff_EBP;
  
                    /* WARNING: Could not recover jumptable at 0x100107b6. Too many branches */
                    /* WARNING: Treating indirect jump as call */
  cAxStr::~cAxStr((cAxStr *)(*(int *)(unaff_EBP + -0x10) + 8));
  return;
}


