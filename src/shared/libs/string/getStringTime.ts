export const getStringTime = (hour: any, min: any) => {

  if (min < 10) min = "0" + min
  if (hour < 10) hour = "0" + hour

  return hour + ":" + min

}