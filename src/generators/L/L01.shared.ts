/** L01 Sources of law and the legal system: the frame, the topic's builders and the banks of statements. */
import { F, T, lawKit, type Stmt } from './L21.kit';

export const TOPIC = 'L01';
export const FRAME = 'Answer on the Indian legal system. Bodies and laws are as they stand today unless the question names an earlier time.';

export const { scenes, which, judge3, tf, match, custom } = lawKit(TOPIC, FRAME);

// ---------------------------------------------------------------- c1: law and its sources

export const SOURCES: Stmt[] = [
  T('rules', 'Law is the body of rules that the State recognises and enforces.', 'Enforcement by the State separates a legal rule from a rule of manners.', 'Took every rule people follow for law.'),
  F('rules', 'A rule of good manners is law because most people follow it.', 'People may follow it, but no court or officer will enforce it.', 'Took every rule people follow for law.'),
  T('top', 'An Act that takes away a fundamental right is void to that extent.', 'Every other source of law must keep within the Constitution.', 'Placed an Act above the Constitution.'),
  F('top', 'An Act of Parliament ranks above the Constitution.', 'The Constitution is the supreme law, and Parliament’s own powers come from it.', 'Placed an Act above the Constitution.'),
  T('old', 'An Act passed before 1950 can still be law in India today.', 'The Constitution kept earlier laws in force until they are repealed or found to conflict with it. The Indian Contract Act, 1872 is one.', 'Thought the law began afresh in 1950.'),
  F('old', 'Every law made under British rule ended when the Constitution came into force.', 'The Constitution continued the earlier laws until they are changed or repealed.', 'Thought the law began afresh in 1950.'),
  T('thirteen', 'In Article 13 of the Constitution, the word “law” covers a bye-law, a notification and a custom with the force of law.', 'Article 13 also names an ordinance, an order, a rule and a regulation.', 'Thought only an Act counts as law.'),
  F('thirteen', 'Only Acts of Parliament and of State Legislatures count as law.', 'Ordinances, rules, regulations, court rulings and valid customs are law too.', 'Thought only an Act counts as law.'),
  T('cases', 'Rulings of the higher courts are a source of law.', 'The law declared by the Supreme Court binds all courts in India under Article 141.', 'Thought a ruling matters only to the parties in the case.'),
  F('cases', 'Judges make law by passing Acts.', 'Judges explain and apply the law in deciding cases; Acts are passed by legislatures.', 'Mixed up a court ruling with an Act.'),
  T('civil', 'Civil law mainly gives a remedy to the person wronged, while criminal law punishes the wrongdoer.', 'Damages for a broken contract are civil; a jail term for theft is criminal.', 'Ran the two branches together.'),
  F('civil', 'A claim for the unpaid price of goods is a matter of criminal law.', 'It is a civil claim: the seller wants money, not punishment.', 'Ran the two branches together.'),
];

// ---------------------------------------------------------------- c9: custom and personal law

export const CUSTOMS: Stmt[] = [
  T('statute', 'A custom that conflicts with an Act of Parliament gives way to the Act.', 'Custom fills a gap; it cannot defeat a statute.', 'Ranked long practice above an Act.'),
  F('statute', 'A custom followed for a hundred years prevails over an Act that says the opposite.', 'Age does not save a custom from a clear Act.', 'Ranked long practice above an Act.'),
  T('certain', 'A practice whose terms change from one witness to the next is too uncertain to be a valid custom.', 'A court must be able to say exactly what the rule is.', 'Overlooked the need for certainty.'),
  F('certain', 'A custom may be vague, because the court will supply its terms.', 'The person who relies on a custom must prove a definite rule.', 'Overlooked the need for certainty.'),
  T('right', 'To be a valid custom, a practice must be followed as a matter of right and duty, not as a favour.', 'If people may drop the practice when they please, it is not a binding rule.', 'Took a kind habit for a binding custom.'),
  F('right', 'A practice that people follow only out of kindness is a valid custom.', 'A valid custom is felt to be binding by those who follow it.', 'Took a kind habit for a binding custom.'),
  T('local', 'A local custom binds only within the area where it is followed.', 'A general custom is followed across the country; a local one belongs to its district, town or village.', 'Stretched a local custom to the whole country.'),
  F('local', 'A local custom of one district binds traders all over India.', 'It has force only in that locality.', 'Stretched a local custom to the whole country.'),
  T('personal', 'Personal law deals with family matters such as marriage and inheritance.', 'It grew out of the faith and customs of each community, and much of it is now in Acts.', 'Thought personal law means rules a person makes.'),
  F('personal', 'Personal laws are the rules that a person makes for the household.', 'They are the family laws of a community, enforced by the courts.', 'Thought personal law means rules a person makes.'),
  T('codified', 'The Hindu Marriage Act, 1955 is an example of personal law put into an Act.', 'Parliament codified much of a law that had rested on texts and custom.', 'Thought personal law is never found in an Act.'),
  F('codified', 'No part of personal law is found in an Act.', 'The Hindu Marriage Act, 1955 and the Indian Christian Marriage Act, 1872 are both Acts on personal law.', 'Thought personal law is never found in an Act.'),
  T('reason', 'A court will refuse to enforce an unreasonable or immoral custom.', 'A valid custom must be reasonable and must not offend public policy.', 'Thought age alone is enough.'),
  F('reason', 'If a custom is ancient, it does not matter whether it is reasonable.', 'Reasonableness is a separate test, whatever the age of the custom.', 'Thought age alone is enough.'),
];

