// ==== forced_0x10005690 @ 10005690 ====

undefined4 forced_0x10005690(cFile *param_1)

{
  int iVar1;
  uint uVar2;
  uint uVar3;
  undefined4 *puVar4;
  undefined4 *puVar5;
  uint unaff_retaddr;
  
  cFile::ReadString(param_1);
  iVar1 = *(int *)(param_1 + 0xc);
  uVar3 = 2;
  if ((uint)(*(int *)(param_1 + 8) - iVar1) < 2) {
    uVar3 = *(int *)(param_1 + 8) - iVar1;
  }
  puVar4 = (undefined4 *)(iVar1 + *(int *)(param_1 + 4));
  puVar5 = (undefined4 *)register0x00000010;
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
  *(uint *)(param_1 + 0xc) = iVar1 + uVar3;
  *(uint *)(DAT_10014f68 + 0xc) = unaff_retaddr & 0xffff;
  iVar1 = *(int *)(param_1 + 0xc);
  uVar3 = 2;
  if ((uint)(*(int *)(param_1 + 8) - iVar1) < 2) {
    uVar3 = *(int *)(param_1 + 8) - iVar1;
  }
  puVar4 = (undefined4 *)(iVar1 + *(int *)(param_1 + 4));
  puVar5 = (undefined4 *)register0x00000010;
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
  *(uint *)(param_1 + 0xc) = iVar1 + uVar3;
  *(uint *)(DAT_10014f68 + 0x10) = unaff_retaddr & 0xffff;
  cAxStr::~cAxStr((cAxStr *)&stack0xfffffff8);
  return 1;
}


// ==== forced_0x100069a0 @ 100069a0 ====

undefined4 forced_0x100069a0(cFile *param_1)

{
  cHelper *this;
  cAxStr *pcVar1;
  int iVar2;
  cSceneObject *pcVar3;
  void *pvStack_c;
  undefined *puStack_8;
  undefined4 uStack_4;
  
  uStack_4 = 0xffffffff;
  puStack_8 = &UNK_100105ed;
  pvStack_c = ExceptionList;
  if (DAT_10014f72 == '\0') {
    return 0;
  }
  ExceptionList = &pvStack_c;
  this = operator_new(0xcc);
  pcVar3 = (cSceneObject *)0x0;
  uStack_4 = 0;
  if (this != (cHelper *)0x0) {
    pcVar3 = (cSceneObject *)cHelper::cHelper(this);
  }
  uStack_4 = 0xffffffff;
  *(undefined4 *)(pcVar3 + 0xbc) = DAT_10014f68;
  cFile::ReadString(param_1);
  puStack_8 = (undefined *)0x1;
  FUN_10005f10(param_1);
  pcVar1 = (cAxStr *)cAxStr::cAxStr((cAxStr *)&stack0x00000000,s_Target_100140a8);
  puStack_8._0_1_ = 2;
  iVar2 = cAxStr::operator==((cAxStr *)&stack0xffffffe8,pcVar1);
  puStack_8 = (undefined *)CONCAT31(puStack_8._1_3_,1);
  cAxStr::~cAxStr((cAxStr *)&stack0x00000000);
  if ((iVar2 != 0) && (*(int *)(*(cCamera **)(pcVar3 + 0x10) + 4) == 2)) {
    cCamera::SetTarget(*(cCamera **)(pcVar3 + 0x10),pcVar3);
  }
  FUN_10006380(param_1,*(cSpline **)(pcVar3 + 0xc0));
  FUN_10006050(param_1,*(cSpline **)(pcVar3 + 0xc4));
  FUN_10006380(param_1,*(cSpline **)(pcVar3 + 200));
  puStack_8 = (undefined *)0xffffffff;
  cAxStr::~cAxStr((cAxStr *)&stack0xffffffe8);
  ExceptionList = this;
  return 1;
}


