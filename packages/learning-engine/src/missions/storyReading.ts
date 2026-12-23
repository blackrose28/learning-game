import { createMulberry32 } from '../questions/generator';
import { assertSeed, shuffleWith } from './shared';
import type {
  MissionChoice,
  MissionHintLevel,
  MissionStep,
  MissionStepId,
  MissionSupport,
  StoryQuestion,
  StoryReadingMission,
  StoryReadingParameters,
  StoryVariant,
} from './types';

export interface StoryReadingOptions {
  seed: number;
  support?: MissionSupport;
  wording?: 'school' | 'plain';
  /** Accepted for factory uniformity; story difficulty is the tier, not the stage. */
  stage?: 'easy' | 'standard';
  /** Mix the tier-2 harder stories into the pick pool once the warm-up bank is familiar. */
  hardStories?: boolean;
  parameters?: StoryReadingParameters;
}

/**
 * Reviewed short stories (Truyện ngắn) for a grade-2 reader whose vocabulary is still thin and
 * who stalls on comprehension questions. Each story teaches two new words in context and climbs
 * the same ladder: word meaning, what happened, why the character felt that way, the lesson, then
 * a favourite part with a reason. Every story carries a variant question set (the other new word,
 * a different detail, a different "why") so a repeated story asks different questions, and later
 * stories deliberately reuse earlier target words in new contexts for spaced repetition. The
 * first three were reviewed by the parent as the level sample; the rest follow the same shape.
 */