// ---------------------------------------------------------------- c10: ancient and medieval India

export const EARLY: Stmt[] = [
  T('dharma', 'Law in ancient India rested on dharma, which joined legal duty with religious duty.', 'The idea was of right conduct for each person, so the two kinds of duty were not kept apart.', 'Read the modern split between law and religion back into ancient India.'),
  F('dharma', 'Law in ancient India kept religious duty wholly apart from legal duty.', 'Dharma covered both together.', 'Read the modern split between law and religion back into ancient India.'),
  T('one', 'In ancient India the laws differed from one kingdom to another.', 'Each king ruled a territory of its own, and there was no single code for the whole land.', 'Imagined one all-India code.'),
  F('one', 'One written code applied to every kingdom of ancient India.', 'Laws were local, though some texts were respected widely.', 'Imagined one all-India code.'),
  T('smriti', 'The Manusmriti is one of the Smritis.', 'Smriti means what is remembered; the Smritis of Manu, Yajnavalkya and Narada are well known.', 'Mixed up Smriti with Shruti.'),
  F('smriti', 'The four Vedas are Smritis.', 'The Vedas are Shruti, what is heard; the Smritis are the remembered texts.', 'Mixed up Smriti with Shruti.'),
  T('king', 'In ancient India the king was the highest judge, and a higher court’s decision replaced that of a lower one.', 'The courts were ranked, from the family council up to the king.', 'Missed the ranking of the courts.'),
  F('king', 'In ancient India the family council stood above the king’s court.', 'The family council was the lowest court and the king the highest.', 'Missed the ranking of the courts.'),
  T('qazi', 'The Qazi-ul-Quzat was the chief judge of the Mughal Empire.', 'The emperor appointed this judge, who heard appeals and supervised the provincial courts.', 'Mixed up the officers of a Mughal court.'),
  F('qazi', 'The Mufti gave the verdict in a Mughal court.', 'The Mufti explained the law; the Qazi gave the verdict.', 'Mixed up the officers of a Mughal court.'),
  T('army', 'The Mughal army had a judge of its own who moved with the troops.', 'This was the Qazi-e-Askar, whose work was close to that of a court martial.', 'Thought the ordinary courts judged soldiers on the march.'),
  F('subject', 'During the Sultanate a single court heard every kind of dispute.', 'There were several courts for different branches; the Diwan-i-Mazalim, for example, took complaints against officials.', 'Thought there was only one court.'),
];

// ---------------------------------------------------------------- c11: British rule to the Constitution

