import json
from pathlib import Path

base = Path(r'e:\AlMalak system\Agios Bible\website')

ar = [
('ما الذي تنبأ به إشعياء 7: 14؟',['ولادة عذراء وولد اسمه عمانوئيل','أن يهدم الهيكل','أن يعود داود ملكًا','أن يرحل موسى'],0,'عمانوئيل يعني الله معنا.'),
('أين تنبأ ميخا أن يولد حاكم إسرائيل؟',['الناصرة','بيت لحم أفراة','أريحا','القدس'],1,'ميخا 5: 2 يحدد بيت لحم أفراة.'),
('من أنقذ مريم من الخوف في خبر التجسد؟',['جبرائيل الملاك','ميخائيل رئيس الملائكة','يوحنا المعمدان','زكريا'],0,'أرسل الله جبرائيل إلى الناصرة.'),
('إلى أي مدينة أرسلت بشارة الملاك للمؤمنة مريم؟',['بيت لحم','الناصرة','أريحا','القدس'],1,'جاء جبرائيل إلى الناصرة في الجليل.'),
('بماذا أجابت مريم الملاك؟',['أنا ملكة إسرائيل','هوذا أمة الرب ليكن لي كقولك','لن أصدقك','أريد بيت داود'],1,'لوقا 1: 38.'),
('من كانت قرب مريم وولدت يوحنا في شيخوختها؟',['مريم من بيت عنيا','أليصابات','مرثا','حنة',],1,'أليصابات كانت أقرباء مريم.'),
('من كان والد يوحنا المعمدان؟',['زكريا','يوسف','سمعان','يعقوب'],0,'زكريا كان كاهنًا.'),
('لماذا صمت زكريا؟',['شك في خبر الملاك','كان في سفر','كان نائمًا','مرض فجأة'],0,'جبرائيل أكد أنه لن يتكلم حتى يتحقق الوعد.'),
('ما اسم التسبحة التي رددتها مريم؟',['المجدية','العظيمة أو المغنفسات','المسائية','الزبور'],1,'تبدأ مريم بقولها عظمت نفسي الرب.'),
('متى حصل جون المعمدان على اسمه؟',['عند الختان في اليوم الثامن','عند مولده مباشرة','عند معمودية المسيح','عند عمر ثلاثين سنة'],0,'لوقا 1: 59.'),
('من كان السفير الذي حُفظ اسمه يوحنا؟',['بطرس','يوحنا المعمدان','يوحنا الحبيب','يعقوب'],1,'لا يوجد خلط مع يوحنا الإنجيلي.'),
('لماذا كان قيصر أغسطس قد أصدر أمر الإحصاء؟',['لسؤال الرعاة','لتسجيل العالم الروماني','لبناء الهيكل','لصلاة الميلاد'],1,'لوقا 2: 1.'),
('لماذا ذهب يوسف ومريم إلى بيت لحم؟',['لزيارة خادمهما','لخضوعهما لأمر الإحصاء','لزيارة المجوس','لشراء الزيت'],1,'جاءا من الناصرة إلى بيت لحم مدينة داود.'),
('أين وُضع يسوع بعد ولادته؟',['في بيت هيرودس','في مذود','في الهيكل','في قصر قيصر'],1,'لأنه لم يجد مكان لهما في الخان.'),
('من أولا الخبر للرعاة؟',['ملاك الرب','أيوب','سمعان','الملوك'],0,'ظهر ملاك الرب للرعاة.'),
('ما كانت علامة العثور على الطفل؟',['طفل في الهيكل','طفل ملفوف ومضجع في مذود','طفل في بيت هيرودس','طفل على عرش'],1,'لوقا 2: 12.'),
('ما الذي نطق به السمائيون بجوقة?',['المجد لله في الأعالي والسلام','اقتربوا جميعًا','افتتحوا الهيكل','آمنوا بهيرودس'],0,'لوقا 2: 14.'),
('كيف رد الرعاة بعد رؤيتهم يسوع؟',['عادوا يمجدون الله وينشرون الخبر','هربوا إلى مصر','ذهبوا إلى هيرودس','سكوتوا'],0,'لوقا 2: 17-20.'),
('ماذا فعلت مريم بالأحداث؟',['حفظتها وتأملت فيها في قلبها','نسيت الرؤيا','زادت زمن السفر','أعطتها إلى هيرودس'],0,'لوقا 2: 19.'),
('من أخذ الطفل يسوع في حضنه في الهيكل؟',['سمعان البار','زكريا','يوسف الرامي','يوحنا المعمدان'],0,'سمعان منتظر عزاء إسرائيل.'),
('من هي النبية التي تكلمت عن يسوع في الهيكل؟',['آنا بنت فنوئيل','دبورة','أستير','راحيل'],0,'لوقا 2: 36-38.'),
('ماذا قال سمعان عن يسوع للأمم؟',['هو ملك أرضي','هو نور إعلان للأمم','هو نبي فقط','هو خادم قيصر'],1,'لوقا 2: 32.'),
('من كانت هدية المجوس الأولى؟',['ذهب ولبان ومر','فضة وطعام','كتان وأقراص','خمر وزيت'],0,'متى 2: 11.'),
('من حذر يوسف أن يأخذ الطفل إلى مصر؟',['ملاك الرب في حلم','المجوس','سمعان','زكريا'],0,'الملاك ظهر له في حلم.'),
('من الذي أمر بقتل أطفال بيت لحم؟',['هيرودس الكبير','قيصر أغسطس','بطليموس','بيلاطس'],0,'متى 2: 16.'),
('أين استقر يسوع بعد عودة الأسرة من مصر؟',['بيت لحم','الناصرة','أورشليم','قانا'],1,'كانوا يرجعون إلى الناصرة في الجليل.'),
('أي اسم أعطي للطفل في اليوم الثامن؟',['يوحنا','يسوع','عمانوئيل','صموئيل'],1,'الاسم أعطاه الملاك قبل الحمل.'),
('في أي إنجيل تظهر زيارة المجوس؟',['متى','مرقس','لوقا','يوحنا'],0,'إنجيل متى 2.'),
('كم عمر يسوع عندما ظل في الهيكل؟',['اثنا عشر عامًا','سبع سنوات','ثلاث سنوات','ثلاثون عامًا'],0,'لوقا 2: 42.'),
('ماذا كان يسوع يفعل في الهيكل؟',['يجلس ويسمع المعلمين ويسألهم','يعمل نجارة','يتحدث مع هيرودس','يحارب الرومان'],0,'لوقا 2: 46.'),
('كيف وصف لوقا نمو يسوع؟',['نما حكمة وقامة ونعمة','صار قائدًا عسكريًا','انتقل إلى روما','نسى والديه'],0,'لوقا 2: 52.'),
]

