import { createSlice } from '@reduxjs/toolkit';

let _id = 0;
const slice = createSlice({
  name: 'notifications',
  initialState: { list: [] },
  reducers: {
    add:    (s, { payload }) => { s.list.push({ id: ++_id, ...payload }); },
    remove: (s, { payload }) => { s.list = s.list.filter(n => n.id !== payload); },
  },
});

export const { add, remove } = slice.actions;

export const notify = (message, type = 'info') => dispatch => {
  const id = ++_id;
  dispatch(add({ id, message, type }));
  setTimeout(() => dispatch(remove(id)), 4000);
};

export default slice.reducer;