export const MODERN: Stmt[] = [
  T('mayor', 'Mayor’s Courts were set up in the three Presidency towns under a Charter of 1726.', 'They sat at Madras, Bombay and Calcutta and brought English law to those towns.', 'Gave the Mayor’s Courts the wrong date.'),
  F('mayor', 'Mayor’s Courts were first set up by the Constitution.', 'They came more than two centuries earlier, under a Charter of 1726.', 'Gave the Mayor’s Courts the wrong date.'),
  T('hastings', 'The judicial plan of Warren Hastings in 1772 set up separate civil and criminal courts in the districts.', 'The Diwani Adalat took civil cases and the Faujdari Adalat took criminal cases.', 'Mixed up the reforms of 1772 and 1861.'),
  F('hastings', 'The judicial plan of 1772 set up the High Courts.', 'The High Courts came under an Act of 1861; the plan of 1772 set up the Adalats.', 'Mixed up the reforms of 1772 and 1861.'),
  T('high', 'High Courts at Calcutta, Bombay and Madras were set up under the Indian High Courts Act, 1861.', 'They took the place of the Supreme Courts and the chief Adalats of the Company in those towns.', 'Thought the High Courts began after Independence.'),
  F('high', 'India had no High Court before Independence.', 'The first three were set up under an Act of 1861.', 'Thought the High Courts began after Independence.'),
  T('federal', 'The Federal Court began work in 1937 under the Government of India Act, 1935.', 'It was the forerunner of the Supreme Court.', 'Mixed up the Federal Court and the Supreme Court.'),
  F('federal', 'The Supreme Court of India was set up by the Government of India Act, 1935.', 'That Act provided for the Federal Court; the Supreme Court came with the Constitution.', 'Mixed up the Federal Court and the Supreme Court.'),
  T('privy', 'Appeals from India to the Privy Council were ended by an Act of 1949.', 'The Abolition of Privy Council Jurisdiction Act, 1949 took away the last appeal to England.', 'Thought appeals to England ended with the transfer of power in 1947.'),
  F('privy', 'Appeals from India still go to the Privy Council in England.', 'They were ended in 1949, and the Supreme Court is now the highest court.', 'Missed the change of 1949.'),
  T('adopt', 'The Constitution was adopted on 26 November 1949 and came fully into force on 26 January 1950.', 'The first date is marked as Constitution Day and the second as Republic Day.', 'Swapped the date of adoption and the date of commencement.'),
  F('adopt', 'The Constitution was adopted on 26 January 1950 and came fully into force on 26 November 1949.', 'It is the other way round: adopted in November 1949, in force from January 1950.', 'Swapped the date of adoption and the date of commencement.'),
  T('draft', 'B. R. Ambedkar was chairman of the Drafting Committee of the Constitution.', 'The committee was set up on 29 August 1947.', 'Mixed up the Drafting Committee and the Constituent Assembly.'),
  F('split', 'The rules on sale of goods have always been in an Act of their own.', 'They were part of the Indian Contract Act, 1872 until the Sale of Goods Act, 1930.', 'Missed that parts of the Contract Act were moved out.'),
];

// ---------------------------------------------------------------- c5: the three ministries

export const MINISTRIES: Stmt[] = [
  T('budget', 'The Union Budget is prepared in the Ministry of Finance.', 'It is the Government’s own statement of receipts and spending.', 'Thought the Reserve Bank prepares the Budget.'),
  F('budget', 'The Reserve Bank of India prepares the Union Budget.', 'The Budget is prepared in the Ministry of Finance.', 'Thought the Reserve Bank prepares the Budget.'),
  T('tax', 'The two central tax boards work under the Ministry of Finance.', 'One board looks after direct taxes and the other after indirect taxes and customs.', 'Linked company tax with the ministry for companies.'),
  F('tax', 'Income tax on companies is collected by the Ministry of Corporate Affairs.', 'Taxes are collected by the tax department under the Ministry of Finance.', 'Linked company tax with the ministry for companies.'),
  T('draft', 'The Ministry of Law and Justice drafts the Central Government’s Bills in legal form.', 'The ministry concerned decides the policy, and the Legislative Department puts it into words.', 'Thought each ministry drafts its own Bills.'),
  F('judge', 'The Ministry of Law and Justice decides disputes between citizens and the Government.', 'Disputes are decided by independent courts and tribunals.', 'Took the law ministry for a court.'),
  T('companies', 'The Companies Act, 2013 is administered by the Ministry of Corporate Affairs.', 'So is the Limited Liability Partnership Act, 2008.', 'Thought SEBI administers company law.'),
  F('register', 'A new company has to be registered by SEBI before it can start business.', 'It is registered by the Registrar of Companies, who works under the Ministry of Corporate Affairs.', 'Thought SEBI registers companies.'),
  T('advice', 'A ministry that needs legal advice asks the Ministry of Law and Justice.', 'The Department of Legal Affairs advises the other ministries.', 'Thought ministries go to a court for advice.'),
  F('notes', 'The Ministry of Corporate Affairs issues bank notes for the whole country.', 'Bank notes are issued by the Reserve Bank of India.', 'Gave a central bank’s work to a ministry.'),
];

