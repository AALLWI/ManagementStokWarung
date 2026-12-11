import { createSlice, nanoid, PayloadAction } from "@reduxjs/toolkit";
import type { Toast } from "../../types";
const toast = createSlice({
  name: "toast", initialState: [] as Toast[],
  reducers: {
    pushToast: { reducer: (s, a: PayloadAction<Toast>) => { s.push(a.payload) }, prepare: (text: string, kind: Toast["kind"] = "success") => ({ payload: { id: nanoid(), text, kind } }) },
    dropToast: (s, a: PayloadAction<string>) => s.filter(t => t.id !== a.payload),
  },
});
export const { pushToast, dropToast } = toast.actions;
export default toast.reducer;
