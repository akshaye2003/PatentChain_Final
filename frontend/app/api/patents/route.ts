import { type NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

async function getUserId(request: NextRequest): Promise<string | null> {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) return null
    const token = authHeader.slice(7)
    const { data: { user } } = await supabase.auth.getUser(token)
    return user?.id || null
  } catch {
    return null
  }
}

// Save a patent
export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId(request)
    const body = await request.json()

    const { data, error } = await supabase.from('patents').insert({
      user_id: userId,
      wallet_address: body.walletAddress,
      title: body.title,
      description: body.description,
      technical_specs: body.technicalSpecs,
      unique_features: body.uniqueFeatures,
      problem_solved: body.problemSolved,
      draft: body.draft,
      ipfs_hash: body.ipfsHash,
      tx_hash: body.blockchain?.transactionHash,
      block_number: body.blockchain?.blockNumber,
      block_timestamp: body.blockchain?.timestamp,
      network: body.blockchain?.network || 'sepolia',
      contract_address: body.blockchain?.contractAddress,
      file_hash: body.blockchain?.fileHash,
      file_name: body.blockchain?.fileName,
      status: body.status || 'drafted',
    }).select().single()

    if (error) {
      console.error('Save patent error:', error)
      return NextResponse.json({ error: 'Failed to save patent' }, { status: 500 })
    }

    return NextResponse.json({ success: true, patent: data }, { status: 201 })
  } catch (error) {
    console.error('Save patent error:', error)
    return NextResponse.json({ error: 'Failed to save patent' }, { status: 500 })
  }
}

// Get patents for current user
export async function GET(request: NextRequest) {
  try {
    const userId = await getUserId(request)
    const walletAddress = request.nextUrl.searchParams.get('wallet')

    let query = supabase.from('patents').select('*').order('created_at', { ascending: false })

    if (userId) {
      query = query.eq('user_id', userId)
    } else if (walletAddress) {
      query = query.eq('wallet_address', walletAddress)
    } else {
      return NextResponse.json({ patents: [] })
    }

    const { data, error } = await query

    if (error) {
      console.error('Get patents error:', error)
      return NextResponse.json({ error: 'Failed to fetch patents' }, { status: 500 })
    }

    return NextResponse.json({ patents: data })
  } catch (error) {
    console.error('Get patents error:', error)
    return NextResponse.json({ error: 'Failed to fetch patents' }, { status: 500 })
  }
}