// ---------------------------------------------------------------- c7: SEBI and the RBI

export const MARKET: Stmt[] = [
  T('protect', 'SEBI’s first aim is to protect investors in securities.', 'It also develops the securities market and regulates it.', 'Thought SEBI works for the companies that raise money.'),
  F('deposits', 'SEBI protects money kept in savings accounts.', 'Banks and their deposits are the field of the Reserve Bank of India.', 'Took bank deposits for securities.'),
  T('broker', 'A stock broker needs registration with SEBI.', 'Brokers, merchant bankers and mutual funds are market intermediaries.', 'Thought every financial business is under the RBI.'),
  F('broker', 'A stock broker is licensed by the Reserve Bank of India.', 'Brokers are registered with SEBI.', 'Thought every financial business is under the RBI.'),
  T('insider', 'SEBI acts against insider trading.', 'Dealing in listed securities on secret price-sensitive information harms other investors.', 'Thought only the police deal with it.'),
  F('monetary', 'SEBI sets the policy repo rate.', 'The rate is set by the Monetary Policy Committee of the Reserve Bank of India.', 'Mixed up the market regulator and the central bank.'),
  T('bank', 'A new bank needs a licence from the Reserve Bank of India.', 'The RBI licenses and supervises banks.', 'Thought the Ministry of Finance licenses banks.'),
  F('bank', 'The Reserve Bank of India has no say over non-banking financial companies.', 'It registers and regulates them.', 'Thought the RBI looks after banks alone.'),
  T('fx', 'The Reserve Bank of India manages foreign exchange under the Foreign Exchange Management Act, 1999.', 'It frames regulations and gives directions to authorised dealers.', 'Thought foreign exchange is SEBI’s field.'),
  F('start', 'The Reserve Bank of India was set up after Independence.', 'It began on 1 April 1935 and was nationalised in 1949.', 'Took the year of nationalisation for the start.'),
  T('statute', 'SEBI began in 1988 and became a statutory body in 1992.', 'It was first set up by a Government resolution and got its powers by an Act of 1992.', 'Thought SEBI had statutory powers from the start.'),
];

// ---------------------------------------------------------------- c12: insurance, pensions, housing finance and mutual funds

export const SECTORS: Stmt[] = [
  T('insurer', 'An insurance company needs registration with the IRDAI before it starts business.', 'The IRDAI registers and regulates insurers and protects policyholders.', 'Sent an insurer to the wrong regulator.'),
  F('insurer', 'Insurance companies are registered by the Reserve Bank of India.', 'They are registered by the IRDAI.', 'Sent an insurer to the wrong regulator.'),
  T('nps', 'The National Pension System is regulated by the PFRDA.', 'The PFRDA is a statutory body under its own Act of 2013.', 'Sent pensions to the insurance regulator.'),
  F('nps', 'The National Pension System is regulated by the IRDAI.', 'It is regulated by the PFRDA.', 'Sent pensions to the insurance regulator.'),
  T('amfi', 'AMFI is an association of the companies that manage mutual funds.', 'It is a non-profit body that sets a code of ethics for its members and spreads awareness.', 'Took AMFI for a government regulator.'),
  F('amfi', 'AMFI is the statutory regulator of mutual funds.', 'Mutual funds are regulated by SEBI; AMFI is an association of the industry.', 'Took AMFI for a government regulator.'),
  T('nhb', 'The National Housing Bank promotes housing finance and lends to institutions that give home loans.', 'It was set up in 1988 under the National Housing Bank Act, 1987.', 'Thought the National Housing Bank lends straight to home buyers.'),
  F('nhb', 'A housing finance company now gets its certificate of registration from SEBI.', 'Since August 2019 registration and regulation of these companies are with the RBI; the National Housing Bank supervises them.', 'Sent housing finance to the market regulator.'),
  T('policy', 'Protecting policyholders is one of the aims of the IRDAI.', 'It also works for the orderly growth and soundness of insurance.', 'Thought the IRDAI works only for insurers.'),
  F('all', 'The PFRDA covers only pensions of government employees.', 'The National Pension System is open to other citizens too.', 'Stopped at the first group to be covered.'),
];

export const STATEMENTS: Record<string, Stmt[]> = { SOURCES, CUSTOMS, EARLY, MODERN, MINISTRIES, MARKET, SECTORS };
