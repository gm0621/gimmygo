// Shared by the story header, the collection and the delivery game.
export const cloud=`<g stroke="#224976" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
 <path d="M23 77C-5 77 -3 39 21 38C22 7 49 -1 67 17Q97 6 104 35C142 40 128 86 101 79Q87 96 63 81Q41 94 23 77Z" fill="#c4edff"/>
 <path d="M22 69C2 67 2 41 27 42Q25 11 55 17L56 26Q88 13 97 40C130 44 118 76 97 67Q77 80 61 69Q45 82 22 69" fill="#fffef0" stroke="none"/>
 <path d="M45 47v6M82 47v6M57 56Q64 65 70 56" fill="none"/>
 <path d="M28 58h8M92 58h8" stroke="#fa949d" stroke-width="7"/>
 <path d="M61 21Q42 22 44 5Q56 5 61 21Q66 0 82 4Q76 23 61 21Z" fill="#76de97" stroke-width="3"/>
</g>`;
const wing='<path d="M45 98Q27 68 4 76Q3 91 16 94Q6 100 26 108Q20 118 45 117L57 105Z" fill="#f9ffff"/><path d="M37 103L20 92M39 110L28 107" fill="none" stroke="#76bada" stroke-width="4"/>';
const boot='<path d="M68 77V121" stroke-width="10"/><path d="M57 115L78 118L75 149H41C29 149 32 133 55 133Z" fill="#fe5362"/><path d="M55 118H79V127H55Z" fill="#fff3bb"/>';
const mirror=shape=>shape+'<g transform="translate(172 0) scale(-1 1)">'+shape+'</g>';
const bell='<path d="M126 109v8" stroke-width="6"/><circle cx="126" cy="143" r="5" fill="#ff9347"/><path d="M104 139L111 129Q112 111 126 112Q141 113 142 129L148 139Z" fill="#ffd94b"/><path d="M119 126L122 121" stroke="#fff6d2"/>';
const leaf='<path d="M115 109Q143 103 153 121Q156 141 155 144Q117 147 112 109Z" fill="#69df76"/><path d="M113 110L141 134M128 124L140 122" stroke="#237968" fill="none"/>';
export function umbrella(bits){
  const dino=bits[0]==='1',blue=bits[1]==='1',charm=bits.length>=3,feet=bits.length===4&&bits[3]==='0',fly=bits[3]==='1';
  const [shade,main]=bits.length<2?['#91b7d0','#f5fff4']:blue?['#179fdc','#64eaff']:['#ff8c29','#ffdc45'];
  return `<g stroke="#263064" stroke-linejoin="round" stroke-linecap="round" stroke-width="5">
    ${fly?mirror(wing):feet?mirror(boot):''}
    <path d="M86 80V126Q86 155 64 141Q59 137 61 131" stroke-width="10" fill="none" ${feet?'visibility="hidden"':''}/>
    <path d="M86 80V126Q86 155 64 141Q59 137 61 131" stroke="#fc8963" stroke-width="4" fill="none" ${feet?'visibility="hidden"':''}/>
    ${dino?'<path d="M23 57L17 24L51 29L65 5L88 21L113 4L125 29L152 24L148 63" fill="#ff745b"/>':'<path d="M72 31Q43 -1 85 13Q112 -5 103 27" fill="'+main+'"/>'}
    <path d="M9 96C16 2 154 -7 163 96Q142 78 124 100Q86 79 48 100Q29 78 9 96Z" fill="${shade}"/>
    <path d="M48 100C51 -7 121 -8 124 100Q85 79 48 100Z" fill="${main}" stroke-width="3"/>
    <path d="M66 46Q70 35 79 31" fill="none" stroke="#fffce5" stroke-width="7"/>
    <path d="M64 61v6M107 61v6" stroke-width="8"/><path d="M46 73h8M119 73h8" stroke="#f57886" stroke-width="8"/>
    ${dino?'<path d="M54 87L65 105L78 89L91 108L104 89L114 103L122 87" fill="#fff"/><path d="M76 74Q86 80 96 74" fill="none"/>':'<path d="M70 76Q86 61 103 76Q87 92 70 76Z" fill="#ff7852" stroke-width="4"/>'}
    <path d="M9 95Q29 80 48 100Q85 81 124 100Q143 79 163 95" fill="none"/>
    ${charm?'<path d="M124 100L121 114" fill="none"/>'+(bits[2]==='1'?bell:leaf):''}
  </g>`;
}
export const umbrellaBadge=bits=>'<span class="rainBadge"><svg aria-hidden="true" viewBox="0 0 172 158">'+umbrella(bits)+'</svg></span>';