export const STORY_BANK: readonly StoryReadingParameters[] = [
  {
    storyId: 'hat-dau-cua-an',
    title: 'Hạt đậu của An',
    text: 'An gieo một hạt đậu xuống đất và tưới nước mỗi sáng. Ba ngày trôi qua, đất vẫn im lìm, chẳng có gì mọc lên. An sốt ruột, định đào hạt lên xem. Mẹ nói: "Cây cần thời gian, con hãy kiên nhẫn chờ thêm." Một tuần sau, một mầm xanh nhỏ xíu nhú lên. An reo lên vui sướng.',
    targetWords: ['kiên nhẫn', 'sốt ruột'],
    wordMeaning: {
      prompt: 'Từ "kiên nhẫn" nghĩa là gì?',
      choices: [
        { label: 'Chờ đợi mà không vội vàng, không bỏ cuộc', correct: true },
        { label: 'Chăm sóc cây đều đặn mỗi ngày' },
        { label: 'Làm việc thật chậm rãi, từ từ' },
        { label: 'Tin chắc rằng cây sẽ mọc lên' },
      ],
    },
    recall: {
      prompt: 'An đã làm gì mỗi sáng?',
      choices: [
        { label: 'Tưới nước cho hạt đậu', correct: true },
        { label: 'Gieo hạt đậu xuống đất' },
        { label: 'Nhìn xem mầm xanh đã nhú lên chưa' },
        { label: 'Nghe mẹ dặn phải kiên nhẫn chờ thêm' },
      ],
    },
    inference: {
      prompt: 'Vì sao An định đào hạt lên xem?',
      choices: [
        { label: 'Vì An sốt ruột, chờ mãi không thấy cây mọc', correct: true },
        { label: 'Vì An sợ hạt đậu bị khô vì thiếu nước' },
        { label: 'Vì mẹ dặn An kiểm tra hạt mỗi ngày' },
        { label: 'Vì An muốn gieo thêm một hạt đậu khác' },
      ],
    },
    inferenceEvidence: 'Ba ngày trôi qua, đất vẫn im lìm, chẳng có gì mọc lên.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Việc gì cũng cần thời gian, phải kiên nhẫn', correct: true },
        { label: 'Chăm sóc đều đặn thì cây sẽ mọc lên ngay' },
        { label: 'Việc khó thì nên nhờ mẹ làm giúp mình' },
        { label: 'Chờ đợi càng lâu thì kết quả càng tốt đẹp' },
      ],
    },
    lessonText:
      'Việc gì cũng cần thời gian. Kiên nhẫn chờ đợi và chăm sóc mỗi ngày sẽ thấy kết quả.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "sốt ruột" nghĩa là gì?',
        choices: [
          { label: 'Nóng lòng chờ đợi, muốn biết ngay', correct: true },
          { label: 'Lo lắng vì sợ mình làm sai việc gì' },
          { label: 'Vui sướng khi thấy kết quả mình chờ' },
          { label: 'Mệt mỏi vì phải chờ đợi quá lâu' },
        ],
      },
      recall: {
        prompt: 'Mẹ đã nói gì với An?',
        choices: [
          { label: 'Cây cần thời gian, hãy kiên nhẫn chờ thêm', correct: true },
          { label: 'Con cứ tưới nước đều mỗi sáng nhé' },
          { label: 'Con đào hạt lên xem thử đi' },
          { label: 'Hạt đậu sắp nảy mầm rồi đấy con' },
        ],
      },
      inference: {
        prompt: 'Vì sao An reo lên vui sướng?',
        choices: [
          { label: 'Vì mầm xanh đã nhú lên sau bao ngày chờ đợi', correct: true },
          { label: 'Vì mẹ khen An đã biết kiên nhẫn chờ' },
          { label: 'Vì An tưới nước xong cho hạt đậu' },
          { label: 'Vì hạt đậu đã lớn thành cây đậu to' },
        ],
      },
      inferenceEvidence: 'một mầm xanh nhỏ xíu nhú lên',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn mầm xanh nhú lên, vì con vui cho An' },
        { label: 'Đoạn An tưới nước mỗi sáng, vì An chăm sóc cây rất đều' },
        { label: 'Đoạn mẹ khuyên An, vì mẹ nói rất nhẹ nhàng' },
      ],
    },
  },
  {
    storyId: 'gio-ke-chuyen-cua-bi',
    title: 'Giờ kể chuyện của Bi',
    text: 'Hôm nay lớp Bi có giờ kể chuyện trước lớp. Bi đã tập ở nhà rất nhiều lần, nhưng khi đứng trước các bạn, tay Bi run rẩy, tim đập thình thịch. Bi hít một hơi thật sâu rồi bắt đầu kể. Giọng Bi lúc đầu nhỏ xíu, sau to dần và rõ ràng. Kể xong, cả lớp vỗ tay. Bi mỉm cười, cảm thấy rất tự hào.',
    targetWords: ['run rẩy', 'tự hào'],
    wordMeaning: {
      prompt: 'Từ "tự hào" nghĩa là gì?',
      choices: [
        { label: 'Vui và hãnh diện vì mình làm được việc tốt', correct: true },
        { label: 'Được mọi người khen ngợi và vỗ tay' },
        { label: 'Tự tin kể chuyện trước đông người' },
        { label: 'Hồi hộp nhưng vẫn cố gắng làm cho xong' },
      ],
    },
    recall: {
      prompt: 'Bi đã làm gì để bắt đầu kể?',
      choices: [
        { label: 'Hít một hơi thật sâu rồi bắt đầu kể', correct: true },
        { label: 'Tập kể lại câu chuyện một lần nữa' },
        { label: 'Đứng yên chờ các bạn yên lặng hẳn' },
        { label: 'Nhìn xuống đất rồi kể thật nhỏ' },
      ],
    },
    inference: {
      prompt: 'Vì sao tay Bi run rẩy?',
      choices: [
        { label: 'Vì Bi hồi hộp khi phải kể chuyện trước lớp', correct: true },
        { label: 'Vì Bi chưa tập kể chuyện ở nhà lần nào' },
        { label: 'Vì Bi sợ mình quên mất câu chuyện' },
        { label: 'Vì các bạn trong lớp vỗ tay thật to' },
      ],
    },
    inferenceEvidence: 'khi đứng trước các bạn, tay Bi run rẩy, tim đập thình thịch',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Dù sợ, cứ can đảm thử, mình sẽ làm được', correct: true },
        { label: 'Tập luyện nhiều lần ở nhà sẽ hết hồi hộp' },
        { label: 'Hít thở sâu giúp mình bình tĩnh lại' },
        { label: 'Kể chuyện hay thì sẽ được cả lớp vỗ tay' },
      ],
    },
    lessonText: 'Dù hồi hộp, cứ can đảm bắt đầu. Làm được rồi, con sẽ thấy tự hào.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "run rẩy" nghĩa là gì?',
        choices: [
          { label: 'Run lên vì hồi hộp hoặc sợ', correct: true },
          { label: 'Tim đập nhanh và mạnh trong lồng ngực' },
          { label: 'Đứng không vững, người cứ lắc lư' },
          { label: 'Giọng nói nhỏ xíu, khó nghe rõ' },
        ],
      },
      recall: {
        prompt: 'Bi đã tập kể chuyện ở đâu?',
        choices: [
          { label: 'Ở nhà', correct: true },
          { label: 'Trong lớp học' },
          { label: 'Ở nhà bạn' },
          { label: 'Trên sân trường' },
        ],
      },
      inference: {
        prompt: 'Vì sao giọng Bi to dần và rõ ràng?',
        choices: [
          { label: 'Vì Bi đã bớt hồi hộp và tự tin hơn', correct: true },
          { label: 'Vì Bi đã tập kể ở nhà rất nhiều lần' },
          { label: 'Vì cả lớp vỗ tay cổ vũ Bi' },
          { label: 'Vì cô giáo nhắc Bi nói to lên' },
        ],
      },
      inferenceEvidence: 'Giọng Bi lúc đầu nhỏ xíu, sau to dần và rõ ràng.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Bi hít hơi sâu, vì Bi rất can đảm' },
        { label: 'Đoạn cả lớp vỗ tay, vì mọi người khen Bi' },
        { label: 'Đoạn Bi mỉm cười, vì Bi đã làm được' },
      ],
    },
  },
  {
    storyId: 'chiec-binh-hoa',
    title: 'Chiếc bình hoa',
    text: 'Chiều nay, Nam đá bóng trong nhà và làm vỡ chiếc bình hoa của mẹ. Nam sợ mẹ mắng nên giấu các mảnh vỡ dưới gầm ghế. Tối đến, Nam cứ lo lắng, ăn cơm không ngon. Cuối cùng, Nam đến trước mặt mẹ, lí nhí nói: "Con xin lỗi mẹ, con làm vỡ bình hoa rồi." Mẹ ôm Nam và nói: "Mẹ giận vì con đá bóng trong nhà, nhưng mẹ vui vì con đã thật thà nhận lỗi."',
    targetWords: ['lo lắng', 'thật thà'],
    wordMeaning: {
      prompt: 'Từ "thật thà" nghĩa là gì?',
      choices: [
        { label: 'Nói đúng sự thật, không giấu giếm', correct: true },
        { label: 'Biết xin lỗi khi mình làm sai việc' },
        { label: 'Không đá bóng trong nhà nữa' },
        { label: 'Nói nhẹ nhàng, lễ phép với người lớn' },
      ],
    },
    recall: {
      prompt: 'Buổi tối, Nam đã làm gì?',
      choices: [
        { label: 'Xin lỗi mẹ và nhận lỗi', correct: true },
        { label: 'Giấu các mảnh vỡ dưới gầm ghế' },
        { label: 'Dọn sạch các mảnh vỡ dưới gầm ghế' },
        { label: 'Mua một chiếc bình hoa mới tặng mẹ' },
      ],
    },
    inference: {
      prompt: 'Vì sao Nam ăn cơm không ngon?',
      choices: [
        { label: 'Vì Nam lo lắng chuyện mình giấu mảnh vỡ', correct: true },
        { label: 'Vì Nam buồn vì chiếc bình hoa của mẹ đã vỡ' },
        { label: 'Vì Nam mải nghĩ cách sửa lại chiếc bình' },
        { label: 'Vì buổi chiều Nam đá bóng nên rất mệt' },
      ],
    },
    inferenceEvidence: 'Tối đến, Nam cứ lo lắng, ăn cơm không ngon.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Làm sai thì nên thật thà nhận lỗi', correct: true },
        { label: 'Chơi bóng phải cẩn thận để không làm vỡ đồ' },
        { label: 'Nói lời xin lỗi sẽ làm mẹ hết giận ngay' },
        { label: 'Làm vỡ đồ của người khác phải đền lại' },
      ],
    },
    lessonText: 'Làm sai thì nên thật thà nhận lỗi. Nói thật rồi, lòng sẽ nhẹ nhõm hơn.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "lo lắng" nghĩa là gì?',
        choices: [
          { label: 'Không yên lòng, cứ nghĩ mãi về chuyện gì đó', correct: true },
          { label: 'Sợ bị mắng khi làm sai một việc gì' },
          { label: 'Buồn bã vì mình vừa làm hỏng đồ' },
          { label: 'Hồi hộp chờ đợi một điều sắp xảy ra' },
        ],
      },
      recall: {
        prompt: 'Nam giấu các mảnh vỡ ở đâu?',
        choices: [
          { label: 'Dưới gầm ghế', correct: true },
          { label: 'Trong góc phòng' },
          { label: 'Sau cánh cửa' },
          { label: 'Dưới gầm bàn' },
        ],
      },
      inference: {
        prompt: 'Vì sao mẹ không mắng Nam thật nặng?',
        choices: [
          { label: 'Vì mẹ vui khi Nam thật thà nhận lỗi', correct: true },
          { label: 'Vì chiếc bình hoa không còn đẹp nữa' },
          { label: 'Vì mẹ biết Nam không cố ý làm vỡ bình' },
          { label: 'Vì Nam hứa không đá bóng trong nhà nữa' },
        ],
      },
      inferenceEvidence: 'mẹ vui vì con đã thật thà nhận lỗi',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Nam xin lỗi mẹ, vì Nam rất thật thà' },
        { label: 'Đoạn mẹ ôm Nam, vì mẹ thương Nam' },
        { label: 'Đoạn Nam giấu mảnh vỡ, vì con hồi hộp muốn biết chuyện gì xảy ra' },
      ],
    },
  },
  {
    storyId: 'hai-chu-de-qua-cau',
    title: 'Hai chú dê qua cầu',
    text: 'Một chiếc cầu nhỏ bắc qua suối, chỉ vừa một con dê đi qua. Dê Trắng đi từ đầu cầu bên này, Dê Đen đi từ đầu cầu bên kia. Hai chú dê gặp nhau giữa cầu, không ai chịu nhường ai. Dê Đen bướng bỉnh nói: "Tớ đi trước!" Dê Trắng nhẹ nhàng lùi lại, nhường nhịn cho bạn qua trước. Dê Đen qua cầu an toàn, quay lại cảm ơn Dê Trắng.',
    targetWords: ['nhường nhịn', 'bướng bỉnh'],
    wordMeaning: {
      prompt: 'Từ "nhường nhịn" nghĩa là gì?',
      choices: [
        { label: 'Chịu lùi lại, để bạn đi trước', correct: true },
        { label: 'Nhẹ nhàng nói chuyện với bạn của mình' },
        { label: 'Không tranh giành đồ chơi với bạn bè' },
        { label: 'Đi chậm lại để bạn theo kịp mình' },
      ],
    },
    recall: {
      prompt: 'Hai chú dê gặp nhau ở đâu?',
      choices: [
        { label: 'Ở giữa cầu', correct: true },
        { label: 'Ở đầu cầu bên này' },
        { label: 'Ở đầu cầu bên kia' },
        { label: 'Bên bờ suối nhỏ' },
      ],
    },
    inference: {
      prompt: 'Vì sao Dê Trắng lùi lại?',
      choices: [
        {
          label: 'Vì cầu nhỏ, hai con không qua cùng lúc được nên Dê Trắng nhường bạn',
          correct: true,
        },
        { label: 'Vì Dê Trắng muốn quay về bờ suối' },
        { label: 'Vì Dê Trắng sợ Dê Đen đẩy mình xuống suối' },
        { label: 'Vì Dê Trắng đi chậm hơn Dê Đen' },
      ],
    },
    inferenceEvidence: 'chỉ vừa một con dê đi qua',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Biết nhường nhịn nhau thì mọi việc êm đẹp', correct: true },
        { label: 'Nói lời cảm ơn khi bạn giúp đỡ mình' },
        { label: 'Qua cầu phải đi thật cẩn thận, chậm rãi' },
        { label: 'Ai đến trước thì người đó được đi trước' },
      ],
    },
    lessonText: 'Biết nhường nhịn nhau, ai cũng qua cầu an toàn và vui vẻ.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "bướng bỉnh" nghĩa là gì?',
        choices: [
          { label: 'Không chịu nghe ai, cứ khăng khăng ý mình', correct: true },
          { label: 'Muốn đi trước, không chịu đi sau bạn' },
          { label: 'Nói to tiếng, không nhẹ nhàng với bạn' },
          { label: 'Hay giận dỗi khi không được như ý' },
        ],
      },
      recall: {
        prompt: 'Dê Đen đã nói gì?',
        choices: [
          { label: '"Tớ đi trước!"', correct: true },
          { label: '"Cậu nhường tớ đi!"' },
          { label: '"Cậu lùi lại đi!"' },
          { label: '"Tớ không nhường đâu!"' },
        ],
      },
      inference: {
        prompt: 'Vì sao Dê Đen cảm ơn Dê Trắng?',
        choices: [
          { label: 'Vì Dê Trắng đã nhường đường cho mình qua cầu an toàn', correct: true },
          { label: 'Vì Dê Trắng đã lùi lại tận bờ suối' },
          { label: 'Vì hai chú dê đã qua cầu cùng nhau' },
          { label: 'Vì Dê Trắng nhẹ nhàng nói chuyện với mình' },
        ],
      },
      inferenceEvidence: 'Dê Đen qua cầu an toàn, quay lại cảm ơn Dê Trắng.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Dê Trắng lùi lại, vì Dê Trắng rất tốt bụng' },
        { label: 'Đoạn hai chú dê gặp nhau giữa cầu, vì con hồi hộp' },
        { label: 'Đoạn Dê Đen cảm ơn, vì bạn biết nói lời cảm ơn' },
      ],
    },
  },
  {
    storyId: 'tham-ban-om',
    title: 'Thăm bạn ốm',
    text: 'Hôm nay Lan bị ốm nên nghỉ học ở nhà. Mai nhớ bạn, cứ nghĩ mãi: "Không biết Lan có mệt lắm không?" Tan học, Mai ghé nhà thăm Lan, mang theo quyển vở ghi bài học hôm nay. Lan nằm trên giường, mỉm cười: "Cảm ơn Mai đã quan tâm đến tớ." Mai dặn Lan nghỉ ngơi cho chóng khỏe. Lan yên tâm nhắm mắt ngủ.',
    targetWords: ['quan tâm', 'yên tâm'],
    wordMeaning: {
      prompt: 'Từ "quan tâm" nghĩa là gì?',
      choices: [
        { label: 'Nghĩ đến, hỏi han và chăm sóc người khác', correct: true },
        { label: 'Nhớ đến bạn bè khi bạn vắng mặt' },
        { label: 'Mang vở ghi bài đến cho bạn mình' },
        { label: 'Dặn bạn nghỉ ngơi cho chóng khỏe lại' },
      ],
    },
    recall: {
      prompt: 'Mai mang gì đến thăm Lan?',
      choices: [
        { label: 'Quyển vở ghi bài học hôm nay', correct: true },
        { label: 'Quyển vở của Lan để ở lớp' },
        { label: 'Bài tập về nhà của ngày hôm nay' },
        { label: 'Quyển sách bài học của lớp mình' },
      ],
    },
    inference: {
      prompt: 'Vì sao Lan yên tâm nhắm mắt ngủ?',
      choices: [
        { label: 'Vì Mai đã đến thăm và ghi bài giúp, Lan không lo bị mất bài', correct: true },
        { label: 'Vì Lan đã đỡ mệt hơn lúc sáng nhiều' },
        { label: 'Vì có Mai ngồi bên cạnh chăm sóc Lan' },
        { label: 'Vì Lan uống thuốc xong nên buồn ngủ' },
      ],
    },
    inferenceEvidence: 'mang theo quyển vở ghi bài học hôm nay',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Quan tâm đến bạn bè làm bạn vui và yên tâm', correct: true },
        { label: 'Bạn ốm thì nên ghi bài giúp bạn' },
        { label: 'Nghỉ học ở nhà phải nghỉ ngơi thật nhiều' },
        { label: 'Thăm bạn ốm nên mang theo vở ghi bài' },
      ],
    },
    lessonText: 'Một lời hỏi thăm và sự quan tâm làm người ốm thấy ấm lòng, yên tâm nghỉ ngơi.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "yên tâm" nghĩa là gì?',
        choices: [
          { label: 'Không còn lo lắng nữa', correct: true },
          { label: 'Nghỉ ngơi thoải mái, không phải học bài' },
          { label: 'Tin tưởng vào bạn bè của mình' },
          { label: 'Ngủ ngon giấc, không bị đánh thức' },
        ],
      },
      recall: {
        prompt: 'Vì sao Lan nghỉ học ở nhà?',
        choices: [
          { label: 'Vì Lan bị ốm', correct: true },
          { label: 'Vì Lan chưa làm xong bài tập về nhà' },
          { label: 'Vì mẹ Lan cho Lan ở nhà một hôm' },
          { label: 'Vì Lan muốn ngủ thêm một buổi sáng' },
        ],
      },
      inference: {
        prompt: 'Vì sao Mai cứ nghĩ mãi về Lan?',
        choices: [
          { label: 'Vì Mai nhớ và lo cho bạn đang ốm', correct: true },
          { label: 'Vì Mai sợ Lan bị mất bài học hôm nay' },
          { label: 'Vì lớp học hôm nay vắng mất một bạn' },
          { label: 'Vì Mai muốn rủ Lan đi chơi sau giờ học' },
        ],
      },
      inferenceEvidence: 'Mai nhớ bạn, cứ nghĩ mãi',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Mai ghé thăm Lan, vì Mai rất thương bạn' },
        { label: 'Đoạn Lan mỉm cười cảm ơn, vì Lan vui' },
        { label: 'Đoạn Mai dặn Lan nghỉ ngơi, vì Mai chu đáo' },
      ],
    },
  },
  {
    storyId: 'heo-dat-cua-minh',
    title: 'Heo đất của Minh',
    text: 'Minh có một chú heo đất màu hồng. Minh rất tiết kiệm. Mỗi khi được mẹ cho tiền ăn sáng thừa, Minh lại bỏ một ít vào heo đất. Bạn bè rủ mua kẹo, Minh lắc đầu: "Tớ đang dành dụm tiền mua quà tặng bà." Nhiều tuần trôi qua, heo đất nặng dần. Đến sinh nhật bà, Minh mua một chiếc khăn ấm tặng bà. Bà ôm Minh, cười rất tươi.',
    targetWords: ['dành dụm', 'tiết kiệm'],
    wordMeaning: {
      prompt: 'Từ "dành dụm" nghĩa là gì?',
      choices: [
        { label: 'Để dành từng ít một, không tiêu hết', correct: true },
        { label: 'Không mua kẹo để giữ tiền lại' },
        { label: 'Bỏ tiền vào heo đất mỗi ngày' },
        { label: 'Tiết kiệm tiền để mua quà tặng bà' },
      ],
    },
    recall: {
      prompt: 'Minh bỏ tiền thừa vào đâu?',
      choices: [
        { label: 'Vào heo đất', correct: true },
        { label: 'Vào hộp đựng tiền' },
        { label: 'Trong ngăn kéo bàn' },
        { label: 'Vào túi cặp sách' },
      ],
    },
    inference: {
      prompt: 'Vì sao Minh không mua kẹo cùng bạn?',
      choices: [
        { label: 'Vì Minh đang dành dụm tiền mua quà tặng bà', correct: true },
        { label: 'Vì bạn bè không rủ Minh mua kẹo cùng' },
        { label: 'Vì mẹ dặn Minh không được ăn nhiều kẹo' },
        { label: 'Vì Minh để dành tiền ăn sáng cho ngày mai' },
      ],
    },
    inferenceEvidence: 'Tớ đang dành dụm tiền mua quà tặng bà.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Tiết kiệm từng ít một sẽ làm được việc mình mong muốn', correct: true },
        { label: 'Tặng quà cho bà thì bà sẽ rất vui' },
        { label: 'Không nên ăn nhiều kẹo ngọt mỗi ngày' },
        { label: 'Có heo đất thì tiền sẽ nhiều dần lên' },
      ],
    },
    lessonText: 'Dành dụm từng ít một, lâu dần sẽ đủ để làm việc mình mong muốn.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tiết kiệm" nghĩa là gì?',
        choices: [
          { label: 'Không tiêu phung phí, để dành tiền', correct: true },
          { label: 'Không mua kẹo cùng bạn bè nữa' },
          { label: 'Bỏ tiền thừa vào heo đất mỗi ngày' },
          { label: 'Dành tiền mua quà tặng người thân' },
        ],
      },
      recall: {
        prompt: 'Minh mua quà gì tặng bà?',
        choices: [
          { label: 'Một chiếc khăn ấm', correct: true },
          { label: 'Một chiếc áo ấm' },
          { label: 'Một đôi găng tay ấm' },
          { label: 'Một chiếc mũ len ấm' },
        ],
      },
      inference: {
        prompt: 'Vì sao bà cười rất tươi?',
        choices: [
          { label: 'Vì bà vui khi nhận quà Minh dành dụm mua tặng', correct: true },
          { label: 'Vì chiếc khăn là món quà bà thích nhất' },
          { label: 'Vì Minh hát bài chúc mừng sinh nhật tặng bà' },
          { label: 'Vì cả nhà quây quần bên bà hôm đó' },
        ],
      },
      inferenceEvidence: 'Bà ôm Minh, cười rất tươi.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Minh tặng khăn cho bà, vì bà rất vui' },
        { label: 'Đoạn heo đất nặng dần, vì con hồi hộp chờ xem' },
        { label: 'Đoạn Minh lắc đầu không mua kẹo, vì Minh biết tiết kiệm' },
      ],
    },
  },
  {
    storyId: 'hoc-boi',
    title: 'Học bơi',
    text: 'Hà rất sợ nước. Mỗi lần xuống bể bơi, Hà chỉ dám bám chặt thành bể. Thầy giáo nói: "Con cứ dũng cảm thử, thầy luôn ở bên con." Hà hít sâu, buông một tay ra, rồi buông cả hai tay. Hà đạp chân và bơi được một đoạn ngắn. Hà reo lên: "Con bơi được rồi!" Từ hôm đó, Hà tự tin xuống nước.',
    targetWords: ['dũng cảm', 'tự tin'],
    wordMeaning: {
      prompt: 'Từ "dũng cảm" nghĩa là gì?',
      choices: [
        { label: 'Dám làm việc khó dù đang sợ', correct: true },
        { label: 'Không còn thấy sợ nữa' },
        { label: 'Tin rằng mình sẽ làm được' },
        { label: 'Nghe lời thầy giáo dạy' },
      ],
    },
    recall: {
      prompt: 'Lúc đầu, Hà làm gì ở bể bơi?',
      choices: [
        { label: 'Bám chặt thành bể', correct: true },
        { label: 'Buông cả hai tay ra' },
        { label: 'Đạp chân bơi một đoạn ngắn' },
        { label: 'Hít một hơi thật sâu' },
      ],
    },
    inference: {
      prompt: 'Vì sao Hà dám buông tay khỏi thành bể?',
      choices: [
        { label: 'Vì thầy luôn ở bên và Hà quyết tâm thử', correct: true },
        { label: 'Vì Hà đã hết sợ nước từ lâu rồi' },
        { label: 'Vì Hà muốn bơi qua hết bể ngay' },
        { label: 'Vì thầy hứa sẽ bơi cùng với Hà' },
      ],
    },
    inferenceEvidence: 'Con cứ dũng cảm thử, thầy luôn ở bên con.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Dũng cảm thử từng bước nhỏ sẽ vượt qua nỗi sợ', correct: true },
        { label: 'Có thầy ở bên thì việc gì cũng dễ' },
        { label: 'Tự tin nghĩa là không bao giờ thấy sợ' },
        { label: 'Học bơi thì phải buông tay ngay từ đầu' },
      ],
    },
    lessonText: 'Ai cũng có lúc sợ. Dũng cảm thử từng bước nhỏ, con sẽ làm được.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tự tin" nghĩa là gì?',
        choices: [
          { label: 'Tin rằng mình làm được', correct: true },
          { label: 'Dám thử dù đang rất sợ' },
          { label: 'Vui sướng khi làm được việc khó' },
          { label: 'Không cần ai giúp đỡ mình' },
        ],
      },
      recall: {
        prompt: 'Thầy giáo đã nói gì với Hà?',
        choices: [
          { label: '"Con cứ dũng cảm thử, thầy luôn ở bên con."', correct: true },
          { label: '"Con cứ buông cả hai tay ra ngay."' },
          { label: '"Con bơi một đoạn ngắn cho thầy xem."' },
          { label: '"Con đừng sợ, nước không sâu đâu."' },
        ],
      },
      inference: {
        prompt: 'Vì sao Hà reo lên "Con bơi được rồi!"?',
        choices: [
          { label: 'Vì Hà vui sướng khi tự bơi được đoạn đầu tiên', correct: true },
          { label: 'Vì Hà đã bơi qua hết cả bể bơi' },
          { label: 'Vì thầy luôn ở bên cạnh Hà' },
          { label: 'Vì nước mát làm Hà thích thú' },
        ],
      },
      inferenceEvidence: 'Hà đạp chân và bơi được một đoạn ngắn.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Hà buông cả hai tay, vì Hà rất dũng cảm' },
        { label: 'Đoạn Hà reo lên, vì Hà vui sướng' },
        { label: 'Đoạn thầy động viên Hà, vì thầy rất hiền' },
      ],
    },
  },
  {
    storyId: 'giu-loi-hua',
    title: 'Giữ lời hứa',
    text: 'Tuấn mượn quyển truyện của bạn Huy và hứa: "Mai tớ sẽ trả." Tối về, Tuấn đọc truyện say mê đến khuya. Trước khi ngủ, Tuấn nhớ ra lời hứa nên bỏ ngay quyển truyện vào cặp. Sáng hôm sau, Tuấn trả truyện cho Huy đúng hẹn. Huy cười: "Cảm ơn cậu đã giữ lời hứa!"',
    targetWords: ['lời hứa', 'đúng hẹn'],
    wordMeaning: {
      prompt: '"Giữ lời hứa" nghĩa là gì?',
      choices: [
        { label: 'Làm đúng điều mình đã hứa', correct: true },
        { label: 'Nhớ mãi điều mình đã hứa' },
        { label: 'Hứa với bạn điều dễ làm' },
        { label: 'Nói lời hứa thật rõ ràng' },
      ],
    },
    recall: {
      prompt: 'Tuấn bỏ quyển truyện vào cặp khi nào?',
      choices: [
        { label: 'Trước khi ngủ', correct: true },
        { label: 'Sáng hôm sau, trước khi đến lớp' },
        { label: 'Ngay khi mượn truyện của Huy' },
        { label: 'Lúc tối, trước khi đọc truyện' },
      ],
    },
    inference: {
      prompt: 'Vì sao Tuấn bỏ truyện vào cặp từ tối hôm trước?',
      choices: [
        { label: 'Để sáng mai không quên trả cho bạn', correct: true },
        { label: 'Để mai mang truyện đến lớp đọc tiếp' },
        { label: 'Vì Tuấn muốn cặp gọn gàng trước khi ngủ' },
        { label: 'Vì Tuấn sợ Huy đòi lại quyển truyện' },
      ],
    },
    inferenceEvidence: 'Tuấn nhớ ra lời hứa nên bỏ ngay quyển truyện vào cặp.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Giữ lời hứa làm bạn bè tin tưởng mình', correct: true },
        { label: 'Mượn đồ của bạn thì phải trả thật nhanh' },
        { label: 'Chuẩn bị từ tối hôm trước sẽ không quên việc' },
        { label: 'Đọc truyện say mê thì nhớ lâu hơn' },
      ],
    },
    lessonText: 'Đã hứa thì cố gắng làm đúng. Giữ lời hứa giúp bạn bè tin tưởng con.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "đúng hẹn" nghĩa là gì?',
        choices: [
          { label: 'Làm đúng vào lúc đã hứa', correct: true },
          { label: 'Làm xong việc trước lúc đã hứa' },
          { label: 'Nhớ rõ lúc mình đã hứa' },
          { label: 'Trả đồ cho bạn vào buổi sáng' },
        ],
      },
      recall: {
        prompt: 'Tuấn mượn của Huy cái gì?',
        choices: [
          { label: 'Quyển truyện', correct: true },
          { label: 'Quyển vở bài tập' },
          { label: 'Hộp bút màu' },
          { label: 'Quyển sách giáo khoa' },
        ],
      },
      inference: {
        prompt: 'Vì sao Huy cười và cảm ơn Tuấn?',
        choices: [
          { label: 'Vì Tuấn trả truyện đúng hẹn như đã hứa', correct: true },
          { label: 'Vì Tuấn đọc truyện rất say mê' },
          { label: 'Vì Tuấn bỏ truyện vào cặp từ tối' },
          { label: 'Vì Huy muốn cho Tuấn mượn tiếp' },
        ],
      },
      inferenceEvidence: 'Tuấn trả truyện cho Huy đúng hẹn.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Tuấn bỏ truyện vào cặp, vì Tuấn rất chu đáo' },
        { label: 'Đoạn Huy cười cảm ơn, vì hai bạn rất thân' },
        { label: 'Đoạn Tuấn đọc truyện say mê, vì truyện rất hay' },
      ],
    },
  },
  {
    storyId: 'ong-cham-chi',
    title: 'Ong chăm chỉ',
    text: 'Trong vườn hoa, Ong Vàng bay từ bông hoa này sang bông hoa khác, hút mật chăm chỉ từ sáng đến chiều. Bướm Trắng chỉ bay lượn chơi, cười Ong: "Sao cậu làm việc hoài vậy?" Ong đáp: "Tớ trữ mật cho mùa đông." Mùa đông đến, hoa tàn hết, Bướm đói bụng tìm đến tổ Ong. Ong chia mật cho Bướm và nói: "Mùa xuân tới, cậu cùng tớ làm việc nhé!"',
    targetWords: ['chăm chỉ', 'trữ'],
    wordMeaning: {
      prompt: 'Từ "chăm chỉ" nghĩa là gì?',
      choices: [
        { label: 'Siêng năng làm việc, không lười biếng', correct: true },
        { label: 'Làm việc từ sáng đến chiều' },
        { label: 'Lo xa cho những ngày sau này' },
        { label: 'Bay từ bông hoa này sang bông khác' },
      ],
    },
    recall: {
      prompt: 'Ong Vàng làm gì từ sáng đến chiều?',
      choices: [
        { label: 'Hút mật ở các bông hoa', correct: true },
        { label: 'Bay lượn chơi trong vườn hoa' },
        { label: 'Chia mật cho Bướm Trắng' },
        { label: 'Nói chuyện với Bướm trong vườn' },
      ],
    },
    inference: {
      prompt: 'Vì sao mùa đông Bướm đói bụng?',
      choices: [
        { label: 'Vì Bướm chỉ chơi, không trữ thức ăn', correct: true },
        { label: 'Vì Ong không chia mật cho Bướm' },
        { label: 'Vì Bướm bay lượn cả ngày nên mệt' },
        { label: 'Vì Bướm tìm đến tổ Ong quá muộn' },
      ],
    },
    inferenceEvidence: 'Bướm Trắng chỉ bay lượn chơi',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Chăm chỉ làm việc hôm nay sẽ no đủ ngày mai', correct: true },
        { label: 'Biết chia sẻ với bạn khi bạn gặp khó' },
        { label: 'Bạn bè nên cùng nhau làm việc' },
        { label: 'Mùa đông đến thì hoa sẽ tàn hết' },
      ],
    },
    lessonText: 'Chăm chỉ và biết lo xa giúp mình không bị đói khi khó khăn đến.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "trữ" nghĩa là gì?',
        choices: [
          { label: 'Cất giữ để dùng sau này', correct: true },
          { label: 'Chia cho bạn khi bạn cần' },
          { label: 'Hút mật ở các bông hoa' },
          { label: 'Để dành riêng cho mình, không cho ai' },
        ],
      },
      recall: {
        prompt: 'Bướm Trắng làm gì trong vườn hoa?',
        choices: [
          { label: 'Bay lượn chơi', correct: true },
          { label: 'Hút mật ở các bông hoa' },
          { label: 'Trữ thức ăn cho mùa đông' },
          { label: 'Tìm đến tổ Ong xin mật' },
        ],
      },
      inference: {
        prompt: 'Vì sao Ong chia mật cho Bướm?',
        choices: [
          { label: 'Vì Ong tốt bụng, không nỡ để bạn đói', correct: true },
          { label: 'Vì Ong trữ được rất nhiều mật' },
          { label: 'Vì Bướm hứa mùa xuân sẽ làm việc' },
          { label: 'Vì Ong muốn Bướm khen mình chăm chỉ' },
        ],
      },
      inferenceEvidence: 'Ong chia mật cho Bướm',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Ong chia mật cho Bướm, vì Ong rất tốt bụng' },
        { label: 'Đoạn Ong hút mật chăm chỉ, vì Ong siêng năng' },
        { label: 'Đoạn Bướm bay lượn chơi, vì Bướm rất đẹp' },
      ],
    },
  },
  {
    storyId: 'bo-dua',
    title: 'Bó đũa',
    text: 'Ba anh em nhà Thỏ hay cãi nhau. Một hôm, Thỏ Mẹ đưa cho mỗi bạn một chiếc đũa và bảo bẻ thử. "Rắc!" Đũa gãy ngay. Rồi Thỏ Mẹ buộc nhiều chiếc đũa thành một bó và bảo bẻ tiếp. Ba anh em thay nhau bẻ mà bó đũa vẫn nguyên. Thỏ Mẹ nói: "Một chiếc đũa thì dễ gãy, cả bó đũa đoàn kết lại thì rất chắc. Anh em cũng vậy, phải yêu thương nhau."',
    targetWords: ['đoàn kết', 'yêu thương'],
    wordMeaning: {
      prompt: 'Từ "đoàn kết" nghĩa là gì?',
      choices: [
        { label: 'Cùng nhau hợp sức, không rời rạc', correct: true },
        { label: 'Yêu thương, quan tâm đến nhau' },
        { label: 'Ở gần nhau, không đi xa' },
        { label: 'Nghe lời mẹ dạy bảo' },
      ],
    },
    recall: {
      prompt: 'Thỏ Mẹ buộc nhiều chiếc đũa thành gì?',
      choices: [
        { label: 'Một bó đũa', correct: true },
        { label: 'Một bó củi nhỏ' },
        { label: 'Một chiếc đũa dài' },
        { label: 'Một bó hoa' },
      ],
    },
    inference: {
      prompt: 'Vì sao bó đũa không bị bẻ gãy?',
      choices: [
        { label: 'Vì nhiều chiếc đũa hợp lại thì rất chắc', correct: true },
        { label: 'Vì ba anh em thay nhau bẻ, không bẻ cùng lúc' },
        { label: 'Vì mỗi chiếc đũa đều rất cứng' },
        { label: 'Vì ba anh em bẻ chưa hết sức' },
      ],
    },
    inferenceEvidence: 'cả bó đũa đoàn kết lại thì rất chắc',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Anh em đoàn kết, yêu thương nhau thì mạnh mẽ', correct: true },
        { label: 'Nghe lời mẹ thì việc khó cũng thành dễ' },
        { label: 'Nhiều người cùng làm thì việc xong nhanh hơn' },
        { label: 'Anh em không nên cãi nhau trước mặt mẹ' },
      ],
    },
    lessonText: 'Đoàn kết lại, việc khó cũng thành dễ, như bó đũa không ai bẻ gãy được.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "yêu thương" nghĩa là gì?',
        choices: [
          { label: 'Thương yêu, quan tâm đến nhau', correct: true },
          { label: 'Cùng nhau hợp sức làm việc' },
          { label: 'Chơi với nhau thật vui vẻ' },
          { label: 'Không bao giờ cãi nhau' },
        ],
      },
      recall: {
        prompt: 'Ba anh em nhà Thỏ hay làm gì?',
        choices: [
          { label: 'Cãi nhau', correct: true },
          { label: 'Bẻ đũa cùng nhau' },
          { label: 'Nghe mẹ giảng giải' },
          { label: 'Chơi đùa cùng nhau trong nhà' },
        ],
      },
      inference: {
        prompt: 'Vì sao một chiếc đũa dễ bị bẻ gãy?',
        choices: [
          { label: 'Vì một chiếc đũa đơn độc thì yếu', correct: true },
          { label: 'Vì chiếc đũa mỏng và nhẹ' },
          { label: 'Vì Thỏ Mẹ chọn chiếc đũa yếu nhất' },
          { label: 'Vì ba anh em bẻ rất mạnh tay' },
        ],
      },
      inferenceEvidence: 'Một chiếc đũa thì dễ gãy',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn ba anh em bẻ bó đũa, vì con hồi hộp' },
        { label: 'Đoạn Thỏ Mẹ giảng giải, vì mẹ nói rất hay' },
        { label: 'Đoạn chiếc đũa gãy "rắc", vì nghe rất vui tai' },
      ],
    },
  },
  {
    storyId: 'cay-bang-biet-on',
    title: 'Cây bàng trước sân',
    text: 'Trước sân nhà, ông trồng một cây bàng từ khi bố còn nhỏ. Mỗi trưa hè, cả nhà ngồi dưới bóng cây râm mát, nghe chim hót. Bé Na hỏi: "Sao ông chăm cây kỹ thế?" Ông cười: "Cây che mát cho nhà mình, mình phải biết ơn và chăm sóc cây." Từ đó, mỗi chiều Na đều tưới nước cho cây bàng.',
    targetWords: ['biết ơn', 'râm mát'],
    wordMeaning: {
      prompt: 'Từ "biết ơn" nghĩa là gì?',
      choices: [
        { label: 'Nhớ ơn và cảm ơn người đã giúp mình', correct: true },
        { label: 'Chăm sóc cây cối quanh nhà' },
        { label: 'Nhớ mãi những điều tốt đẹp' },
        { label: 'Giúp đỡ người khác khi họ cần' },
      ],
    },
    recall: {
      prompt: 'Mỗi chiều, Na làm gì?',
      choices: [
        { label: 'Tưới nước cho cây bàng', correct: true },
        { label: 'Ngồi dưới bóng cây nghe chim hót' },
        { label: 'Hỏi ông về cây bàng' },
        { label: 'Quét lá bàng trước sân' },
      ],
    },
    inference: {
      prompt: 'Vì sao ông chăm cây bàng kỹ thế?',
      choices: [
        { label: 'Vì cây che mát cho cả nhà, ông biết ơn cây', correct: true },
        { label: 'Vì Na thích ngồi dưới bóng cây' },
        { label: 'Vì cây bàng cho bóng râm mát nhất sân' },
        { label: 'Vì ông muốn Na học chăm cây' },
      ],
    },
    inferenceEvidence: 'Cây che mát cho nhà mình, mình phải biết ơn và chăm sóc cây.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Biết ơn và chăm sóc những gì giúp đỡ mình', correct: true },
        { label: 'Trồng cây trước sân nhà sẽ có bóng mát' },
        { label: 'Chăm sóc cây cối giúp nhà thêm đẹp' },
        { label: 'Nghe lời ông bà dạy là ngoan' },
      ],
    },
    lessonText: 'Ai giúp mình, mình nhớ ơn và chăm sóc lại. Đó là lòng biết ơn.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "râm mát" nghĩa là gì?',
        choices: [
          { label: 'Có bóng mát, dễ chịu', correct: true },
          { label: 'Có nhiều chim hót trên cây' },
          { label: 'Mát mẻ vì có gió thổi' },
          { label: 'Yên tĩnh, không ồn ào' },
        ],
      },
      recall: {
        prompt: 'Ai trồng cây bàng trước sân?',
        choices: [
          { label: 'Ông', correct: true },
          { label: 'Bố' },
          { label: 'Bé Na' },
          { label: 'Mẹ' },
        ],
      },
      inference: {
        prompt: 'Vì sao cả nhà thích ngồi dưới cây bàng?',
        choices: [
          { label: 'Vì bóng cây râm mát, lại được nghe chim hót', correct: true },
          { label: 'Vì sân nhà có cây bàng to nhất' },
          { label: 'Vì ông trồng cây từ rất lâu rồi' },
          { label: 'Vì Na tưới nước cho cây mỗi chiều' },
        ],
      },
      inferenceEvidence: 'cả nhà ngồi dưới bóng cây râm mát, nghe chim hót',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn cả nhà ngồi dưới bóng cây, vì rất mát và vui' },
        { label: 'Đoạn Na tưới cây mỗi chiều, vì Na chăm sóc cây' },
        { label: 'Đoạn ông cười giảng giải, vì ông rất hiền' },
      ],
    },
  },
  {
    storyId: 'bat-canh-nong',
    title: 'Bát canh nóng',
    text: 'Sáng nay, mẹ nhờ Linh bưng bát canh nóng ra bàn. Linh định chạy thật nhanh cho kịp giờ chơi. Mẹ nhắc: "Canh nóng lắm, con đi chậm và cẩn thận nhé." Linh đi từng bước chậm rãi, hai tay giữ chặt bát canh. Bát canh đến bàn an toàn, không đổ một giọt. Mẹ khen: "Con cẩn thận như vậy là tốt lắm!"',
    targetWords: ['cẩn thận', 'chậm rãi'],
    wordMeaning: {
      prompt: 'Từ "cẩn thận" nghĩa là gì?',
      choices: [
        { label: 'Làm chậm rãi, chú ý để không làm đổ, làm hỏng', correct: true },
        { label: 'Làm việc thật chậm, không vội vàng' },
        { label: 'Nghe lời mẹ dặn dò' },
        { label: 'Giữ chặt đồ vật bằng hai tay' },
      ],
    },
    recall: {
      prompt: 'Mẹ nhờ Linh làm gì?',
      choices: [
        { label: 'Bưng bát canh nóng ra bàn', correct: true },
        { label: 'Nấu bát canh nóng cho cả nhà' },
        { label: 'Dọn bàn ăn cho cả nhà' },
        { label: 'Bưng bát cơm ra bàn' },
      ],
    },
    inference: {
      prompt: 'Vì sao Linh đi chậm lại?',
      choices: [
        { label: 'Vì canh nóng, đi nhanh dễ đổ và bị bỏng', correct: true },
        { label: 'Vì Linh sợ mẹ không cho đi chơi' },
        { label: 'Vì bát canh đầy và nặng' },
        { label: 'Vì Linh muốn mẹ khen mình cẩn thận' },
      ],
    },
    inferenceEvidence: 'Canh nóng lắm, con đi chậm và cẩn thận nhé.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Cẩn thận, không vội vàng sẽ tránh được tai nạn', correct: true },
        { label: 'Nghe lời mẹ dặn thì sẽ được mẹ khen' },
        { label: 'Đồ nóng thì phải bưng bằng hai tay' },
        { label: 'Chậm rãi làm việc thì không bao giờ sai' },
      ],
    },
    lessonText: 'Việc nguy hiểm càng phải cẩn thận, chậm rãi. Vội vàng dễ làm đổ, làm hỏng.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "chậm rãi" nghĩa là gì?',
        choices: [
          { label: 'Chậm, từ từ, không vội', correct: true },
          { label: 'Chú ý để không làm đổ vỡ' },
          { label: 'Đi từng bước một thật nhẹ' },
          { label: 'Không muốn làm việc nhanh' },
        ],
      },
      recall: {
        prompt: 'Linh định chạy thật nhanh để làm gì?',
        choices: [
          { label: 'Cho kịp giờ chơi', correct: true },
          { label: 'Cho kịp giờ ăn cơm' },
          { label: 'Để canh không bị nguội' },
          { label: 'Để mẹ khen Linh nhanh nhẹn' },
        ],
      },
      inference: {
        prompt: 'Vì sao mẹ khen Linh?',
        choices: [
          { label: 'Vì Linh cẩn thận bưng bát canh, không đổ một giọt', correct: true },
          { label: 'Vì Linh bưng canh ra bàn rất nhanh' },
          { label: 'Vì bát canh vẫn còn nóng hổi' },
          { label: 'Vì Linh giúp mẹ dọn bàn ăn' },
        ],
      },
      inferenceEvidence: 'Bát canh đến bàn an toàn, không đổ một giọt.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Linh đi từng bước chậm rãi, vì Linh rất cẩn thận' },
        { label: 'Đoạn mẹ khen Linh, vì Linh được mẹ khen' },
        { label: 'Đoạn bát canh đến bàn an toàn, vì con thở phào nhẹ nhõm' },
      ],
    },
  },
  {
    storyId: 'lac-me-o-cho',
    title: 'Lạc mẹ ở chợ',
    text: 'Chiều nay, bé Hoa theo mẹ đi chợ. Mải ngắm hàng đồ chơi, Hoa quay lại thì không thấy mẹ đâu. Hoa hoảng sợ, nước mắt chực trào. Rồi Hoa nhớ lời mẹ dặn: "Nếu lạc mẹ, con hãy bình tĩnh đứng yên một chỗ." Hoa đứng yên cạnh hàng đồ chơi, không chạy đi tìm. Một lúc sau, mẹ chạy đến ôm Hoa. Mẹ khen: "Con bình tĩnh như vậy là giỏi lắm!"',
    targetWords: ['bình tĩnh', 'hoảng sợ'],
    wordMeaning: {
      prompt: 'Từ "bình tĩnh" nghĩa là gì?',
      choices: [
        { label: 'Không hoảng loạn, suy nghĩ rõ ràng', correct: true },
        { label: 'Đứng yên một chỗ, không đi đâu cả' },
        { label: 'Không khóc và không sợ hãi chút nào' },
        { label: 'Nghe lời mẹ dặn trong mọi việc' },
      ],
    },
    recall: {
      prompt: 'Hoa mải ngắm gì ở chợ?',
      choices: [
        { label: 'Hàng đồ chơi', correct: true },
        { label: 'Hàng quần áo trẻ em' },
        { label: 'Hàng bánh kẹo ngọt' },
        { label: 'Hàng trái cây tươi' },
      ],
    },
    inference: {
      prompt: 'Vì sao Hoa đứng yên một chỗ?',
      choices: [
        { label: 'Vì mẹ đã dặn, đứng yên thì mẹ dễ tìm thấy', correct: true },
        { label: 'Vì Hoa muốn ngắm đồ chơi thêm một lúc nữa' },
        { label: 'Vì Hoa sợ chạy đi sẽ bị ngã ở chợ' },
        { label: 'Vì Hoa muốn đợi mẹ mua đồ chơi cho mình' },
      ],
    },
    inferenceEvidence: 'con hãy bình tĩnh đứng yên một chỗ',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Khi gặp chuyện đáng sợ, bình tĩnh làm theo lời dặn của bố mẹ', correct: true },
        { label: 'Muốn mẹ tìm thấy mình thì phải đứng gần hàng đồ chơi' },
        { label: 'Gặp chuyện đáng sợ thì nên khóc to để người khác biết' },
        { label: 'Đi chợ cùng mẹ thì không nên mải ngắm đồ chơi' },
      ],
    },
    lessonText: 'Gặp chuyện đáng sợ, hãy bình tĩnh nhớ lời bố mẹ dặn. Bình tĩnh giúp mình an toàn.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "hoảng sợ" nghĩa là gì?',
        choices: [
          { label: 'Rất sợ, lo lắng đến mất bình tĩnh', correct: true },
          { label: 'Buồn và muốn khóc vì nhớ mẹ' },
          { label: 'Lo lắng nhưng vẫn suy nghĩ rõ ràng' },
          { label: 'Hồi hộp chờ đợi một điều gì đó sắp đến' },
        ],
      },
      recall: {
        prompt: 'Mẹ đã dặn Hoa điều gì?',
        choices: [
          { label: 'Lạc mẹ thì bình tĩnh đứng yên một chỗ', correct: true },
          { label: 'Lạc mẹ thì chạy đến chỗ đông người nhất' },
          { label: 'Lạc mẹ thì gọi thật to tên của mẹ' },
          { label: 'Lạc mẹ thì quay lại chỗ hai mẹ con vừa đi qua' },
        ],
      },
      inference: {
        prompt: 'Vì sao mẹ khen Hoa?',
        choices: [
          { label: 'Vì Hoa bình tĩnh đứng yên chờ mẹ', correct: true },
          { label: 'Vì Hoa không chạy đi ngắm đồ chơi nữa' },
          { label: 'Vì Hoa nhớ đúng hàng đồ chơi để đứng chờ' },
          { label: 'Vì Hoa đã nín khóc khi nhìn thấy mẹ' },
        ],
      },
      inferenceEvidence: 'Hoa đứng yên cạnh hàng đồ chơi, không chạy đi tìm.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn mẹ chạy đến ôm Hoa, vì con thở phào nhẹ nhõm' },
        { label: 'Đoạn Hoa đứng yên chờ mẹ, vì Hoa rất bình tĩnh' },
        { label: 'Đoạn Hoa ngắm hàng đồ chơi, vì đồ chơi rất đẹp' },
      ],
    },
  },
  {
    storyId: 'chiec-banh-chia-doi',
    title: 'Chiếc bánh chia đôi',
    text: 'Bà cho Khang một chiếc bánh thơm phức. Em gái nhìn chiếc bánh, nuốt nước miếng. Khang định ăn một mình, nhưng rồi nghĩ: "Ăn một mình thì ích kỷ quá." Khang bẻ chiếc bánh làm đôi, chia sẻ với em. Hai anh em vừa ăn vừa cười. Chiếc bánh nhỏ đi một nửa mà Khang thấy ngon hơn mọi khi.',
    targetWords: ['chia sẻ', 'ích kỷ'],
    wordMeaning: {
      prompt: 'Từ "chia sẻ" nghĩa là gì?',
      choices: [
        { label: 'Chia cho người khác cùng hưởng', correct: true },
        { label: 'Nhường hết phần của mình cho người khác' },
        { label: 'Bẻ một món ăn thành hai phần bằng nhau' },
        { label: 'Nghĩ đến người khác trước khi ăn' },
      ],
    },
    recall: {
      prompt: 'Bà cho Khang cái gì?',
      choices: [
        { label: 'Một chiếc bánh', correct: true },
        { label: 'Một quả cam chín' },
        { label: 'Một quyển truyện tranh' },
        { label: 'Một chiếc ô tô đồ chơi' },
      ],
    },
    inference: {
      prompt: 'Vì sao Khang bẻ chiếc bánh làm đôi?',
      choices: [
        { label: 'Vì Khang không muốn ích kỷ, muốn chia sẻ với em', correct: true },
        { label: 'Vì em gái đã xin Khang một nửa chiếc bánh' },
        { label: 'Vì bà dặn Khang phải chia bánh cho em' },
        { label: 'Vì Khang sợ ăn một mình sẽ bị bà mắng' },
      ],
    },
    inferenceEvidence: 'Ăn một mình thì ích kỷ quá.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Chia sẻ với người khác làm niềm vui lớn hơn', correct: true },
        { label: 'Chiếc bánh chia đôi sẽ ngon hơn bánh nguyên' },
        { label: 'Em gái thích ăn bánh thì anh nên nhường hết' },
        { label: 'Được bà cho quà thì nên chia cho em gái' },
      ],
    },
    lessonText: 'Chia sẻ làm chiếc bánh nhỏ đi mà niềm vui thì lớn hơn.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "ích kỷ" nghĩa là gì?',
        choices: [
          { label: 'Chỉ nghĩ cho mình, không nghĩ đến người khác', correct: true },
          { label: 'Thích ăn một mình hơn ăn cùng người khác' },
          { label: 'Nghĩ cho mình trước rồi mới nghĩ đến người khác' },
          { label: 'Không thích cho người khác mượn đồ của mình' },
        ],
      },
      recall: {
        prompt: 'Em gái làm gì khi nhìn chiếc bánh?',
        choices: [
          { label: 'Nuốt nước miếng', correct: true },
          { label: 'Kéo tay anh xin một miếng bánh' },
          { label: 'Đứng cạnh bà chờ được cho bánh' },
          { label: 'Chạy đến bên anh đòi ăn bánh' },
        ],
      },
      inference: {
        prompt: 'Vì sao Khang thấy chiếc bánh ngon hơn mọi khi?',
        choices: [
          { label: 'Vì được ăn cùng em, chia sẻ nên vui hơn', correct: true },
          { label: 'Vì chiếc bánh của bà làm rất thơm ngon' },
          { label: 'Vì Khang đang đói nên ăn thấy ngon hơn' },
          { label: 'Vì mỗi người chỉ ăn nửa chiếc nên còn thèm' },
        ],
      },
      inferenceEvidence: 'Hai anh em vừa ăn vừa cười.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Khang bẻ bánh làm đôi, vì Khang biết chia sẻ' },
        { label: 'Đoạn hai anh em vừa ăn vừa cười, vì rất vui' },
        { label: 'Đoạn bà cho Khang chiếc bánh, vì bà rất thương cháu' },
      ],
    },
  },
  {
    storyId: 'nhuong-ghe-xe-buyt',
    title: 'Nhường ghế trên xe buýt',
    text: 'Trên xe buýt, Phong ngồi ở ghế gần cửa sổ. Xe dừng lại, một bà cụ tóc bạc bước lên, tay xách túi nặng. Phong vội đứng dậy, lễ phép nói: "Cháu mời bà ngồi ạ!" Bà cụ mỉm cười: "Cháu thật tử tế." Mẹ xoa đầu Phong: "Biết nhường nhịn người già như vậy là rất ngoan."',
    targetWords: ['lễ phép', 'tử tế'],
    wordMeaning: {
      prompt: 'Từ "lễ phép" nghĩa là gì?',
      choices: [
        { label: 'Nói năng, cư xử ngoan ngoãn, kính trọng người lớn', correct: true },
        { label: 'Nói "ạ" ở cuối mỗi câu khi nói chuyện' },
        { label: 'Chào hỏi người lớn thật to và rõ ràng' },
        { label: 'Nhường ghế cho người già trên xe buýt' },
      ],
    },
    recall: {
      prompt: 'Phong đã làm gì khi bà cụ lên xe?',
      choices: [
        { label: 'Đứng dậy nhường ghế cho bà', correct: true },
        { label: 'Đứng dậy xách túi nặng giúp bà cụ' },
        { label: 'Ngồi dịch vào trong để bà ngồi cạnh' },
        { label: 'Quay sang nhìn bà cụ bước lên xe' },
      ],
    },
    inference: {
      prompt: 'Vì sao bà cụ khen Phong tử tế?',
      choices: [
        { label: 'Vì Phong lễ phép nhường ghế cho bà', correct: true },
        { label: 'Vì Phong còn nhỏ mà đã biết đi xe buýt' },
        { label: 'Vì Phong ngồi ngoan, không nghịch ngợm trên xe' },
        { label: 'Vì mẹ của Phong dạy Phong rất ngoan' },
      ],
    },
    inferenceEvidence: 'Cháu mời bà ngồi ạ!',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Lễ phép, nhường nhịn người già là việc nên làm', correct: true },
        { label: 'Trên xe buýt, trẻ em không nên ngồi ghế gần cửa sổ' },
        { label: 'Thấy người xách túi nặng thì nên giúp họ xách' },
        { label: 'Nói năng lễ phép sẽ được người lớn khen ngợi' },
      ],
    },
    lessonText: 'Một lời mời lễ phép và chiếc ghế nhường cho người già làm ai cũng vui.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tử tế" nghĩa là gì?',
        choices: [
          { label: 'Tốt bụng, cư xử đẹp với người khác', correct: true },
          { label: 'Ngoan ngoãn, biết nghe lời người lớn' },
          { label: 'Lễ phép khi nói chuyện với người già' },
          { label: 'Hiền lành, không bao giờ làm ai buồn' },
        ],
      },
      recall: {
        prompt: 'Bà cụ xách theo cái gì?',
        choices: [
          { label: 'Một túi nặng', correct: true },
          { label: 'Một giỏ đi chợ' },
          { label: 'Một túi quần áo' },
          { label: 'Một chiếc cặp sách' },
        ],
      },
      inference: {
        prompt: 'Vì sao mẹ xoa đầu Phong?',
        choices: [
          { label: 'Vì mẹ vui khi thấy Phong ngoan và lễ phép', correct: true },
          { label: 'Vì mẹ muốn khen Phong ngồi ngoan trên xe' },
          { label: 'Vì mẹ thấy bà cụ đã cảm ơn Phong' },
          { label: 'Vì mẹ muốn Phong ngồi sát vào mẹ hơn' },
        ],
      },
      inferenceEvidence: 'Biết nhường nhịn người già như vậy là rất ngoan.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Phong mời bà ngồi, vì Phong rất lễ phép' },
        { label: 'Đoạn bà cụ mỉm cười, vì bà rất vui' },
        { label: 'Đoạn mẹ xoa đầu Phong, vì mẹ tự hào về Phong' },
      ],
    },
  },
  {
    storyId: 'tu-soan-cap-sach',
    title: 'Tự soạn cặp sách',
    text: 'Mỗi tối, Đức tự giác soạn cặp sách cho ngày mai: sách, vở, bút thước xếp ngay ngắn. Mẹ hỏi: "Sao con không đợi mẹ soạn giúp?" Đức đáp: "Con muốn tự lập, việc của con thì con tự làm." Sáng hôm sau, Đức dậy sớm, đeo cặp đi học đúng giờ. Cô giáo khen Đức chăm chỉ và ngăn nắp.',
    targetWords: ['tự lập', 'tự giác'],
    wordMeaning: {
      prompt: 'Từ "tự lập" nghĩa là gì?',
      choices: [
        { label: 'Tự làm việc của mình, không dựa vào người khác', correct: true },
        { label: 'Tự soạn cặp sách mỗi tối trước khi ngủ' },
        { label: 'Biết tự dậy sớm để đi học đúng giờ' },
        { label: 'Không cần bố mẹ nhắc nhở mỗi ngày' },
      ],
    },
    recall: {
      prompt: 'Đức soạn cặp sách vào lúc nào?',
      choices: [
        { label: 'Mỗi tối', correct: true },
        { label: 'Mỗi sáng sớm' },
        { label: 'Khi vừa tan học về' },
        { label: 'Vào cuối tuần' },
      ],
    },
    inference: {
      prompt: 'Vì sao Đức không đợi mẹ soạn cặp giúp?',
      choices: [
        { label: 'Vì Đức muốn tự lập, tự làm việc của mình', correct: true },
        { label: 'Vì mẹ soạn cặp không ngay ngắn bằng Đức' },
        { label: 'Vì Đức sợ mẹ quên soạn sách vở cho mình' },
        { label: 'Vì cô giáo dặn học sinh tự soạn cặp sách' },
      ],
    },
    inferenceEvidence: 'việc của con thì con tự làm',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Tự giác làm việc của mình giúp mình tự lập hơn', correct: true },
        { label: 'Chăm chỉ học bài mỗi tối sẽ được cô khen' },
        { label: 'Ngăn nắp, gọn gàng là đức tính tốt của học sinh' },
        { label: 'Đi học đúng giờ là việc học sinh nên làm' },
      ],
    },
    lessonText: 'Việc của mình thì tự giác làm. Tự lập bắt đầu từ những việc nhỏ mỗi ngày.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tự giác" nghĩa là gì?',
        choices: [
          { label: 'Tự nhớ làm việc cần làm, không cần ai nhắc', correct: true },
          { label: 'Tự làm việc của mình, không dựa vào ai' },
          { label: 'Làm việc chăm chỉ và xếp đồ ngay ngắn' },
          { label: 'Nhớ hết mọi việc mà không cần ghi lại' },
        ],
      },
      recall: {
        prompt: 'Cô giáo khen Đức điều gì?',
        choices: [
          { label: 'Chăm chỉ và ngăn nắp', correct: true },
          { label: 'Tự lập và tự giác' },
          { label: 'Ngoan ngoãn và lễ phép' },
          { label: 'Học giỏi và chăm chỉ' },
        ],
      },
      inference: {
        prompt: 'Vì sao Đức đi học đúng giờ?',
        choices: [
          { label: 'Vì Đức dậy sớm và cặp đã soạn sẵn từ tối hôm trước', correct: true },
          { label: 'Vì mẹ gọi Đức dậy sớm mỗi buổi sáng' },
          { label: 'Vì Đức soạn cặp rất nhanh vào buổi sáng' },
          { label: 'Vì trường của Đức ở gần nhà nên đi nhanh' },
        ],
      },
      inferenceEvidence: 'Đức dậy sớm, đeo cặp đi học đúng giờ.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Đức soạn cặp ngay ngắn, vì Đức rất ngăn nắp' },
        { label: 'Đoạn cô giáo khen Đức, vì Đức được khen' },
        { label: 'Đoạn Đức trả lời mẹ, vì Đức muốn tự lập' },
      ],
    },
  },
  {
    storyId: 'tap-nhay-day',
    title: 'Tập nhảy dây',
    text: 'Giờ thể dục, các bạn nhảy dây rất giỏi, còn Sơn cứ vấp ngã hoài. Sơn nản lòng, định bỏ cuộc. Thầy giáo nói: "Kiên nhẫn tập từng chút một, con sẽ nhảy được." Mỗi chiều, Sơn kiên trì tập nhảy dây ở sân nhà. Một tuần sau, Sơn nhảy được mười cái liền. Sơn reo lên, các bạn vỗ tay khen.',
    targetWords: ['kiên trì', 'nản lòng'],
    wordMeaning: {
      prompt: 'Từ "kiên trì" nghĩa là gì?',
      choices: [
        { label: 'Bền bỉ làm mãi, không bỏ cuộc', correct: true },
        { label: 'Tập luyện mỗi chiều sau giờ học' },
        { label: 'Cố gắng làm việc khó thật nhanh' },
        { label: 'Kiên nhẫn chờ đợi kết quả tốt đẹp' },
      ],
    },
    recall: {
      prompt: 'Mỗi chiều, Sơn tập nhảy dây ở đâu?',
      choices: [
        { label: 'Ở sân nhà', correct: true },
        { label: 'Ở sân trường' },
        { label: 'Ở sân thể dục' },
        { label: 'Ở công viên gần nhà' },
      ],
    },
    inference: {
      prompt: 'Vì sao Sơn định bỏ cuộc?',
      choices: [
        { label: 'Vì Sơn cứ vấp ngã hoài, thấy nản lòng', correct: true },
        { label: 'Vì thầy giáo chưa dạy Sơn cách nhảy dây' },
        { label: 'Vì Sơn thấy nhảy dây không vui bằng đá bóng' },
        { label: 'Vì giờ thể dục sắp hết nên Sơn muốn nghỉ' },
      ],
    },
    inferenceEvidence: 'Sơn cứ vấp ngã hoài. Sơn nản lòng, định bỏ cuộc.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Kiên trì tập luyện, việc khó cũng làm được', correct: true },
        { label: 'Tập thể dục mỗi chiều giúp cơ thể khỏe mạnh' },
        { label: 'Nghe lời thầy giáo thì sẽ tiến bộ nhanh hơn' },
        { label: 'Thấy bạn giỏi hơn mình thì nên học theo bạn' },
      ],
    },
    lessonText: 'Vấp ngã không sao. Kiên trì tập từng chút một, con sẽ làm được.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "nản lòng" nghĩa là gì?',
        choices: [
          { label: 'Mất hết ý chí, muốn bỏ cuộc', correct: true },
          { label: 'Buồn vì mình làm chưa tốt bằng bạn' },
          { label: 'Mệt mỏi sau khi tập luyện nhiều lần' },
          { label: 'Lo lắng vì sắp phải thi với các bạn' },
        ],
      },
      recall: {
        prompt: 'Thầy giáo đã nói gì với Sơn?',
        choices: [
          { label: '"Kiên nhẫn tập từng chút một, con sẽ nhảy được."', correct: true },
          { label: '"Mỗi chiều con tập ở sân nhà nhé."' },
          { label: '"Các bạn nhảy giỏi, con học theo bạn."' },
          { label: '"Con tập thêm một tuần nữa sẽ giỏi."' },
        ],
      },
      inference: {
        prompt: 'Vì sao các bạn vỗ tay khen Sơn?',
        choices: [
          { label: 'Vì Sơn đã nhảy được mười cái liền sau bao ngày tập', correct: true },
          { label: 'Vì Sơn nhảy giỏi nhất trong giờ thể dục' },
          { label: 'Vì thầy giáo khen Sơn trước cả lớp' },
          { label: 'Vì Sơn nhảy được nhiều cái hơn các bạn' },
        ],
      },
      inferenceEvidence: 'Sơn nhảy được mười cái liền.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Sơn nhảy được mười cái liền, vì Sơn rất kiên trì' },
        { label: 'Đoạn thầy động viên Sơn, vì thầy rất hiền' },
        { label: 'Đoạn các bạn vỗ tay, vì mọi người vui cho Sơn' },
      ],
    },
  },
  {
    storyId: 'lam-ban-khoc',
    title: 'Làm bạn khóc',
    text: 'Giờ ra chơi, Tùng giành quả bóng và xô ngã bạn Khánh. Khánh khóc, đầu gối trầy xước. Cả buổi chiều, Tùng cứ lo lắng, trong lòng rất hối hận. Tan học, Tùng đến bên Khánh, lí nhí nói: "Tớ xin lỗi, tớ không nên xô cậu." Khánh lau nước mắt, mỉm cười tha thứ cho Tùng. Hai bạn lại chơi với nhau vui vẻ.',
    targetWords: ['hối hận', 'tha thứ'],
    wordMeaning: {
      prompt: 'Từ "hối hận" nghĩa là gì?',
      choices: [
        { label: 'Buồn và tiếc vì mình đã làm điều sai', correct: true },
        { label: 'Lo lắng cả buổi vì sợ bị thầy cô mắng' },
        { label: 'Buồn vì bạn không chơi với mình nữa' },
        { label: 'Tiếc vì mình đã mất một người bạn tốt' },
      ],
    },
    recall: {
      prompt: 'Tùng đã làm gì trong giờ ra chơi?',
      choices: [
        { label: 'Giành bóng và xô ngã bạn Khánh', correct: true },
        { label: 'Giành bóng rồi chạy đi thật nhanh' },
        { label: 'Chơi bóng cùng bạn Khánh giờ ra chơi' },
        { label: 'Làm bạn Khánh ngã khi đang đuổi nhau' },
      ],
    },
    inference: {
      prompt: 'Vì sao cả buổi chiều Tùng cứ lo lắng?',
      choices: [
        { label: 'Vì Tùng hối hận đã làm bạn ngã khóc', correct: true },
        { label: 'Vì Tùng sợ Khánh sẽ mách thầy cô giáo' },
        { label: 'Vì Tùng sợ Khánh không tha thứ cho mình' },
        { label: 'Vì Tùng sợ bị phạt vì giành bóng của bạn' },
      ],
    },
    inferenceEvidence: 'trong lòng rất hối hận',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Làm bạn đau thì nên xin lỗi và sửa lỗi', correct: true },
        { label: 'Biết tha thứ cho bạn là việc rất tốt đẹp' },
        { label: 'Giành đồ chơi với bạn sẽ làm bạn bị đau' },
        { label: 'Xin lỗi bạn xong thì hai bạn lại thân nhau' },
      ],
    },
    lessonText: 'Hối hận rồi thì hãy dũng cảm xin lỗi. Lời xin lỗi làm bạn tha thứ và vui lại.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tha thứ" nghĩa là gì?',
        choices: [
          { label: 'Bỏ qua lỗi của người khác, không giận nữa', correct: true },
          { label: 'Mỉm cười với người đã làm mình đau' },
          { label: 'Quên hết chuyện buồn đã xảy ra với mình' },
          { label: 'Chơi lại vui vẻ với người bạn cũ' },
        ],
      },
      recall: {
        prompt: 'Đầu gối của Khánh bị làm sao?',
        choices: [
          { label: 'Bị trầy xước', correct: true },
          { label: 'Bị sưng đỏ lên' },
          { label: 'Bị chảy máu nhiều' },
          { label: 'Bị bầm tím một chỗ' },
        ],
      },
      inference: {
        prompt: 'Vì sao Khánh mỉm cười?',
        choices: [
          { label: 'Vì Khánh đã tha thứ cho Tùng sau lời xin lỗi', correct: true },
          { label: 'Vì đầu gối của Khánh đã đỡ đau hơn' },
          { label: 'Vì Tùng đã trả lại quả bóng cho Khánh' },
          { label: 'Vì hai bạn sắp được chơi bóng với nhau' },
        ],
      },
      inferenceEvidence: 'Khánh lau nước mắt, mỉm cười tha thứ cho Tùng.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Tùng xin lỗi Khánh, vì Tùng biết sửa lỗi' },
        { label: 'Đoạn Khánh mỉm cười tha thứ, vì Khánh rất tốt bụng' },
        { label: 'Đoạn hai bạn chơi lại với nhau, vì tình bạn rất đẹp' },
      ],
    },
  },
  {
    storyId: 'cho-ngay-sinh-nhat',
    title: 'Chờ ngày sinh nhật',
    text: 'Tuần sau là sinh nhật của Chi. Chi hào hứng đếm từng ngày, mong chờ đến ngày đó. Chi tự tay vẽ thiệp mời các bạn, còn tập hát một bài hát mới. Mẹ hỏi: "Sao con vui thế?" Chi cười: "Con mong chờ được thổi nến và ăn bánh cùng các bạn." Cuối cùng ngày sinh nhật cũng đến, Chi cười tươi suốt buổi tiệc.',
    targetWords: ['hào hứng', 'mong chờ'],
    wordMeaning: {
      prompt: 'Từ "hào hứng" nghĩa là gì?',
      choices: [
        { label: 'Rất vui và phấn khởi chờ đợi điều gì đó', correct: true },
        { label: 'Vội vàng chuẩn bị cho một buổi tiệc' },
        { label: 'Hồi hộp lo lắng không biết việc gì sắp đến' },
        { label: 'Thích thú vì được tặng thật nhiều quà' },
      ],
    },
    recall: {
      prompt: 'Chi tự tay làm gì để mời các bạn?',
      choices: [
        { label: 'Vẽ thiệp mời', correct: true },
        { label: 'Tập hát một bài hát mới' },
        { label: 'Vẽ tranh tặng các bạn trong lớp' },
        { label: 'Chuẩn bị bánh để mời các bạn' },
      ],
    },
    inference: {
      prompt: 'Vì sao Chi đếm từng ngày?',
      choices: [
        { label: 'Vì Chi mong chờ đến ngày sinh nhật', correct: true },
        { label: 'Vì Chi muốn chuẩn bị thiệp mời cho kịp' },
        { label: 'Vì Chi tập hát chưa thuộc bài hát mới' },
        { label: 'Vì mẹ hỏi sao Chi vui như thế' },
      ],
    },
    inferenceEvidence: 'Chi hào hứng đếm từng ngày, mong chờ đến ngày đó.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Tự tay chuẩn bị cho ngày vui của mình là điều đáng quý', correct: true },
        { label: 'Chuẩn bị càng sớm thì ngày vui đến càng nhanh' },
        { label: 'Tập hát thật hay là cách làm buổi tiệc vui nhất' },
        { label: 'Mời càng nhiều bạn thì buổi tiệc càng vui' },
      ],
    },
    lessonText: 'Hào hứng mong chờ và tự tay chuẩn bị làm ngày sinh nhật vui hơn nhiều.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "mong chờ" nghĩa là gì?',
        choices: [
          { label: 'Chờ đợi với lòng đầy hy vọng, vui vẻ', correct: true },
          { label: 'Nhớ mãi một ngày vui đã qua' },
          { label: 'Đếm từng ngày để không quên lịch học' },
          { label: 'Hồi hộp vì sợ điều mình chờ không đến' },
        ],
      },
      recall: {
        prompt: 'Chi tập hát để làm gì?',
        choices: [
          { label: 'Hát trong ngày sinh nhật', correct: true },
          { label: 'Hát tặng mẹ trong buổi tiệc' },
          { label: 'Hát cùng các bạn ở trường' },
          { label: 'Hát mở đầu khi các bạn đến lớp' },
        ],
      },
      inference: {
        prompt: 'Vì sao Chi cười tươi suốt buổi tiệc?',
        choices: [
          { label: 'Vì ngày mong chờ đã đến, được thổi nến cùng bạn bè', correct: true },
          { label: 'Vì Chi vẽ thiệp mời rất đẹp' },
          { label: 'Vì mẹ khen Chi hát rất hay' },
          { label: 'Vì các bạn đến dự tiệc đúng giờ' },
        ],
      },
      inferenceEvidence: 'Cuối cùng ngày sinh nhật cũng đến, Chi cười tươi suốt buổi tiệc.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Chi vẽ thiệp mời, vì Chi rất khéo tay' },
        { label: 'Đoạn Chi đếm từng ngày, vì con cũng hồi hộp theo' },
        { label: 'Đoạn buổi tiệc sinh nhật, vì rất vui' },
      ],
    },
  },
  {
    storyId: 'nhat-rac-san-truong',
    title: 'Nhặt rác sân trường',
    text: 'Sau giờ ra chơi, sân trường đầy vỏ bánh, giấy vụn. Cô giáo nói: "Chúng ta phải bảo vệ môi trường, giữ sân trường sạch đẹp." Cả lớp đoàn kết chia nhau nhặt rác bỏ vào thùng. Chỉ một lúc sau, sân trường sạch bóng. Cô giáo khen: "Các con đã bảo vệ môi trường rất tốt!"',
    targetWords: ['môi trường', 'bảo vệ'],
    wordMeaning: {
      prompt: 'Từ "môi trường" nghĩa là gì?',
      choices: [
        { label: 'Nơi xung quanh ta sống: sân trường, cây cối, không khí', correct: true },
        { label: 'Sân trường sạch đẹp sau giờ ra chơi' },
        { label: 'Nơi các bạn vui chơi mỗi giờ ra chơi' },
        { label: 'Rác và giấy vụn nằm quanh chỗ ta sống' },
      ],
    },
    recall: {
      prompt: 'Cả lớp đã làm gì sau giờ ra chơi?',
      choices: [
        { label: 'Nhặt rác bỏ vào thùng', correct: true },
        { label: 'Chia nhau quét lá khắp sân trường' },
        { label: 'Xếp hàng nghe cô giáo khen cả lớp' },
        { label: 'Thu gom vỏ bánh để đổi lấy quà' },
      ],
    },
    inference: {
      prompt: 'Vì sao sân trường sạch bóng chỉ sau một lúc?',
      choices: [
        { label: 'Vì cả lớp đoàn kết cùng nhau nhặt rác', correct: true },
        { label: 'Vì sân trường hôm nay ít rác hơn mọi ngày' },
        { label: 'Vì các bạn nhặt rác từ đầu giờ ra chơi' },
        { label: 'Vì giờ ra chơi hôm nay ngắn hơn mọi ngày' },
      ],
    },
    inferenceEvidence: 'Cả lớp đoàn kết chia nhau nhặt rác bỏ vào thùng.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Bảo vệ môi trường là việc của mọi người', correct: true },
        { label: 'Giữ sân trường sạch là việc của bác lao công' },
        { label: 'Không ăn bánh ở sân trường thì sân sẽ sạch' },
        { label: 'Chỉ cần nhặt rác khi cô giáo nhắc nhở' },
      ],
    },
    lessonText: 'Đoàn kết bảo vệ môi trường, sân trường sạch đẹp, ai cũng vui.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "bảo vệ" nghĩa là gì?',
        choices: [
          { label: 'Giữ gìn, không để bị hỏng, bị bẩn', correct: true },
          { label: 'Nhặt rác bỏ vào thùng mỗi ngày' },
          { label: 'Làm cho mọi thứ trở nên mới hơn' },
          { label: 'Giữ đồ của mình không cho ai mượn' },
        ],
      },
      recall: {
        prompt: 'Sân trường đầy những gì sau giờ ra chơi?',
        choices: [
          { label: 'Vỏ bánh và giấy vụn', correct: true },
          { label: 'Vỏ bánh và lá cây khô' },
          { label: 'Giấy vụn và hộp sữa rỗng' },
          { label: 'Vỏ kẹo và giấy vụn' },
        ],
      },
      inference: {
        prompt: 'Vì sao cô giáo khen cả lớp?',
        choices: [
          { label: 'Vì các bạn đã bảo vệ môi trường, giữ sân trường sạch đẹp', correct: true },
          { label: 'Vì sân trường hôm nay sạch hơn lớp bên cạnh' },
          { label: 'Vì các bạn bỏ rác đúng thùng màu xanh' },
          { label: 'Vì cả lớp xếp hàng rất ngay ngắn' },
        ],
      },
      inferenceEvidence: 'Các con đã bảo vệ môi trường rất tốt!',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn cả lớp cùng nhặt rác, vì các bạn rất đoàn kết' },
        { label: 'Đoạn sân trường sạch bóng, vì nhìn rất đẹp' },
        { label: 'Đoạn cô giáo khen cả lớp, vì ai cũng vui' },
      ],
    },
  },
  {
    storyId: 'gap-thuyen-giay',
    title: 'Gấp thuyền giấy',
    text: 'Bạn Vy gấp thuyền giấy rất khéo léo, chiếc thuyền nào cũng đẹp. Long gấp mãi mà thuyền cứ méo. Vy ngồi cạnh, chỉ Long gấp từng nếp thật tỉ mỉ. Long kiên trì gấp lại ba lần, cuối cùng chiếc thuyền cũng đẹp như của Vy. Hai bạn thả thuyền xuống chậu nước, thuyền trôi vòng vòng.',
    targetWords: ['khéo léo', 'tỉ mỉ'],
    wordMeaning: {
      prompt: 'Từ "khéo léo" nghĩa là gì?',
      choices: [
        { label: 'Làm việc bằng tay rất giỏi, rất đẹp', correct: true },
        { label: 'Làm cẩn thận từng chút một' },
        { label: 'Gấp giấy thành hình đẹp mà không cần ai chỉ' },
        { label: 'Dạy bạn làm việc khó một cách dễ hiểu' },
      ],
    },
    recall: {
      prompt: 'Vy chỉ Long làm gì?',
      choices: [
        { label: 'Gấp thuyền giấy từng nếp', correct: true },
        { label: 'Sửa chiếc thuyền bị méo của Long' },
        { label: 'Chọn tờ giấy đẹp để gấp thuyền' },
        { label: 'Thả thuyền giấy xuống chậu nước' },
      ],
    },
    inference: {
      prompt: 'Vì sao cuối cùng thuyền của Long cũng đẹp?',
      choices: [
        { label: 'Vì Long kiên trì gấp lại và gấp tỉ mỉ theo Vy chỉ', correct: true },
        { label: 'Vì Vy gấp giúp Long những nếp khó nhất' },
        { label: 'Vì Long chọn tờ giấy mới đẹp hơn' },
        { label: 'Vì chiếc thuyền thứ ba luôn đẹp nhất' },
      ],
    },
    inferenceEvidence: 'Long kiên trì gấp lại ba lần',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Học hỏi bạn bè và kiên trì tập sẽ làm được việc khó', correct: true },
        { label: 'Bạn giỏi hơn sẽ giúp mình làm được mọi việc' },
        { label: 'Gấp giấy đẹp cần chọn tờ giấy thật tốt' },
        { label: 'Làm việc khó cùng bạn thì vui hơn làm một mình' },
      ],
    },
    lessonText: 'Khéo léo không tự nhiên mà có. Học bạn, gấp tỉ mỉ, kiên trì là làm được.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tỉ mỉ" nghĩa là gì?',
        choices: [
          { label: 'Làm cẩn thận từng chút một', correct: true },
          { label: 'Làm việc bằng tay rất giỏi, rất đẹp' },
          { label: 'Kiên trì làm lại nhiều lần không bỏ cuộc' },
          { label: 'Chỉ cho bạn từng bước một cách rõ ràng' },
        ],
      },
      recall: {
        prompt: 'Hai bạn thả thuyền ở đâu?',
        choices: [
          { label: 'Xuống chậu nước', correct: true },
          { label: 'Vào bồn rửa tay ở sân trường' },
          { label: 'Xuống hồ nước gần nhà Vy' },
          { label: 'Vào thùng nước của lớp học' },
        ],
      },
      inference: {
        prompt: 'Vì sao Vy ngồi cạnh chỉ Long?',
        choices: [
          { label: 'Vì Vy muốn giúp bạn gấp được thuyền đẹp', correct: true },
          { label: 'Vì Vy muốn thuyền của mình đẹp nhất lớp' },
          { label: 'Vì Long nhờ Vy gấp thuyền giúp mình' },
          { label: 'Vì Vy gấp thuyền nhanh hơn Long nhiều' },
        ],
      },
      inferenceEvidence: 'Vy ngồi cạnh, chỉ Long gấp từng nếp thật tỉ mỉ.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn thuyền trôi vòng vòng, vì rất vui' },
        { label: 'Đoạn Vy chỉ Long gấp thuyền, vì Vy rất tốt bụng' },
        { label: 'Đoạn Long gấp lại ba lần, vì Long rất kiên trì' },
      ],
    },
  },
  {
    storyId: 'cham-soc-em-nho',
    title: 'Chăm sóc em nhỏ',
    text: 'Mẹ bận nấu cơm, chị Mai trông em bé giúp mẹ. Em bé khóc, chị Mai dịu dàng bế em, hát ru khe khẽ. Em nín khóc, nắm lấy ngón tay chị. Mẹ nói: "Con chăm sóc em khéo quá, mẹ yên tâm nấu cơm rồi." Chị Mai mỉm cười, hôn lên má em: "Chị yêu thương em nhất nhà!"',
    targetWords: ['dịu dàng', 'chăm sóc'],
    wordMeaning: {
      prompt: 'Từ "dịu dàng" nghĩa là gì?',
      choices: [
        { label: 'Nhẹ nhàng, êm ái, không gắt gỏng', correct: true },
        { label: 'Nói khe khẽ để người khác dễ ngủ' },
        { label: 'Yêu thương, chăm sóc người nhỏ hơn mình' },
        { label: 'Bình tĩnh khi gặp việc khó khăn' },
      ],
    },
    recall: {
      prompt: 'Chị Mai làm gì khi em bé khóc?',
      choices: [
        { label: 'Bế em và hát ru khe khẽ', correct: true },
        { label: 'Bế em đi tìm mẹ trong bếp' },
        { label: 'Hát ru em từ xa để em tự nín' },
        { label: 'Đưa đồ chơi cho em nắm lấy' },
      ],
    },
    inference: {
      prompt: 'Vì sao em bé nín khóc?',
      choices: [
        { label: 'Vì chị Mai dịu dàng bế và hát ru cho em', correct: true },
        { label: 'Vì em nắm được ngón tay của chị' },
        { label: 'Vì mẹ nấu cơm sắp xong rồi' },
        { label: 'Vì em nghe thấy tiếng mẹ trong bếp' },
      ],
    },
    inferenceEvidence: 'chị Mai dịu dàng bế em, hát ru khe khẽ',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Yêu thương và chăm sóc em nhỏ là việc của anh chị', correct: true },
        { label: 'Anh chị lớn nên giúp mẹ nấu cơm mỗi ngày' },
        { label: 'Hát ru là cách tốt nhất để dỗ em bé' },
        { label: 'Em bé chỉ yên tâm khi ở cạnh mẹ' },
      ],
    },
    lessonText: 'Dịu dàng chăm sóc em nhỏ làm em yên tâm và mẹ cũng yên lòng.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "chăm sóc" nghĩa là gì?',
        choices: [
          { label: 'Trông nom, lo lắng cho người khác chu đáo', correct: true },
          { label: 'Bế em nhỏ và hát ru khe khẽ' },
          { label: 'Yêu thương em nhỏ nhất nhà' },
          { label: 'Giúp mẹ làm việc nhà mỗi ngày' },
        ],
      },
      recall: {
        prompt: 'Mẹ bận làm gì?',
        choices: [
          { label: 'Nấu cơm', correct: true },
          { label: 'Nấu cháo cho em bé ăn' },
          { label: 'Dọn dẹp bếp sau bữa cơm' },
          { label: 'Chuẩn bị đồ ăn mang đi chợ' },
        ],
      },
      inference: {
        prompt: 'Vì sao mẹ yên tâm nấu cơm?',
        choices: [
          { label: 'Vì chị Mai chăm sóc em rất khéo', correct: true },
          { label: 'Vì em bé đã nín khóc và ngủ ngon' },
          { label: 'Vì chị Mai hôn lên má em bé' },
          { label: 'Vì mẹ nấu cơm gần xong rồi' },
        ],
      },
      inferenceEvidence: 'Con chăm sóc em khéo quá, mẹ yên tâm nấu cơm rồi.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn chị Mai hát ru em, vì rất dịu dàng' },
        { label: 'Đoạn em nắm ngón tay chị, vì rất đáng yêu' },
        { label: 'Đoạn chị hôn má em, vì chị rất yêu thương em' },
      ],
    },
  },
  {
    storyId: 'nhat-duoc-chiec-vi',
    title: 'Nhặt được chiếc ví',
    text: 'Trên đường đi học, Quân nhặt được một chiếc ví rơi bên lề đường. Mở ra, trong ví có rất nhiều tiền. Quân nghĩ: "Mình mà giữ thì tham lam quá, người mất ví sẽ lo lắng lắm." Quân mang ví đến nộp cho bác bảo vệ trường. Chiều hôm đó, một cô đến nhận lại ví, cảm ơn Quân rối rít: "Cháu thật trung thực!"',
    targetWords: ['trung thực', 'tham lam'],
    wordMeaning: {
      prompt: 'Từ "trung thực" nghĩa là gì?',
      choices: [
        { label: 'Thật thà, không tham của người khác', correct: true },
        { label: 'Mang đồ nhặt được nộp cho người lớn' },
        { label: 'Không giữ đồ của người khác quá lâu' },
        { label: 'Cảm ơn người đã giúp đỡ mình' },
      ],
    },
    recall: {
      prompt: 'Quân nhặt được gì trên đường đi học?',
      choices: [
        { label: 'Một chiếc ví', correct: true },
        { label: 'Một chiếc ví rơi trong sân trường' },
        { label: 'Một chiếc cặp rơi bên lề đường' },
        { label: 'Một phong bì đựng rất nhiều tiền' },
      ],
    },
    inference: {
      prompt: 'Vì sao Quân không giữ chiếc ví?',
      choices: [
        { label: 'Vì Quân không muốn tham lam, người mất ví sẽ lo lắng', correct: true },
        { label: 'Vì Quân muốn được cô cảm ơn rối rít' },
        { label: 'Vì bác bảo vệ sẽ biết Quân giữ ví' },
        { label: 'Vì chiếc ví rơi ngay trước cổng trường' },
      ],
    },
    inferenceEvidence: 'Mình mà giữ thì tham lam quá, người mất ví sẽ lo lắng lắm.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Nhặt được của rơi thì trả lại cho người mất', correct: true },
        { label: 'Người mất đồ sẽ cảm ơn người trả lại' },
        { label: 'Không nên mở đồ của người khác ra xem' },
        { label: 'Đi học đúng giờ giúp mình gặp việc tốt' },
      ],
    },
    lessonText: 'Trung thực là không tham của người khác. Nhặt được của rơi, hãy trả lại.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tham lam" nghĩa là gì?',
        choices: [
          { label: 'Muốn lấy hết về mình, kể cả của người khác', correct: true },
          { label: 'Muốn giữ đồ đẹp nhất cho riêng mình' },
          { label: 'Thích có thật nhiều tiền trong ví' },
          { label: 'Không muốn chia đồ của mình với bạn' },
        ],
      },
      recall: {
        prompt: 'Quân mang chiếc ví đến nộp cho ai?',
        choices: [
          { label: 'Bác bảo vệ trường', correct: true },
          { label: 'Bác bảo vệ ở cổng chợ' },
          { label: 'Cô giáo chủ nhiệm của Quân' },
          { label: 'Người cô làm rơi chiếc ví' },
        ],
      },
      inference: {
        prompt: 'Vì sao cô cảm ơn Quân rối rít?',
        choices: [
          { label: 'Vì Quân đã trả lại chiếc ví cô làm rơi', correct: true },
          { label: 'Vì Quân kể cho cô nghe chuyện nhặt ví' },
          { label: 'Vì bác bảo vệ giới thiệu Quân với cô' },
          { label: 'Vì Quân chờ cô ở trường đến chiều' },
        ],
      },
      inferenceEvidence: 'một cô đến nhận lại ví, cảm ơn Quân rối rít',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Quân nộp ví cho bác bảo vệ, vì Quân rất trung thực' },
        { label: 'Đoạn cô cảm ơn Quân, vì cô rất vui' },
        { label: 'Đoạn Quân nhặt được ví, vì con hồi hộp' },
      ],
    },
  },
  {
    storyId: 'doc-sach-moi-toi',
    title: 'Đọc sách mỗi tối',
    text: 'Trước đây, Thắng đọc sách rất chậm, hay vấp chữ. Mỗi tối, Thắng cố gắng đọc một truyện ngắn, chữ nào khó thì đánh vần thật kỹ. Mẹ ngồi cạnh nghe và khen khi Thắng đọc đúng. Sau hai tháng, Thắng tiến bộ rõ rệt, đọc trôi chảy, còn kể lại truyện cho em nghe. Thắng cảm thấy rất tự hào.',
    targetWords: ['cố gắng', 'tiến bộ'],
    wordMeaning: {
      prompt: 'Từ "cố gắng" nghĩa là gì?',
      choices: [
        { label: 'Ra sức làm, không bỏ cuộc', correct: true },
        { label: 'Đọc sách mỗi tối không bỏ buổi nào' },
        { label: 'Làm việc khó một cách tỉ mỉ' },
        { label: 'Muốn giỏi hơn các bạn trong lớp' },
      ],
    },
    recall: {
      prompt: 'Mỗi tối, Thắng làm gì?',
      choices: [
        { label: 'Đọc một truyện ngắn', correct: true },
        { label: 'Đọc lại truyện đã học ở lớp' },
        { label: 'Kể lại truyện ngắn cho em nghe' },
        { label: 'Nghe mẹ kể một truyện ngắn' },
      ],
    },
    inference: {
      prompt: 'Vì sao sau hai tháng Thắng đọc trôi chảy?',
      choices: [
        { label: 'Vì Thắng cố gắng đọc mỗi tối, chữ khó thì đánh vần kỹ', correct: true },
        { label: 'Vì Thắng kể truyện cho em nghe mỗi tối' },
        { label: 'Vì truyện ngắn dễ đọc hơn sách ở lớp' },
        { label: 'Vì Thắng thuộc lòng các truyện đã đọc' },
      ],
    },
    inferenceEvidence: 'Mỗi tối, Thắng cố gắng đọc một truyện ngắn',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Cố gắng mỗi ngày một ít sẽ tiến bộ rõ rệt', correct: true },
        { label: 'Đọc sách cho em nghe giúp mình nhớ truyện lâu' },
        { label: 'Đọc truyện ngắn mỗi tối vui hơn đọc sách dài' },
        { label: 'Đánh vần thật kỹ là cách đọc sách hay nhất' },
      ],
    },
    lessonText: 'Cố gắng mỗi tối một chút, hai tháng sau con sẽ thấy mình tiến bộ.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tiến bộ" nghĩa là gì?',
        choices: [
          { label: 'Giỏi hơn, tốt hơn trước', correct: true },
          { label: 'Đọc trôi chảy, không còn vấp chữ' },
          { label: 'Giỏi nhất lớp sau một thời gian học' },
          { label: 'Làm việc chăm chỉ hơn trước đây' },
        ],
      },
      recall: {
        prompt: 'Mẹ làm gì khi Thắng đọc sách?',
        choices: [
          { label: 'Ngồi cạnh nghe và khen', correct: true },
          { label: 'Ngồi cạnh đánh vần chữ khó giúp Thắng' },
          { label: 'Nghe Thắng kể lại truyện cho em' },
          { label: 'Khen Thắng khi Thắng kể truyện hay' },
        ],
      },
      inference: {
        prompt: 'Vì sao Thắng cảm thấy tự hào?',
        choices: [
          { label: 'Vì Thắng đã đọc trôi chảy sau bao ngày cố gắng', correct: true },
          { label: 'Vì em thích nghe Thắng kể truyện' },
          { label: 'Vì Thắng đọc nhanh hơn các bạn trong lớp' },
          { label: 'Vì mẹ mua cho Thắng quyển truyện mới' },
        ],
      },
      inferenceEvidence: 'đọc trôi chảy, còn kể lại truyện cho em nghe',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Thắng kể lại truyện cho em, vì Thắng đã tiến bộ' },
        { label: 'Đoạn mẹ ngồi nghe và khen, vì mẹ rất thương Thắng' },
        { label: 'Đoạn Thắng đánh vần chữ khó, vì Thắng rất cố gắng' },
      ],
    },
  },
];

