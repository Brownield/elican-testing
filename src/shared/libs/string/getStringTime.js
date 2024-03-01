export const getStringTime = (hour, min) => {

  if (min < 10) min = "0" + min
  if (hour < 10) hour = "0" + hour

  return hour + ":" + min

}