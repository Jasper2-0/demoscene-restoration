// CreateVtableFunctions.java — Ghidra post-analysis script for contour.exe: create a function at
// every dword in .rdata/.data that points into .text and is not already inside a function.
// WHY: contour's engine and effects are C++ reached through vtables; Ghidra's auto-analysis leaves
// most virtual methods undefined (e.g. the display context's 0x417da0..0x4185b0), so the decompile
// export missed them. A reading aid only: a data dword that merely looks like a code address can
// create a bogus function; quote the listing for anything that matters.
import ghidra.app.script.GhidraScript;
import ghidra.app.cmd.function.CreateFunctionCmd;
import ghidra.app.cmd.disassemble.DisassembleCommand;
import ghidra.program.model.address.*;
import ghidra.program.model.mem.*;
public class CreateVtableFunctions extends GhidraScript {
  public void run() throws Exception {
    Memory mem = currentProgram.getMemory();
    MemoryBlock text = mem.getBlock(".text");
    int made = 0;
    for (String name : new String[] {".rdata", ".data"}) {
      MemoryBlock b = mem.getBlock(name); if (b == null) continue;
      for (Address a = b.getStart(); a.compareTo(b.getEnd().subtract(3)) < 0; a = a.add(4)) {
        long v;
        try { v = mem.getInt(a) & 0xffffffffL; } catch (Exception e) { continue; }
        Address t = toAddr(v);
        if (!text.contains(t)) continue;
        if (getFunctionContaining(t) != null) continue;
        new DisassembleCommand(t, null, true).applyTo(currentProgram, monitor);
        if (new CreateFunctionCmd(t).applyTo(currentProgram, monitor)) made++;
      }
    }
    println("CreateVtableFunctions: created " + made + " functions");
  }
}
