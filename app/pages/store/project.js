import { createSlice } from '@reduxjs/toolkit'

const projectSlice = createSlice({
  name: 'project',
  initialState: { list: [] },
  reducers: {
    setList: (state, payload) => { state.list = { ...state.list, ...payload } },
  },
})

export const { setList } = projectSlice.actions
export default projectSlice.reducer