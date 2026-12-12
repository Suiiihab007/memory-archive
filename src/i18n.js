const BN={Gallery:'গ্যালারি',Albums:'অ্যালবাম',Timeline:'সময়রেখা',Upload:'আপলোড',Day:'দিন',Night:'রাত','Search memories':'স্মৃতি খুঁজুন',Editorial:'সম্পাদকীয়','Film strip':'ফিল্ম স্ট্রিপ',
Slideshow:'স্লাইডশো','Random memory':'যেকোনো স্মৃতি',Previous:'আগের',Next:'পরের',Close:'বন্ধ',Favourite:'প্রিয়তে রাখুন',Unfavourite:'প্রিয় থেকে সরান',Edit:'সম্পাদনা',views:'বার দেখা',view:'বার দেখা',
'All albums':'সব অ্যালবাম',Favourites:'প্রিয়','On this day':'আজকের দিনে','Show more':'আরও দেখুন','Manage photos and backup':'ছবি ও ব্যাকআপ পরিচালনা','Scroll for the story':'গল্প পড়তে স্ক্রল করুন',
Memory:'স্মৃতি','By year':'বছর অনুযায়ী','By month':'মাস অনুযায়ী','By day':'দিন অনুযায়ী',Undated:'তারিখ নেই','Same outfit':'একই পোশাক',Play:'চালান',Pause:'থামান',Mute:'নীরব',Unmute:'শব্দ চালু'};
let lang='en';
export const setLang=l=>{lang=l};
export const t=s=>lang==='bn'?BN[s]??s:s;
export const localise=m=>lang==='bn'?{...m,title:m.titleBn||m.title,description:m.descriptionBn||m.description}:m;
