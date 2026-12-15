export const weatherTopic='weather'
export const weatherLocationTopic='weather:location'

const locationPattern=/^[\p{L}\p{M}\d][\p{L}\p{M}\d .,'’()\-]{0,99}$/u
export function validLocation(location){
 return typeof location==='string'&&locationPattern.test(location)
}
export function weatherLocation(question){
 const match=question.match(/\b(?:weather|temperature)\s+(?:right now\s+)?(?:in|at|for)\s+(.+)/i)
 return (match?.[1]||'').replace(/[?!]+$/,'').replace(/\s+(?:today|now|right now|please)$/i,'').trim()
}
export function weatherReply({city,region,country,celsius,feelsLike,condition}){
 const place=[...new Set([city,region,country].filter(Boolean))].join(', ')
 return `Current weather in ${place} is ${celsius}°C with ${condition.toLowerCase()}. It feels like ${feelsLike}°C.`
}
