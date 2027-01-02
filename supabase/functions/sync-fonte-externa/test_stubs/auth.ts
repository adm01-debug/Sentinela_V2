// O gate e o real (_shared/auth.ts): sem credencial valida nada passa. Ele usa
// o createClient do import map, que aqui responde pelo banco em memoria.
export { requireCronOrServiceRole } from "../../_shared/auth.ts";