/**
 * Tier-2 harder stories: longer passages, three new words, four plausible choices per question,
 * and feelings shown through actions instead of named, so the "why" step needs clues combined.
 * They join the pick pool after a few warm-up missions (see the factory threshold).
 */
export const HARD_STORY_BANK: readonly StoryReadingParameters[] = [
  {
    storyId: 'chiec-o-cua-ba',
    title: 'Chiếc ô của bà',
    tier: 2,
    text: 'Chiều tan học, trời bỗng đổ mưa rào. Linh chỉ có một chiếc ô nhỏ, còn bạn Mai đứng nép dưới mái hiên, cặp sách ôm chặt trước ngực. Linh chạy đến, nghiêng ô về phía Mai nhiều hơn phía mình. Hai bạn đi sát nhau qua sân trường đầy vũng nước. Một bên vai áo Linh ướt sũng, nước mưa chảy dọc theo tay áo. Về đến cổng, Mai nắm tay Linh, mắt đỏ hoe: "Cảm ơn cậu, mình xúc động lắm." Linh cười, vắt nhẹ gấu áo: "Ướt một chút có sao đâu." Tối đó, Linh hắt hơi mấy cái, nhưng vẫn kể cho mẹ nghe với giọng vui vẻ. Mẹ xoa đầu Linh: "Con biết che chở cho bạn rồi đấy."',
    targetWords: ['xúc động', 'che chở', 'ướt sũng'],
    wordMeaning: {
      prompt: 'Từ "xúc động" nghĩa là gì?',
      choices: [
        { label: 'Cảm thấy rất cảm động, gần như muốn khóc', correct: true },
        { label: 'Cảm thấy lạnh vì bị ướt mưa' },
        { label: 'Cảm thấy vui vì được về nhà sớm' },
        { label: 'Cảm thấy giận vì trời mưa to' },
      ],
    },
    recall: {
      prompt: 'Linh đã làm gì khi đi qua sân trường?',
      choices: [
        { label: 'Nghiêng ô về phía Mai nhiều hơn phía mình', correct: true },
        { label: 'Chạy thật nhanh về nhà trước' },
        { label: 'Đứng nép dưới mái hiên cùng Mai' },
        { label: 'Mượn thêm một chiếc ô của cô giáo' },
      ],
    },
    inference: {
      prompt: 'Vì sao một bên vai áo Linh ướt sũng?',
      choices: [
        { label: 'Vì Linh nghiêng ô che cho Mai, phần ô phía mình bị hụt', correct: true },
        { label: 'Vì chiếc ô của Linh bị thủng một lỗ' },
        { label: 'Vì Linh ngã xuống vũng nước' },
        { label: 'Vì Mai đẩy Linh ra ngoài mưa' },
      ],
    },
    inferenceEvidence: 'Linh chạy đến, nghiêng ô về phía Mai nhiều hơn phía mình.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Biết che chở cho bạn, dù mình chịu thiệt một chút', correct: true },
        { label: 'Trời mưa thì nên chạy thật nhanh về nhà' },
        { label: 'Chỉ nên giúp bạn khi mình không bị ướt' },
        { label: 'Mang ô đi học là việc quan trọng nhất' },
      ],
    },
    lessonText: 'Che chở cho bạn lúc khó khăn, dù mình ướt một chút, là điều làm tình bạn ấm lên.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "che chở" nghĩa là gì?',
        choices: [
          { label: 'Bảo vệ, giữ cho người khác khỏi bị hại hay bị ướt', correct: true },
          { label: 'Đứng cạnh một người bạn' },
          { label: 'Cho bạn mượn đồ của mình' },
          { label: 'Đi cùng bạn trên một đoạn đường' },
        ],
      },
      recall: {
        prompt: 'Tối đó, Linh kể chuyện cho mẹ nghe bằng giọng như thế nào?',
        choices: [
          { label: 'Giọng vui vẻ, dù đang hắt hơi', correct: true },
          { label: 'Giọng buồn vì bị ướt áo' },
          { label: 'Giọng giận vì Mai làm mình ướt' },
          { label: 'Giọng mệt vì chạy trong mưa' },
        ],
      },
      inference: {
        prompt: 'Vì sao mắt Mai đỏ hoe ở cổng trường?',
        choices: [
          { label: 'Vì Mai xúc động trước việc Linh che ô cho mình', correct: true },
          { label: 'Vì nước mưa bay vào mắt Mai' },
          { label: 'Vì Mai bị ướt hết cặp sách' },
          { label: 'Vì Mai sợ bị mẹ mắng' },
        ],
      },
      inferenceEvidence: 'Mai nắm tay Linh, mắt đỏ hoe',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Linh nghiêng ô về phía Mai, vì Linh biết nghĩ cho bạn' },
        { label: 'Đoạn Mai nắm tay cảm ơn, vì Mai rất xúc động' },
        { label: 'Đoạn mẹ xoa đầu Linh, vì mẹ khen đúng việc tốt' },
      ],
    },
  },
  {
    storyId: 'bai-kiem-tra-cua-khang',
    title: 'Bài kiểm tra của Khang',
    tier: 2,
    text: 'Sáng nay lớp Khang kiểm tra toán. Tối qua Khang mải chơi nên chưa ôn bài, cầm bút mà tay cứ chần chừ. Bên cạnh, bạn Tuấn đã làm xong gần hết, bài làm để mở ngay trước mắt Khang. Chỉ cần liếc sang một cái là Khang chép được đáp án. Khang nhìn sang, rồi lại nhìn xuống tờ giấy trắng của mình. Cậu hít một hơi, tự nhủ phải tự làm bằng sức của mình. Khang làm chậm rãi từng câu, câu khó thì bỏ qua, làm câu dễ trước. Hết giờ, bài của Khang còn hai câu chưa làm xong. Cô giáo thu bài, Khang nộp bài mà lòng nhẹ nhõm lạ thường. Chiều về, Khang mở sách ôn lại bài ngay, quyết tâm lần sau không để nước đến chân mới nhảy.',
    targetWords: ['chần chừ', 'quyết tâm', 'nhẹ nhõm'],
    wordMeaning: {
      prompt: 'Từ "chần chừ" nghĩa là gì?',
      choices: [
        { label: 'Ngập ngừng, chưa dám bắt đầu làm', correct: true },
        { label: 'Làm việc rất cẩn thận' },
        { label: 'Suy nghĩ thật lâu trước khi trả lời' },
        { label: 'Cầm bút không chắc tay' },
      ],
    },
    recall: {
      prompt: 'Khang làm bài kiểm tra theo cách nào?',
      choices: [
        { label: 'Làm chậm rãi từng câu, câu khó bỏ qua làm câu dễ trước', correct: true },
        { label: 'Làm từ câu cuối lên câu đầu' },
        { label: 'Chép đáp án của bạn Tuấn' },
        { label: 'Ngồi chờ hết giờ mới bắt đầu làm' },
      ],
    },
    inference: {
      prompt: 'Vì sao lòng Khang nhẹ nhõm khi nộp bài, dù còn hai câu chưa làm?',
      choices: [
        { label: 'Vì Khang đã tự làm bằng sức của mình, không chép bài bạn', correct: true },
        { label: 'Vì Khang biết mình sẽ được điểm cao' },
        { label: 'Vì cô giáo không thu bài của Khang' },
        { label: 'Vì bài kiểm tra dễ hơn Khang nghĩ' },
      ],
    },
    inferenceEvidence: 'Cậu hít một hơi, tự nhủ phải tự làm bằng sức của mình.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Tự làm bằng sức của mình, dù chưa hoàn hảo, vẫn đáng quý', correct: true },
        { label: 'Chưa ôn bài thì nên chép bài bạn cho kịp' },
        { label: 'Bài kiểm tra khó thì cứ bỏ qua hết' },
        { label: 'Chỉ cần làm câu dễ là đủ điểm cao' },
      ],
    },
    lessonText: 'Quyết tâm tự làm, không chép bài bạn, thì dù điểm chưa cao lòng vẫn nhẹ nhõm.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "quyết tâm" nghĩa là gì?',
        choices: [
          { label: 'Quyết chí làm cho bằng được, không bỏ giữa chừng', correct: true },
          { label: 'Muốn làm một việc gì đó' },
          { label: 'Làm việc thật nhanh cho xong' },
          { label: 'Hứa với người khác một điều' },
        ],
      },
      recall: {
        prompt: 'Vì sao Khang chưa ôn bài tối hôm trước?',
        choices: [
          { label: 'Vì Khang mải chơi', correct: true },
          { label: 'Vì Khang bị ốm' },
          { label: 'Vì Khang quên sách ở lớp' },
          { label: 'Vì nhà Khang mất điện' },
        ],
      },
      inference: {
        prompt: 'Vì sao Khang nhìn sang bài của Tuấn rồi lại nhìn xuống giấy của mình?',
        choices: [
          { label: 'Khang muốn chép nhưng rồi tự nhắc mình phải tự làm', correct: true },
          { label: 'Khang không nhìn rõ chữ của Tuấn' },
          { label: 'Khang sợ cô giáo nhìn thấy mình chép' },
          { label: 'Khang đã làm xong bài của mình rồi' },
        ],
      },
      inferenceEvidence: 'Chỉ cần liếc sang một cái là Khang chép được đáp án.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Khang tự nhủ phải tự làm, vì Khang rất quyết tâm' },
        { label: 'Đoạn Khang nộp bài lòng nhẹ nhõm, vì con hiểu cảm giác đó' },
        { label: 'Đoạn Khang về nhà ôn bài ngay, vì Khang biết sửa sai' },
      ],
    },
  },
  {
    storyId: 'con-meo-hoang',
    title: 'Con mèo hoang',
    tier: 2,
    text: 'Sau nhà Hà có một con mèo hoang gầy gò, lông xù xì. Mỗi lần Hà đến gần, mèo lại chạy vụt đi, nấp sau chậu cây, mắt dè chừng nhìn Hà. Hà không đuổi theo. Mỗi chiều, Hà đặt một bát cơm nhỏ ở góc sân rồi đi vào nhà. Ngày đầu, bát cơm còn nguyên. Ngày thứ ba, cơm vơi đi một nửa. Một tuần sau, mèo ngồi chờ sẵn ở góc sân, thấy Hà là kêu "meo" một tiếng. Hà ngồi xuống thật chậm, chìa tay ra, mèo ngửi ngửi rồi dụi đầu vào tay Hà. Từ hôm đó, mèo quấn quýt bên Hà mỗi khi Hà ra sân. Mẹ cười: "Lòng tin cậy phải gây dựng từ từ, con nhỉ."',
    targetWords: ['dè chừng', 'tin cậy', 'quấn quýt'],
    wordMeaning: {
      prompt: 'Từ "dè chừng" nghĩa là gì?',
      choices: [
        { label: 'Cảnh giác, chưa tin nên luôn đề phòng', correct: true },
        { label: 'Sợ hãi đến mức bỏ chạy' },
        { label: 'Nhìn chằm chằm vào một chỗ' },
        { label: 'Không thích người lạ đến gần' },
      ],
    },
    recall: {
      prompt: 'Mỗi chiều, Hà làm gì cho con mèo?',
      choices: [
        { label: 'Đặt một bát cơm nhỏ ở góc sân rồi đi vào nhà', correct: true },
        { label: 'Đuổi theo để bắt mèo' },
        { label: 'Gọi mèo thật to cho mèo ra ăn' },
        { label: 'Bế mèo vào nhà cho ăn' },
      ],
    },
    inference: {
      prompt: 'Vì sao Hà đặt bát cơm rồi đi vào nhà, không đứng chờ mèo?',
      choices: [
        { label: 'Vì mèo còn dè chừng, Hà đứng đó mèo sẽ không dám ra ăn', correct: true },
        { label: 'Vì Hà bận làm bài tập trong nhà' },
        { label: 'Vì mẹ không cho Hà đứng ở sân' },
        { label: 'Vì Hà sợ mèo cào mình' },
      ],
    },
    inferenceEvidence: 'mèo lại chạy vụt đi, nấp sau chậu cây, mắt dè chừng nhìn Hà',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Lòng tin cậy được gây dựng từ từ bằng sự kiên nhẫn', correct: true },
        { label: 'Cho mèo ăn một lần là mèo sẽ theo mình' },
        { label: 'Mèo hoang thì không nên đến gần' },
        { label: 'Muốn mèo tin mình thì phải đuổi bắt cho được' },
      ],
    },
    lessonText:
      'Kiên nhẫn và nhẹ nhàng mỗi ngày sẽ gây dựng được lòng tin cậy, kể cả với con mèo hoang.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tin cậy" nghĩa là gì?',
        choices: [
          { label: 'Tin tưởng, yên tâm dựa vào ai đó', correct: true },
          { label: 'Thích ở gần một người' },
          { label: 'Biết rõ một người từ lâu' },
          { label: 'Không còn sợ hãi nữa' },
        ],
      },
      recall: {
        prompt: 'Ngày thứ ba, bát cơm của mèo thế nào?',
        choices: [
          { label: 'Cơm vơi đi một nửa', correct: true },
          { label: 'Cơm còn nguyên như cũ' },
          { label: 'Bát cơm bị đổ úp xuống' },
          { label: 'Mèo ăn hết sạch cơm' },
        ],
      },
      inference: {
        prompt: 'Dấu hiệu nào cho thấy mèo bắt đầu tin Hà?',
        choices: [
          { label: 'Mèo ngồi chờ sẵn ở góc sân và kêu khi thấy Hà', correct: true },
          { label: 'Mèo chạy vụt đi nấp sau chậu cây' },
          { label: 'Mèo ăn hết bát cơm Hà đặt' },
          { label: 'Mèo kêu thật to trong sân' },
        ],
      },
      inferenceEvidence:
        'Một tuần sau, mèo ngồi chờ sẵn ở góc sân, thấy Hà là kêu "meo" một tiếng.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn mèo dụi đầu vào tay Hà, vì mèo đã tin cậy Hà' },
        { label: 'Đoạn Hà đặt bát cơm rồi đi vào nhà, vì Hà rất kiên nhẫn' },
        { label: 'Đoạn mèo ngồi chờ ở góc sân, vì con thấy mèo đã quen Hà' },
      ],
    },
  },
  {
    storyId: 'thua-tran-bong',
    title: 'Thua trận bóng',
    tier: 2,
    text: 'Trận bóng chiều nay, đội của Phong thua 0-2. Tiếng còi mãn cuộc vừa vang lên, mấy bạn trong đội ngồi phịch xuống sân, mặt cúi gằm. Bạn Đức đá hỏng quả phạt đền cuối trận, cứ lấy tay che mặt. Phong là đội trưởng, cậu cũng buồn lắm, nhưng cậu đi đến từng bạn, vỗ vai động viên: "Hôm nay mình thua, nhưng mình đã cố hết sức rồi." Phong kéo Đức đứng dậy: "Quả phạt đền hỏng không phải lỗi của riêng cậu đâu." Cả đội nắm tay nhau hô vang một tiếng rồi mới ra về. Trên đường về, Phong rủ các bạn mai tập sút phạt đền cùng nhau. Đức gật đầu, mắt đã hết đỏ.',
    targetWords: ['mãn cuộc', 'động viên', 'cúi gằm'],
    wordMeaning: {
      prompt: 'Từ "mãn cuộc" nghĩa là gì?',
      choices: [
        { label: 'Hết thời gian thi đấu, trận đấu kết thúc', correct: true },
        { label: 'Đội của mình thắng trận' },
        { label: 'Trọng tài thổi còi bắt đầu trận' },
        { label: 'Giờ nghỉ giữa hai hiệp đấu' },
      ],
    },
    recall: {
      prompt: 'Phong đã nói gì với Đức sau trận đấu?',
      choices: [
        { label: 'Quả phạt đền hỏng không phải lỗi của riêng Đức', correct: true },
        { label: 'Lần sau Đức đừng đá phạt đền nữa' },
        { label: 'Đội thua là vì Đức đá hỏng' },
        { label: 'Mai Đức phải tập một mình' },
      ],
    },
    inference: {
      prompt: 'Vì sao Đức lấy tay che mặt sau trận đấu?',
      choices: [
        { label: 'Vì Đức buồn và tự trách mình đá hỏng quả phạt đền', correct: true },
        { label: 'Vì nắng chiều chói mắt Đức' },
        { label: 'Vì Đức bị bóng bay trúng mặt' },
        { label: 'Vì Đức không muốn nhìn đội bạn ăn mừng' },
      ],
    },
    inferenceEvidence: 'Bạn Đức đá hỏng quả phạt đền cuối trận, cứ lấy tay che mặt.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Thua trận thì động viên nhau và cùng tập luyện tiếp', correct: true },
        { label: 'Đội trưởng phải là người đá giỏi nhất đội' },
        { label: 'Thua trận thì nên trách bạn đá hỏng' },
        { label: 'Chỉ cần cố hết sức là sẽ thắng' },
      ],
    },
    lessonText:
      'Biết động viên đồng đội khi thua và cùng nhau tập tiếp mới là tinh thần của một đội.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "động viên" nghĩa là gì?',
        choices: [
          { label: 'Khích lệ, an ủi để người khác thêm vững lòng', correct: true },
          { label: 'Khen ngợi người thắng cuộc' },
          { label: 'Nhắc nhở người khác làm việc' },
          { label: 'Rủ bạn cùng chơi một trò' },
        ],
      },
      recall: {
        prompt: 'Trên đường về, Phong rủ các bạn làm gì?',
        choices: [
          { label: 'Mai tập sút phạt đền cùng nhau', correct: true },
          { label: 'Đi ăn chè cho đỡ buồn' },
          { label: 'Đá lại trận đấu ngay' },
          { label: 'Về nhà nghỉ ngơi, mai tính tiếp' },
        ],
      },
      inference: {
        prompt: 'Vì sao Phong đi vỗ vai từng bạn dù cậu cũng buồn?',
        choices: [
          { label: 'Vì Phong là đội trưởng, muốn động viên cả đội đứng dậy', correct: true },
          { label: 'Vì Phong không buồn khi thua trận' },
          { label: 'Vì cô giáo bảo Phong làm vậy' },
          { label: 'Vì Phong muốn các bạn khen mình' },
        ],
      },
      inferenceEvidence:
        'Phong là đội trưởng, cậu cũng buồn lắm, nhưng cậu đi đến từng bạn, vỗ vai',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Phong kéo Đức đứng dậy, vì Phong biết động viên bạn' },
        { label: 'Đoạn cả đội nắm tay hô vang, vì đội rất đoàn kết' },
        { label: 'Đoạn Phong rủ mai tập sút phạt đền, vì thua không bỏ cuộc' },
      ],
    },
  },
  {
    storyId: 'giu-bi-mat-sinh-nhat-me',
    title: 'Giữ bí mật sinh nhật mẹ',
    tier: 2,
    text: 'Bố và chị Lan đang chuẩn bị tiệc sinh nhật bất ngờ cho mẹ vào tối chủ nhật. Tùng được giao việc giữ bí mật, không được hé răng nửa lời. Mấy hôm nay, cứ thấy mẹ là Tùng lại muốn kể, miệng cứ ngứa ngáy. Một lần mẹ hỏi: "Sao dạo này con hay thì thầm với bố thế?" Tùng đỏ mặt, vội nói: "Con hỏi bố bài toán khó ạ." Nói xong, Tùng chạy vào phòng, tim đập thình thịch. Tối chủ nhật, khi mẹ bước vào nhà, cả nhà đồng thanh hô: "Chúc mừng sinh nhật mẹ!" Mẹ ôm chầm lấy Tùng: "Con giữ bí mật giỏi quá!" Tùng cười tít mắt, thấy nhẹ cả người.',
    targetWords: ['hé răng', 'đồng thanh', 'ngứa ngáy'],
    wordMeaning: {
      prompt: 'Cụm từ "hé răng" trong truyện nghĩa là gì?',
      choices: [
        { label: 'Nói lộ ra điều bí mật', correct: true },
        { label: 'Cười để lộ răng' },
        { label: 'Nói chuyện thật nhỏ' },
        { label: 'Mở miệng ra ăn' },
      ],
    },
    recall: {
      prompt: 'Tùng được giao việc gì?',
      choices: [
        { label: 'Giữ bí mật về tiệc sinh nhật của mẹ', correct: true },
        { label: 'Trang trí phòng khách' },
        { label: 'Đặt bánh sinh nhật cho mẹ' },
        { label: 'Mời khách đến dự tiệc' },
      ],
    },
    inference: {
      prompt: 'Vì sao tim Tùng đập thình thịch sau khi trả lời mẹ?',
      choices: [
        { label: 'Vì Tùng suýt nói lộ bí mật và phải nói dối để giấu', correct: true },
        { label: 'Vì Tùng vừa chạy nhanh vào phòng' },
        { label: 'Vì mẹ hỏi một câu toán rất khó' },
        { label: 'Vì Tùng sợ mẹ giận mình' },
      ],
    },
    inferenceEvidence: 'Tùng đỏ mặt, vội nói: "Con hỏi bố bài toán khó ạ."',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Giữ lời hứa giữ bí mật, dù rất muốn kể ra', correct: true },
        { label: 'Bí mật thì nên kể cho mẹ nghe trước' },
        { label: 'Nói dối mẹ là việc nên làm' },
        { label: 'Tiệc bất ngờ thì không cần giữ bí mật' },
      ],
    },
    lessonText: 'Giữ được bí mật cho niềm vui bất ngờ của mẹ là giữ trọn lời hứa với bố và chị.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "đồng thanh" nghĩa là gì?',
        choices: [
          { label: 'Nhiều người cùng nói một lúc, cùng một lời', correct: true },
          { label: 'Nói thật to cho mọi người nghe' },
          { label: 'Hát cùng nhau một bài hát' },
          { label: 'Nói chuyện với nhau rất vui' },
        ],
      },
      recall: {
        prompt: 'Tiệc sinh nhật của mẹ được tổ chức khi nào?',
        choices: [
          { label: 'Tối chủ nhật', correct: true },
          { label: 'Sáng chủ nhật' },
          { label: 'Tối thứ bảy' },
          { label: 'Chiều chủ nhật' },
        ],
      },
      inference: {
        prompt: 'Vì sao Tùng thấy "nhẹ cả người" sau buổi tiệc?',
        choices: [
          {
            label: 'Vì Tùng đã giữ được bí mật đến phút cuối, không còn phải giấu nữa',
            correct: true,
          },
          { label: 'Vì Tùng được ăn bánh sinh nhật' },
          { label: 'Vì mẹ không hỏi Tùng nữa' },
          { label: 'Vì buổi tiệc đã kết thúc' },
        ],
      },
      inferenceEvidence: 'Tùng cười tít mắt, thấy nhẹ cả người.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn cả nhà đồng thanh chúc mừng, vì mẹ rất bất ngờ' },
        { label: 'Đoạn Tùng đỏ mặt trả lời mẹ, vì con hồi hộp theo' },
        { label: 'Đoạn mẹ ôm chầm lấy Tùng, vì mẹ khen Tùng giữ bí mật giỏi' },
      ],
    },
  },
  {
    storyId: 'cay-cau-tre',
    title: 'Cây cầu tre',
    tier: 2,
    text: 'Về quê ngoại, muốn sang nhà bác Ba phải qua cây cầu tre bắc qua con mương nhỏ. Cầu chỉ có hai thanh tre ghép lại, đi lên là cầu rung rinh, chênh vênh. Thảo đứng ở đầu cầu, hai chân cứ líu lại, không dám bước. Bà ngoại ở bên kia vẫy tay: "Cứ vịn tay vào thanh tre bên cạnh, đi chậm thôi con." Thảo tự nhủ phải can đảm, hít một hơi sâu, tay vịn chặt, mắt nhìn thẳng phía trước. Mỗi bước chân, cầu lại lắc nhẹ, tim Thảo đập mạnh. Qua được nửa cầu, Thảo không còn run như lúc đầu nữa. Đến nơi, Thảo reo lên, quay lại nhìn cây cầu: "Con qua được rồi bà ơi!" Bà cười hiền: "Can đảm là dám bước đi dù còn sợ, con ạ."',
    targetWords: ['chênh vênh', 'vịn', 'can đảm'],
    wordMeaning: {
      prompt: 'Từ "chênh vênh" nghĩa là gì?',
      choices: [
        { label: 'Không vững chắc, dễ lung lay, dễ ngã', correct: true },
        { label: 'Rất cao so với mặt đất' },
        { label: 'Nhỏ và hẹp' },
        { label: 'Làm bằng tre nên nhẹ' },
      ],
    },
    recall: {
      prompt: 'Bà ngoại đã dặn Thảo điều gì?',
      choices: [
        { label: 'Vịn tay vào thanh tre bên cạnh, đi chậm thôi', correct: true },
        { label: 'Chạy thật nhanh qua cầu' },
        { label: 'Nhắm mắt lại rồi đi' },
        { label: 'Đứng chờ bà sang dắt' },
      ],
    },
    inference: {
      prompt: 'Vì sao hai chân Thảo "líu lại" ở đầu cầu?',
      choices: [
        { label: 'Vì Thảo sợ cây cầu rung rinh, chênh vênh', correct: true },
        { label: 'Vì Thảo mỏi chân sau chuyến đi xa' },
        { label: 'Vì Thảo không muốn sang nhà bác Ba' },
        { label: 'Vì cầu tre bị ướt nên trơn' },
      ],
    },
    inferenceEvidence: 'đi lên là cầu rung rinh, chênh vênh',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Can đảm là dám bước đi dù trong lòng còn sợ', correct: true },
        { label: 'Cầu tre nguy hiểm thì không nên qua' },
        { label: 'Sợ hãi thì nên đứng chờ người khác giúp' },
        { label: 'Đi qua cầu phải chạy thật nhanh' },
      ],
    },
    lessonText: 'Sợ mà vẫn vịn chặt, bước chậm từng bước, đó chính là can đảm.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "can đảm" nghĩa là gì?',
        choices: [
          { label: 'Dám làm việc khó, việc đáng sợ mà không bỏ cuộc', correct: true },
          { label: 'Không biết sợ là gì' },
          { label: 'Khỏe mạnh, đi lại vững vàng' },
          { label: 'Thích làm những việc nguy hiểm' },
        ],
      },
      recall: {
        prompt: 'Cây cầu tre bắc qua đâu?',
        choices: [
          { label: 'Qua con mương nhỏ', correct: true },
          { label: 'Qua dòng sông lớn' },
          { label: 'Qua cánh đồng lúa' },
          { label: 'Qua con đường làng' },
        ],
      },
      inference: {
        prompt: 'Vì sao qua được nửa cầu, Thảo không còn run như lúc đầu?',
        choices: [
          { label: 'Vì Thảo đã quen dần, thấy mình làm được', correct: true },
          { label: 'Vì nửa sau của cầu vững chắc hơn' },
          { label: 'Vì bà ngoại đã sang dắt Thảo' },
          { label: 'Vì cầu không còn rung nữa' },
        ],
      },
      inferenceEvidence: 'Qua được nửa cầu, Thảo không còn run như lúc đầu nữa.',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Thảo hít hơi sâu rồi bước lên cầu, vì Thảo rất can đảm' },
        { label: 'Đoạn bà ngoại vẫy tay dặn dò, vì bà rất hiền' },
        { label: 'Đoạn Thảo reo lên khi qua cầu, vì con vui cho Thảo' },
      ],
    },
  },
  {
    storyId: 'ban-moi-chuyen-den',
    title: 'Bạn mới chuyển đến',
    tier: 2,
    text: 'Lớp 2A có bạn mới chuyển đến tên là Quân. Giờ ra chơi, các bạn ùa ra sân đá bóng, nhảy dây, còn Quân ngồi một mình ở ghế đá, tay mân mê gấu áo. Quân nhìn các bạn chơi, thỉnh thoảng lại cúi xuống nhìn đôi giày của mình. Nam thấy vậy, chạy đến hỏi: "Cậu có muốn đá bóng cùng bọn tớ không?" Quân ngẩng lên, mắt sáng hẳn: "Tớ... tớ đá không giỏi lắm đâu." Nam cười: "Không sao, bọn tớ cũng đang tập mà." Quân chạy theo Nam ra sân, lúc đầu còn lóng ngóng, sau bắt đầu cười vang cùng các bạn. Cuối buổi, Quân nói nhỏ với Nam: "Cảm ơn cậu đã rủ tớ."',
    targetWords: ['mân mê', 'lóng ngóng', 'ùa'],
    wordMeaning: {
      prompt: 'Từ "mân mê" nghĩa là gì?',
      choices: [
        { label: 'Sờ, vuốt nhẹ một vật nhiều lần, thường khi ngại ngùng', correct: true },
        { label: 'Cầm chặt một vật không buông' },
        { label: 'Chơi đùa với một món đồ chơi' },
        { label: 'Sửa lại quần áo cho ngay ngắn' },
      ],
    },
    recall: {
      prompt: 'Giờ ra chơi, Quân ngồi ở đâu?',
      choices: [
        { label: 'Ngồi một mình ở ghế đá', correct: true },
        { label: 'Ngồi trong lớp học' },
        { label: 'Đứng ở cổng trường' },
        { label: 'Ngồi dưới gốc cây phượng' },
      ],
    },
    inference: {
      prompt: 'Vì sao Quân ngồi một mình, tay mân mê gấu áo?',
      choices: [
        {
          label: 'Vì Quân mới chuyển đến, chưa quen ai, ngại không dám xin chơi cùng',
          correct: true,
        },
        { label: 'Vì Quân không thích đá bóng' },
        { label: 'Vì Quân bị đau chân' },
        { label: 'Vì Quân đang chờ mẹ đón' },
      ],
    },
    inferenceEvidence: 'Quân ngồi một mình ở ghế đá, tay mân mê gấu áo',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Chủ động rủ bạn mới chơi cùng giúp bạn hết lạc lõng', correct: true },
        { label: 'Bạn mới phải tự đến xin chơi cùng' },
        { label: 'Đá bóng giỏi mới được chơi cùng các bạn' },
        { label: 'Ngồi một mình giờ ra chơi là bình thường' },
      ],
    },
    lessonText: 'Một lời rủ chơi cùng đúng lúc có thể làm bạn mới hết ngại và vui lên ngay.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "lóng ngóng" nghĩa là gì?',
        choices: [
          { label: 'Vụng về, chưa quen nên làm chưa khéo', correct: true },
          { label: 'Chạy nhảy rất nhanh' },
          { label: 'Ngại ngùng không dám nói' },
          { label: 'Mệt mỏi sau khi chơi' },
        ],
      },
      recall: {
        prompt: 'Quân đã nói gì khi Nam rủ đá bóng?',
        choices: [
          { label: 'Tớ đá không giỏi lắm đâu', correct: true },
          { label: 'Tớ không thích đá bóng' },
          { label: 'Tớ phải về lớp học bài' },
          { label: 'Tớ đá giỏi nhất lớp cũ' },
        ],
      },
      inference: {
        prompt: 'Vì sao mắt Quân "sáng hẳn" khi Nam chạy đến hỏi?',
        choices: [
          { label: 'Vì Quân vui và bất ngờ khi có bạn rủ mình chơi cùng', correct: true },
          { label: 'Vì nắng chiếu vào mắt Quân' },
          { label: 'Vì Quân nhìn thấy quả bóng mới' },
          { label: 'Vì Quân sắp được về nhà' },
        ],
      },
      inferenceEvidence: 'Quân ngẩng lên, mắt sáng hẳn',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Nam chạy đến rủ Quân, vì Nam rất thân thiện' },
        { label: 'Đoạn Quân cười vang cùng các bạn, vì Quân đã hết ngại' },
        { label: 'Đoạn Quân nói cảm ơn Nam, vì Quân rất lễ phép' },
      ],
    },
  },
  {
    storyId: 'chiec-dong-ho-cua-ong',
    title: 'Chiếc đồng hồ của ông',
    tier: 2,
    text: 'Ông nội có chiếc đồng hồ cũ, mặt kính đã xước, nhưng ông quý lắm vì đó là kỷ vật của bà. Một hôm, Huy tò mò cầm đồng hồ lên xem, lỡ tay làm rơi xuống nền gạch. Mặt kính nứt một đường dài. Huy hoảng hốt, định giấu đồng hồ vào ngăn kéo. Nhưng nghĩ đến ông, Huy ôm đồng hồ đến trước mặt ông, cúi đầu: "Ông ơi, con làm rơi đồng hồ của ông rồi ạ." Ông cầm đồng hồ lên ngắm nghía một lúc lâu, rồi xoa đầu Huy: "Đồng hồ nứt thì sửa được, con biết nhận lỗi là ông mừng." Hôm sau, hai ông cháu cùng mang đồng hồ đi sửa. Huy hứa từ nay không tự ý cầm đồ quý của người khác nữa.',
    targetWords: ['kỷ vật', 'ngắm nghía', 'tự ý'],
    wordMeaning: {
      prompt: 'Từ "kỷ vật" nghĩa là gì?',
      choices: [
        { label: 'Đồ vật giữ lại để nhớ về người thân yêu', correct: true },
        { label: 'Đồ vật rất cũ và hỏng' },
        { label: 'Đồ vật quý giá, đắt tiền' },
        { label: 'Đồ vật được tặng vào ngày sinh nhật' },
      ],
    },
    recall: {
      prompt: 'Huy đã làm gì sau khi làm rơi đồng hồ?',
      choices: [
        { label: 'Ôm đồng hồ đến nhận lỗi với ông', correct: true },
        { label: 'Giấu đồng hồ vào ngăn kéo' },
        { label: 'Mang đồng hồ đi sửa một mình' },
        { label: 'Nói dối là đồng hồ tự rơi' },
      ],
    },
    inference: {
      prompt: 'Vì sao Huy định giấu đồng hồ vào ngăn kéo?',
      choices: [
        { label: 'Vì Huy hoảng hốt, sợ ông buồn và giận khi biết đồng hồ bị nứt', correct: true },
        { label: 'Vì Huy muốn giữ đồng hồ cho riêng mình' },
        { label: 'Vì ngăn kéo là chỗ ông hay để đồng hồ' },
        { label: 'Vì Huy định sửa xong mới trả ông' },
      ],
    },
    inferenceEvidence: 'Huy hoảng hốt, định giấu đồng hồ vào ngăn kéo.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Làm hỏng đồ của người khác thì dũng cảm nhận lỗi', correct: true },
        { label: 'Đồ cũ hỏng thì không cần xin lỗi' },
        { label: 'Giấu lỗi đi thì sẽ không ai biết' },
        { label: 'Không nên cầm bất cứ đồ vật nào trong nhà' },
      ],
    },
    lessonText: 'Nhận lỗi thật thà quý hơn chiếc đồng hồ, vì nó giữ được lòng tin của ông.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tự ý" nghĩa là gì?',
        choices: [
          { label: 'Tự mình làm mà không hỏi ý kiến người khác', correct: true },
          { label: 'Tự mình làm một việc khó' },
          { label: 'Làm việc theo ý thích của mình' },
          { label: 'Làm việc mà không cần ai giúp' },
        ],
      },
      recall: {
        prompt: 'Hôm sau, hai ông cháu làm gì?',
        choices: [
          { label: 'Cùng mang đồng hồ đi sửa', correct: true },
          { label: 'Đi mua đồng hồ mới' },
          { label: 'Ở nhà lau chùi đồng hồ' },
          { label: 'Mang đồng hồ tặng bà' },
        ],
      },
      inference: {
        prompt: 'Vì sao ông ngắm nghía đồng hồ một lúc lâu rồi mới nói?',
        choices: [
          {
            label: 'Vì ông tiếc kỷ vật của bà, nhưng cũng thương cháu biết nhận lỗi',
            correct: true,
          },
          { label: 'Vì ông không nhìn rõ mặt đồng hồ' },
          { label: 'Vì ông đang nghĩ cách mắng Huy' },
          { label: 'Vì ông quên mất đây là đồng hồ của ai' },
        ],
      },
      inferenceEvidence: 'Ông cầm đồng hồ lên ngắm nghía một lúc lâu, rồi xoa đầu Huy',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Huy cúi đầu nhận lỗi, vì Huy rất dũng cảm' },
        { label: 'Đoạn ông xoa đầu Huy, vì ông rất hiền và thương cháu' },
        { label: 'Đoạn hai ông cháu mang đồng hồ đi sửa, vì rất ấm áp' },
      ],
    },
  },
  {
    storyId: 'dem-mat-dien',
    title: 'Đêm mất điện',
    tier: 2,
    text: 'Đang ăn cơm tối thì nhà Thịnh bỗng mất điện, cả nhà tối om. Em gái Thịnh mới bốn tuổi, òa khóc, ôm chặt lấy tay mẹ. Thịnh cũng giật mình, nhưng cậu nhớ lời bố dặn: mất điện thì thắp nến, không chạy lung tung. Thịnh lần mò lấy hộp diêm trên tủ, thắp cây nến đặt giữa bàn. Ánh nến vàng ấm soi rõ khuôn mặt mọi người. Thịnh kể cho em nghe chuyện chú thỏ đi tìm mặt trăng, giọng kể lúc trầm lúc bổng. Em gái nín khóc, mắt tròn xoe nghe anh kể, thỉnh thoảng lại cười khúc khích. Khi điện sáng trở lại, em vẫn đòi anh kể tiếp. Mẹ khen: "Anh Thịnh hôm nay ra dáng anh cả rồi."',
    targetWords: ['tối om', 'lần mò', 'tròn xoe'],
    wordMeaning: {
      prompt: 'Từ "tối om" nghĩa là gì?',
      choices: [
        { label: 'Tối đến mức không nhìn thấy gì', correct: true },
        { label: 'Hơi tối, vẫn nhìn thấy mờ mờ' },
        { label: 'Trời đã về đêm' },
        { label: 'Phòng không mở cửa sổ' },
      ],
    },
    recall: {
      prompt: 'Bố đã dặn Thịnh điều gì khi mất điện?',
      choices: [
        { label: 'Thắp nến, không chạy lung tung', correct: true },
        { label: 'Đi ngủ ngay cho đỡ sợ' },
        { label: 'Mở cửa ra sân chơi' },
        { label: 'Gọi điện cho thợ sửa điện' },
      ],
    },
    inference: {
      prompt: 'Vì sao em gái Thịnh nín khóc?',
      choices: [
        { label: 'Vì có ánh nến sáng và anh kể chuyện hay cho em nghe', correct: true },
        { label: 'Vì điện đã sáng trở lại ngay' },
        { label: 'Vì mẹ cho em ăn cơm tiếp' },
        { label: 'Vì em buồn ngủ nên ngủ thiếp đi' },
      ],
    },
    inferenceEvidence: 'Em gái nín khóc, mắt tròn xoe nghe anh kể',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Bình tĩnh làm theo lời dặn và an ủi em khi có việc bất ngờ', correct: true },
        { label: 'Mất điện thì nên chạy ra sân cho sáng' },
        { label: 'Em khóc thì cứ để em khóc một lúc' },
        { label: 'Thắp nến là việc của người lớn' },
      ],
    },
    lessonText: 'Bình tĩnh, nhớ lời bố dặn và biết an ủi em, đó là ra dáng anh cả.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "lần mò" nghĩa là gì?',
        choices: [
          { label: 'Dò dẫm bằng tay để tìm đường hay tìm vật trong tối', correct: true },
          { label: 'Đi thật chậm rãi, cẩn thận' },
          { label: 'Tìm kiếm một vật bị mất' },
          { label: 'Sờ vào mọi thứ xung quanh' },
        ],
      },
      recall: {
        prompt: 'Thịnh kể cho em nghe chuyện gì?',
        choices: [
          { label: 'Chuyện chú thỏ đi tìm mặt trăng', correct: true },
          { label: 'Chuyện cây khế của nhà mình' },
          { label: 'Chuyện bạn mèo hoang sau nhà' },
          { label: 'Chuyện trận bóng ở trường' },
        ],
      },
      inference: {
        prompt: 'Vì sao Thịnh cũng giật mình nhưng không khóc như em?',
        choices: [
          { label: 'Vì Thịnh nhớ lời bố dặn nên bình tĩnh làm theo', correct: true },
          { label: 'Vì Thịnh không sợ bóng tối chút nào' },
          { label: 'Vì Thịnh đang ngồi cạnh mẹ' },
          { label: 'Vì Thịnh biết điện sắp sáng lại' },
        ],
      },
      inferenceEvidence: 'Thịnh cũng giật mình, nhưng cậu nhớ lời bố dặn',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Thịnh thắp nến giữa bàn, vì Thịnh rất bình tĩnh' },
        { label: 'Đoạn em gái cười khúc khích nghe kể chuyện, vì rất đáng yêu' },
        { label: 'Đoạn mẹ khen Thịnh ra dáng anh cả, vì Thịnh xứng đáng được khen' },
      ],
    },
  },
  {
    storyId: 'hat-giong-lop-hoc',
    title: 'Hạt giống của lớp học',
    tier: 2,
    text: 'Cô giáo giao cho lớp 2A trồng một chậu đậu ở góc lớp, mỗi bạn tưới nước một ngày theo lịch phân công. Đến lượt bạn Sơn, hôm đó Sơn mải đá bóng nên quên mất. Sáng hôm sau, lá đậu héo rũ, đất khô trắng. Sơn đứng nhìn chậu đậu, mặt nóng bừng. Bạn Vy lấy bình nước tưới ngay cho đậu, rồi nói nhỏ: "Cậu quên thì lần sau nhớ đặt báo thức nhé." Sơn gật đầu, lấy giấy ghi lịch tưới dán lên bàn học của mình. Những ngày sau, Sơn luôn là người đến lớp sớm kiểm tra chậu đậu. Một tuần sau, chậu đậu xanh tốt trở lại, còn nhú thêm mấy lá non. Cô giáo khen cả lớp biết hợp tác chăm sóc cây.',
    targetWords: ['phân công', 'héo rũ', 'hợp tác'],
    wordMeaning: {
      prompt: 'Từ "phân công" nghĩa là gì?',
      choices: [
        { label: 'Chia việc cho từng người làm theo phần của mình', correct: true },
        { label: 'Giao hết việc cho một người' },
        { label: 'Làm việc cùng nhau một lúc' },
        { label: 'Nhắc nhở mọi người làm việc' },
      ],
    },
    recall: {
      prompt: 'Sơn đã làm gì để không quên tưới đậu lần nữa?',
      choices: [
        { label: 'Ghi lịch tưới dán lên bàn học của mình', correct: true },
        { label: 'Nhờ Vy tưới hộ mỗi ngày' },
        { label: 'Đặt báo thức trong điện thoại' },
        { label: 'Xin cô đổi lượt tưới cho bạn khác' },
      ],
    },
    inference: {
      prompt: 'Vì sao mặt Sơn "nóng bừng" khi nhìn chậu đậu?',
      choices: [
        { label: 'Vì Sơn xấu hổ vì mình quên tưới làm lá đậu héo rũ', correct: true },
        { label: 'Vì trời hôm đó nắng nóng' },
        { label: 'Vì Sơn vừa chạy đá bóng về' },
        { label: 'Vì cô giáo mắng Sơn trước lớp' },
      ],
    },
    inferenceEvidence: 'Sơn đứng nhìn chậu đậu, mặt nóng bừng.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        {
          label: 'Nhận phần việc được phân công thì phải có trách nhiệm làm đến nơi',
          correct: true,
        },
        { label: 'Quên việc thì cứ để bạn khác làm hộ' },
        { label: 'Trồng cây là việc của cô giáo' },
        { label: 'Đá bóng quan trọng hơn tưới cây' },
      ],
    },
    lessonText:
      'Hợp tác là mỗi người làm tốt phần việc của mình, quên thì sửa ngay và tìm cách nhớ.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "hợp tác" nghĩa là gì?',
        choices: [
          { label: 'Cùng nhau làm việc, mỗi người góp một phần sức', correct: true },
          { label: 'Làm việc thay cho bạn' },
          { label: 'Chơi cùng nhau thật vui' },
          { label: 'Giúp bạn khi bạn gặp khó' },
        ],
      },
      recall: {
        prompt: 'Sáng hôm sau, chậu đậu trông thế nào?',
        choices: [
          { label: 'Lá đậu héo rũ, đất khô trắng', correct: true },
          { label: 'Đậu đã mọc cao hơn hôm trước' },
          { label: 'Chậu đậu bị đổ nghiêng' },
          { label: 'Lá đậu xanh tốt, nhú lá non' },
        ],
      },
      inference: {
        prompt: 'Vì sao Vy tưới nước ngay rồi mới nói nhỏ với Sơn?',
        choices: [
          { label: 'Vì cây cần nước gấp, và Vy không muốn Sơn xấu hổ trước lớp', correct: true },
          { label: 'Vì Vy muốn cô giáo khen mình' },
          { label: 'Vì đến lượt Vy tưới hôm đó' },
          { label: 'Vì Vy sợ cô giáo mắng cả lớp' },
        ],
      },
      inferenceEvidence: 'Bạn Vy lấy bình nước tưới ngay cho đậu, rồi nói nhỏ',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Vy tưới đậu rồi nói nhỏ với Sơn, vì Vy rất tế nhị' },
        { label: 'Đoạn Sơn dán lịch tưới lên bàn, vì Sơn biết sửa sai' },
        { label: 'Đoạn chậu đậu xanh tốt trở lại, vì công sức của cả lớp' },
      ],
    },
  },
  {
    storyId: 'cuoc-thi-ve',
    title: 'Cuộc thi vẽ',
    tier: 2,
    text: 'Trường tổ chức thi vẽ tranh về quê hương. Hân vẽ cánh đồng lúa vàng, chăm chút từng bông lúa. Bạn Trang bên cạnh vẽ con sông quê, màu nước trong veo, ai đi qua cũng dừng lại khen. Hân nhìn tranh của Trang, lòng chợt chùng xuống, tay cầm bút chậm lại. Hân nghĩ: "Tranh của mình chắc chẳng được giải đâu." Nhưng rồi Hân ngắm kỹ tranh của bạn, thấy Trang tô màu trời rất khéo, bèn học theo cách pha màu của Trang cho bức tranh của mình. Khi nộp bài, tranh của Trang được giải nhất, tranh của Hân được giải khuyến khích. Hân chạy đến chúc mừng Trang trước tiên: "Tranh của cậu đẹp thật, dạy tớ pha màu với nhé!" Trang cười, gật đầu ngay.',
    targetWords: ['chăm chút', 'chùng xuống', 'khuyến khích'],
    wordMeaning: {
      prompt: 'Từ "chăm chút" nghĩa là gì?',
      choices: [
        { label: 'Làm tỉ mỉ, cẩn thận từng chút một', correct: true },
        { label: 'Làm thật nhanh cho kịp giờ' },
        { label: 'Làm việc mà không cần suy nghĩ' },
        { label: 'Chăm sóc một người nào đó' },
      ],
    },
    recall: {
      prompt: 'Hân đã học được điều gì từ tranh của Trang?',
      choices: [
        { label: 'Cách pha màu trời rất khéo', correct: true },
        { label: 'Cách vẽ con sông quê' },
        { label: 'Cách vẽ bông lúa vàng' },
        { label: 'Cách cầm bút cho đúng' },
      ],
    },
    inference: {
      prompt: 'Vì sao lòng Hân "chợt chùng xuống" khi nhìn tranh của Trang?',
      choices: [
        { label: 'Vì Hân thấy tranh bạn đẹp hơn, sợ tranh mình không được giải', correct: true },
        { label: 'Vì Hân mệt sau khi vẽ lâu' },
        { label: 'Vì Hân không thích tranh của Trang' },
        { label: 'Vì Hân bị hết màu vẽ' },
      ],
    },
    inferenceEvidence: 'Hân nhìn tranh của Trang, lòng chợt chùng xuống, tay cầm bút chậm lại.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Thấy bạn giỏi hơn thì học hỏi và chúc mừng bạn, không ghen tị', correct: true },
        { label: 'Thi vẽ thì phải vẽ đẹp nhất lớp' },
        { label: 'Bạn được giải nhất thì mình nên buồn' },
        { label: 'Vẽ tranh quê hương là dễ nhất' },
      ],
    },
    lessonText: 'Ngưỡng mộ và học hỏi bạn giỏi hơn giúp mình tiến bộ và giữ được tình bạn đẹp.',
    variant: {
      wordMeaning: {
        prompt: 'Giải "khuyến khích" là giải như thế nào?',
        choices: [
          {
            label: 'Giải thưởng để động viên những bài làm tốt nhưng chưa đạt giải cao',
            correct: true,
          },
          { label: 'Giải cao nhất của cuộc thi' },
          { label: 'Giải dành cho người vẽ nhanh nhất' },
          { label: 'Giải do các bạn trong lớp bầu chọn' },
        ],
      },
      recall: {
        prompt: 'Hân vẽ tranh về cảnh gì?',
        choices: [
          { label: 'Cánh đồng lúa vàng', correct: true },
          { label: 'Con sông quê' },
          { label: 'Ngôi trường của Hân' },
          { label: 'Khu vườn sau nhà' },
        ],
      },
      inference: {
        prompt: 'Vì sao Hân chạy đến chúc mừng Trang trước tiên?',
        choices: [
          { label: 'Vì Hân thật lòng ngưỡng mộ tranh của bạn, không ghen tị', correct: true },
          { label: 'Vì cô giáo bảo Hân làm vậy' },
          { label: 'Vì Hân muốn Trang dạy mình pha màu ngay' },
          { label: 'Vì Hân cũng được giải nhất' },
        ],
      },
      inferenceEvidence: 'Hân chạy đến chúc mừng Trang trước tiên',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Hân học cách pha màu của Trang, vì Hân biết học hỏi' },
        { label: 'Đoạn Hân chúc mừng Trang trước tiên, vì Hân không ghen tị' },
        { label: 'Đoạn Hân chăm chút từng bông lúa, vì Hân rất tỉ mỉ' },
      ],
    },
  },
  {
    storyId: 'duong-ve-nha',
    title: 'Đường về nhà',
    tier: 2,
    text: 'Tan học, Dũng đi bộ về nhà qua con ngõ nhỏ. Gần đến cổng nhà, Dũng nhìn thấy một chùm chìa khóa nằm trên vỉa hè, có gắn chiếc móc hình con gấu. Dũng nhặt lên, nhìn quanh xem có ai đang tìm không. Con ngõ vắng tanh, chỉ có tiếng chim sẻ trên mái nhà. Dũng nghĩ: "Người mất chìa khóa chắc đang lo lắm, không vào được nhà." Dũng ngồi xuống bậc thềm gần đó chờ, thỉnh thoảng lại ngó ra đầu ngõ. Mười phút sau, một chị gái chạy đến, mặt đầy lo lắng, mắt nhìn quanh mặt đất. Dũng đứng dậy đưa chùm chìa khóa: "Chị tìm cái này phải không ạ?" Chị gái mừng rỡ cảm ơn rối rít. Dũng về nhà, kể cho mẹ nghe, lòng vui như vừa làm được việc lớn.',
    targetWords: ['vắng tanh', 'rối rít', 'thỉnh thoảng'],
    wordMeaning: {
      prompt: 'Từ "vắng tanh" nghĩa là gì?',
      choices: [
        { label: 'Vắng đến mức không có một bóng người', correct: true },
        { label: 'Rất yên tĩnh, không có tiếng động' },
        { label: 'Trời sắp tối nên ít người qua lại' },
        { label: 'Con đường nhỏ và hẹp' },
      ],
    },
    recall: {
      prompt: 'Dũng đã làm gì sau khi nhặt được chùm chìa khóa?',
      choices: [
        { label: 'Ngồi ở bậc thềm gần đó chờ người mất đến tìm', correct: true },
        { label: 'Mang chìa khóa về nhà cất' },
        { label: 'Đưa chìa khóa cho cô giáo' },
        { label: 'Để chìa khóa lại chỗ cũ rồi về' },
      ],
    },
    inference: {
      prompt: 'Vì sao Dũng ngồi chờ thay vì mang chìa khóa về nhà?',
      choices: [
        { label: 'Vì Dũng nghĩ người mất đang lo, sẽ quay lại tìm ở chỗ này', correct: true },
        { label: 'Vì Dũng mỏi chân nên ngồi nghỉ' },
        { label: 'Vì Dũng chờ mẹ ra đón' },
        { label: 'Vì Dũng không biết nhà mình ở đâu' },
      ],
    },
    inferenceEvidence: 'Dũng nghĩ: "Người mất chìa khóa chắc đang lo lắm, không vào được nhà."',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Nhặt được đồ của người khác thì tìm cách trả lại cho họ', correct: true },
        { label: 'Nhặt được đồ rơi thì đó là của mình' },
        { label: 'Đi học về nên đi thật nhanh' },
        { label: 'Chìa khóa có móc hình con gấu rất đẹp' },
      ],
    },
    lessonText: 'Đặt mình vào chỗ người mất đồ, chờ và trả lại, là việc tốt ai cũng làm được.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "rối rít" trong "cảm ơn rối rít" nghĩa là gì?',
        choices: [
          { label: 'Nói cảm ơn liên tục, rất chân thành và mừng rỡ', correct: true },
          { label: 'Nói rất nhanh, khó nghe rõ' },
          { label: 'Vừa nói vừa khóc' },
          { label: 'Nói nhỏ đến mức không nghe thấy' },
        ],
      },
      recall: {
        prompt: 'Chùm chìa khóa có gì đặc biệt?',
        choices: [
          { label: 'Có gắn chiếc móc hình con gấu', correct: true },
          { label: 'Có rất nhiều chìa khóa' },
          { label: 'Làm bằng vàng sáng chói' },
          { label: 'Có gắn chuông kêu leng keng' },
        ],
      },
      inference: {
        prompt: 'Dấu hiệu nào cho thấy chị gái là người mất chìa khóa?',
        choices: [
          { label: 'Chị chạy đến, mặt lo lắng, mắt nhìn quanh mặt đất', correct: true },
          { label: 'Chị đi bộ chậm rãi qua con ngõ' },
          { label: 'Chị hỏi Dũng đường về nhà' },
          { label: 'Chị cầm sẵn một chùm chìa khóa khác' },
        ],
      },
      inferenceEvidence: 'một chị gái chạy đến, mặt đầy lo lắng, mắt nhìn quanh mặt đất',
    },
    opinion: {
      prompt: 'Con thích đoạn nào nhất? Vì sao?',
      choices: [
        { label: 'Đoạn Dũng ngồi chờ ở bậc thềm, vì Dũng nghĩ cho người mất đồ' },
        { label: 'Đoạn chị gái mừng rỡ cảm ơn, vì chị đã tìm lại được chìa khóa' },
        { label: 'Đoạn Dũng kể cho mẹ nghe, vì lòng Dũng rất vui' },
      ],
    },
  },
];

