import { RuleTester } from "eslint";
console.log(Object.keys((await import("eslint")).default?.rules ?? {}).length);
