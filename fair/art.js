'use strict';
// The pictures double as stamps on the grade cards and objects in the activities.
const fairArt=(()=>{
  const face='<path d="M39 50v3m22-3v3" stroke-width="5"/><path d="M45 57q5 7 10 0" fill="none"/><path d="M29 57h4m34 0h4" stroke="#ff9085" stroke-width="5"/>';
  const colors={red:'#ff635e',yellow:'#ffd454',blue:'#50b8f2'};
  const balloon=(color)=>'<path d="M48 67c-16 15 16 14 0 27" stroke="#477291" fill="none"/><path d="M45 63l-3 11h16l-4-11" fill="'+color+'"/><path d="M50 68C17 61 12 9 50 9s33 52 0 59Z" fill="'+color+'"/><path d="M33 30Q35 21 45 19" stroke="white" stroke-width="6" fill="none"/><g transform="translate(0 -10)">'+face+'</g>';
  const pet=(ear,color)=>ear+'<path d="M17 57q1-32 33-32t33 32q0 27-33 27T17 57Z" fill="'+color+'"/><ellipse cx="50" cy="63" rx="18" ry="13" fill="#fff6df" stroke="none"/>'+face+'<path d="M47 56h6l-3 3Z" fill="#784a45"/>';
  const items={
    balloon:balloon(colors.red),blue:balloon(colors.blue),yellow:balloon(colors.yellow),
    cat:pet('<path d="M21 49L19 16q1-9 26 12h10q26-21 26-12l-2 33" fill="#ffaa55"/>','#ffbf69')+'<path d="m41 28 2 7m7-9v10m9-8-2 7" stroke="#b9662d"/><path d="M25 57 8 54m17 9-16 5m66-11 17-3m-17 9 16 5"/>',
    rabbit:pet('<path d="M32 43Q11 8 28 5q11-1 16 35M56 40Q61 4 72 5q17 3-4 38" fill="white"/>','#fff9fa'),
    dog:pet('','#ffe7bc')+'<path d="M30 29Q12 21 7 50q-4 20 12 13ZM70 29q18-8 23 21 4 20-12 13Z" fill="#b97b50"/>',
    cake:'<path d="M16 46Q13 35 28 32q1-13 19-13t24 13q14-1 14 15v6H16Z" fill="#fff6df"/><path d="M17 47h66L74 83q0 5-8 5H34q-8 0-8-5Z" fill="#7cceff"/><path d="M34 57l4 21m12-21v21m16-21-4 21" stroke="#418bc7"/><path d="M14 43q0-8 12-8l48-1q14 0 14 12t-18 6q-10 12-20 0-10 12-21 0-17 6-15-9" fill="#ffb5cb"/><circle cx="48" cy="21" r="12" fill="#ff6463"/><path d="M48 13q2-11 13-8" fill="none"/>',
    tent:'<path d="M50 32V4l23 7-23 7" fill="#ffc741"/><path d="M16 50h68v38H16Z" fill="#fff8e4"/><path d="M24 49v38m52 0V49" stroke="#ef6760" stroke-width="10"/><path d="M38 88l12-30 12 30" fill="#503e74"/><path d="M8 48 50 21 92 48v6q-8 12-17 0-8 12-17 0-8 12-16 0-9 12-17 0-8 12-17 0Z" fill="#ff8a76"/><path d="M25 48l25-27-8 27m16 0-8-27 25 27" fill="#fff4cc" stroke="none"/>',
    clock:'<path d="M32 13Q17 0 7 24l12 10m49-21Q83 0 93 24L81 34M31 75 21 90m48-15 10 15" fill="#ffd255"/><circle cx="50" cy="50" r="37" fill="#69d4c6"/><circle cx="50" cy="50" r="29" fill="#fffcf0"/><path d="M50 74V50L39 38M50 24v4m26 22h-4m-44 0h-4" fill="none"/><circle cx="50" cy="50" r="3" fill="#ff8366"/>',
    star:'<path d="M50 3v13m-8-2h16M50 78v15m-6-12-2 10m14-10 2 10" stroke="#bc6249"/><path d="M45 17q5-11 10 0l9 16 19 3q11 2 4 10L72 59l4 19q1 10-9 5L50 73 33 83q-10 5-9-5l4-19L13 46Q6 38 17 36l19-3Z" fill="#ffd250"/><path d="M30 42h6l4-3" stroke="white" stroke-width="5"/>'+face
  };
  return name=>'<svg aria-hidden="true" class="fairArt" viewBox="0 0 100 100"><g stroke="#253b56" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" fill="none">'+items[name]+'</g></svg>';
})();