function cleanText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function normalizeQuestion(question: StoryQuestion): StoryQuestion {
  return {
    prompt: cleanText(question?.prompt),
    choices: Array.isArray(question?.choices)
      ? question.choices.map((choice) => ({
          label: cleanText(choice?.label),
          ...(choice?.correct ? { correct: true } : {}),
        }))
      : [],
  };
}

function normalizeVariant(variant: StoryVariant | undefined): StoryVariant | undefined {
  if (!variant || typeof variant !== 'object') return undefined;
  return {
    wordMeaning: normalizeQuestion(variant.wordMeaning),
    recall: normalizeQuestion(variant.recall),
    inference: normalizeQuestion(variant.inference),
    inferenceEvidence: cleanText(variant.inferenceEvidence),
  };
}

/** Builds a clean copy, so unknown fields can never ride along in a stored mission. */
function normalizeParameters(parameters: StoryReadingParameters): StoryReadingParameters {
  const variant = normalizeVariant(parameters?.variant);
  return {
    storyId: cleanText(parameters?.storyId),
    title: cleanText(parameters?.title),
    text: cleanText(parameters?.text),
    targetWords: Array.isArray(parameters?.targetWords)
      ? parameters.targetWords.map(cleanText)
      : [],
    wordMeaning: normalizeQuestion(parameters?.wordMeaning),
    recall: normalizeQuestion(parameters?.recall),
    inference: normalizeQuestion(parameters?.inference),
    inferenceEvidence: cleanText(parameters?.inferenceEvidence),
    lesson: normalizeQuestion(parameters?.lesson),
    lessonText: cleanText(parameters?.lessonText),
    opinion: normalizeQuestion(parameters?.opinion),
    ...(variant ? { variant } : {}),
    ...(parameters?.variantIndex === 0 || parameters?.variantIndex === 1
      ? { variantIndex: parameters.variantIndex }
      : {}),
    ...(parameters?.tier === 2 ? { tier: 2 as const } : {}),
  };
}

