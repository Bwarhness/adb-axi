import { describe, expect, it } from "vitest";
import { parseDevicesOutput, parseDeviceArgs } from "./context.js";
describe("parseDevicesOutput", () => {
    it("parses adb devices -l output", () => {
        const output = `List of devices attached
emulator-5554          device product:sdk_gphone64_x86_64 model:sdk_gphone64_x86_64 device:emu64xa transport_id:1
ABCD1234               offline transport_id:2`;
        const devices = parseDevicesOutput(output);
        expect(devices).toHaveLength(2);
        expect(devices[0]).toEqual({
            serial: "emulator-5554",
            state: "device",
            product: "sdk_gphone64_x86_64",
            model: "sdk_gphone64_x86_64",
            device: "emu64xa",
            transport: undefined,
        });
        expect(devices[1].serial).toBe("ABCD1234");
        expect(devices[1].state).toBe("offline");
    });
    it("returns empty array for empty output", () => {
        expect(parseDevicesOutput("")).toEqual([]);
        expect(parseDevicesOutput("List of devices attached\n")).toEqual([]);
    });
});
describe("parseDeviceArgs", () => {
    it("extracts -s serial flag", () => {
        const result = parseDeviceArgs(["-s", "emulator-5554", "shell", "ls"]);
        expect(result.serialFlag).toBe("emulator-5554");
        expect(result.strippedArgs).toEqual(["shell", "ls"]);
    });
    it("extracts -s=serial flag", () => {
        const result = parseDeviceArgs(["-s=ABCD", "logcat"]);
        expect(result.serialFlag).toBe("ABCD");
        expect(result.strippedArgs).toEqual(["logcat"]);
    });
    it("extracts -d and -e flags", () => {
        expect(parseDeviceArgs(["-d", "shell"]).usb).toBe(true);
        expect(parseDeviceArgs(["-e", "shell"]).emulator).toBe(true);
    });
});
//# sourceMappingURL=context.test.js.map