en = [
('What did Isaiah 7:14 prophecy?',['A virgin would conceive and bear Immanuel','The temple would fall','David would return','Moses would leave Egypt'],0,'Immanuel means God with us.'),
('Where did Micah say the ruler of Israel would be born?',['Nazareth','Bethlehem Ephrathah','Jericho','Jerusalem'],1,'Micah 5:2 names Bethlehem Ephrathah.'),
('Which angel announced Jesus’ birth to Mary?',['Gabriel','Michael','Raphael','Uriel'],0,'Gabriel was sent to Nazareth.'),
('Which town was Mary living in?',['Bethlehem','Nazareth','Jericho','Capernaum'],1,'Luke 1:26 says Nazareth.'),
('How did Mary respond to Gabriel?',['She refused','I am the Lord’s servant','She asked for a crown','She left immediately'],1,'Luke 1:38.'),
('Who was Mary’s relative who bore John in old age?',['Elizabeth','Anna','Martha','Mary Magdalene'],0,'Elizabeth was pregnant in her old age.'),
('Who was John the Baptist’s father?',['Zechariah','Joseph','Simeon','James'],0,'Zechariah was a priest.'),
('Why was Zechariah unable to speak?',['He doubted Gabriel’s message','He was asleep','He was traveling','He was fasting'],0,'Gabriel told him he would be silent until the promise came.'),
('What is Mary’s song called?',['The Magnificat','The Benedictus','The Gloria','The Te Deum'],0,'It begins, “My soul glorifies the Lord.”'),
('When was John given his name?',['At circumcision on the eighth day','At birth','At baptism','At age thirty'],0,'Luke 1:59.'),
('Why did Augustus issue the census?',['To register the Roman world','To summon shepherds','To rebuild the temple','To count Magi'],0,'Luke 2:1.'),
('Why did Joseph and Mary go to Bethlehem?',['For a festival','For the census','To visit the Magi','To trade'],1,'Joseph went to Bethlehem of Judea.'),
('Where was Jesus laid after His birth?',['In a manger','In a palace','In the temple','In a cave hotel'],0,'Luke 2:7.'),
('Who first announced the birth to the shepherds?',['An angel of the Lord','A centurion','A priest','Herod'],0,'Luke 2:9.'),
('What sign identified Jesus to the shepherds?',['A child in the temple','A baby wrapped in cloths in a manger','A baby in Herod’s palace','A star on a throne'],1,'Luke 2:12.'),
('Who proclaimed glory to God and peace on earth?',['Simeon','Anna','The heavenly host','The Magi'],2,'The angels praised God.'),
('What did the shepherds do after visiting Jesus?',['Glorified and praised God','Went to Herod','Returned to Rome','Stayed silent'],0,'Luke 2:20.'),
('What did Mary do with these events?',['Treasured and pondered them','Forgot them','Destroyed the story','Ignored them'],0,'Luke 2:19.'),
('Who held Jesus in the temple?',['Simeon','Zechariah','John','Joseph of Arimathea'],0,'Simeon was righteous and devout.'),
('Who was the prophetess in the temple?',['Anna','Deborah','Martha','Esther'],0,'Anna was the daughter of Penuel.'),
('What did Simeon call Jesus for the nations?',['A political ruler','A light for revelation','A temple builder','A Roman governor'],1,'Luke 2:32.'),
('Who followed the star to the child Jesus?',['The shepherds','The Magi','The priests','The Pharisees'],1,'Matthew 2.'),
('Which gifts did the Magi present?',['Gold, frankincense, and myrrh','Silver and wheat','Oil and wine','Purple and linen'],0,'Matthew 2:11.'),
('Who warned Joseph to flee to Egypt?',['An angel in a dream','Mary','Herod','The chief priest'],0,'Matthew 2:13.'),
('Who ordered the massacre of Bethlehem’s children?',['Herod the Great','Augustus','Pilate','Caiaphas'],0,'Matthew 2:16.'),
('Where did the family settle after returning from Egypt?',['Nazareth','Bethlehem','Jerusalem','Capernaum'],0,'Matthew 2:23.'),
('What name was given to the child on the eighth day?',['John','Jesus','Immanuel','David'],1,'Luke 2:21.'),
('Which Gospel includes the visit of the Magi?',['Matthew','Mark','Luke','John'],0,'Matthew 2.'),
('How old was Jesus in the temple incident?',['Twelve','Seven','Three','Thirty'],0,'Luke 2:42.'),
('What was Jesus doing in the temple at twelve?',['Listening to and questioning teachers','Selling grain','Meeting Herod','Leading soldiers'],0,'Luke 2:46.'),
('How did Luke describe Jesus’ growth?',['In wisdom and stature and favor','As a Roman citizen','As a military leader','As a temple builder'],0,'Luke 2:52.'),
]