/** The question set this mission asks, base or variant. */
function chosenQuestions(parameters: StoryReadingParameters): StoryVariant {
  return parameters.variantIndex === 1 && parameters.variant ? parameters.variant : parameters;
}

function assertQuestion(
  question: StoryQuestion,
  name: string,
  exactlyOneCorrect: boolean,
  choiceCount: 3 | 4
): void {
  const labels = question.choices.map((choice) => choice.label);
  const correct = question.choices.filter((choice) => choice.correct).length;
  // Stored attempts from the three-choice bank stay valid; new reviewed questions carry four
  // plausible choices so elimination alone cannot answer them.
  const countOk =
    choiceCount === 4
      ? question.choices.length === 4
      : question.choices.length === 3 || question.choices.length === 4;
  if (
    !question.prompt ||
    !countOk ||
    labels.some((label) => !label) ||
    new Set(labels).size !== labels.length ||
    (exactlyOneCorrect ? correct !== 1 : correct !== 0)
  ) {
    throw new Error(`Story missions require a reviewed ${name} question`);
  }
}

/** Every reviewed story must carry its whole ladder, with target words present in the text. */
export function solveStoryReading(parameters: StoryReadingParameters) {
  const story = normalizeParameters(parameters);
  if (
    !story.storyId ||
    !story.title ||
    !story.text ||
    !story.lessonText ||
    !story.inferenceEvidence ||
    story.targetWords.length < 1 ||
    story.targetWords.length > 3 ||
    (story.tier === 2 && story.targetWords.length !== 3) ||
    story.targetWords.some((word) => !word || !story.text.includes(word)) ||
    !story.text.includes(story.inferenceEvidence)
  ) {
    throw new Error('Story missions require a reviewed story with target words in the text');
  }
  const choiceCount = story.tier === 2 ? 4 : 3;
  assertQuestion(story.wordMeaning, 'word-meaning', true, choiceCount);
  assertQuestion(story.recall, 'recall', true, choiceCount);
  assertQuestion(story.inference, 'inference', true, choiceCount);
  assertQuestion(story.lesson, 'lesson', true, choiceCount);
  assertQuestion(story.opinion, 'opinion', false, 3);
  if (story.variantIndex === 1 && !story.variant) {
    throw new Error('Story missions require a variant question set for variantIndex 1');
  }
  if (story.variant) {
    if (!story.variant.inferenceEvidence || !story.text.includes(story.variant.inferenceEvidence)) {
      throw new Error('Story variant evidence must appear in the text');
    }
    assertQuestion(story.variant.wordMeaning, 'variant word-meaning', true, choiceCount);
    assertQuestion(story.variant.recall, 'variant recall', true, choiceCount);
    assertQuestion(story.variant.inference, 'variant inference', true, choiceCount);
  }
  return { lesson: story.lesson.choices.find((choice) => choice.correct)!.label };
}

