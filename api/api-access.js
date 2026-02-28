import axios from "./axios-config";

export function getItems() {
  return axios.get("items")
    .then(resp => resp.data)
    .catch(err => {
      console.error('Error fetching items:', err);
      throw err;
    });
}
export function insertRun(userId, score){
  return axios.post("runs", {userId, score})
  .then(resp => resp.data)
  .catch(err => {
    console.error('Error adding run: ', err)
    throw err;
  })
}
export function insertRunItem(runId, userId, ItemId, userName){
  return axios.post("run-items", {runId, userId, ItemId, userName})
  .then(resp => resp.data)
  .catch(err => {
    console.error('Error adding run-item: ', err)
    throw err;
  })
}