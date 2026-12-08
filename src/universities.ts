// 대한민국 공식 전국 대학 데이터베이스 (교육부 대학알리미 공시 기준)
// 총 404개 공식 인가 고등교육기관

export interface UniversityInfo {
  name: string;
  campus: string;
  category: string;
  type: string;
  region: string;
  founding: string;
  chosung: string;
  aliases: string[];
}

export const UNIVERSITIES: UniversityInfo[] = [
  {
    "name": "가야대학교(김해)",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경남",
    "founding": "사립",
    "chosung": "ㄱㅇㄷㅎㄱ(ㄱㅎ)",
    "aliases": []
  },
  {
    "name": "가천대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄱㅊㄷㅎㄱ",
    "aliases": [
      "가천대"
    ]
  },
  {
    "name": "가톨릭관동대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "강원",
    "founding": "사립",
    "chosung": "ㄱㅌㄹㄱㄷㄷㅎㄱ",
    "aliases": [
      "가톨릭관동대"
    ]
  },
  {
    "name": "가톨릭꽃동네대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충북",
    "founding": "사립",
    "chosung": "ㄱㅌㄹㄲㄷㄴㄷㅎㄱ",
    "aliases": [
      "가톨릭꽃동네대"
    ]
  },
  {
    "name": "가톨릭대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄱㅌㄹㄷㅎㄱ",
    "aliases": [
      "가톨릭대"
    ]
  },
  {
    "name": "감리교신학대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄱㄹㄱㅅㅎㄷㅎㄱ",
    "aliases": [
      "감리교신학대"
    ]
  },
  {
    "name": "강남대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄱㄴㄷㅎㄱ",
    "aliases": [
      "강남대"
    ]
  },
  {
    "name": "강원대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "강원",
    "founding": "국립",
    "chosung": "ㄱㅇㄷㅎㄱ",
    "aliases": [
      "강원대"
    ]
  },
  {
    "name": "건국대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄱㄱㄷㅎㄱ",
    "aliases": [
      "건국대",
      "건대"
    ]
  },
  {
    "name": "건국대학교(글로컬)",
    "campus": "분교",
    "category": "대학",
    "type": "대학교",
    "region": "충북",
    "founding": "사립",
    "chosung": "ㄱㄱㄷㅎㄱ(ㄱㄹㅋ)",
    "aliases": []
  },
  {
    "name": "건양대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㄱㅇㄷㅎㄱ",
    "aliases": [
      "건양대"
    ]
  },
  {
    "name": "경기대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄱㄱㄷㅎㄱ",
    "aliases": [
      "경기대"
    ]
  },
  {
    "name": "경남대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경남",
    "founding": "사립",
    "chosung": "ㄱㄴㄷㅎㄱ",
    "aliases": [
      "경남대"
    ]
  },
  {
    "name": "경동대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "강원",
    "founding": "사립",
    "chosung": "ㄱㄷㄷㅎㄱ",
    "aliases": [
      "경동대"
    ]
  },
  {
    "name": "경북대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "대구",
    "founding": "국립",
    "chosung": "ㄱㅂㄷㅎㄱ",
    "aliases": [
      "경북대"
    ]
  },
  {
    "name": "경상국립대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경남",
    "founding": "국립",
    "chosung": "ㄱㅅㄱㄹㄷㅎㄱ",
    "aliases": [
      "경상국립대"
    ]
  },
  {
    "name": "경성대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㄱㅅㄷㅎㄱ",
    "aliases": [
      "경성대"
    ]
  },
  {
    "name": "경운대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄱㅇㄷㅎㄱ",
    "aliases": [
      "경운대"
    ]
  },
  {
    "name": "경일대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄱㅇㄷㅎㄱ",
    "aliases": [
      "경일대"
    ]
  },
  {
    "name": "신경주대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅅㄱㅈㄷㅎㄱ",
    "aliases": [
      "신경주대"
    ]
  },
  {
    "name": "경희대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄱㅎㄷㅎㄱ",
    "aliases": [
      "경희대"
    ]
  },
  {
    "name": "계명대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "대구",
    "founding": "사립",
    "chosung": "ㄱㅁㄷㅎㄱ",
    "aliases": [
      "계명대"
    ]
  },
  {
    "name": "고려대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄱㄹㄷㅎㄱ",
    "aliases": [
      "고대",
      "고려대"
    ]
  },
  {
    "name": "고려대학교(세종)",
    "campus": "분교",
    "category": "대학",
    "type": "대학교",
    "region": "세종",
    "founding": "사립",
    "chosung": "ㄱㄹㄷㅎㄱ(ㅅㅈ)",
    "aliases": []
  },
  {
    "name": "고신대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㄱㅅㄷㅎㄱ",
    "aliases": [
      "고신대"
    ]
  },
  {
    "name": "국립공주대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충남",
    "founding": "국립",
    "chosung": "ㄱㄹㄱㅈㄷㅎㄱ",
    "aliases": [
      "국립공주대",
      "공주대학교",
      "공주대"
    ]
  },
  {
    "name": "광신대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㄱㅅㄷㅎㄱ",
    "aliases": [
      "광신대"
    ]
  },
  {
    "name": "광운대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄱㅇㄷㅎㄱ",
    "aliases": [
      "광운대"
    ]
  },
  {
    "name": "광주가톨릭대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전남",
    "founding": "사립",
    "chosung": "ㄱㅈㄱㅌㄹㄷㅎㄱ",
    "aliases": [
      "광주가톨릭대"
    ]
  },
  {
    "name": "광주과학기술원",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "광주",
    "founding": "특별법법인",
    "chosung": "ㄱㅈㄱㅎㄱㅅㅇ",
    "aliases": [
      "지스트",
      "GIST",
      "ㅈㅅㅌ"
    ]
  },
  {
    "name": "광주대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㄱㅈㄷㅎㄱ",
    "aliases": [
      "광주대"
    ]
  },
  {
    "name": "광주여자대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㄱㅈㅇㅈㄷㅎㄱ",
    "aliases": [
      "광주여자대"
    ]
  },
  {
    "name": "국민대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄱㅁㄷㅎㄱ",
    "aliases": [
      "국민대"
    ]
  },
  {
    "name": "국립군산대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전북",
    "founding": "국립",
    "chosung": "ㄱㄹㄱㅅㄷㅎㄱ",
    "aliases": [
      "국립군산대",
      "군산대학교",
      "군산대"
    ]
  },
  {
    "name": "극동대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충북",
    "founding": "사립",
    "chosung": "ㄱㄷㄷㅎㄱ",
    "aliases": [
      "극동대"
    ]
  },
  {
    "name": "금강대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㄱㄱㄷㅎㄱ",
    "aliases": [
      "금강대"
    ]
  },
  {
    "name": "국립금오공과대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "국립",
    "chosung": "ㄱㄹㄱㅇㄱㄱㄷㅎㄱ",
    "aliases": [
      "국립금오공과대",
      "금오공과대학교",
      "금오공과대"
    ]
  },
  {
    "name": "김천대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄱㅊㄷㅎㄱ",
    "aliases": [
      "김천대"
    ]
  },
  {
    "name": "나사렛대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㄴㅅㄹㄷㅎㄱ",
    "aliases": [
      "나사렛대"
    ]
  },
  {
    "name": "남부대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㄴㅂㄷㅎㄱ",
    "aliases": [
      "남부대"
    ]
  },
  {
    "name": "남서울대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㄴㅅㅇㄷㅎㄱ",
    "aliases": [
      "남서울대"
    ]
  },
  {
    "name": "단국대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄷㄱㄷㅎㄱ",
    "aliases": [
      "단국대",
      "단대"
    ]
  },
  {
    "name": "대구가톨릭대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄷㄱㄱㅌㄹㄷㅎㄱ",
    "aliases": [
      "대구가톨릭대"
    ]
  },
  {
    "name": "대구경북과학기술원",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "대구",
    "founding": "특별법법인",
    "chosung": "ㄷㄱㄱㅂㄱㅎㄱㅅㅇ",
    "aliases": [
      "디지스트",
      "DGIST",
      "ㄷㅈㅅㅌ"
    ]
  },
  {
    "name": "대구대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄷㄱㄷㅎㄱ",
    "aliases": [
      "대구대"
    ]
  },
  {
    "name": "대구예술대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄷㄱㅇㅅㄷㅎㄱ",
    "aliases": [
      "대구예술대"
    ]
  },
  {
    "name": "대구한의대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄷㄱㅎㅇㄷㅎㄱ",
    "aliases": [
      "대구한의대"
    ]
  },
  {
    "name": "대신대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄷㅅㄷㅎㄱ",
    "aliases": [
      "대신대"
    ]
  },
  {
    "name": "대전가톨릭대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "세종",
    "founding": "사립",
    "chosung": "ㄷㅈㄱㅌㄹㄷㅎㄱ",
    "aliases": [
      "대전가톨릭대"
    ]
  },
  {
    "name": "대전대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㄷㅈㄷㅎㄱ",
    "aliases": [
      "대전대"
    ]
  },
  {
    "name": "대전신학대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㄷㅈㅅㅎㄷㅎㄱ",
    "aliases": [
      "대전신학대"
    ]
  },
  {
    "name": "대진대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄷㅈㄷㅎㄱ",
    "aliases": [
      "대진대"
    ]
  },
  {
    "name": "덕성여자대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄷㅅㅇㅈㄷㅎㄱ",
    "aliases": [
      "덕성여자대"
    ]
  },
  {
    "name": "동국대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄷㄱㄷㅎㄱ",
    "aliases": [
      "동국대",
      "동대"
    ]
  },
  {
    "name": "동국대학교(WISE)",
    "campus": "분교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄷㄱㄷㅎㄱ(WISE)",
    "aliases": []
  },
  {
    "name": "동덕여자대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄷㄷㅇㅈㄷㅎㄱ",
    "aliases": [
      "동덕여자대"
    ]
  },
  {
    "name": "동명대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㄷㅁㄷㅎㄱ",
    "aliases": [
      "동명대"
    ]
  },
  {
    "name": "동서대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㄷㅅㄷㅎㄱ",
    "aliases": [
      "동서대"
    ]
  },
  {
    "name": "동신대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전남",
    "founding": "사립",
    "chosung": "ㄷㅅㄷㅎㄱ",
    "aliases": [
      "동신대"
    ]
  },
  {
    "name": "동아대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㄷㅇㄷㅎㄱ",
    "aliases": [
      "동아대"
    ]
  },
  {
    "name": "동양대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄷㅇㄷㅎㄱ",
    "aliases": [
      "동양대"
    ]
  },
  {
    "name": "동의대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㄷㅇㄷㅎㄱ",
    "aliases": [
      "동의대"
    ]
  },
  {
    "name": "루터대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄹㅌㄷㅎㄱ",
    "aliases": [
      "루터대"
    ]
  },
  {
    "name": "명지대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅁㅈㄷㅎㄱ",
    "aliases": [
      "명지대"
    ]
  },
  {
    "name": "목원대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㅁㅇㄷㅎㄱ",
    "aliases": [
      "목원대"
    ]
  },
  {
    "name": "목포가톨릭대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전남",
    "founding": "사립",
    "chosung": "ㅁㅍㄱㅌㄹㄷㅎㄱ",
    "aliases": [
      "목포가톨릭대"
    ]
  },
  {
    "name": "국립목포대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전남",
    "founding": "국립",
    "chosung": "ㄱㄹㅁㅍㄷㅎㄱ",
    "aliases": [
      "국립목포대",
      "목포대학교",
      "목포대"
    ]
  },
  {
    "name": "국립목포해양대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전남",
    "founding": "국립",
    "chosung": "ㄱㄹㅁㅍㅎㅇㄷㅎㄱ",
    "aliases": [
      "국립목포해양대",
      "목포해양대학교",
      "목포해양대"
    ]
  },
  {
    "name": "배재대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㅂㅈㄷㅎㄱ",
    "aliases": [
      "배재대"
    ]
  },
  {
    "name": "백석대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㅂㅅㄷㅎㄱ",
    "aliases": [
      "백석대"
    ]
  },
  {
    "name": "국립부경대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "부산",
    "founding": "국립",
    "chosung": "ㄱㄹㅂㄱㄷㅎㄱ",
    "aliases": [
      "국립부경대",
      "부경대학교",
      "부경대"
    ]
  },
  {
    "name": "부산가톨릭대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㅂㅅㄱㅌㄹㄷㅎㄱ",
    "aliases": [
      "부산가톨릭대"
    ]
  },
  {
    "name": "부산대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "부산",
    "founding": "국립",
    "chosung": "ㅂㅅㄷㅎㄱ",
    "aliases": [
      "부산대"
    ]
  },
  {
    "name": "부산외국어대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㅂㅅㅇㄱㅇㄷㅎㄱ",
    "aliases": [
      "부산외국어대"
    ]
  },
  {
    "name": "부산장신대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경남",
    "founding": "사립",
    "chosung": "ㅂㅅㅈㅅㄷㅎㄱ",
    "aliases": [
      "부산장신대"
    ]
  },
  {
    "name": "삼육대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㄷㅎㄱ",
    "aliases": [
      "삼육대"
    ]
  },
  {
    "name": "상명대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅁㄷㅎㄱ",
    "aliases": [
      "상명대"
    ]
  },
  {
    "name": "상지대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "강원",
    "founding": "사립",
    "chosung": "ㅅㅈㄷㅎㄱ",
    "aliases": [
      "상지대"
    ]
  },
  {
    "name": "서강대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㄱㄷㅎㄱ",
    "aliases": [
      "서강대"
    ]
  },
  {
    "name": "서경대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㄱㄷㅎㄱ",
    "aliases": [
      "서경대"
    ]
  },
  {
    "name": "서울과학기술대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "국립",
    "chosung": "ㅅㅇㄱㅎㄱㅅㄷㅎㄱ",
    "aliases": [
      "서울과기대",
      "과기대",
      "서울과학기술대"
    ]
  },
  {
    "name": "서울기독대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㄱㄷㄷㅎㄱ",
    "aliases": [
      "서울기독대"
    ]
  },
  {
    "name": "서울대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "국립대법인",
    "chosung": "ㅅㅇㄷㅎㄱ",
    "aliases": [
      "서울대",
      "설대"
    ]
  },
  {
    "name": "서울시립대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "공립",
    "chosung": "ㅅㅇㅅㄹㄷㅎㄱ",
    "aliases": [
      "서울시립대",
      "시립대"
    ]
  },
  {
    "name": "서울신학대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㅇㅅㅎㄷㅎㄱ",
    "aliases": [
      "서울신학대"
    ]
  },
  {
    "name": "서울여자대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㅇㅈㄷㅎㄱ",
    "aliases": [
      "서울여자대"
    ]
  },
  {
    "name": "서울장신대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㅇㅈㅅㄷㅎㄱ",
    "aliases": [
      "서울장신대"
    ]
  },
  {
    "name": "서울한영대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㅎㅇㄷㅎㄱ",
    "aliases": [
      "서울한영대"
    ]
  },
  {
    "name": "서원대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충북",
    "founding": "사립",
    "chosung": "ㅅㅇㄷㅎㄱ",
    "aliases": [
      "서원대"
    ]
  },
  {
    "name": "선문대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㅅㅁㄷㅎㄱ",
    "aliases": [
      "선문대"
    ]
  },
  {
    "name": "성결대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㄱㄷㅎㄱ",
    "aliases": [
      "성결대"
    ]
  },
  {
    "name": "성공회대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㄱㅎㄷㅎㄱ",
    "aliases": [
      "성공회대"
    ]
  },
  {
    "name": "성균관대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㄱㄱㄷㅎㄱ",
    "aliases": [
      "성대",
      "성균관대"
    ]
  },
  {
    "name": "성신여자대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅅㅇㅈㄷㅎㄱ",
    "aliases": [
      "성신여자대"
    ]
  },
  {
    "name": "세명대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충북",
    "founding": "사립",
    "chosung": "ㅅㅁㄷㅎㄱ",
    "aliases": [
      "세명대"
    ]
  },
  {
    "name": "세종대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅈㄷㅎㄱ",
    "aliases": [
      "세종대"
    ]
  },
  {
    "name": "세한대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전남",
    "founding": "사립",
    "chosung": "ㅅㅎㄷㅎㄱ",
    "aliases": [
      "세한대"
    ]
  },
  {
    "name": "송원대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㅅㅇㄷㅎㄱ",
    "aliases": [
      "송원대"
    ]
  },
  {
    "name": "수원가톨릭대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㅇㄱㅌㄹㄷㅎㄱ",
    "aliases": [
      "수원가톨릭대"
    ]
  },
  {
    "name": "수원대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㅇㄷㅎㄱ",
    "aliases": [
      "수원대"
    ]
  },
  {
    "name": "숙명여자대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅁㅇㅈㄷㅎㄱ",
    "aliases": [
      "숙명여대",
      "숙대",
      "숙명여자대"
    ]
  },
  {
    "name": "국립순천대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전남",
    "founding": "국립",
    "chosung": "ㄱㄹㅅㅊㄷㅎㄱ",
    "aliases": [
      "국립순천대",
      "순천대학교",
      "순천대"
    ]
  },
  {
    "name": "순천향대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㅅㅊㅎㄷㅎㄱ",
    "aliases": [
      "순천향대"
    ]
  },
  {
    "name": "숭실대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅅㄷㅎㄱ",
    "aliases": [
      "숭실대"
    ]
  },
  {
    "name": "화성의과학대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅎㅅㅇㄱㅎㄷㅎㄱ",
    "aliases": [
      "화성의과학대"
    ]
  },
  {
    "name": "신라대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㅅㄹㄷㅎㄱ",
    "aliases": [
      "신라대"
    ]
  },
  {
    "name": "신한대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㅎㄷㅎㄱ",
    "aliases": [
      "신한대"
    ]
  },
  {
    "name": "아신대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅇㅅㄷㅎㄱ",
    "aliases": [
      "아신대"
    ]
  },
  {
    "name": "아주대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅇㅈㄷㅎㄱ",
    "aliases": [
      "아주대"
    ]
  },
  {
    "name": "국립경국대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "국립",
    "chosung": "ㄱㄹㄱㄱㄷㅎㄱ",
    "aliases": [
      "국립경국대",
      "경국대학교",
      "경국대"
    ]
  },
  {
    "name": "안양대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅇㅇㄷㅎㄱ",
    "aliases": [
      "안양대"
    ]
  },
  {
    "name": "연세대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅇㅅㄷㅎㄱ",
    "aliases": [
      "연대",
      "연세대"
    ]
  },
  {
    "name": "연세대학교(미래)",
    "campus": "분교",
    "category": "대학",
    "type": "대학교",
    "region": "강원",
    "founding": "사립",
    "chosung": "ㅇㅅㄷㅎㄱ(ㅁㄹ)",
    "aliases": []
  },
  {
    "name": "영남대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅇㄴㄷㅎㄱ",
    "aliases": [
      "영남대"
    ]
  },
  {
    "name": "영남신학대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅇㄴㅅㅎㄷㅎㄱ",
    "aliases": [
      "영남신학대"
    ]
  },
  {
    "name": "영산대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경남",
    "founding": "사립",
    "chosung": "ㅇㅅㄷㅎㄱ",
    "aliases": [
      "영산대"
    ]
  },
  {
    "name": "영산선학대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전남",
    "founding": "사립",
    "chosung": "ㅇㅅㅅㅎㄷㅎㄱ",
    "aliases": [
      "영산선학대"
    ]
  },
  {
    "name": "예수대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㅇㅅㄷㅎㄱ",
    "aliases": [
      "예수대"
    ]
  },
  {
    "name": "예원예술대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㅇㅇㅇㅅㄷㅎㄱ",
    "aliases": [
      "예원예술대"
    ]
  },
  {
    "name": "용인대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅇㅇㄷㅎㄱ",
    "aliases": [
      "용인대"
    ]
  },
  {
    "name": "우석대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㅇㅅㄷㅎㄱ",
    "aliases": [
      "우석대"
    ]
  },
  {
    "name": "우송대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㅇㅅㄷㅎㄱ",
    "aliases": [
      "우송대"
    ]
  },
  {
    "name": "울산과학기술원",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "울산",
    "founding": "특별법법인",
    "chosung": "ㅇㅅㄱㅎㄱㅅㅇ",
    "aliases": [
      "유니스트",
      "UNIST",
      "ㅇㄴㅅㅌ"
    ]
  },
  {
    "name": "울산대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "울산",
    "founding": "사립",
    "chosung": "ㅇㅅㄷㅎㄱ",
    "aliases": [
      "울산대"
    ]
  },
  {
    "name": "원광대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㅇㄱㄷㅎㄱ",
    "aliases": [
      "원광대"
    ]
  },
  {
    "name": "위덕대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅇㄷㄷㅎㄱ",
    "aliases": [
      "위덕대"
    ]
  },
  {
    "name": "유원대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충북",
    "founding": "사립",
    "chosung": "ㅇㅇㄷㅎㄱ",
    "aliases": [
      "유원대"
    ]
  },
  {
    "name": "을지대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㅇㅈㄷㅎㄱ",
    "aliases": [
      "을지대"
    ]
  },
  {
    "name": "이화여자대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅇㅎㅇㅈㄷㅎㄱ",
    "aliases": [
      "이화여대",
      "이대",
      "이화여자대"
    ]
  },
  {
    "name": "인제대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경남",
    "founding": "사립",
    "chosung": "ㅇㅈㄷㅎㄱ",
    "aliases": [
      "인제대"
    ]
  },
  {
    "name": "인천가톨릭대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "인천",
    "founding": "사립",
    "chosung": "ㅇㅊㄱㅌㄹㄷㅎㄱ",
    "aliases": [
      "인천가톨릭대"
    ]
  },
  {
    "name": "인천대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "인천",
    "founding": "국립대법인",
    "chosung": "ㅇㅊㄷㅎㄱ",
    "aliases": [
      "인천대"
    ]
  },
  {
    "name": "인하대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "인천",
    "founding": "사립",
    "chosung": "ㅇㅎㄷㅎㄱ",
    "aliases": [
      "인하대"
    ]
  },
  {
    "name": "장로회신학대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅈㄹㅎㅅㅎㄷㅎㄱ",
    "aliases": [
      "장로회신학대"
    ]
  },
  {
    "name": "전남대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "광주",
    "founding": "국립",
    "chosung": "ㅈㄴㄷㅎㄱ",
    "aliases": [
      "전남대"
    ]
  },
  {
    "name": "전북대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전북",
    "founding": "국립",
    "chosung": "ㅈㅂㄷㅎㄱ",
    "aliases": [
      "전북대"
    ]
  },
  {
    "name": "전주대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㅈㅈㄷㅎㄱ",
    "aliases": [
      "전주대"
    ]
  },
  {
    "name": "제주국제대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "제주",
    "founding": "사립",
    "chosung": "ㅈㅈㄱㅈㄷㅎㄱ",
    "aliases": [
      "제주국제대"
    ]
  },
  {
    "name": "제주대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "제주",
    "founding": "국립",
    "chosung": "ㅈㅈㄷㅎㄱ",
    "aliases": [
      "제주대"
    ]
  },
  {
    "name": "조선대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㅈㅅㄷㅎㄱ",
    "aliases": [
      "조선대"
    ]
  },
  {
    "name": "중부대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㅈㅂㄷㅎㄱ",
    "aliases": [
      "중부대"
    ]
  },
  {
    "name": "중앙대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅈㅇㄷㅎㄱ",
    "aliases": [
      "중앙대",
      "중대"
    ]
  },
  {
    "name": "중앙승가대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅈㅇㅅㄱㄷㅎㄱ",
    "aliases": [
      "중앙승가대"
    ]
  },
  {
    "name": "중원대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충북",
    "founding": "사립",
    "chosung": "ㅈㅇㄷㅎㄱ",
    "aliases": [
      "중원대"
    ]
  },
  {
    "name": "차의과학대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅊㅇㄱㅎㄷㅎㄱ",
    "aliases": [
      "차의과학대"
    ]
  },
  {
    "name": "창신대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경남",
    "founding": "사립",
    "chosung": "ㅊㅅㄷㅎㄱ",
    "aliases": [
      "창신대"
    ]
  },
  {
    "name": "국립창원대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경남",
    "founding": "국립",
    "chosung": "ㄱㄹㅊㅇㄷㅎㄱ",
    "aliases": [
      "국립창원대",
      "창원대학교",
      "창원대"
    ]
  },
  {
    "name": "청주대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충북",
    "founding": "사립",
    "chosung": "ㅊㅈㄷㅎㄱ",
    "aliases": [
      "청주대"
    ]
  },
  {
    "name": "초당대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전남",
    "founding": "사립",
    "chosung": "ㅊㄷㄷㅎㄱ",
    "aliases": [
      "초당대"
    ]
  },
  {
    "name": "총신대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅊㅅㄷㅎㄱ",
    "aliases": [
      "총신대"
    ]
  },
  {
    "name": "추계예술대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅊㄱㅇㅅㄷㅎㄱ",
    "aliases": [
      "추계예술대"
    ]
  },
  {
    "name": "충남대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "대전",
    "founding": "국립",
    "chosung": "ㅊㄴㄷㅎㄱ",
    "aliases": [
      "충남대"
    ]
  },
  {
    "name": "충북대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충북",
    "founding": "국립",
    "chosung": "ㅊㅂㄷㅎㄱ",
    "aliases": [
      "충북대"
    ]
  },
  {
    "name": "칼빈대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅋㅂㄷㅎㄱ",
    "aliases": [
      "칼빈대"
    ]
  },
  {
    "name": "강서대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄱㅅㄷㅎㄱ",
    "aliases": [
      "강서대"
    ]
  },
  {
    "name": "평택대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅍㅌㄷㅎㄱ",
    "aliases": [
      "평택대"
    ]
  },
  {
    "name": "포항공과대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅍㅎㄱㄱㄷㅎㄱ",
    "aliases": [
      "포항공대",
      "포스텍",
      "POSTECH",
      "ㅍㅅㅌ",
      "포항공과대"
    ]
  },
  {
    "name": "한경국립대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "국립",
    "chosung": "ㅎㄱㄱㄹㄷㅎㄱ",
    "aliases": [
      "한경국립대"
    ]
  },
  {
    "name": "한국공학대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅎㄱㄱㅎㄷㅎㄱ",
    "aliases": [
      "한국공학대"
    ]
  },
  {
    "name": "한국과학기술원",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "대전",
    "founding": "특별법법인",
    "chosung": "ㅎㄱㄱㅎㄱㅅㅇ",
    "aliases": [
      "카이스트",
      "KAIST",
      "ㅋㅇㅅㅌ"
    ]
  },
  {
    "name": "한국교원대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충북",
    "founding": "국립",
    "chosung": "ㅎㄱㄱㅇㄷㅎㄱ",
    "aliases": [
      "교원대",
      "한국교원대"
    ]
  },
  {
    "name": "국립한국교통대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충북",
    "founding": "국립",
    "chosung": "ㄱㄹㅎㄱㄱㅌㄷㅎㄱ",
    "aliases": [
      "국립한국교통대",
      "한국교통대학교",
      "한국교통대"
    ]
  },
  {
    "name": "한국기술교육대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㅎㄱㄱㅅㄱㅇㄷㅎㄱ",
    "aliases": [
      "한국기술교육대"
    ]
  },
  {
    "name": "한국성서대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅎㄱㅅㅅㄷㅎㄱ",
    "aliases": [
      "한국성서대"
    ]
  },
  {
    "name": "한국에너지공과대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전남",
    "founding": "특별법법인",
    "chosung": "ㅎㄱㅇㄴㅈㄱㄱㄷㅎㄱ",
    "aliases": [
      "켄텍",
      "KENTECH",
      "ㅋㅌ",
      "한국에너지공과대"
    ]
  },
  {
    "name": "한국외국어대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅎㄱㅇㄱㅇㄷㅎㄱ",
    "aliases": [
      "한국외대",
      "외대",
      "한국외국어대"
    ]
  },
  {
    "name": "한국전통문화대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충남",
    "founding": "특별법국립",
    "chosung": "ㅎㄱㅈㅌㅁㅎㄷㅎㄱ",
    "aliases": [
      "전통문화대",
      "한국전통문화대"
    ]
  },
  {
    "name": "한국체육대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "국립",
    "chosung": "ㅎㄱㅊㅇㄷㅎㄱ",
    "aliases": [
      "한국체육대"
    ]
  },
  {
    "name": "한국침례신학대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㅎㄱㅊㄹㅅㅎㄷㅎㄱ",
    "aliases": [
      "한국침례신학대"
    ]
  },
  {
    "name": "한국항공대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅎㄱㅎㄱㄷㅎㄱ",
    "aliases": [
      "항공대",
      "한국항공대"
    ]
  },
  {
    "name": "국립한국해양대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "부산",
    "founding": "국립",
    "chosung": "ㄱㄹㅎㄱㅎㅇㄷㅎㄱ",
    "aliases": [
      "국립한국해양대",
      "한국해양대학교",
      "한국해양대"
    ]
  },
  {
    "name": "한남대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㅎㄴㄷㅎㄱ",
    "aliases": [
      "한남대"
    ]
  },
  {
    "name": "한동대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅎㄷㄷㅎㄱ",
    "aliases": [
      "한동대"
    ]
  },
  {
    "name": "한라대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "강원",
    "founding": "사립",
    "chosung": "ㅎㄹㄷㅎㄱ",
    "aliases": [
      "한라대"
    ]
  },
  {
    "name": "한림대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "강원",
    "founding": "사립",
    "chosung": "ㅎㄹㄷㅎㄱ",
    "aliases": [
      "한림대"
    ]
  },
  {
    "name": "국립한밭대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "대전",
    "founding": "국립",
    "chosung": "ㄱㄹㅎㅂㄷㅎㄱ",
    "aliases": [
      "국립한밭대",
      "한밭대학교",
      "한밭대"
    ]
  },
  {
    "name": "한서대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㅎㅅㄷㅎㄱ",
    "aliases": [
      "한서대"
    ]
  },
  {
    "name": "한성대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅎㅅㄷㅎㄱ",
    "aliases": [
      "한성대"
    ]
  },
  {
    "name": "한세대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅎㅅㄷㅎㄱ",
    "aliases": [
      "한세대"
    ]
  },
  {
    "name": "한신대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅎㅅㄷㅎㄱ",
    "aliases": [
      "한신대"
    ]
  },
  {
    "name": "한양대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅎㅇㄷㅎㄱ",
    "aliases": [
      "한양대",
      "한대"
    ]
  },
  {
    "name": "한양대학교(ERICA)",
    "campus": "분교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅎㅇㄷㅎㄱ(ERICA)",
    "aliases": []
  },
  {
    "name": "한일장신대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㅎㅇㅈㅅㄷㅎㄱ",
    "aliases": [
      "한일장신대"
    ]
  },
  {
    "name": "협성대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅎㅅㄷㅎㄱ",
    "aliases": [
      "협성대"
    ]
  },
  {
    "name": "호남대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㅎㄴㄷㅎㄱ",
    "aliases": [
      "호남대"
    ]
  },
  {
    "name": "호남신학대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㅎㄴㅅㅎㄷㅎㄱ",
    "aliases": [
      "호남신학대"
    ]
  },
  {
    "name": "호서대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㅎㅅㄷㅎㄱ",
    "aliases": [
      "호서대"
    ]
  },
  {
    "name": "홍익대학교",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅎㅇㄷㅎㄱ",
    "aliases": [
      "홍익대",
      "홍대"
    ]
  },
  {
    "name": "경인교육대학교",
    "campus": "본교",
    "category": "대학",
    "type": "교육대학",
    "region": "인천",
    "founding": "국립",
    "chosung": "ㄱㅇㄱㅇㄷㅎㄱ",
    "aliases": [
      "경인교육대"
    ]
  },
  {
    "name": "공주교육대학교",
    "campus": "본교",
    "category": "대학",
    "type": "교육대학",
    "region": "충남",
    "founding": "국립",
    "chosung": "ㄱㅈㄱㅇㄷㅎㄱ",
    "aliases": [
      "공주교육대"
    ]
  },
  {
    "name": "광주교육대학교",
    "campus": "본교",
    "category": "대학",
    "type": "교육대학",
    "region": "광주",
    "founding": "국립",
    "chosung": "ㄱㅈㄱㅇㄷㅎㄱ",
    "aliases": [
      "광주교육대"
    ]
  },
  {
    "name": "대구교육대학교",
    "campus": "본교",
    "category": "대학",
    "type": "교육대학",
    "region": "대구",
    "founding": "국립",
    "chosung": "ㄷㄱㄱㅇㄷㅎㄱ",
    "aliases": [
      "대구교육대"
    ]
  },
  {
    "name": "부산교육대학교",
    "campus": "본교",
    "category": "대학",
    "type": "교육대학",
    "region": "부산",
    "founding": "국립",
    "chosung": "ㅂㅅㄱㅇㄷㅎㄱ",
    "aliases": [
      "부산교육대"
    ]
  },
  {
    "name": "서울교육대학교",
    "campus": "본교",
    "category": "대학",
    "type": "교육대학",
    "region": "서울",
    "founding": "국립",
    "chosung": "ㅅㅇㄱㅇㄷㅎㄱ",
    "aliases": [
      "서울교육대"
    ]
  },
  {
    "name": "전주교육대학교",
    "campus": "본교",
    "category": "대학",
    "type": "교육대학",
    "region": "전북",
    "founding": "국립",
    "chosung": "ㅈㅈㄱㅇㄷㅎㄱ",
    "aliases": [
      "전주교육대"
    ]
  },
  {
    "name": "진주교육대학교",
    "campus": "본교",
    "category": "대학",
    "type": "교육대학",
    "region": "경남",
    "founding": "국립",
    "chosung": "ㅈㅈㄱㅇㄷㅎㄱ",
    "aliases": [
      "진주교육대"
    ]
  },
  {
    "name": "청주교육대학교",
    "campus": "본교",
    "category": "대학",
    "type": "교육대학",
    "region": "충북",
    "founding": "국립",
    "chosung": "ㅊㅈㄱㅇㄷㅎㄱ",
    "aliases": [
      "청주교육대"
    ]
  },
  {
    "name": "춘천교육대학교",
    "campus": "본교",
    "category": "대학",
    "type": "교육대학",
    "region": "강원",
    "founding": "국립",
    "chosung": "ㅊㅊㄱㅇㄷㅎㄱ",
    "aliases": [
      "춘천교육대"
    ]
  },
  {
    "name": "청운대학교",
    "campus": "본교",
    "category": "대학",
    "type": "산업대학",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㅊㅇㄷㅎㄱ",
    "aliases": [
      "청운대"
    ]
  },
  {
    "name": "호원대학교",
    "campus": "본교",
    "category": "대학",
    "type": "산업대학",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㅎㅇㄷㅎㄱ",
    "aliases": [
      "호원대"
    ]
  },
  {
    "name": "정석대학",
    "campus": "본교",
    "category": "대학",
    "type": "기술대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅈㅅㄷㅎ",
    "aliases": []
  },
  {
    "name": "순복음총회신학교",
    "campus": "본교",
    "category": "대학",
    "type": "각종학교(대학)",
    "region": "충북",
    "founding": "사립",
    "chosung": "ㅅㅂㅇㅊㅎㅅㅎㄱ",
    "aliases": []
  },
  {
    "name": "한국예술종합학교",
    "campus": "본교",
    "category": "대학",
    "type": "각종학교(대학)",
    "region": "서울",
    "founding": "특별법국립",
    "chosung": "ㅎㄱㅇㅅㅈㅎㅎㄱ",
    "aliases": [
      "한예종",
      "ㅎㅇㅈ"
    ]
  },
  {
    "name": "한국방송통신대학교",
    "campus": "본교",
    "category": "대학",
    "type": "방송통신대학",
    "region": "서울",
    "founding": "국립",
    "chosung": "ㅎㄱㅂㅅㅌㅅㄷㅎㄱ",
    "aliases": [
      "한국방송통신대"
    ]
  },
  {
    "name": "건양사이버대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㄱㅇㅅㅇㅂㄷㅎㄱ",
    "aliases": [
      "건양사이버대"
    ]
  },
  {
    "name": "경희사이버대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄱㅎㅅㅇㅂㄷㅎㄱ",
    "aliases": [
      "경희사이버대"
    ]
  },
  {
    "name": "고려사이버대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄱㄹㅅㅇㅂㄷㅎㄱ",
    "aliases": [
      "고려사이버대"
    ]
  },
  {
    "name": "국제사이버대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄱㅈㅅㅇㅂㄷㅎㄱ",
    "aliases": [
      "국제사이버대"
    ]
  },
  {
    "name": "글로벌사이버대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㄱㄹㅂㅅㅇㅂㄷㅎㄱ",
    "aliases": [
      "글로벌사이버대"
    ]
  },
  {
    "name": "대구사이버대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄷㄱㅅㅇㅂㄷㅎㄱ",
    "aliases": [
      "대구사이버대"
    ]
  },
  {
    "name": "디지털서울문화예술대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄷㅈㅌㅅㅇㅁㅎㅇㅅㄷㅎㄱ",
    "aliases": [
      "디지털서울문화예술대"
    ]
  },
  {
    "name": "부산디지털대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㅂㅅㄷㅈㅌㄷㅎㄱ",
    "aliases": [
      "부산디지털대"
    ]
  },
  {
    "name": "사이버한국외국어대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㅂㅎㄱㅇㄱㅇㄷㅎㄱ",
    "aliases": [
      "사이버한국외국어대"
    ]
  },
  {
    "name": "서울디지털대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㄷㅈㅌㄷㅎㄱ",
    "aliases": [
      "서울디지털대"
    ]
  },
  {
    "name": "서울사이버대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㅅㅇㅂㄷㅎㄱ",
    "aliases": [
      "서울사이버대"
    ]
  },
  {
    "name": "세종사이버대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅈㅅㅇㅂㄷㅎㄱ",
    "aliases": [
      "세종사이버대"
    ]
  },
  {
    "name": "숭실사이버대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅅㅅㅇㅂㄷㅎㄱ",
    "aliases": [
      "숭실사이버대"
    ]
  },
  {
    "name": "원광디지털대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㅇㄱㄷㅈㅌㄷㅎㄱ",
    "aliases": [
      "원광디지털대"
    ]
  },
  {
    "name": "한국열린사이버대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅎㄱㅇㄹㅅㅇㅂㄷㅎㄱ",
    "aliases": [
      "한국열린사이버대"
    ]
  },
  {
    "name": "한양사이버대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅎㅇㅅㅇㅂㄷㅎㄱ",
    "aliases": [
      "한양사이버대"
    ]
  },
  {
    "name": "화신사이버대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㅎㅅㅅㅇㅂㄷㅎㄱ",
    "aliases": [
      "화신사이버대"
    ]
  },
  {
    "name": "ICT폴리텍대학",
    "campus": "본교",
    "category": "전문대학",
    "type": "기능대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ICTㅍㄹㅌㄷㅎ",
    "aliases": []
  },
  {
    "name": "한국폴리텍 I 대학",
    "campus": "본교",
    "category": "전문대학",
    "type": "기능대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅎㄱㅍㄹㅌ I ㄷㅎ",
    "aliases": []
  },
  {
    "name": "한국폴리텍 II 대학",
    "campus": "본교",
    "category": "전문대학",
    "type": "기능대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅎㄱㅍㄹㅌ II ㄷㅎ",
    "aliases": []
  },
  {
    "name": "한국폴리텍 III 대학",
    "campus": "본교",
    "category": "전문대학",
    "type": "기능대학",
    "region": "강원",
    "founding": "사립",
    "chosung": "ㅎㄱㅍㄹㅌ III ㄷㅎ",
    "aliases": []
  },
  {
    "name": "한국폴리텍 IV 대학",
    "campus": "본교",
    "category": "전문대학",
    "type": "기능대학",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㅎㄱㅍㄹㅌ IV ㄷㅎ",
    "aliases": []
  },
  {
    "name": "한국폴리텍 V 대학",
    "campus": "본교",
    "category": "전문대학",
    "type": "기능대학",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㅎㄱㅍㄹㅌ V ㄷㅎ",
    "aliases": []
  },
  {
    "name": "한국폴리텍 VI 대학",
    "campus": "본교",
    "category": "전문대학",
    "type": "기능대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅎㄱㅍㄹㅌ VI ㄷㅎ",
    "aliases": []
  },
  {
    "name": "한국폴리텍 VII 대학",
    "campus": "본교",
    "category": "전문대학",
    "type": "기능대학",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㅎㄱㅍㄹㅌ VII ㄷㅎ",
    "aliases": []
  },
  {
    "name": "한국폴리텍 특성화대학",
    "campus": "본교",
    "category": "전문대학",
    "type": "기능대학",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㅎㄱㅍㄹㅌ ㅌㅅㅎㄷㅎ",
    "aliases": []
  },
  {
    "name": "강동대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "충북",
    "founding": "사립",
    "chosung": "ㄱㄷㄷㅎㄱ",
    "aliases": [
      "강동대"
    ]
  },
  {
    "name": "경기과학기술대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄱㄱㄱㅎㄱㅅㄷㅎㄱ",
    "aliases": [
      "경기과학기술대"
    ]
  },
  {
    "name": "경북과학대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄱㅂㄱㅎㄷㅎㄱ",
    "aliases": [
      "경북과학대"
    ]
  },
  {
    "name": "경북보건대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄱㅂㅂㄱㄷㅎㄱ",
    "aliases": [
      "경북보건대"
    ]
  },
  {
    "name": "계명문화대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "대구",
    "founding": "사립",
    "chosung": "ㄱㅁㅁㅎㄷㅎㄱ",
    "aliases": [
      "계명문화대"
    ]
  },
  {
    "name": "계원예술대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄱㅇㅇㅅㄷㅎㄱ",
    "aliases": [
      "계원예술대"
    ]
  },
  {
    "name": "구미대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄱㅁㄷㅎㄱ",
    "aliases": [
      "구미대"
    ]
  },
  {
    "name": "국제대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄱㅈㄷㅎㄱ",
    "aliases": [
      "국제대"
    ]
  },
  {
    "name": "대경대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄷㄱㄷㅎㄱ",
    "aliases": [
      "대경대"
    ]
  },
  {
    "name": "대구공업대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "대구",
    "founding": "사립",
    "chosung": "ㄷㄱㄱㅇㄷㅎㄱ",
    "aliases": [
      "대구공업대"
    ]
  },
  {
    "name": "대구과학대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "대구",
    "founding": "사립",
    "chosung": "ㄷㄱㄱㅎㄷㅎㄱ",
    "aliases": [
      "대구과학대"
    ]
  },
  {
    "name": "대덕대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㄷㄷㄷㅎㄱ",
    "aliases": [
      "대덕대"
    ]
  },
  {
    "name": "대동대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㄷㄷㄷㅎㄱ",
    "aliases": [
      "대동대"
    ]
  },
  {
    "name": "대원대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "충북",
    "founding": "사립",
    "chosung": "ㄷㅇㄷㅎㄱ",
    "aliases": [
      "대원대"
    ]
  },
  {
    "name": "대전과학기술대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㄷㅈㄱㅎㄱㅅㄷㅎㄱ",
    "aliases": [
      "대전과학기술대"
    ]
  },
  {
    "name": "대전보건대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㄷㅈㅂㄱㄷㅎㄱ",
    "aliases": [
      "대전보건대"
    ]
  },
  {
    "name": "동강대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㄷㄱㄷㅎㄱ",
    "aliases": [
      "동강대"
    ]
  },
  {
    "name": "동서울대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄷㅅㅇㄷㅎㄱ",
    "aliases": [
      "동서울대"
    ]
  },
  {
    "name": "동원과학기술대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경남",
    "founding": "사립",
    "chosung": "ㄷㅇㄱㅎㄱㅅㄷㅎㄱ",
    "aliases": [
      "동원과학기술대"
    ]
  },
  {
    "name": "동의과학대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㄷㅇㄱㅎㄷㅎㄱ",
    "aliases": [
      "동의과학대"
    ]
  },
  {
    "name": "두원공과대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄷㅇㄱㄱㄷㅎㄱ",
    "aliases": [
      "두원공과대"
    ]
  },
  {
    "name": "문경대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅁㄱㄷㅎㄱ",
    "aliases": [
      "문경대"
    ]
  },
  {
    "name": "백석문화대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㅂㅅㅁㅎㄷㅎㄱ",
    "aliases": [
      "백석문화대"
    ]
  },
  {
    "name": "백제예술대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㅂㅈㅇㅅㄷㅎㄱ",
    "aliases": [
      "백제예술대"
    ]
  },
  {
    "name": "부산경상대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㅂㅅㄱㅅㄷㅎㄱ",
    "aliases": [
      "부산경상대"
    ]
  },
  {
    "name": "부산과학기술대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㅂㅅㄱㅎㄱㅅㄷㅎㄱ",
    "aliases": [
      "부산과학기술대"
    ]
  },
  {
    "name": "부산여자대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㅂㅅㅇㅈㄷㅎㄱ",
    "aliases": [
      "부산여자대"
    ]
  },
  {
    "name": "부산예술대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㅂㅅㅇㅅㄷㅎㄱ",
    "aliases": [
      "부산예술대"
    ]
  },
  {
    "name": "부천대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅂㅊㄷㅎㄱ",
    "aliases": [
      "부천대"
    ]
  },
  {
    "name": "서일대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㄷㅎㄱ",
    "aliases": [
      "서일대"
    ]
  },
  {
    "name": "세경대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "강원",
    "founding": "사립",
    "chosung": "ㅅㄱㄷㅎㄱ",
    "aliases": [
      "세경대"
    ]
  },
  {
    "name": "송곡대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "강원",
    "founding": "사립",
    "chosung": "ㅅㄱㄷㅎㄱ",
    "aliases": [
      "송곡대"
    ]
  },
  {
    "name": "송호대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "강원",
    "founding": "사립",
    "chosung": "ㅅㅎㄷㅎㄱ",
    "aliases": [
      "송호대"
    ]
  },
  {
    "name": "수원여자대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㅇㅇㅈㄷㅎㄱ",
    "aliases": [
      "수원여자대"
    ]
  },
  {
    "name": "순천제일대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전남",
    "founding": "사립",
    "chosung": "ㅅㅊㅈㅇㄷㅎㄱ",
    "aliases": [
      "순천제일대"
    ]
  },
  {
    "name": "숭의여자대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㅇㅈㄷㅎㄱ",
    "aliases": [
      "숭의여자대"
    ]
  },
  {
    "name": "신구대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㄱㄷㅎㄱ",
    "aliases": [
      "신구대"
    ]
  },
  {
    "name": "신안산대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㅇㅅㄷㅎㄱ",
    "aliases": [
      "신안산대"
    ]
  },
  {
    "name": "아주자동차대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㅇㅈㅈㄷㅊㄷㅎㄱ",
    "aliases": [
      "아주자동차대"
    ]
  },
  {
    "name": "여주대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅇㅈㄷㅎㄱ",
    "aliases": [
      "여주대"
    ]
  },
  {
    "name": "연암대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㅇㅇㄷㅎㄱ",
    "aliases": [
      "연암대"
    ]
  },
  {
    "name": "영남외국어대학",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅇㄴㅇㄱㅇㄷㅎ",
    "aliases": []
  },
  {
    "name": "영남이공대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "대구",
    "founding": "사립",
    "chosung": "ㅇㄴㅇㄱㄷㅎㄱ",
    "aliases": [
      "영남이공대"
    ]
  },
  {
    "name": "영진전문대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "대구",
    "founding": "사립",
    "chosung": "ㅇㅈㅈㅁㄷㅎㄱ",
    "aliases": [
      "영진전문대"
    ]
  },
  {
    "name": "유한대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅇㅎㄷㅎㄱ",
    "aliases": [
      "유한대"
    ]
  },
  {
    "name": "인덕대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅇㄷㄷㅎㄱ",
    "aliases": [
      "인덕대"
    ]
  },
  {
    "name": "재능대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "인천",
    "founding": "사립",
    "chosung": "ㅈㄴㄷㅎㄱ",
    "aliases": [
      "재능대"
    ]
  },
  {
    "name": "구)인천재능대학교('24 변경)",
    "campus": "본교",
    "category": "대학",
    "type": "대학교",
    "region": "",
    "founding": "",
    "chosung": "ㄱ)ㅇㅊㅈㄴㄷㅎㄱ('24 ㅂㄱ)",
    "aliases": []
  },
  {
    "name": "장안대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅈㅇㄷㅎㄱ",
    "aliases": [
      "장안대"
    ]
  },
  {
    "name": "전남과학대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전남",
    "founding": "사립",
    "chosung": "ㅈㄴㄱㅎㄷㅎㄱ",
    "aliases": [
      "전남과학대"
    ]
  },
  {
    "name": "전북과학대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㅈㅂㄱㅎㄷㅎㄱ",
    "aliases": [
      "전북과학대"
    ]
  },
  {
    "name": "전주비전대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㅈㅈㅂㅈㄷㅎㄱ",
    "aliases": [
      "전주비전대"
    ]
  },
  {
    "name": "제주관광대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "제주",
    "founding": "사립",
    "chosung": "ㅈㅈㄱㄱㄷㅎㄱ",
    "aliases": [
      "제주관광대"
    ]
  },
  {
    "name": "조선이공대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㅈㅅㅇㄱㄷㅎㄱ",
    "aliases": [
      "조선이공대"
    ]
  },
  {
    "name": "충북도립대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "충북",
    "founding": "공립",
    "chosung": "ㅊㅂㄷㄹㄷㅎㄱ",
    "aliases": [
      "충북도립대"
    ]
  },
  {
    "name": "충북보건과학대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "충북",
    "founding": "사립",
    "chosung": "ㅊㅂㅂㄱㄱㅎㄷㅎㄱ",
    "aliases": [
      "충북보건과학대"
    ]
  },
  {
    "name": "충청대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "충북",
    "founding": "사립",
    "chosung": "ㅊㅊㄷㅎㄱ",
    "aliases": [
      "충청대"
    ]
  },
  {
    "name": "한국관광대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅎㄱㄱㄱㄷㅎㄱ",
    "aliases": [
      "한국관광대"
    ]
  },
  {
    "name": "한국승강기대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경남",
    "founding": "사립",
    "chosung": "ㅎㄱㅅㄱㄱㄷㅎㄱ",
    "aliases": [
      "한국승강기대"
    ]
  },
  {
    "name": "한국영상대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "세종",
    "founding": "사립",
    "chosung": "ㅎㄱㅇㅅㄷㅎㄱ",
    "aliases": [
      "한국영상대"
    ]
  },
  {
    "name": "한양여자대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅎㅇㅇㅈㄷㅎㄱ",
    "aliases": [
      "한양여자대"
    ]
  },
  {
    "name": "한영대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전남",
    "founding": "사립",
    "chosung": "ㅎㅇㄷㅎㄱ",
    "aliases": [
      "한영대"
    ]
  },
  {
    "name": "호산대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅎㅅㄷㅎㄱ",
    "aliases": [
      "호산대"
    ]
  },
  {
    "name": "가톨릭상지대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄱㅌㄹㅅㅈㄷㅎㄱ",
    "aliases": [
      "가톨릭상지대"
    ]
  },
  {
    "name": "강릉영동대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "강원",
    "founding": "사립",
    "chosung": "ㄱㄹㅇㄷㄷㅎㄱ",
    "aliases": [
      "강릉영동대"
    ]
  },
  {
    "name": "강원도립대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "강원",
    "founding": "공립",
    "chosung": "ㄱㅇㄷㄹㄷㅎㄱ",
    "aliases": [
      "강원도립대"
    ]
  },
  {
    "name": "거제대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경남",
    "founding": "사립",
    "chosung": "ㄱㅈㄷㅎㄱ",
    "aliases": [
      "거제대"
    ]
  },
  {
    "name": "경남정보대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㄱㄴㅈㅂㄷㅎㄱ",
    "aliases": [
      "경남정보대"
    ]
  },
  {
    "name": "경민대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄱㅁㄷㅎㄱ",
    "aliases": [
      "경민대"
    ]
  },
  {
    "name": "경복대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄱㅂㄷㅎㄱ",
    "aliases": [
      "경복대"
    ]
  },
  {
    "name": "경북전문대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄱㅂㅈㅁㄷㅎㄱ",
    "aliases": [
      "경북전문대"
    ]
  },
  {
    "name": "경인여자대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "인천",
    "founding": "사립",
    "chosung": "ㄱㅇㅇㅈㄷㅎㄱ",
    "aliases": [
      "경인여자대"
    ]
  },
  {
    "name": "나주대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전남",
    "founding": "사립",
    "chosung": "ㄴㅈㄷㅎㄱ",
    "aliases": [
      "나주대"
    ]
  },
  {
    "name": "광양보건대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전남",
    "founding": "사립",
    "chosung": "ㄱㅇㅂㄱㄷㅎㄱ",
    "aliases": [
      "광양보건대"
    ]
  },
  {
    "name": "광주보건대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㄱㅈㅂㄱㄷㅎㄱ",
    "aliases": [
      "광주보건대"
    ]
  },
  {
    "name": "군장대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㄱㅈㄷㅎㄱ",
    "aliases": [
      "군장대"
    ]
  },
  {
    "name": "김포대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄱㅍㄷㅎㄱ",
    "aliases": [
      "김포대"
    ]
  },
  {
    "name": "김해대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경남",
    "founding": "사립",
    "chosung": "ㄱㅎㄷㅎㄱ",
    "aliases": [
      "김해대"
    ]
  },
  {
    "name": "농협대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄴㅎㄷㅎㄱ",
    "aliases": [
      "농협대"
    ]
  },
  {
    "name": "대구보건대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "대구",
    "founding": "사립",
    "chosung": "ㄷㄱㅂㄱㄷㅎㄱ",
    "aliases": [
      "대구보건대"
    ]
  },
  {
    "name": "대림대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄷㄹㄷㅎㄱ",
    "aliases": [
      "대림대"
    ]
  },
  {
    "name": "동남보건대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄷㄴㅂㄱㄷㅎㄱ",
    "aliases": [
      "동남보건대"
    ]
  },
  {
    "name": "동아방송예술대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄷㅇㅂㅅㅇㅅㄷㅎㄱ",
    "aliases": [
      "동아방송예술대"
    ]
  },
  {
    "name": "동아보건대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전남",
    "founding": "사립",
    "chosung": "ㄷㅇㅂㄱㄷㅎㄱ",
    "aliases": [
      "동아보건대"
    ]
  },
  {
    "name": "동양미래대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄷㅇㅁㄹㄷㅎㄱ",
    "aliases": [
      "동양미래대"
    ]
  },
  {
    "name": "동원대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄷㅇㄷㅎㄱ",
    "aliases": [
      "동원대"
    ]
  },
  {
    "name": "부산보건대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "부산",
    "founding": "사립",
    "chosung": "ㅂㅅㅂㄱㄷㅎㄱ",
    "aliases": [
      "부산보건대"
    ]
  },
  {
    "name": "마산대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경남",
    "founding": "사립",
    "chosung": "ㅁㅅㄷㅎㄱ",
    "aliases": [
      "마산대"
    ]
  },
  {
    "name": "명지전문대학",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅁㅈㅈㅁㄷㅎ",
    "aliases": []
  },
  {
    "name": "목포과학대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전남",
    "founding": "사립",
    "chosung": "ㅁㅍㄱㅎㄷㅎㄱ",
    "aliases": [
      "목포과학대"
    ]
  },
  {
    "name": "배화여자대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅂㅎㅇㅈㄷㅎㄱ",
    "aliases": [
      "배화여자대"
    ]
  },
  {
    "name": "삼육보건대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㅂㄱㄷㅎㄱ",
    "aliases": [
      "삼육보건대"
    ]
  },
  {
    "name": "서영대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㅅㅇㄷㅎㄱ",
    "aliases": [
      "서영대"
    ]
  },
  {
    "name": "서울예술대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㅇㅇㅅㄷㅎㄱ",
    "aliases": [
      "서울예술대"
    ]
  },
  {
    "name": "서정대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㅈㄷㅎㄱ",
    "aliases": [
      "서정대"
    ]
  },
  {
    "name": "선린대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅅㄹㄷㅎㄱ",
    "aliases": [
      "선린대"
    ]
  },
  {
    "name": "성운대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅅㅇㄷㅎㄱ",
    "aliases": [
      "성운대"
    ]
  },
  {
    "name": "수성대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "대구",
    "founding": "사립",
    "chosung": "ㅅㅅㄷㅎㄱ",
    "aliases": [
      "수성대"
    ]
  },
  {
    "name": "수원과학대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㅇㄱㅎㄷㅎㄱ",
    "aliases": [
      "수원과학대"
    ]
  },
  {
    "name": "신성대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㅅㅅㄷㅎㄱ",
    "aliases": [
      "신성대"
    ]
  },
  {
    "name": "안동과학대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅇㄷㄱㅎㄷㅎㄱ",
    "aliases": [
      "안동과학대"
    ]
  },
  {
    "name": "안산대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅇㅅㄷㅎㄱ",
    "aliases": [
      "안산대"
    ]
  },
  {
    "name": "연성대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅇㅅㄷㅎㄱ",
    "aliases": [
      "연성대"
    ]
  },
  {
    "name": "연암공과대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경남",
    "founding": "사립",
    "chosung": "ㅇㅇㄱㄱㄷㅎㄱ",
    "aliases": [
      "연암공과대"
    ]
  },
  {
    "name": "오산대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅇㅅㄷㅎㄱ",
    "aliases": [
      "오산대"
    ]
  },
  {
    "name": "용인예술과학대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅇㅇㅇㅅㄱㅎㄷㅎㄱ",
    "aliases": [
      "용인예술과학대"
    ]
  },
  {
    "name": "우송정보대학",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㅇㅅㅈㅂㄷㅎ",
    "aliases": []
  },
  {
    "name": "울산과학대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "울산",
    "founding": "사립",
    "chosung": "ㅇㅅㄱㅎㄷㅎㄱ",
    "aliases": [
      "울산과학대"
    ]
  },
  {
    "name": "웅지세무대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅇㅈㅅㅁㄷㅎㄱ",
    "aliases": [
      "웅지세무대"
    ]
  },
  {
    "name": "인하공업전문대학",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "인천",
    "founding": "사립",
    "chosung": "ㅇㅎㄱㅇㅈㅁㄷㅎ",
    "aliases": []
  },
  {
    "name": "전주기전대학",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㅈㅈㄱㅈㄷㅎ",
    "aliases": []
  },
  {
    "name": "제주한라대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "제주",
    "founding": "사립",
    "chosung": "ㅈㅈㅎㄹㄷㅎㄱ",
    "aliases": [
      "제주한라대"
    ]
  },
  {
    "name": "진주보건대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경남",
    "founding": "사립",
    "chosung": "ㅈㅈㅂㄱㄷㅎㄱ",
    "aliases": [
      "진주보건대"
    ]
  },
  {
    "name": "창원문성대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경남",
    "founding": "사립",
    "chosung": "ㅊㅇㅁㅅㄷㅎㄱ",
    "aliases": [
      "창원문성대"
    ]
  },
  {
    "name": "청강문화산업대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅊㄱㅁㅎㅅㅇㄷㅎㄱ",
    "aliases": [
      "청강문화산업대"
    ]
  },
  {
    "name": "청암대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전남",
    "founding": "사립",
    "chosung": "ㅊㅇㄷㅎㄱ",
    "aliases": [
      "청암대"
    ]
  },
  {
    "name": "춘해보건대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "울산",
    "founding": "사립",
    "chosung": "ㅊㅎㅂㄱㄷㅎㄱ",
    "aliases": [
      "춘해보건대"
    ]
  },
  {
    "name": "충남도립대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "충남",
    "founding": "공립",
    "chosung": "ㅊㄴㄷㄹㄷㅎㄱ",
    "aliases": [
      "충남도립대"
    ]
  },
  {
    "name": "포항대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅍㅎㄷㅎㄱ",
    "aliases": [
      "포항대"
    ]
  },
  {
    "name": "한국골프과학기술대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "강원",
    "founding": "사립",
    "chosung": "ㅎㄱㄱㅍㄱㅎㄱㅅㄷㅎㄱ",
    "aliases": [
      "한국골프과학기술대"
    ]
  },
  {
    "name": "한국농수산대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전북",
    "founding": "특별법국립",
    "chosung": "ㅎㄱㄴㅅㅅㄷㅎㄱ",
    "aliases": [
      "한국농수산대"
    ]
  },
  {
    "name": "한림성심대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "강원",
    "founding": "사립",
    "chosung": "ㅎㄹㅅㅅㄷㅎㄱ",
    "aliases": [
      "한림성심대"
    ]
  },
  {
    "name": "혜전대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㅎㅈㄷㅎㄱ",
    "aliases": [
      "혜전대"
    ]
  },
  {
    "name": "군산간호대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㄱㅅㄱㅎㄷㅎㄱ",
    "aliases": [
      "군산간호대"
    ]
  },
  {
    "name": "기독간호대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㄱㄷㄱㅎㄷㅎㄱ",
    "aliases": [
      "기독간호대"
    ]
  },
  {
    "name": "서울여자간호대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㅇㅈㄱㅎㄷㅎㄱ",
    "aliases": [
      "서울여자간호대"
    ]
  },
  {
    "name": "조선간호대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "전문대학",
    "region": "광주",
    "founding": "사립",
    "chosung": "ㅈㅅㄱㅎㄷㅎㄱ",
    "aliases": [
      "조선간호대"
    ]
  },
  {
    "name": "영진사이버대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "사이버대학(전문)",
    "region": "대구",
    "founding": "사립",
    "chosung": "ㅇㅈㅅㅇㅂㄷㅎㄱ",
    "aliases": [
      "영진사이버대"
    ]
  },
  {
    "name": "한국복지사이버대학교",
    "campus": "본교",
    "category": "전문대학",
    "type": "사이버대학(전문)",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㅎㄱㅂㅈㅅㅇㅂㄷㅎㄱ",
    "aliases": [
      "한국복지사이버대"
    ]
  },
  {
    "name": "한국학대학원",
    "campus": "본교",
    "category": "대학원대학",
    "type": "일반대학원",
    "region": "경기",
    "founding": "특별법법인",
    "chosung": "ㅎㄱㅎㄷㅎㅇ",
    "aliases": []
  },
  {
    "name": "개신대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄱㅅㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "개신대학원대"
    ]
  },
  {
    "name": "건신대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "대전",
    "founding": "사립",
    "chosung": "ㄱㅅㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "건신대학원대"
    ]
  },
  {
    "name": "경안대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "경북",
    "founding": "사립",
    "chosung": "ㄱㅇㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "경안대학원대"
    ]
  },
  {
    "name": "과학기술연합대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "대전",
    "founding": "기타",
    "chosung": "ㄱㅎㄱㅅㅇㅎㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "과학기술연합대학원대"
    ]
  },
  {
    "name": "국립암센터국제암대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "경기",
    "founding": "특별법법인",
    "chosung": "ㄱㄹㅇㅅㅌㄱㅈㅇㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "국립암센터국제암대학원대",
      "암센터국제암대학원대학교",
      "암센터국제암대학원대"
    ]
  },
  {
    "name": "국제뇌교육종합대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "충남",
    "founding": "사립",
    "chosung": "ㄱㅈㄴㄱㅇㅈㅎㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "국제뇌교육종합대학원대"
    ]
  },
  {
    "name": "국제법률경영대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄱㅈㅂㄹㄱㅇㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "국제법률경영대학원대"
    ]
  },
  {
    "name": "수도국제대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㄷㄱㅈㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "수도국제대학원대"
    ]
  },
  {
    "name": "국제언어대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄱㅈㅇㅇㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "국제언어대학원대"
    ]
  },
  {
    "name": "능인대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄴㅇㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "능인대학원대"
    ]
  },
  {
    "name": "대한신학대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄷㅎㅅㅎㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "대한신학대학원대"
    ]
  },
  {
    "name": "동방문화대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㄷㅂㅁㅎㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "동방문화대학원대"
    ]
  },
  {
    "name": "베뢰아국제대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅂㄹㅇㄱㅈㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "베뢰아국제대학원대"
    ]
  },
  {
    "name": "북한대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅂㅎㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "북한대학원대"
    ]
  },
  {
    "name": "서울과학종합대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㄱㅎㅈㅎㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "서울과학종합대학원대"
    ]
  },
  {
    "name": "서울벤처대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㅂㅊㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "서울벤처대학원대"
    ]
  },
  {
    "name": "서울불교대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㅂㄱㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "서울불교대학원대"
    ]
  },
  {
    "name": "서울상담심리대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㅅㄷㅅㄹㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "서울상담심리대학원대"
    ]
  },
  {
    "name": "서울성경신학대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㅅㄱㅅㅎㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "서울성경신학대학원대"
    ]
  },
  {
    "name": "서울외국어대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㅇㄱㅇㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "서울외국어대학원대"
    ]
  },
  {
    "name": "선학유피대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㅎㅇㅍㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "선학유피대학원대"
    ]
  },
  {
    "name": "성산효대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "인천",
    "founding": "사립",
    "chosung": "ㅅㅅㅎㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "성산효대학원대"
    ]
  },
  {
    "name": "성서침례대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㅅㅊㄹㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "성서침례대학원대"
    ]
  },
  {
    "name": "순복음대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅂㅇㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "순복음대학원대"
    ]
  },
  {
    "name": "실천신학대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅅㅊㅅㅎㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "실천신학대학원대"
    ]
  },
  {
    "name": "에스라성경대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅇㅅㄹㅅㄱㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "에스라성경대학원대"
    ]
  },
  {
    "name": "예명대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅇㅁㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "예명대학원대"
    ]
  },
  {
    "name": "온석대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅇㅅㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "온석대학원대"
    ]
  },
  {
    "name": "원불교대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "전북",
    "founding": "사립",
    "chosung": "ㅇㅂㄱㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "원불교대학원대"
    ]
  },
  {
    "name": "웨스트민스터신학대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅇㅅㅌㅁㅅㅌㅅㅎㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "웨스트민스터신학대학원대"
    ]
  },
  {
    "name": "제네바신학대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅈㄴㅂㅅㅎㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "제네바신학대학원대"
    ]
  },
  {
    "name": "주안대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "인천",
    "founding": "사립",
    "chosung": "ㅈㅇㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "주안대학원대"
    ]
  },
  {
    "name": "치유상담대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅊㅇㅅㄷㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "치유상담대학원대"
    ]
  },
  {
    "name": "한국개발연구원국제정책대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "세종",
    "founding": "사립",
    "chosung": "ㅎㄱㄱㅂㅇㄱㅇㄱㅈㅈㅊㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "한국개발연구원국제정책대학원대"
    ]
  },
  {
    "name": "한국상담대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅎㄱㅅㄷㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "한국상담대학원대"
    ]
  },
  {
    "name": "한국전력국제원자력대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "울산",
    "founding": "사립",
    "chosung": "ㅎㄱㅈㄹㄱㅈㅇㅈㄹㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "한국전력국제원자력대학원대"
    ]
  },
  {
    "name": "합동신학대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㅎㄷㅅㅎㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "합동신학대학원대"
    ]
  },
  {
    "name": "횃불트리니티신학대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "전문대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅎㅂㅌㄹㄴㅌㅅㅎㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "횃불트리니티신학대학원대"
    ]
  },
  {
    "name": "구세군사관대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "특수대학원",
    "region": "경기",
    "founding": "사립",
    "chosung": "ㄱㅅㄱㅅㄱㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "구세군사관대학원대"
    ]
  },
  {
    "name": "서울미디어대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "특수대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㅁㄷㅇㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "서울미디어대학원대"
    ]
  },
  {
    "name": "서울사회복지대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "특수대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅅㅇㅅㅎㅂㅈㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "서울사회복지대학원대"
    ]
  },
  {
    "name": "한림국제대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "특수대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅎㄹㄱㅈㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "한림국제대학원대"
    ]
  },
  {
    "name": "한반도국제대학원대학교",
    "campus": "본교",
    "category": "대학원대학",
    "type": "특수대학원",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅎㅂㄷㄱㅈㄷㅎㅇㄷㅎㄱ",
    "aliases": [
      "한반도국제대학원대"
    ]
  },
  {
    "name": "태재대학교",
    "campus": "본교",
    "category": "대학",
    "type": "사이버대학",
    "region": "서울",
    "founding": "사립",
    "chosung": "ㅌㅈㄷㅎㄱ",
    "aliases": [
      "태재대"
    ]
  }
];