function buildChoices(
  question: StoryQuestion,
  rng: () => number
): { choices: MissionChoice[]; correctChoiceId: string } {
  const choices = shuffleWith(
    question.choices.map((choice, index) => ({
      id: `choice_${index}`,
      label: choice.label,
      value: choice.label,
      correct: choice.correct === true,
    })),
    rng
  );
  return {
    choices: choices.map(({ id, label, value }) => ({ id, label, value })),
    correctChoiceId: choices.find((choice) => choice.correct)?.id ?? choices[0].id,
  };
}

/**
 * Guided missions climb the whole ladder — word meaning, recall, inference, lesson, opinion.
 * Independent missions keep only the lesson question as the final step, the same fade the other
 * families use: read the story and say what it teaches, with no scaffold.
 */
export function generateStoryReading(options: StoryReadingOptions): StoryReadingMission {
  assertSeed(options.seed);
  const support = options.support ?? 'guided';
  const wording = options.wording ?? 'school';
  if (!['guided', 'independent'].includes(support) || !['school', 'plain'].includes(wording)) {
    throw new Error('Unsupported mission support or wording');
  }
  // Separate streams: choice order never depends on whether parameters were supplied.
  const paramRng = createMulberry32(options.seed);
  const shuffleRng = createMulberry32((options.seed ^ 0x9e3779b9) >>> 0);
  const pool = options.hardStories ? [...STORY_BANK, ...HARD_STORY_BANK] : STORY_BANK;
  const picked = pool[Math.floor(paramRng() * pool.length)];
  const parameters = normalizeParameters(options.parameters ?? picked);
  // The seed picks the question set too, so a repeated story asks different questions.
  if (parameters.variantIndex === undefined) {
    parameters.variantIndex = parameters.variant && paramRng() < 0.5 ? 1 : 0;
  }
  const solution = solveStoryReading(parameters);
  const questions = chosenQuestions(parameters);

  const lessonStep: MissionStep = {
    id: support === 'independent' ? 'final' : 'lesson',
    objective: 'story_lesson',
    dependsOn: support === 'independent' ? [] : ['inference'],
    prompt: parameters.lesson.prompt,
    ...buildChoices(parameters.lesson, shuffleRng),
  };
  const opinion = buildChoices(parameters.opinion, shuffleRng);
  const steps: MissionStep[] =
    support === 'independent'
      ? [lessonStep]
      : [
          {
            id: 'word_meaning',
            objective: 'story_word_meaning',
            dependsOn: [],
            prompt: questions.wordMeaning.prompt,
            ...buildChoices(questions.wordMeaning, shuffleRng),
          },
          {
            id: 'recall',
            objective: 'story_recall',
            dependsOn: ['word_meaning'],
            prompt: questions.recall.prompt,
            ...buildChoices(questions.recall, shuffleRng),
          },
          {
            id: 'inference',
            objective: 'story_inference',
            dependsOn: ['recall'],
            prompt: questions.inference.prompt,
            ...buildChoices(questions.inference, shuffleRng),
          },
          lessonStep,
          {
            id: 'final',
            objective: 'story_opinion',
            dependsOn: ['lesson'],
            prompt: parameters.opinion.prompt,
            choices: opinion.choices,
            correctChoiceId: opinion.correctChoiceId,
            // A favourite part with a reason has no wrong answer; every choice completes.
            acceptedChoiceIds: opinion.choices.map((choice) => choice.id),
          },
        ];

  return {
    schemaVersion: 1,
    id: `story_reading_v1:${options.seed}:${parameters.storyId}:${parameters.variantIndex}:${wording}:${support}`,
    templateId: 'story_reading_v1',
    family: 'story_reading',
    locale: 'vi',
    seed: options.seed,
    wording,
    support,
    parameters,
    // The word question rides in the prompt so distinct-mission retries treat
    // the two question sets of one story as different missions.
    prompt: `${parameters.title}\n${parameters.text}\n${questions.wordMeaning.prompt}`,
    solution,
    steps,
  };
}