fr = [
('Que prophétise Ésaïe 7:14?',['Une vierge concevra un fils nommé Immanuel','Le temple sera détruit','David reviendra','Moïse quittera Égypte'],0,'Immanuel signifie Dieu avec nous.'),
('Où Michée annonce-t-il la naissance du dirigeant?',['Nazareth','Bethléem Éphrata','Jericho','Jerusalem'],1,'Michée 5:2.'),
('Quel ange annonça la naissance à Marie?',['Gabriel','Michel','Raphaël','Uriel'],0,'Gabriel fut envoyé à Nazareth.'),
('Dans quelle ville habitait Marie?',['Bethléem','Nazareth','Jericho','Capharnaüm'],1,'Luc 1:26.'),
('Quelle fut la réponse de Marie?',['Elle refusa','Je suis la servante du Seigneur','Elle demanda un royaume','Elle partit'],1,'Luc 1:38.'),
('Qui était la parente dÉlisabeth qui donna naissance à Jean dans sa vieillesse?',['Élisabeth','Anne','Marthe','Marie Madeleine'],0,'Élisabeth était la parente de Marie.'),
('Qui était le père de Jean-Baptiste?',['Zacharie','Joseph','Siméon','Jacques'],0,'Zacharie était prêtre.'),
('Pourquoi Zacharie fut-il rendu muet?',['Il douta du message','Il dormait','Il voyageait','Il jeûnait'],0,'Gabriel annonça quil resterait muet jusquà naccomplissement.'),
('Comment nomme-t-on le cantique de Marie?',['Magnificat','Benedictus','Gloria','Te Deum'],0,'Il commence par Mon âme exalte le Seigneur.'),
('Quand Jean reçut-il son nom?',['À la circoncision le huitième jour','À la naissance','Au baptême','À trente ans'],0,'Luc 1:59.'),
('Pourquoi Auguste ordonna-t-il le recensement?',['Pour recenser le monde romain','Pour réunir les bergers','Pour reconstruire le temple','Pour compter les mages'],0,'Luc 2:1.'),
('Pourquoi Joseph et Marie allèrent-ils à Bethléem?',['Pour une fête','Pour le recensement','Pour voir les bergers','Pour faire du commerce'],1,'Joseph se rendit à Bethléem de Judée.'),
('Où Jésus fut-il placé après sa naissance?',['Dans une crèche','Dans un palais','Dans le temple','Dans un hôtel'],0,'Luc 2:7.'),
('Qui annonça la naissance aux bergers?',['Un ange du Seigneur','Un centurion','Un prêtre','Hérode'],0,'Luc 2:9.'),
('Quel signe identifia Jésus aux bergers?',['Un enfant au temple','Un bébé emmailloté dans une crèche','Un bébé au palais','Une étoile sur un trône'],1,'Luc 2:12.'),
('Qui proclama gloire à Dieu et paix sur terre?',['Siméon','Anne','La multitude céleste','Les mages'],2,'Les anges louèrent Dieu.'),
('Que firent les bergers après avoir vu Jésus?',['Ils glorifièrent Dieu','Ils allèrent chez Hérode','Ils revinrent à Rome','Ils gardèrent le silence'],0,'Luc 2:20.'),
('Que fit Marie des événements?',['Elle les garda et les méditait','Elle les oublia','Elle les détruisit','Elle les ignora'],0,'Luc 2:19.'),
('Qui prit Jésus dans ses bras au temple?',['Siméon','Zacharie','Jean','Joseph dArimathée'],0,'Siméon était juste et pieux.'),
('Qui était la prophétesse au temple?',['Anne','Débora','Marthe','Esther'],0,'Anne était fille de Phanuel.'),
('Que disait Siméon que Jésus serait pour les nations?',['Un roi politique','Une lumière pour révéler les nations','Un bâtisseur du temple','Un gouverneur romain'],1,'Luc 2:32.'),
('Qui suivit létoile jusquà lenfant Jésus?',['Les bergers','Les mages','Les prêtres','Les pharisiens'],1,'Matthieu 2.'),
('Quels cadeaux les mages offrirent-ils?',['Or, encens et myrrhe','Argent et blé','Huile et vin','Pourpre et lin'],0,'Matthieu 2:11.'),
('Qui avertit Joseph de fuir en Égypte?',['Un ange en rêve','Marie','Hérode','Le grand prêtre'],0,'Matthieu 2:13.'),
('Qui ordonna le meurtre des enfants de Bethléem?',['Hérode le Grand','Auguste','Pilate','Caïphe'],0,'Matthieu 2:16.'),
('Où la famille sétablit-elle après lÉgypte?',['Nazareth','Bethléem','Jerusalem','Capharnaüm'],0,'Matthieu 2:23.'),
('Quel nom fut donné à lenfant le huitième jour?',['Jean','Jésus','Immanuel','David'],1,'Luc 2:21.'),
('Quel Évangile relate la visite des mages?',['Matthieu','Marc','Luc','Jean'],0,'Matthieu 2.'),
('Quel âge avait Jésus lors de lincident au temple?',['Douze ans','Sept ans','Trois ans','Trente ans'],0,'Luc 2:42.'),
('Que faisait Jésus au temple à douze ans?',['Il interrogeait les docteurs','Il vendait du grain','Il rencontrait Hérode','Il dirigeait des soldats'],0,'Luc 2:46.'),
('Comment Luc résume-t-il la croissance de Jésus?',['En sagesse et en grâce','Comme citoyen romain','Comme chef militaire','Comme bâtisseur du temple'],0,'Luc 2:52.'),
]

