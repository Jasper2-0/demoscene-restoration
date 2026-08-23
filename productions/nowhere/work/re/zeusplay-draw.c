// ==== forced_0x10001370 @ 10001370 ====

/* WARNING: Globals starting with '_' overlap smaller symbols at the same address */

void __fastcall forced_0x10001370(int *param_1)

{
  int iVar1;
  uint uVar2;
  cCamera *this;
  int *extraout_ECX;
  int *piStack_14;
  
  if ((char)param_1[6] != '\0') {
    piStack_14 = param_1;
    if ((char)param_1[4] == '\0') {
      piStack_14 = (int *)0x1000138e;
      (**(code **)(*param_1 + 0x10))();
      piStack_14 = extraout_ECX;
    }
    cAxStr::cAxStr((cAxStr *)&piStack_14,(cAxStr *)(param_1 + 0x32f));
    iVar1 = cAxMaterialManager::GetMaterial(*(cAxMaterialManager **)(*(int *)demo_exref + 0x10));
    cAxMaterialManager::SetMaterial(*(cAxMaterialManager **)(*(int *)demo_exref + 0x10),iVar1);
    uVar2 = AxGetTimer();
    param_1[0xb] = (int)((float)(uVar2 - param_1[10]) * _DAT_1000815c * (float)param_1[5] +
                        (float)param_1[0xb]);
    uVar2 = AxGetTimer();
    param_1[10] = uVar2;
    cAxStr::cAxStr((cAxStr *)&stack0xffffffe8,s_camera01_1000a190);
    this = cScene::GetCamera((cScene *)param_1[0x330]);
    cCamera::SetAsCurrent(this);
    cScene::Render((cScene *)param_1[0x330],(float)param_1[0xb]);
  }
  return;
}


// ==== forced_0x10001ad0 @ 10001ad0 ====

void __thiscall forced_0x10001ad0(int param_1,int param_2,cAxStr *param_3)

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


// ==== forced_0x10001a50 @ 10001a50 ====

void __thiscall forced_0x10001a50(int *param_1,undefined4 param_2,undefined4 param_3)

{
  int iVar1;
  cAxStr *this;
  int iVar2;
  void *pvStack_c;
  undefined1 *puStack_8;
  undefined4 uStack_4;
  
  puStack_8 = &LAB_10007879;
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