export const POPULAR_UNIVERSITIES = [
  '서울대학교',
  '연세대학교',
  '고려대학교',
  '한국과학기술원',
  '포항공과대학교',
  '성균관대학교',
  '한양대학교',
  '서강대학교',
  '중앙대학교',
  '경희대학교',
  '한국외국어대학교',
  '서울시립대학교',
  '이화여자대학교',
  '건국대학교',
  '동국대학교',
  '홍익대학교',
  '경북대학교',
  '부산대학교'
];

const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];

export function getChosung(str: string): string {
  let res = '';
  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i) - 0xAC00;
    if (code >= 0 && code <= 11171) {
      res += CHO[Math.floor(code / 588)];
    } else {
      res += str[i];
    }
  }
  return res;
}

export function searchUniversities(rawQuery: string, maxResults = 12): UniversityInfo[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];

  const isAllChosung = /^[ㄱ-ㅎ]+$/.test(query);

  const matched: { univ: UniversityInfo; score: number }[] = [];

  for (const univ of UNIVERSITIES) {
    const nameLower = univ.name.toLowerCase();
    let score = 0;

    if (nameLower === query) {
      score = 100;
    } else if (nameLower.startsWith(query)) {
      score = 80;
    } else if (nameLower.includes(query)) {
      score = 60;
    } else if (univ.aliases.some((a) => a.toLowerCase() === query)) {
      score = 75;
    } else if (univ.aliases.some((a) => a.toLowerCase().startsWith(query))) {
      score = 55;
    } else if (univ.aliases.some((a) => a.toLowerCase().includes(query))) {
      score = 40;
    } else if (isAllChosung) {
      if (univ.chosung.startsWith(query)) {
        score = 50;
      } else if (univ.chosung.includes(query)) {
        score = 30;
      } else if (univ.aliases.some((a) => getChosung(a).startsWith(query))) {
        score = 45;
      }
    }

    if (score > 0) {
      if (univ.type === '대학교') score += 5;
      if (POPULAR_UNIVERSITIES.includes(univ.name)) score += 10;
      matched.push({ univ, score });
    }
  }

  matched.sort((a, b) => b.score - a.score || a.univ.name.localeCompare(b.univ.name));
  return matched.slice(0, maxResults).map((m) => m.univ);
}

export function isValidUniversity(name: string): boolean {
  if (!name) return false;
  const trimmed = name.trim();
  return UNIVERSITIES.some(
    (u) =>
      u.name === trimmed ||
      u.name.replace(/s*([^)]*)/g, '') === trimmed ||
      u.aliases.includes(trimmed)
  );
}

export function getUniversityByName(name: string): UniversityInfo | undefined {
  if (!name) return undefined;
  const trimmed = name.trim();
  return (
    UNIVERSITIES.find((u) => u.name === trimmed) ||
    UNIVERSITIES.find((u) => u.name.replace(/s*([^)]*)/g, '') === trimmed) ||
    UNIVERSITIES.find((u) => u.aliases.includes(trimmed))
  );
}