de = [
('Was sagte Jesaja 7,14 voraus?',['Eine Jungfrau gebiert Immanuel','Der Tempel wird zerstört','David kehrt zurück','Mose verlässt Ägypten'],0,'Immanuel bedeutet Gott mit uns.'),
('Wo sagte Micha, werde der Herrscher Israels geboren?',['Nazareth','Betlehem Efrata','Jericho','Jerusalem'],1,'Micha 5,2.'),
('Welcher Engel verkündigte Maria die Geburt Jesu?',['Gabriel','Michael','Raphael','Uriel'],0,'Gabriel wurde nach Nazareth gesandt.'),
('In welcher Stadt lebte Maria?',['Betlehem','Nazareth','Jericho','Kapernaum'],1,'Lukas 1,26.'),
('Wie antwortete Maria Gabriel?',['Sie lehnte ab','Siehe, ich bin die Magd des Herrn','Sie verlangte ein Königreich','Sie ging sofort'],1,'Lukas 1,38.'),
('Wer war Marias Verwandte, die im Alter Johannes gebar?',['Elisabeth','Hanna','Martha','Maria Magdalena'],0,'Elisabeth war mit Maria verwandt.'),
('Wer war Johannes des Täufers Vater?',['Zacharias','Josef','Simeon','Jakobus'],0,'Zacharias war Priester.'),
('Warum konnte Zacharias nicht sprechen?',['Er zweifelte an Gabriels Botschaft','Er schlief','Er reiste','Er fastete'],0,'Gabriel kündigte Stille bis zur Erfüllung an.'),
('Wie heißt Marias Lobgesang?',['Magnificat','Benedictus','Gloria','Te Deum'],0,'Er beginnt Meine Seele erhebt den Herrn.'),
('Wann erhielt Johannes seinen Namen?',['Bei der Beschneidung am achten Tag','Bei der Geburt','Bei der Taufe','Mit dreißig Jahren'],0,'Lukas 1,59.'),
('Warum ordnete Augustus die Volkszählung an?',['Zur Erfassung der römischen Welt','Zur Versammlung der Hirten','Zum Wiederaufbau des Tempels','Zur Zählung der Magier'],0,'Lukas 2,1.'),
('Warum gingen Josef und Maria nach Betlehem?',['Für ein Fest','Für die Volkszählung','Um Hirten zu besuchen','Für Handel'],1,'Josef ging nach Betlehem in Judäa.'),
('Wo wurde Jesus nach seiner Geburt hingelegt?',['In eine Krippe','In einen Palast','In den Tempel','In ein Gasthaus'],0,'Lukas 2,7.'),
('Wer verkündigte den Hirten die Geburt?',['Ein Engel des Herrn','Ein Hauptmann','Ein Priester','Herodes'],0,'Lukas 2,9.'),
('Welches Zeichen erhielten die Hirten?',['Ein Kind im Tempel','Ein in Windeln gewickeltes Kind in einer Krippe','Ein Kind im Palast','Ein Stern auf einem Thron'],1,'Lukas 2,12.'),
('Wer verkündete Ehre sei Gott und Friede auf Erden?',['Simeon','Hanna','Die himmlische Heerschar','Die Magier'],2,'Die Engel lobten Gott.'),
('Was taten die Hirten nach dem Besuch?',['Sie lobten und priesen Gott','Sie gingen zu Herodes','Sie kehrten nach Rom zurück','Sie schwiegen'],0,'Lukas 2,20.'),
('Was tat Maria mit diesen Ereignissen?',['Sie bewahrte und erwog sie','Sie vergaß sie','Sie vernichtete die Erinnerung','Sie ignorierte sie'],0,'Lukas 2,19.'),
('Wer nahm Jesus im Tempel auf die Arme?',['Simeon','Zacharias','Johannes','Josef von Arimathäa'],0,'Simeon war gerecht und gottesfürchtig.'),
('Wer war die Prophetin im Tempel?',['Hanna','Debora','Martha','Esther'],0,'Hanna war eine Tochter Phanuels.'),
('Was sagte Simeon, dass Jesus für die Völker sei?',['Ein politischer Herrscher','Ein Licht zur Offenbarung','Ein Tempelbauer','Ein römischer Statthalter'],1,'Lukas 2,32.'),
('Wer folgte dem Stern zum Kind Jesus?',['Die Hirten','Die Magier','Die Priester','Die Pharisäer'],1,'Matthäus 2.'),
('Welche Geschenke brachten die Magier?',['Gold, Weihrauch und Myrrhe','Silber und Getreide','Öl und Wein','Purpur und Leinen'],0,'Matthäus 2,11.'),
('Wer warnte Josef in einem Traum vor der Flucht nach Ägypten?',['Ein Engel','Maria','Herodes','Der Hohepriester'],0,'Matthäus 2,13.'),
('Wer befahl die Tötung der Kinder Betlehems?',['Herodes der Große','Augustus','Pilatus','Kajaphas'],0,'Matthäus 2,16.'),
('Wo ließ sich die Familie nach der Rückkehr aus Ägypten nieder?',['Nazareth','Betlehem','Jerusalem','Kapernaum'],0,'Matthäus 2,23.'),
('Welcher Name wurde dem Kind am achten Tag gegeben?',['Johannes','Jesus','Immanuel','David'],1,'Lukas 2,21.'),
('Welches Evangelium berichtet vom Besuch der Magier?',['Matthäus','Markus','Lukas','Johannes'],0,'Matthäus 2.'),
('Wie alt war Jesus beim Vorfall im Tempel?',['Zwölf','Sieben','Drei','Dreißig'],0,'Lukas 2,42.'),
('Was tat Jesus im Tempel als Zwölfjähriger?',['Er hörte den Lehrern zu und fragte','Er verkaufte Getreide','Er traf Herodes','Er führte Soldaten'],0,'Lukas 2,46.'),
('Wie fasste Lukas Jesu Wachstum zusammen?',['Er nahm zu an Weisheit und Gnade','Er wurde römischer Bürger','Er verließ Nazareth','Er wurde Heerführer'],0,'Lukas 2,52.'),
]

sets = {'ar': ar, 'en': en, 'fr': fr, 'de': de}
files = {
'ar': base/'server/translations/arabic/dailyQuestions_ar.json',
'en': base/'server/translations/English/dailyQuestions_en.json',
'fr': base/'server/translations/French/dailyQuestions_fr.json',
'de': base/'server/translations/german/dailyQuestions_de.json'
}

for lang, path in files.items():
    data = json.loads(path.read_text(encoding='utf-8-sig'))
    data = [item for item in data if item.get('month') != 12]
    nativity = []
    for day, (question, options, answer, hint) in enumerate(sets[lang], 1):
        nativity.append({'month': 12, 'day': day, 'question': question, 'options': options, 'answerIndex': answer, 'hint': hint})
    data.extend(nativity)
    data.sort(key=lambda item: (item['month'], item['day']))
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(lang, len(nativity))
