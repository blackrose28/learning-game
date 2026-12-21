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
  /** Accepted for factory uniformity; stories are reviewed at one level. */
  stage?: 'easy' | 'standard';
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
        { label: 'Làm mọi việc thật nhanh' },
        { label: 'Không cần tưới nước cho cây' },
      ],
    },
    recall: {
      prompt: 'An đã làm gì mỗi sáng?',
      choices: [
        { label: 'Tưới nước cho hạt đậu', correct: true },
        { label: 'Đào đất lên xem hạt' },
        { label: 'Hái đậu về ăn' },
      ],
    },
    inference: {
      prompt: 'Vì sao An định đào hạt lên xem?',
      choices: [
        { label: 'Vì An sốt ruột, chờ mãi không thấy cây mọc', correct: true },
        { label: 'Vì An không thích ăn đậu' },
        { label: 'Vì trời sắp mưa' },
      ],
    },
    inferenceEvidence: 'Ba ngày trôi qua, đất vẫn im lìm, chẳng có gì mọc lên.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Việc gì cũng cần thời gian, phải kiên nhẫn', correct: true },
        { label: 'Trồng cây không cần tưới nước' },
        { label: 'Đào hạt lên thì cây mọc nhanh hơn' },
      ],
    },
    lessonText:
      'Việc gì cũng cần thời gian. Kiên nhẫn chờ đợi và chăm sóc mỗi ngày sẽ thấy kết quả.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "sốt ruột" nghĩa là gì?',
        choices: [
          { label: 'Nóng lòng chờ đợi, muốn biết ngay', correct: true },
          { label: 'Rất vui vẻ' },
          { label: 'Buồn ngủ' },
        ],
      },
      recall: {
        prompt: 'Mẹ đã nói gì với An?',
        choices: [
          { label: 'Cây cần thời gian, hãy kiên nhẫn chờ thêm', correct: true },
          { label: 'Đào hạt lên xem đi' },
          { label: 'Không cần tưới nước nữa' },
        ],
      },
      inference: {
        prompt: 'Vì sao An reo lên vui sướng?',
        choices: [
          { label: 'Vì mầm xanh đã nhú lên sau bao ngày chờ đợi', correct: true },
          { label: 'Vì An được ăn đậu' },
          { label: 'Vì trời mưa' },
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
        { label: 'Sợ hãi, không dám làm gì' },
        { label: 'Buồn vì bị điểm kém' },
      ],
    },
    recall: {
      prompt: 'Bi đã làm gì để bắt đầu kể?',
      choices: [
        { label: 'Hít một hơi thật sâu rồi bắt đầu kể', correct: true },
        { label: 'Chạy về chỗ ngồi' },
        { label: 'Khóc và xin cô cho nghỉ' },
      ],
    },
    inference: {
      prompt: 'Vì sao tay Bi run rẩy?',
      choices: [
        { label: 'Vì Bi hồi hộp khi phải kể chuyện trước lớp', correct: true },
        { label: 'Vì Bi bị ốm' },
        { label: 'Vì trời lạnh' },
      ],
    },
    inferenceEvidence: 'khi đứng trước các bạn, tay Bi run rẩy, tim đập thình thịch',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Dù sợ, cứ can đảm thử, mình sẽ làm được', correct: true },
        { label: 'Không nên kể chuyện trước lớp' },
        { label: 'Tập ở nhà là không cần thiết' },
      ],
    },
    lessonText: 'Dù hồi hộp, cứ can đảm bắt đầu. Làm được rồi, con sẽ thấy tự hào.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "run rẩy" nghĩa là gì?',
        choices: [
          { label: 'Run lên vì hồi hộp hoặc sợ', correct: true },
          { label: 'Chạy rất nhanh' },
          { label: 'Cười rất to' },
        ],
      },
      recall: {
        prompt: 'Bi đã tập kể chuyện ở đâu?',
        choices: [
          { label: 'Ở nhà', correct: true },
          { label: 'Ở sân trường' },
          { label: 'Ở nhà bạn' },
        ],
      },
      inference: {
        prompt: 'Vì sao giọng Bi to dần và rõ ràng?',
        choices: [
          { label: 'Vì Bi đã bớt hồi hộp và tự tin hơn', correct: true },
          { label: 'Vì cô giáo nhắc Bi' },
          { label: 'Vì lớp rất yên lặng' },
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
        { label: 'Giấu đồ của người khác đi' },
        { label: 'Nói thật to cho mọi người nghe' },
      ],
    },
    recall: {
      prompt: 'Buổi tối, Nam đã làm gì?',
      choices: [
        { label: 'Xin lỗi mẹ và nhận lỗi', correct: true },
        { label: 'Giấu mảnh vỡ kỹ hơn nữa' },
        { label: 'Ra sân đá bóng tiếp' },
      ],
    },
    inference: {
      prompt: 'Vì sao Nam ăn cơm không ngon?',
      choices: [
        { label: 'Vì Nam lo lắng chuyện mình giấu mảnh vỡ', correct: true },
        { label: 'Vì cơm mẹ nấu không ngon' },
        { label: 'Vì Nam đã ăn no từ chiều' },
      ],
    },
    inferenceEvidence: 'Tối đến, Nam cứ lo lắng, ăn cơm không ngon.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Làm sai thì nên thật thà nhận lỗi', correct: true },
        { label: 'Giấu lỗi đi là tốt nhất' },
        { label: 'Không bao giờ được chơi bóng' },
      ],
    },
    lessonText: 'Làm sai thì nên thật thà nhận lỗi. Nói thật rồi, lòng sẽ nhẹ nhõm hơn.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "lo lắng" nghĩa là gì?',
        choices: [
          { label: 'Không yên lòng, cứ nghĩ mãi về chuyện gì đó', correct: true },
          { label: 'Rất vui vẻ' },
          { label: 'Quên hết mọi chuyện' },
        ],
      },
      recall: {
        prompt: 'Nam giấu các mảnh vỡ ở đâu?',
        choices: [
          { label: 'Dưới gầm ghế', correct: true },
          { label: 'Trong cặp sách' },
          { label: 'Ngoài sân' },
        ],
      },
      inference: {
        prompt: 'Vì sao mẹ không mắng Nam thật nặng?',
        choices: [
          { label: 'Vì mẹ vui khi Nam thật thà nhận lỗi', correct: true },
          { label: 'Vì mẹ không biết chuyện' },
          { label: 'Vì chiếc bình hoa không đẹp' },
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
        { label: 'Đẩy bạn xuống suối' },
        { label: 'Đi thật nhanh qua cầu' },
      ],
    },
    recall: {
      prompt: 'Hai chú dê gặp nhau ở đâu?',
      choices: [
        { label: 'Ở giữa cầu', correct: true },
        { label: 'Bên bờ suối' },
        { label: 'Trong chuồng' },
      ],
    },
    inference: {
      prompt: 'Vì sao Dê Trắng lùi lại?',
      choices: [
        {
          label: 'Vì cầu nhỏ, hai con không qua cùng lúc được nên Dê Trắng nhường bạn',
          correct: true,
        },
        { label: 'Vì Dê Trắng sợ nước' },
        { label: 'Vì Dê Trắng mệt' },
      ],
    },
    inferenceEvidence: 'chỉ vừa một con dê đi qua',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Biết nhường nhịn nhau thì mọi việc êm đẹp', correct: true },
        { label: 'Ai to tiếng hơn thì thắng' },
        { label: 'Không nên qua cầu' },
      ],
    },
    lessonText: 'Biết nhường nhịn nhau, ai cũng qua cầu an toàn và vui vẻ.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "bướng bỉnh" nghĩa là gì?',
        choices: [
          { label: 'Không chịu nghe ai, cứ khăng khăng ý mình', correct: true },
          { label: 'Rất hiền lành' },
          { label: 'Chạy rất nhanh' },
        ],
      },
      recall: {
        prompt: 'Dê Đen đã nói gì?',
        choices: [
          { label: '"Tớ đi trước!"', correct: true },
          { label: '"Cậu đi trước đi!"' },
          { label: '"Tớ sợ lắm!"' },
        ],
      },
      inference: {
        prompt: 'Vì sao Dê Đen cảm ơn Dê Trắng?',
        choices: [
          { label: 'Vì Dê Trắng đã nhường đường cho mình qua cầu an toàn', correct: true },
          { label: 'Vì Dê Trắng cho Dê Đen ăn cỏ' },
          { label: 'Vì hai bạn cùng một nhà' },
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
        { label: 'Không để ý đến ai' },
        { label: 'Chơi một mình' },
      ],
    },
    recall: {
      prompt: 'Mai mang gì đến thăm Lan?',
      choices: [
        { label: 'Quyển vở ghi bài học hôm nay', correct: true },
        { label: 'Một chiếc bánh' },
        { label: 'Quả bóng' },
      ],
    },
    inference: {
      prompt: 'Vì sao Lan yên tâm nhắm mắt ngủ?',
      choices: [
        { label: 'Vì Mai đã đến thăm và ghi bài giúp, Lan không lo bị mất bài', correct: true },
        { label: 'Vì Lan buồn ngủ từ sáng' },
        { label: 'Vì trời đã tối' },
      ],
    },
    inferenceEvidence: 'mang theo quyển vở ghi bài học hôm nay',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Quan tâm đến bạn bè làm bạn vui và yên tâm', correct: true },
        { label: 'Bạn ốm thì không cần thăm' },
        { label: 'Nghỉ học là sướng nhất' },
      ],
    },
    lessonText: 'Một lời hỏi thăm và sự quan tâm làm người ốm thấy ấm lòng, yên tâm nghỉ ngơi.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "yên tâm" nghĩa là gì?',
        choices: [
          { label: 'Không còn lo lắng nữa', correct: true },
          { label: 'Rất mệt mỏi' },
          { label: 'Muốn đi chơi' },
        ],
      },
      recall: {
        prompt: 'Vì sao Lan nghỉ học ở nhà?',
        choices: [
          { label: 'Vì Lan bị ốm', correct: true },
          { label: 'Vì Lan đi chơi' },
          { label: 'Vì trời mưa' },
        ],
      },
      inference: {
        prompt: 'Vì sao Mai cứ nghĩ mãi về Lan?',
        choices: [
          { label: 'Vì Mai nhớ và lo cho bạn đang ốm', correct: true },
          { label: 'Vì Mai muốn mượn vở của Lan' },
          { label: 'Vì Mai không có bạn chơi' },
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
        { label: 'Tiêu hết tiền ngay' },
        { label: 'Cho hết tiền cho bạn' },
      ],
    },
    recall: {
      prompt: 'Minh bỏ tiền thừa vào đâu?',
      choices: [
        { label: 'Vào heo đất', correct: true },
        { label: 'Vào hộp bút' },
        { label: 'Vào túi áo' },
      ],
    },
    inference: {
      prompt: 'Vì sao Minh không mua kẹo cùng bạn?',
      choices: [
        { label: 'Vì Minh đang dành dụm tiền mua quà tặng bà', correct: true },
        { label: 'Vì Minh không thích kẹo' },
        { label: 'Vì Minh hết tiền' },
      ],
    },
    inferenceEvidence: 'Tớ đang dành dụm tiền mua quà tặng bà.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Tiết kiệm từng ít một sẽ làm được việc mình mong muốn', correct: true },
        { label: 'Có tiền là tiêu hết ngay' },
        { label: 'Không nên tặng quà cho bà' },
      ],
    },
    lessonText: 'Dành dụm từng ít một, lâu dần sẽ đủ để làm việc mình mong muốn.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tiết kiệm" nghĩa là gì?',
        choices: [
          { label: 'Không tiêu phung phí, để dành tiền', correct: true },
          { label: 'Tiêu hết tiền ngay' },
          { label: 'Mua thật nhiều kẹo' },
        ],
      },
      recall: {
        prompt: 'Minh mua quà gì tặng bà?',
        choices: [
          { label: 'Một chiếc khăn ấm', correct: true },
          { label: 'Một chiếc bánh' },
          { label: 'Một bó hoa' },
        ],
      },
      inference: {
        prompt: 'Vì sao bà cười rất tươi?',
        choices: [
          { label: 'Vì bà vui khi nhận quà Minh dành dụm mua tặng', correct: true },
          { label: 'Vì chiếc khăn rất đắt' },
          { label: 'Vì Minh hát tặng bà' },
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
        { label: 'Không biết sợ là gì' },
        { label: 'Chạy thật nhanh' },
      ],
    },
    recall: {
      prompt: 'Lúc đầu, Hà làm gì ở bể bơi?',
      choices: [
        { label: 'Bám chặt thành bể', correct: true },
        { label: 'Bơi qua bể' },
        { label: 'Nhảy xuống nước' },
      ],
    },
    inference: {
      prompt: 'Vì sao Hà dám buông tay khỏi thành bể?',
      choices: [
        { label: 'Vì thầy luôn ở bên và Hà quyết tâm thử', correct: true },
        { label: 'Vì nước rất nông' },
        { label: 'Vì bạn đẩy Hà ra' },
      ],
    },
    inferenceEvidence: 'Con cứ dũng cảm thử, thầy luôn ở bên con.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Dũng cảm thử từng bước nhỏ sẽ vượt qua nỗi sợ', correct: true },
        { label: 'Sợ thì không bao giờ nên thử' },
        { label: 'Bơi không cần thầy dạy' },
      ],
    },
    lessonText: 'Ai cũng có lúc sợ. Dũng cảm thử từng bước nhỏ, con sẽ làm được.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tự tin" nghĩa là gì?',
        choices: [
          { label: 'Tin rằng mình làm được', correct: true },
          { label: 'Sợ hãi, không dám làm' },
          { label: 'Khoe khoang với bạn' },
        ],
      },
      recall: {
        prompt: 'Thầy giáo đã nói gì với Hà?',
        choices: [
          { label: '"Con cứ dũng cảm thử, thầy luôn ở bên con."', correct: true },
          { label: '"Con đừng xuống nước."' },
          { label: '"Con bơi qua bể đi."' },
        ],
      },
      inference: {
        prompt: 'Vì sao Hà reo lên "Con bơi được rồi!"?',
        choices: [
          { label: 'Vì Hà vui sướng khi tự bơi được đoạn đầu tiên', correct: true },
          { label: 'Vì nước rất mát' },
          { label: 'Vì thầy cho Hà kẹo' },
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
        { label: 'Hứa rồi quên luôn' },
        { label: 'Hứa thật nhiều điều' },
      ],
    },
    recall: {
      prompt: 'Tuấn bỏ quyển truyện vào cặp khi nào?',
      choices: [
        { label: 'Trước khi ngủ', correct: true },
        { label: 'Sáng hôm sau' },
        { label: 'Lúc tan học' },
      ],
    },
    inference: {
      prompt: 'Vì sao Tuấn bỏ truyện vào cặp từ tối hôm trước?',
      choices: [
        { label: 'Để sáng mai không quên trả cho bạn', correct: true },
        { label: 'Vì cặp của Tuấn rất rộng' },
        { label: 'Vì mẹ bắt Tuấn bỏ vào' },
      ],
    },
    inferenceEvidence: 'Tuấn nhớ ra lời hứa nên bỏ ngay quyển truyện vào cặp.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Giữ lời hứa làm bạn bè tin tưởng mình', correct: true },
        { label: 'Hứa rồi không cần làm' },
        { label: 'Mượn đồ không cần trả' },
      ],
    },
    lessonText: 'Đã hứa thì cố gắng làm đúng. Giữ lời hứa giúp bạn bè tin tưởng con.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "đúng hẹn" nghĩa là gì?',
        choices: [
          { label: 'Làm đúng vào lúc đã hứa', correct: true },
          { label: 'Đến thật sớm' },
          { label: 'Quên mất lời hứa' },
        ],
      },
      recall: {
        prompt: 'Tuấn mượn của Huy cái gì?',
        choices: [
          { label: 'Quyển truyện', correct: true },
          { label: 'Cây bút' },
          { label: 'Quả bóng' },
        ],
      },
      inference: {
        prompt: 'Vì sao Huy cười và cảm ơn Tuấn?',
        choices: [
          { label: 'Vì Tuấn trả truyện đúng hẹn như đã hứa', correct: true },
          { label: 'Vì quyển truyện rất hay' },
          { label: 'Vì Tuấn cho Huy kẹo' },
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
        { label: 'Chỉ thích chơi' },
        { label: 'Ngủ suốt ngày' },
      ],
    },
    recall: {
      prompt: 'Ong Vàng làm gì từ sáng đến chiều?',
      choices: [
        { label: 'Hút mật ở các bông hoa', correct: true },
        { label: 'Bay lượn chơi' },
        { label: 'Ngủ trong tổ' },
      ],
    },
    inference: {
      prompt: 'Vì sao mùa đông Bướm đói bụng?',
      choices: [
        { label: 'Vì Bướm chỉ chơi, không trữ thức ăn', correct: true },
        { label: 'Vì Bướm bị ốm' },
        { label: 'Vì Ong giấu hết mật' },
      ],
    },
    inferenceEvidence: 'Bướm Trắng chỉ bay lượn chơi',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Chăm chỉ làm việc hôm nay sẽ no đủ ngày mai', correct: true },
        { label: 'Chỉ chơi mới vui' },
        { label: 'Không cần trữ thức ăn' },
      ],
    },
    lessonText: 'Chăm chỉ và biết lo xa giúp mình không bị đói khi khó khăn đến.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "trữ" nghĩa là gì?',
        choices: [
          { label: 'Cất giữ để dùng sau này', correct: true },
          { label: 'Ăn hết ngay' },
          { label: 'Cho hết đi' },
        ],
      },
      recall: {
        prompt: 'Bướm Trắng làm gì trong vườn hoa?',
        choices: [
          { label: 'Bay lượn chơi', correct: true },
          { label: 'Hút mật chăm chỉ' },
          { label: 'Trữ mật cho mùa đông' },
        ],
      },
      inference: {
        prompt: 'Vì sao Ong chia mật cho Bướm?',
        choices: [
          { label: 'Vì Ong tốt bụng, không nỡ để bạn đói', correct: true },
          { label: 'Vì Ong thừa mật, không dùng hết' },
          { label: 'Vì Bướm dọa Ong' },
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
        { label: 'Cãi nhau thật to' },
        { label: 'Mỗi người một nơi' },
      ],
    },
    recall: {
      prompt: 'Thỏ Mẹ buộc nhiều chiếc đũa thành gì?',
      choices: [
        { label: 'Một bó đũa', correct: true },
        { label: 'Một chiếc cầu' },
        { label: 'Một cái tổ' },
      ],
    },
    inference: {
      prompt: 'Vì sao bó đũa không bị bẻ gãy?',
      choices: [
        { label: 'Vì nhiều chiếc đũa hợp lại thì rất chắc', correct: true },
        { label: 'Vì đũa làm bằng sắt' },
        { label: 'Vì ba anh em yếu' },
      ],
    },
    inferenceEvidence: 'cả bó đũa đoàn kết lại thì rất chắc',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Anh em đoàn kết, yêu thương nhau thì mạnh mẽ', correct: true },
        { label: 'Cãi nhau là vui nhất' },
        { label: 'Một mình luôn tốt hơn' },
      ],
    },
    lessonText: 'Đoàn kết lại, việc khó cũng thành dễ, như bó đũa không ai bẻ gãy được.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "yêu thương" nghĩa là gì?',
        choices: [
          { label: 'Thương yêu, quan tâm đến nhau', correct: true },
          { label: 'Cãi nhau luôn' },
          { label: 'Không chơi với nhau' },
        ],
      },
      recall: {
        prompt: 'Ba anh em nhà Thỏ hay làm gì?',
        choices: [
          { label: 'Cãi nhau', correct: true },
          { label: 'Chơi bóng' },
          { label: 'Đọc sách' },
        ],
      },
      inference: {
        prompt: 'Vì sao một chiếc đũa dễ bị bẻ gãy?',
        choices: [
          { label: 'Vì một chiếc đũa đơn độc thì yếu', correct: true },
          { label: 'Vì chiếc đũa rất cũ' },
          { label: 'Vì Thỏ Mẹ bẻ rất mạnh' },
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
        { label: 'Quên hết mọi điều' },
        { label: 'Chỉ nhận mà không cảm ơn' },
      ],
    },
    recall: {
      prompt: 'Mỗi chiều, Na làm gì?',
      choices: [
        { label: 'Tưới nước cho cây bàng', correct: true },
        { label: 'Leo lên cây bàng' },
        { label: 'Hái lá bàng' },
      ],
    },
    inference: {
      prompt: 'Vì sao ông chăm cây bàng kỹ thế?',
      choices: [
        { label: 'Vì cây che mát cho cả nhà, ông biết ơn cây', correct: true },
        { label: 'Vì ông rảnh rỗi' },
        { label: 'Vì cây sắp đổ' },
      ],
    },
    inferenceEvidence: 'Cây che mát cho nhà mình, mình phải biết ơn và chăm sóc cây.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Biết ơn và chăm sóc những gì giúp đỡ mình', correct: true },
        { label: 'Nhận được giúp đỡ thì cứ quên đi' },
        { label: 'Cây không cần tưới nước' },
      ],
    },
    lessonText: 'Ai giúp mình, mình nhớ ơn và chăm sóc lại. Đó là lòng biết ơn.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "râm mát" nghĩa là gì?',
        choices: [
          { label: 'Có bóng mát, dễ chịu', correct: true },
          { label: 'Nắng gắt, nóng bức' },
          { label: 'Tối om, không thấy gì' },
        ],
      },
      recall: {
        prompt: 'Ai trồng cây bàng trước sân?',
        choices: [{ label: 'Ông', correct: true }, { label: 'Bố' }, { label: 'Bé Na' }],
      },
      inference: {
        prompt: 'Vì sao cả nhà thích ngồi dưới cây bàng?',
        choices: [
          { label: 'Vì bóng cây râm mát, lại được nghe chim hót', correct: true },
          { label: 'Vì sân nhà rất chật' },
          { label: 'Vì trong nhà không có ghế' },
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
        { label: 'Làm thật nhanh, không cần nhìn' },
        { label: 'Không làm gì cả' },
      ],
    },
    recall: {
      prompt: 'Mẹ nhờ Linh làm gì?',
      choices: [
        { label: 'Bưng bát canh nóng ra bàn', correct: true },
        { label: 'Rửa bát' },
        { label: 'Nấu canh' },
      ],
    },
    inference: {
      prompt: 'Vì sao Linh đi chậm lại?',
      choices: [
        { label: 'Vì canh nóng, đi nhanh dễ đổ và bị bỏng', correct: true },
        { label: 'Vì Linh buồn ngủ' },
        { label: 'Vì đường ra bàn rất xa' },
      ],
    },
    inferenceEvidence: 'Canh nóng lắm, con đi chậm và cẩn thận nhé.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Cẩn thận, không vội vàng sẽ tránh được tai nạn', correct: true },
        { label: 'Vội vàng là tốt nhất' },
        { label: 'Bưng đồ nóng thì chạy thật nhanh' },
      ],
    },
    lessonText: 'Việc nguy hiểm càng phải cẩn thận, chậm rãi. Vội vàng dễ làm đổ, làm hỏng.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "chậm rãi" nghĩa là gì?',
        choices: [
          { label: 'Chậm, từ từ, không vội', correct: true },
          { label: 'Thật nhanh' },
          { label: 'Nhảy nhót' },
        ],
      },
      recall: {
        prompt: 'Linh định chạy thật nhanh để làm gì?',
        choices: [
          { label: 'Cho kịp giờ chơi', correct: true },
          { label: 'Cho kịp giờ học' },
          { label: 'Để mẹ khen' },
        ],
      },
      inference: {
        prompt: 'Vì sao mẹ khen Linh?',
        choices: [
          { label: 'Vì Linh cẩn thận bưng bát canh, không đổ một giọt', correct: true },
          { label: 'Vì Linh chạy rất nhanh' },
          { label: 'Vì bát canh rất ngon' },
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
        { label: 'Chạy đi thật nhanh' },
        { label: 'Khóc thật to' },
      ],
    },
    recall: {
      prompt: 'Hoa mải ngắm gì ở chợ?',
      choices: [
        { label: 'Hàng đồ chơi', correct: true },
        { label: 'Hàng bánh' },
        { label: 'Hàng hoa' },
      ],
    },
    inference: {
      prompt: 'Vì sao Hoa đứng yên một chỗ?',
      choices: [
        { label: 'Vì mẹ đã dặn, đứng yên thì mẹ dễ tìm thấy', correct: true },
        { label: 'Vì Hoa mệt' },
        { label: 'Vì Hoa thích đồ chơi' },
      ],
    },
    inferenceEvidence: 'con hãy bình tĩnh đứng yên một chỗ',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Khi gặp chuyện đáng sợ, bình tĩnh làm theo lời dặn của bố mẹ', correct: true },
        { label: 'Chạy đi tìm khắp nơi' },
        { label: 'Khóc thật to là đủ' },
      ],
    },
    lessonText: 'Gặp chuyện đáng sợ, hãy bình tĩnh nhớ lời bố mẹ dặn. Bình tĩnh giúp mình an toàn.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "hoảng sợ" nghĩa là gì?',
        choices: [
          { label: 'Rất sợ, lo lắng đến mất bình tĩnh', correct: true },
          { label: 'Rất vui vẻ' },
          { label: 'Buồn ngủ' },
        ],
      },
      recall: {
        prompt: 'Mẹ đã dặn Hoa điều gì?',
        choices: [
          { label: 'Lạc mẹ thì bình tĩnh đứng yên một chỗ', correct: true },
          { label: 'Chạy đi tìm mẹ' },
          { label: 'Không được đi chợ nữa' },
        ],
      },
      inference: {
        prompt: 'Vì sao mẹ khen Hoa?',
        choices: [
          { label: 'Vì Hoa bình tĩnh đứng yên chờ mẹ', correct: true },
          { label: 'Vì Hoa không khóc' },
          { label: 'Vì Hoa mua được đồ chơi' },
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
        { label: 'Giữ hết cho mình' },
        { label: 'Vứt đi' },
      ],
    },
    recall: {
      prompt: 'Bà cho Khang cái gì?',
      choices: [
        { label: 'Một chiếc bánh', correct: true },
        { label: 'Một quả cam' },
        { label: 'Một quyển sách' },
      ],
    },
    inference: {
      prompt: 'Vì sao Khang bẻ chiếc bánh làm đôi?',
      choices: [
        { label: 'Vì Khang không muốn ích kỷ, muốn chia sẻ với em', correct: true },
        { label: 'Vì chiếc bánh quá to' },
        { label: 'Vì Khang đã no rồi' },
      ],
    },
    inferenceEvidence: 'Ăn một mình thì ích kỷ quá.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Chia sẻ với người khác làm niềm vui lớn hơn', correct: true },
        { label: 'Giữ hết cho mình là tốt nhất' },
        { label: 'Không nên ăn bánh' },
      ],
    },
    lessonText: 'Chia sẻ làm chiếc bánh nhỏ đi mà niềm vui thì lớn hơn.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "ích kỷ" nghĩa là gì?',
        choices: [
          { label: 'Chỉ nghĩ cho mình, không nghĩ đến người khác', correct: true },
          { label: 'Rất tốt bụng' },
          { label: 'Hay giúp đỡ bạn bè' },
        ],
      },
      recall: {
        prompt: 'Em gái làm gì khi nhìn chiếc bánh?',
        choices: [
          { label: 'Nuốt nước miếng', correct: true },
          { label: 'Khóc đòi bánh' },
          { label: 'Bỏ đi chơi' },
        ],
      },
      inference: {
        prompt: 'Vì sao Khang thấy chiếc bánh ngon hơn mọi khi?',
        choices: [
          { label: 'Vì được ăn cùng em, chia sẻ nên vui hơn', correct: true },
          { label: 'Vì bánh mới nướng' },
          { label: 'Vì Khang rất đói' },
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
        { label: 'Nói thật to' },
        { label: 'Không chào ai' },
      ],
    },
    recall: {
      prompt: 'Phong đã làm gì khi bà cụ lên xe?',
      choices: [
        { label: 'Đứng dậy nhường ghế cho bà', correct: true },
        { label: 'Ngủ tiếp' },
        { label: 'Nhìn ra cửa sổ' },
      ],
    },
    inference: {
      prompt: 'Vì sao bà cụ khen Phong tử tế?',
      choices: [
        { label: 'Vì Phong lễ phép nhường ghế cho bà', correct: true },
        { label: 'Vì Phong hát hay' },
        { label: 'Vì Phong ngồi gần cửa sổ' },
      ],
    },
    inferenceEvidence: 'Cháu mời bà ngồi ạ!',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Lễ phép, nhường nhịn người già là việc nên làm', correct: true },
        { label: 'Ghế của mình thì không nhường ai' },
        { label: 'Không cần chào người lớn' },
      ],
    },
    lessonText: 'Một lời mời lễ phép và chiếc ghế nhường cho người già làm ai cũng vui.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tử tế" nghĩa là gì?',
        choices: [
          { label: 'Tốt bụng, cư xử đẹp với người khác', correct: true },
          { label: 'Hung dữ' },
          { label: 'Lười biếng' },
        ],
      },
      recall: {
        prompt: 'Bà cụ xách theo cái gì?',
        choices: [
          { label: 'Một túi nặng', correct: true },
          { label: 'Một bó hoa' },
          { label: 'Một chiếc ô' },
        ],
      },
      inference: {
        prompt: 'Vì sao mẹ xoa đầu Phong?',
        choices: [
          { label: 'Vì mẹ vui khi thấy Phong ngoan và lễ phép', correct: true },
          { label: 'Vì tóc Phong rối' },
          { label: 'Vì Phong buồn ngủ' },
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
        { label: 'Nhờ người khác làm hết' },
        { label: 'Không làm gì cả' },
      ],
    },
    recall: {
      prompt: 'Đức soạn cặp sách vào lúc nào?',
      choices: [
        { label: 'Mỗi tối', correct: true },
        { label: 'Mỗi sáng' },
        { label: 'Lúc tan học' },
      ],
    },
    inference: {
      prompt: 'Vì sao Đức không đợi mẹ soạn cặp giúp?',
      choices: [
        { label: 'Vì Đức muốn tự lập, tự làm việc của mình', correct: true },
        { label: 'Vì mẹ rất bận' },
        { label: 'Vì cặp rất nhẹ' },
      ],
    },
    inferenceEvidence: 'việc của con thì con tự làm',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Tự giác làm việc của mình giúp mình tự lập hơn', correct: true },
        { label: 'Việc gì cũng đợi bố mẹ làm' },
        { label: 'Soạn cặp sách là không cần thiết' },
      ],
    },
    lessonText: 'Việc của mình thì tự giác làm. Tự lập bắt đầu từ những việc nhỏ mỗi ngày.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tự giác" nghĩa là gì?',
        choices: [
          { label: 'Tự nhớ làm việc cần làm, không cần ai nhắc', correct: true },
          { label: 'Đợi người khác nhắc mới làm' },
          { label: 'Quên hết mọi việc' },
        ],
      },
      recall: {
        prompt: 'Cô giáo khen Đức điều gì?',
        choices: [
          { label: 'Chăm chỉ và ngăn nắp', correct: true },
          { label: 'Hát hay' },
          { label: 'Chạy nhanh' },
        ],
      },
      inference: {
        prompt: 'Vì sao Đức đi học đúng giờ?',
        choices: [
          { label: 'Vì Đức dậy sớm và cặp đã soạn sẵn từ tối hôm trước', correct: true },
          { label: 'Vì nhà Đức gần trường' },
          { label: 'Vì mẹ chở Đức đi' },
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
        { label: 'Bỏ cuộc ngay' },
        { label: 'Làm thật nhanh' },
      ],
    },
    recall: {
      prompt: 'Mỗi chiều, Sơn tập nhảy dây ở đâu?',
      choices: [
        { label: 'Ở sân nhà', correct: true },
        { label: 'Ở lớp học' },
        { label: 'Ở công viên' },
      ],
    },
    inference: {
      prompt: 'Vì sao Sơn định bỏ cuộc?',
      choices: [
        { label: 'Vì Sơn cứ vấp ngã hoài, thấy nản lòng', correct: true },
        { label: 'Vì dây nhảy bị đứt' },
        { label: 'Vì trời mưa' },
      ],
    },
    inferenceEvidence: 'Sơn cứ vấp ngã hoài. Sơn nản lòng, định bỏ cuộc.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Kiên trì tập luyện, việc khó cũng làm được', correct: true },
        { label: 'Khó là bỏ cuộc ngay' },
        { label: 'Không cần tập luyện' },
      ],
    },
    lessonText: 'Vấp ngã không sao. Kiên trì tập từng chút một, con sẽ làm được.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "nản lòng" nghĩa là gì?',
        choices: [
          { label: 'Mất hết ý chí, muốn bỏ cuộc', correct: true },
          { label: 'Rất vui vẻ' },
          { label: 'Tự tin hơn' },
        ],
      },
      recall: {
        prompt: 'Thầy giáo đã nói gì với Sơn?',
        choices: [
          { label: '"Kiên nhẫn tập từng chút một, con sẽ nhảy được."', correct: true },
          { label: '"Con đừng tập nữa."' },
          { label: '"Con nhảy giỏi nhất lớp."' },
        ],
      },
      inference: {
        prompt: 'Vì sao các bạn vỗ tay khen Sơn?',
        choices: [
          { label: 'Vì Sơn đã nhảy được mười cái liền sau bao ngày tập', correct: true },
          { label: 'Vì Sơn ngã rất vui' },
          { label: 'Vì Sơn hát hay' },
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
        { label: 'Rất vui vẻ' },
        { label: 'Quên hết mọi chuyện' },
      ],
    },
    recall: {
      prompt: 'Tùng đã làm gì trong giờ ra chơi?',
      choices: [
        { label: 'Giành bóng và xô ngã bạn Khánh', correct: true },
        { label: 'Chơi nhảy dây' },
        { label: 'Đọc sách' },
      ],
    },
    inference: {
      prompt: 'Vì sao cả buổi chiều Tùng cứ lo lắng?',
      choices: [
        { label: 'Vì Tùng hối hận đã làm bạn ngã khóc', correct: true },
        { label: 'Vì Tùng sợ mất quả bóng' },
        { label: 'Vì Tùng bị điểm kém' },
      ],
    },
    inferenceEvidence: 'trong lòng rất hối hận',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Làm bạn đau thì nên xin lỗi và sửa lỗi', correct: true },
        { label: 'Giành đồ chơi là đúng' },
        { label: 'Không cần xin lỗi ai' },
      ],
    },
    lessonText: 'Hối hận rồi thì hãy dũng cảm xin lỗi. Lời xin lỗi làm bạn tha thứ và vui lại.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tha thứ" nghĩa là gì?',
        choices: [
          { label: 'Bỏ qua lỗi của người khác, không giận nữa', correct: true },
          { label: 'Giận mãi không thôi' },
          { label: 'Đánh lại bạn' },
        ],
      },
      recall: {
        prompt: 'Đầu gối của Khánh bị làm sao?',
        choices: [
          { label: 'Bị trầy xước', correct: true },
          { label: 'Bị gãy' },
          { label: 'Không sao cả' },
        ],
      },
      inference: {
        prompt: 'Vì sao Khánh mỉm cười?',
        choices: [
          { label: 'Vì Khánh đã tha thứ cho Tùng sau lời xin lỗi', correct: true },
          { label: 'Vì Khánh hết đau ngay' },
          { label: 'Vì Khánh được quả bóng' },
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
        { label: 'Buồn bã' },
        { label: 'Mệt mỏi' },
      ],
    },
    recall: {
      prompt: 'Chi tự tay làm gì để mời các bạn?',
      choices: [
        { label: 'Vẽ thiệp mời', correct: true },
        { label: 'Mua bánh sinh nhật' },
        { label: 'Gọi điện thoại' },
      ],
    },
    inference: {
      prompt: 'Vì sao Chi đếm từng ngày?',
      choices: [
        { label: 'Vì Chi mong chờ đến ngày sinh nhật', correct: true },
        { label: 'Vì Chi thích đếm số' },
        { label: 'Vì Chi chờ ngày nghỉ học' },
      ],
    },
    inferenceEvidence: 'Chi hào hứng đếm từng ngày, mong chờ đến ngày đó.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Tự tay chuẩn bị cho ngày vui của mình là điều đáng quý', correct: true },
        { label: 'Sinh nhật không cần chuẩn bị gì' },
        { label: 'Không nên mời bạn bè' },
      ],
    },
    lessonText: 'Hào hứng mong chờ và tự tay chuẩn bị làm ngày sinh nhật vui hơn nhiều.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "mong chờ" nghĩa là gì?',
        choices: [
          { label: 'Chờ đợi với lòng đầy hy vọng, vui vẻ', correct: true },
          { label: 'Quên mất' },
          { label: 'Không muốn ngày đó đến' },
        ],
      },
      recall: {
        prompt: 'Chi tập hát để làm gì?',
        choices: [
          { label: 'Hát trong ngày sinh nhật', correct: true },
          { label: 'Thi hát ở trường' },
          { label: 'Hát cho mẹ nghe mỗi tối' },
        ],
      },
      inference: {
        prompt: 'Vì sao Chi cười tươi suốt buổi tiệc?',
        choices: [
          { label: 'Vì ngày mong chờ đã đến, được thổi nến cùng bạn bè', correct: true },
          { label: 'Vì chiếc bánh rất to' },
          { label: 'Vì Chi được nhiều quà' },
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
        { label: 'Một món đồ chơi' },
        { label: 'Một quyển sách' },
      ],
    },
    recall: {
      prompt: 'Cả lớp đã làm gì sau giờ ra chơi?',
      choices: [
        { label: 'Nhặt rác bỏ vào thùng', correct: true },
        { label: 'Chơi bóng' },
        { label: 'Vẽ tranh' },
      ],
    },
    inference: {
      prompt: 'Vì sao sân trường sạch bóng chỉ sau một lúc?',
      choices: [
        { label: 'Vì cả lớp đoàn kết cùng nhau nhặt rác', correct: true },
        { label: 'Vì mưa rửa sạch sân' },
        { label: 'Vì cô giáo quét một mình' },
      ],
    },
    inferenceEvidence: 'Cả lớp đoàn kết chia nhau nhặt rác bỏ vào thùng.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Bảo vệ môi trường là việc của mọi người', correct: true },
        { label: 'Vứt rác ra sân là bình thường' },
        { label: 'Chỉ cô giáo mới phải nhặt rác' },
      ],
    },
    lessonText: 'Đoàn kết bảo vệ môi trường, sân trường sạch đẹp, ai cũng vui.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "bảo vệ" nghĩa là gì?',
        choices: [
          { label: 'Giữ gìn, không để bị hỏng, bị bẩn', correct: true },
          { label: 'Phá hỏng' },
          { label: 'Vứt bỏ' },
        ],
      },
      recall: {
        prompt: 'Sân trường đầy những gì sau giờ ra chơi?',
        choices: [
          { label: 'Vỏ bánh và giấy vụn', correct: true },
          { label: 'Lá cây' },
          { label: 'Đồ chơi' },
        ],
      },
      inference: {
        prompt: 'Vì sao cô giáo khen cả lớp?',
        choices: [
          { label: 'Vì các bạn đã bảo vệ môi trường, giữ sân trường sạch đẹp', correct: true },
          { label: 'Vì lớp hát hay' },
          { label: 'Vì lớp học giỏi toán' },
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
        { label: 'Làm việc cẩu thả' },
        { label: 'Chạy rất nhanh' },
      ],
    },
    recall: {
      prompt: 'Vy chỉ Long làm gì?',
      choices: [
        { label: 'Gấp thuyền giấy từng nếp', correct: true },
        { label: 'Vẽ tranh' },
        { label: 'Xếp hình' },
      ],
    },
    inference: {
      prompt: 'Vì sao cuối cùng thuyền của Long cũng đẹp?',
      choices: [
        { label: 'Vì Long kiên trì gấp lại và gấp tỉ mỉ theo Vy chỉ', correct: true },
        { label: 'Vì tờ giấy rất đẹp' },
        { label: 'Vì Long may mắn' },
      ],
    },
    inferenceEvidence: 'Long kiên trì gấp lại ba lần',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Học hỏi bạn bè và kiên trì tập sẽ làm được việc khó', correct: true },
        { label: 'Không biết thì bỏ cuộc' },
        { label: 'Không nên nhờ bạn chỉ' },
      ],
    },
    lessonText: 'Khéo léo không tự nhiên mà có. Học bạn, gấp tỉ mỉ, kiên trì là làm được.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tỉ mỉ" nghĩa là gì?',
        choices: [
          { label: 'Làm cẩn thận từng chút một', correct: true },
          { label: 'Làm qua loa cho xong' },
          { label: 'Làm thật nhanh' },
        ],
      },
      recall: {
        prompt: 'Hai bạn thả thuyền ở đâu?',
        choices: [
          { label: 'Xuống chậu nước', correct: true },
          { label: 'Xuống sông' },
          { label: 'Xuống ao' },
        ],
      },
      inference: {
        prompt: 'Vì sao Vy ngồi cạnh chỉ Long?',
        choices: [
          { label: 'Vì Vy muốn giúp bạn gấp được thuyền đẹp', correct: true },
          { label: 'Vì Vy không có giấy' },
          { label: 'Vì cô giáo bảo Vy' },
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
        { label: 'Nói thật to' },
        { label: 'Hung dữ' },
      ],
    },
    recall: {
      prompt: 'Chị Mai làm gì khi em bé khóc?',
      choices: [
        { label: 'Bế em và hát ru khe khẽ', correct: true },
        { label: 'Bỏ đi chơi' },
        { label: 'Gọi mẹ thật to' },
      ],
    },
    inference: {
      prompt: 'Vì sao em bé nín khóc?',
      choices: [
        { label: 'Vì chị Mai dịu dàng bế và hát ru cho em', correct: true },
        { label: 'Vì em buồn ngủ' },
        { label: 'Vì em đói' },
      ],
    },
    inferenceEvidence: 'chị Mai dịu dàng bế em, hát ru khe khẽ',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Yêu thương và chăm sóc em nhỏ là việc của anh chị', correct: true },
        { label: 'Em khóc thì mặc kệ' },
        { label: 'Chỉ mẹ mới được trông em' },
      ],
    },
    lessonText: 'Dịu dàng chăm sóc em nhỏ làm em yên tâm và mẹ cũng yên lòng.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "chăm sóc" nghĩa là gì?',
        choices: [
          { label: 'Trông nom, lo lắng cho người khác chu đáo', correct: true },
          { label: 'Bỏ mặc' },
          { label: 'Trêu chọc' },
        ],
      },
      recall: {
        prompt: 'Mẹ bận làm gì?',
        choices: [
          { label: 'Nấu cơm', correct: true },
          { label: 'Giặt quần áo' },
          { label: 'Đi chợ' },
        ],
      },
      inference: {
        prompt: 'Vì sao mẹ yên tâm nấu cơm?',
        choices: [
          { label: 'Vì chị Mai chăm sóc em rất khéo', correct: true },
          { label: 'Vì cơm sắp chín' },
          { label: 'Vì em đang ngủ' },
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
        { label: 'Giữ hết đồ nhặt được' },
        { label: 'Nói dối' },
      ],
    },
    recall: {
      prompt: 'Quân nhặt được gì trên đường đi học?',
      choices: [
        { label: 'Một chiếc ví', correct: true },
        { label: 'Một chiếc cặp' },
        { label: 'Một quyển sách' },
      ],
    },
    inference: {
      prompt: 'Vì sao Quân không giữ chiếc ví?',
      choices: [
        { label: 'Vì Quân không muốn tham lam, người mất ví sẽ lo lắng', correct: true },
        { label: 'Vì trong ví không có tiền' },
        { label: 'Vì Quân sợ bị mắng' },
      ],
    },
    inferenceEvidence: 'Mình mà giữ thì tham lam quá, người mất ví sẽ lo lắng lắm.',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Nhặt được của rơi thì trả lại cho người mất', correct: true },
        { label: 'Nhặt được là của mình' },
        { label: 'Không nên đi học nữa' },
      ],
    },
    lessonText: 'Trung thực là không tham của người khác. Nhặt được của rơi, hãy trả lại.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tham lam" nghĩa là gì?',
        choices: [
          { label: 'Muốn lấy hết về mình, kể cả của người khác', correct: true },
          { label: 'Hay chia sẻ' },
          { label: 'Rất tốt bụng' },
        ],
      },
      recall: {
        prompt: 'Quân mang chiếc ví đến nộp cho ai?',
        choices: [
          { label: 'Bác bảo vệ trường', correct: true },
          { label: 'Cô giáo' },
          { label: 'Mẹ' },
        ],
      },
      inference: {
        prompt: 'Vì sao cô cảm ơn Quân rối rít?',
        choices: [
          { label: 'Vì Quân đã trả lại chiếc ví cô làm rơi', correct: true },
          { label: 'Vì Quân hát hay' },
          { label: 'Vì chiếc ví rất đẹp' },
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
        { label: 'Bỏ cuộc ngay' },
        { label: 'Làm qua loa' },
      ],
    },
    recall: {
      prompt: 'Mỗi tối, Thắng làm gì?',
      choices: [
        { label: 'Đọc một truyện ngắn', correct: true },
        { label: 'Chơi game' },
        { label: 'Xem ti vi' },
      ],
    },
    inference: {
      prompt: 'Vì sao sau hai tháng Thắng đọc trôi chảy?',
      choices: [
        { label: 'Vì Thắng cố gắng đọc mỗi tối, chữ khó thì đánh vần kỹ', correct: true },
        { label: 'Vì sách dễ hơn trước' },
        { label: 'Vì mẹ đọc hộ Thắng' },
      ],
    },
    inferenceEvidence: 'Mỗi tối, Thắng cố gắng đọc một truyện ngắn',
    lesson: {
      prompt: 'Con học được gì từ truyện?',
      choices: [
        { label: 'Cố gắng mỗi ngày một ít sẽ tiến bộ rõ rệt', correct: true },
        { label: 'Đọc chậm thì không cần đọc nữa' },
        { label: 'Chỉ đọc khi cô giáo bắt' },
      ],
    },
    lessonText: 'Cố gắng mỗi tối một chút, hai tháng sau con sẽ thấy mình tiến bộ.',
    variant: {
      wordMeaning: {
        prompt: 'Từ "tiến bộ" nghĩa là gì?',
        choices: [
          { label: 'Giỏi hơn, tốt hơn trước', correct: true },
          { label: 'Kém hơn trước' },
          { label: 'Vẫn như cũ' },
        ],
      },
      recall: {
        prompt: 'Mẹ làm gì khi Thắng đọc sách?',
        choices: [
          { label: 'Ngồi cạnh nghe và khen', correct: true },
          { label: 'Nấu cơm' },
          { label: 'Đi ngủ sớm' },
        ],
      },
      inference: {
        prompt: 'Vì sao Thắng cảm thấy tự hào?',
        choices: [
          { label: 'Vì Thắng đã đọc trôi chảy sau bao ngày cố gắng', correct: true },
          { label: 'Vì Thắng được mua sách mới' },
          { label: 'Vì em khen Thắng' },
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
  };
}

/** The question set this mission asks, base or variant. */
function chosenQuestions(parameters: StoryReadingParameters): StoryVariant {
  return parameters.variantIndex === 1 && parameters.variant ? parameters.variant : parameters;
}

function assertQuestion(question: StoryQuestion, name: string, exactlyOneCorrect: boolean): void {
  const labels = question.choices.map((choice) => choice.label);
  const correct = question.choices.filter((choice) => choice.correct).length;
  if (
    !question.prompt ||
    question.choices.length !== 3 ||
    labels.some((label) => !label) ||
    new Set(labels).size !== labels.length ||
    (exactlyOneCorrect ? correct !== 1 : correct !== 0)
  ) {
    throw new Error(`Story missions require a reviewed ${name} question with three choices`);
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
    story.targetWords.length > 2 ||
    story.targetWords.some((word) => !word || !story.text.includes(word)) ||
    !story.text.includes(story.inferenceEvidence)
  ) {
    throw new Error('Story missions require a reviewed story with target words in the text');
  }
  assertQuestion(story.wordMeaning, 'word-meaning', true);
  assertQuestion(story.recall, 'recall', true);
  assertQuestion(story.inference, 'inference', true);
  assertQuestion(story.lesson, 'lesson', true);
  assertQuestion(story.opinion, 'opinion', false);
  if (story.variantIndex === 1 && !story.variant) {
    throw new Error('Story missions require a variant question set for variantIndex 1');
  }
  if (story.variant) {
    if (!story.variant.inferenceEvidence || !story.text.includes(story.variant.inferenceEvidence)) {
      throw new Error('Story variant evidence must appear in the text');
    }
    assertQuestion(story.variant.wordMeaning, 'variant word-meaning', true);
    assertQuestion(story.variant.recall, 'variant recall', true);
    assertQuestion(story.variant.inference, 'variant inference', true);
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
  const picked = STORY_BANK[Math.floor(paramRng() * STORY_BANK.length)];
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
