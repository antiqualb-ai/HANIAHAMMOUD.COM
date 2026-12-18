import Link from 'next/link';
export default function NotFound() {
  return <section className="band pagehead"><div className="wrap"><h1>404</h1><p className="lead">This page does not exist. · Cette page n’existe pas. · هذه الصفحة غير موجودة.</p><p><Link className="btn" href="/">Home</Link></p></div></section>;
}