export function getStoryReadingHint(mission: StoryReadingMission, level: MissionHintLevel): string {
  const { targetWords, lessonText } = mission.parameters;
  const { inferenceEvidence } = chosenQuestions(mission.parameters);
  switch (level) {
    case 'strategy':
      return `Đọc lại truyện thật chậm. Chú ý từ mới "${targetWords.join('", "')}" và tìm câu kể về cảm xúc của nhân vật — câu trả lời thường nằm ngay trong truyện.`;
    case 'partial':
      return `Đọc lại câu này trong truyện: "${inferenceEvidence}" Câu đó cho con biết vì sao nhân vật cảm thấy hoặc làm như vậy.`;
    case 'worked':
      return lessonText;
    default:
      throw new Error('Unknown mission hint level');
  }
}

export function getStoryReadingFeedback(
  mission: StoryReadingMission,
  stepId: MissionStepId
): string {
  switch (stepId) {
    case 'word_meaning':
      return 'Đọc câu có từ in đậm, rồi đoán nghĩa của từ từ những gì đang xảy ra quanh nó.';
    case 'recall':
      return 'Tìm trong truyện câu kể việc nhân vật đã làm.';
    case 'inference':
      return `Đọc lại câu: "${chosenQuestions(mission.parameters).inferenceEvidence}" Cảm xúc của nhân vật đến từ việc đã xảy ra trong truyện.`;
    case 'lesson':
      return 'Nghĩ xem nhân vật đã học được điều gì sau chuyện này.';
    default:
      return 'Con chọn đoạn con thích nhất và nói vì sao con thích đoạn đó.';
  }
}
