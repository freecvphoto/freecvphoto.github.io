/* Free CV Photo — Bangladesh location & suggestion data.
   All 8 divisions, all 64 districts, upazilas per district.
   English names; Bangla (bn) for divisions and districts. */
(function () {
  "use strict";
  function d(bn, upazilas) { return { bn: bn, upazilas: upazilas }; }

  var divisions = {
    "Dhaka": { bn: "ঢাকা", districts: {
      "Dhaka": d("ঢাকা", ["Dhamrai","Dohar","Keraniganj","Nawabganj","Savar"]),
      "Faridpur": d("ফরিদপুর", ["Alfadanga","Bhanga","Boalmari","Char Bhadrasan","Faridpur Sadar","Madhukhali","Nagarkanda","Sadarpur","Saltha"]),
      "Gazipur": d("গাজীপুর", ["Gazipur Sadar","Kaliakair","Kaliganj","Kapasia","Sreepur"]),
      "Gopalganj": d("গোপালগঞ্জ", ["Gopalganj Sadar","Kashiani","Kotalipara","Muksudpur","Tungipara"]),
      "Kishoreganj": d("কিশোরগঞ্জ", ["Austagram","Bajitpur","Bhairab","Hossainpur","Itna","Karimganj","Katiadi","Kishoreganj Sadar","Kuliarchar","Mithamain","Nikli","Pakundia","Tarail"]),
      "Madaripur": d("মাদারীপুর", ["Dasar","Kalkini","Madaripur Sadar","Rajoir","Shibchar"]),
      "Manikganj": d("মানিকগঞ্জ", ["Daulatpur","Ghior","Harirampur","Manikganj Sadar","Saturia","Shibalaya","Singair"]),
      "Munshiganj": d("মুন্সীগঞ্জ", ["Gazaria","Lohajang","Munshiganj Sadar","Sirajdikhan","Sreenagar","Tongibari"]),
      "Narayanganj": d("নারায়ণগঞ্জ", ["Araihazar","Bandar","Narayanganj Sadar","Rupganj","Sonargaon"]),
      "Narsingdi": d("নরসিংদী", ["Belabo","Manohardi","Narsingdi Sadar","Palash","Raipura","Shibpur"]),
      "Rajbari": d("রাজবাড়ী", ["Baliakandi","Goalanda","Kalukhali","Pangsha","Rajbari Sadar"]),
      "Shariatpur": d("শরীয়তপুর", ["Bhedarganj","Damudya","Gosairhat","Naria","Shariatpur Sadar","Zajira"]),
      "Tangail": d("টাঙ্গাইল", ["Basail","Bhuapur","Delduar","Dhanbari","Ghatail","Gopalpur","Kalihati","Madhupur","Mirzapur","Nagarpur","Sakhipur","Tangail Sadar"])
    }},
    "Chattogram": { bn: "চট্টগ্রাম", districts: {
      "Bandarban": d("বান্দরবান", ["Alikadam","Bandarban Sadar","Lama","Naikhongchhari","Rowangchhari","Ruma","Thanchi"]),
      "Brahmanbaria": d("ব্রাহ্মণবাড়িয়া", ["Akhaura","Ashuganj","Bancharampur","Bijoynagar","Brahmanbaria Sadar","Kasba","Nabinagar","Nasirnagar","Sarail"]),
      "Chandpur": d("চাঁদপুর", ["Chandpur Sadar","Faridganj","Haimchar","Haziganj","Kachua","Matlab Dakshin","Matlab Uttar","Shahrasti"]),
      "Chattogram": d("চট্টগ্রাম", ["Anwara","Banshkhali","Boalkhali","Chandanaish","Fatikchhari","Hathazari","Karnaphuli","Lohagara","Mirsharai","Patiya","Rangunia","Raozan","Sandwip","Satkania","Sitakunda"]),
      "Cox's Bazar": d("কক্সবাজার", ["Chakaria","Cox's Bazar Sadar","Eidgaon","Kutubdia","Maheshkhali","Pekua","Ramu","Teknaf","Ukhiya"]),
      "Cumilla": d("কুমিল্লা", ["Barura","Brahmanpara","Burichang","Chandina","Chauddagram","Cumilla Sadar","Cumilla Sadar Dakshin","Daudkandi","Debidwar","Homna","Laksam","Manoharganj","Meghna","Muradnagar","Nangalkot","Titas"]),
      "Feni": d("ফেনী", ["Chhagalnaiya","Daganbhuiyan","Feni Sadar","Fulgazi","Parshuram","Sonagazi"]),
      "Khagrachhari": d("খাগড়াছড়ি", ["Dighinala","Guimara","Khagrachhari Sadar","Lakshmichhari","Mahalchhari","Manikchhari","Matiranga","Panchhari","Ramgarh"]),
      "Lakshmipur": d("লক্ষ্মীপুর", ["Kamalnagar","Lakshmipur Sadar","Raipur","Ramganj","Ramgati"]),
      "Noakhali": d("নোয়াখালী", ["Begumganj","Chatkhil","Companiganj","Hatiya","Kabirhat","Noakhali Sadar","Senbagh","Sonaimuri","Subarnachar"]),
      "Rangamati": d("রাঙ্গামাটি", ["Baghaichhari","Barkal","Belaichhari","Juraichhari","Kaptai","Kawkhali","Langadu","Naniarchar","Rajosthali","Rangamati Sadar"])
    }},
    "Khulna": { bn: "খুলনা", districts: {
      "Bagerhat": d("বাগেরহাট", ["Bagerhat Sadar","Chitalmari","Fakirhat","Kachua","Mollahat","Mongla","Morrelganj","Rampal","Sarankhola"]),
      "Chuadanga": d("চুয়াডাঙ্গা", ["Alamdanga","Chuadanga Sadar","Damurhuda","Jibannagar"]),
      "Jashore": d("যশোর", ["Abhaynagar","Bagherpara","Chaugachha","Jashore Sadar","Jhikargachha","Keshabpur","Manirampur","Sharsha"]),
      "Jhenaidah": d("ঝিনাইদহ", ["Harinakunda","Jhenaidah Sadar","Kaliganj","Kotchandpur","Maheshpur","Shailkupa"]),
      "Khulna": d("খুলনা", ["Batiaghata","Dacope","Dighalia","Dumuria","Koyra","Paikgachha","Phultala","Rupsha","Terokhada"]),
      "Kushtia": d("কুষ্টিয়া", ["Bheramara","Daulatpur","Khoksa","Kumarkhali","Kushtia Sadar","Mirpur"]),
      "Magura": d("মাগুরা", ["Magura Sadar","Mohammadpur","Shalikha","Sreepur"]),
      "Meherpur": d("মেহেরপুর", ["Gangni","Meherpur Sadar","Mujibnagar"]),
      "Narail": d("নড়াইল", ["Kalia","Lohagara","Narail Sadar"]),
      "Satkhira": d("সাতক্ষীরা", ["Assasuni","Debhata","Kalaroa","Kaliganj","Satkhira Sadar","Shyamnagar","Tala"])
    }},
    "Rajshahi": { bn: "রাজশাহী", districts: {
      "Bogura": d("বগুড়া", ["Adamdighi","Bogura Sadar","Dhunat","Dhupchanchia","Gabtali","Kahaloo","Nandigram","Sariakandi","Shajahanpur","Sherpur","Shibganj","Sonatala"]),
      "Chapai Nawabganj": d("চাঁপাইনবাবগঞ্জ", ["Bholahat","Gomastapur","Nachole","Nawabganj Sadar","Shibganj"]),
      "Joypurhat": d("জয়পুরহাট", ["Akkelpur","Joypurhat Sadar","Kalai","Khetlal","Panchbibi"]),
      "Naogaon": d("নওগাঁ", ["Atrai","Badalgachhi","Dhamoirhat","Mahadebpur","Manda","Naogaon Sadar","Niamatpur","Patnitala","Porsha","Raninagar","Sapahar"]),
      "Natore": d("নাটোর", ["Bagatipara","Baraigram","Gurudaspur","Lalpur","Naldanga","Natore Sadar","Singra"]),
      "Pabna": d("পাবনা", ["Atgharia","Bera","Bhangura","Chatmohar","Faridpur","Ishwardi","Pabna Sadar","Santhia","Sujanagar"]),
      "Rajshahi": d("রাজশাহী", ["Bagha","Bagmara","Charghat","Durgapur","Godagari","Mohanpur","Paba","Puthia","Tanore"]),
      "Sirajganj": d("সিরাজগঞ্জ", ["Belkuchi","Chauhali","Kamarkhanda","Kazipur","Raiganj","Shahjadpur","Sirajganj Sadar","Tarash","Ullahpara"])
    }},
    "Barishal": { bn: "বরিশাল", districts: {
      "Barguna": d("বরগুনা", ["Amtali","Bamna","Barguna Sadar","Betagi","Patharghata","Taltoli"]),
      "Barishal": d("বরিশাল", ["Agailjhara","Babuganj","Bakerganj","Banaripara","Barishal Sadar","Gournadi","Hizla","Mehendiganj","Muladi","Wazirpur"]),
      "Bhola": d("ভোলা", ["Bhola Sadar","Burhanuddin","Char Fasson","Daulatkhan","Lalmohan","Manpura","Tazumuddin"]),
      "Jhalokati": d("ঝালকাঠি", ["Jhalokati Sadar","Kathalia","Nalchity","Rajapur"]),
      "Patuakhali": d("পটুয়াখালী", ["Bauphal","Dashmina","Dumki","Galachipa","Kalapara","Mirzaganj","Patuakhali Sadar","Rangabali"]),
      "Pirojpur": d("পিরোজপুর", ["Bhandaria","Indurkani","Kawkhali","Mathbaria","Nazirpur","Nesarabad","Pirojpur Sadar"])
    }},
    "Sylhet": { bn: "সিলেট", districts: {
      "Habiganj": d("হবিগঞ্জ", ["Ajmiriganj","Bahubal","Baniachong","Chunarughat","Habiganj Sadar","Lakhai","Madhabpur","Nabiganj","Sayestaganj"]),
      "Moulvibazar": d("মৌলভীবাজার", ["Barlekha","Juri","Kamalganj","Kulaura","Moulvibazar Sadar","Rajnagar","Sreemangal"]),
      "Sunamganj": d("সুনামগঞ্জ", ["Bishwamvarpur","Chhatak","Derai","Dharamapasha","Dowarabazar","Jagannathpur","Jamalganj","Madhyanagar","Shalla","Shantiganj","Sunamganj Sadar","Tahirpur"]),
      "Sylhet": d("সিলেট", ["Balaganj","Beanibazar","Bishwanath","Companiganj","Dakshin Surma","Fenchuganj","Golapganj","Gowainghat","Jaintiapur","Kanaighat","Osmaninagar","Sylhet Sadar","Zakiganj"])
    }},
    "Rangpur": { bn: "রংপুর", districts: {
      "Dinajpur": d("দিনাজপুর", ["Biral","Birampur","Birganj","Bochaganj","Chirirbandar","Dinajpur Sadar","Fulbari","Ghoraghat","Hakimpur","Kaharole","Khansama","Nababganj","Parbatipur"]),
      "Gaibandha": d("গাইবান্ধা", ["Fulchhari","Gaibandha Sadar","Gobindaganj","Palashbari","Sadullapur","Saghata","Sundarganj"]),
      "Kurigram": d("কুড়িগ্রাম", ["Bhurungamari","Char Rajibpur","Chilmari","Fulbari","Kurigram Sadar","Nageshwari","Rajarhat","Raomari","Ulipur"]),
      "Lalmonirhat": d("লালমনিরহাট", ["Aditmari","Hatibandha","Kaliganj","Lalmonirhat Sadar","Patgram"]),
      "Nilphamari": d("নীলফামারী", ["Dimla","Domar","Jaldhaka","Kishoreganj","Nilphamari Sadar","Saidpur"]),
      "Panchagarh": d("পঞ্চগড়", ["Atwari","Boda","Debiganj","Panchagarh Sadar","Tetulia"]),
      "Rangpur": d("রংপুর", ["Badarganj","Gangachara","Kaunia","Mithapukur","Pirgachha","Pirganj","Rangpur Sadar","Taraganj"]),
      "Thakurgaon": d("ঠাকুরগাঁও", ["Baliadangi","Haripur","Pirganj","Ranisankail","Thakurgaon Sadar"])
    }},
    "Mymensingh": { bn: "ময়মনসিংহ", districts: {
      "Jamalpur": d("জামালপুর", ["Bakshiganj","Dewanganj","Islampur","Jamalpur Sadar","Madarganj","Melandaha","Sarishabari"]),
      "Mymensingh": d("ময়মনসিংহ", ["Bhaluka","Dhobaura","Fulbaria","Gaffargaon","Gauripur","Haluaghat","Ishwarganj","Muktagachha","Mymensingh Sadar","Nandail","Phulpur","Tarakanda","Trishal"]),
      "Netrokona": d("নেত্রকোণা", ["Atpara","Barhatta","Durgapur","Kalmakanda","Kendua","Khaliajuri","Madan","Mohanganj","Netrokona Sadar","Purbadhala"]),
      "Sherpur": d("শেরপুর", ["Jhenaigati","Nakla","Nalitabari","Sherpur Sadar","Sreebardi"])
    }}
  };

  window.BD = {
    divisions: divisions,
    boards: ["Dhaka","Chattogram","Rajshahi","Khulna","Barishal","Sylhet","Cumilla","Mymensingh","Dinajpur","Madrasah","Technical","University/Other"],
    educationLevels: ["SSC","HSC","Diploma","Honours","Masters","Other"],
    groups: ["Science","Humanities","Business Studies","General","Vocational","Computer Science","Accounting","Management","Marketing","Finance","English","Bangla","Mathematics","Physics","Chemistry","Biology","Islamic Studies","Other"],
    jobTitles: ["Accountant","Accounts Officer","Admin Officer","Assistant Teacher","Bank Officer","Cashier","Computer Operator","Customer Service Officer","Data Entry Operator","Delivery Man","Driver","Electrician","Field Officer","Garments Worker","Graphic Designer","HR Officer","IT Support Officer","Lab Technician","Machine Operator","Marketing Officer","Merchandiser","Nurse","Office Assistant","Pharmacist","Production Officer","Quality Inspector","Receptionist","Sales Executive","Sales Representative","Security Guard","Software Developer","Store Keeper","Supervisor","Teacher","Technician","Web Developer"],
    skills: ["MS Word","MS Excel","MS PowerPoint","Email & Internet","Typing (Bangla)","Typing (English)","Data Entry","Accounting Software","Tally","Photoshop","Illustrator","Video Editing","Web Design","HTML/CSS","JavaScript","Python","Customer Service","Communication","Team Work","Time Management","Sales","Marketing","Driving","Electrical Work","Machine Operation","Quality Control","Inventory Management","Cash Handling","Report Writing","Problem Solving"],
    languages: ["Bangla","English","Hindi","Urdu","Arabic","Chinese","Japanese","Korean","French","German","Spanish"],
    proficiencies: ["Native","Fluent","Good","Basic","Reading & Writing"],
    hobbies: ["Reading","Travelling","Photography","Gardening","Cooking","Cricket","Football","Badminton","Music","Drawing","Fishing","Volunteering","Writing","Movies","Technology","Exercise"]
  };
})();
